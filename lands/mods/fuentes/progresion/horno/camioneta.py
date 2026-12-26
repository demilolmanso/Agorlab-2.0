# Arma camioneta.json con el auto 8 de "PSX Style Cars" de GGBot (CC0, https://ggbot.itch.io/psx-style-cars): la caja, una rueda, la pintura nueva y el motor.
# python3 camioneta.py <carpeta "Car 08">
import sys,json,base64,io,os,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
A=sys.argv[1].rstrip('/')+'/'
v=[];vt=[];F=[]
for l in open(A+'Car8.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': v.append(tuple(map(float,p[1:4])))
    elif p[0]=='vt': vt.append(tuple(map(float,p[1:3])))
    elif p[0]=='f': F.append([tuple(int(x) if x else 0 for x in q.split('/')[:2]) for q in p[1:]])
par=list(range(len(v)))
def r(i):
    while par[i]!=i: i=par[i]
    return i
idx={}
for i,q in enumerate(v):
    k=tuple(round(c,3) for c in q)
    if k in idx: par[r(i)]=r(idx[k])
    else: idx[k]=i
for f in F:
    for q in f[1:]: par[r(q[0]-1)]=r(f[0][0]-1)
G={}
for f in F: G.setdefault(r(f[0][0]-1),[]).append(f)
def tri(fs,c=(0,0,0)):
    l=[]
    for f in fs:
        for i in range(1,len(f)-1):
            for q in (f[0],f[i],f[i+1]):
                p=v[q[0]-1];u=vt[q[1]-1];l.append((p[0]-c[0],p[1]-c[1],p[2]-c[2],u[0],1-u[1]))
    return np.array(l)
caja=[];rueda=None
for fs in G.values():
    l=tri(fs);lo,hi=l[:,:3].min(0),l[:,:3].max(0)
    if hi[1]<1.2 and hi[0]-lo[0]<.5 and hi[2]-lo[2]>1:
        # la de la izquierda, centrada: el eje es x
        if lo[0]>0 and rueda is None: rueda=tri(fs,tuple((lo+hi)/2)); print('rueda',lo.round(2),hi.round(2))
    else: caja.append(l)
caja=np.concatenate(caja);print('caja',len(caja)//3,'rueda',len(rueda)//3)
# ---- la pintura: la de siempre a cuatro veces, más blanca, con las franjas celeste y negra
L=512;im=Image.open(A+'Car8.png').convert('RGB').resize((L,L),Image.BICUBIC).filter(ImageFilter.UnsharpMask(3,120,2))
a=np.asarray(im).astype(float);gris=(a.max(2)-a.min(2)<16)&(a.mean(2)>95)
a[gris]=np.clip((a[gris]-178)*1.05+226,0,255);im=Image.fromarray(a.astype('uint8'))
S=4;g=Image.new('RGBA',(L*S,L*S),(0,0,0,0));d=ImageDraw.Draw(g)
CEL,NEG=(62,178,252),(22,24,28)
# las franjas, de punta a punta de la caja y de la cabina
for x0,x1 in ((40,303),(312,376)): d.rectangle([x0*S,438*S,x1*S,449*S],fill=CEL);d.rectangle([x0*S,453*S,x1*S,456*S],fill=NEG)
im.paste(g.resize((L,L),Image.LANCZOS),(0,0),g.resize((L,L),Image.LANCZOS))
# al lado de la pintura va el logo del gremio (goc.png), para las calcomanías: los dos costados usan la misma pintura espejada y ahí las letras saldrían al revés
AN=Image.new('RGB',(L*2,L),(236,238,238));AN.paste(im,(0,0));lo=Image.open('goc.png')
lo.putalpha(lo.getchannel('A').filter(ImageFilter.MaxFilter(5)));p=np.asarray(lo).copy();t=np.asarray(Image.open('goc.png'));v=t[...,3]<30
# las letras un poco más gordas y suavizado: de lejos el juego toma un punto cada tantos, y si es muy fino se rompe
v&=p[...,3]>0;p[v,:3]=np.asarray(Image.open('goc.png').convert('RGBA').filter(ImageFilter.MaxFilter(5)))[v,:3];lo=Image.fromarray(p);AN.paste(lo,(L,0),lo);z=AN.crop((L,0,L*2,L)).resize((176,176),Image.LANCZOS).resize((L,L),Image.BICUBIC);AN.paste(z,(L,0));lo=Image.new('RGBA',(1,1));AN.paste(lo,(L,0),lo);im=AN
caja[:,3]*=.5;rueda[:,3]*=.5
def calco(c,der,r,n=36):                      # un disco: c centro, der hacia dónde es la derecha mirándolo de frente
    c,der=np.array(c),np.array(der);P=[(math.cos(t)*r,math.sin(t)*r) for t in np.linspace(0,2*math.pi,n+1)];l=[]
    for (a,b),(e,f) in zip(P,P[1:]):
        for x,y in ((0,0),(a,b),(e,f)): l.append((*(c+der*x+np.array((0,y,0))),.75+x/r*.249,.5-y/r*.498))
    return np.array(l)
caja=np.concatenate([caja,calco((1.322,2.2,-1.55),(0,0,-1),.8),calco((-1.322,2.2,-1.55),(0,0,1),.8),calco((0,1.42,-3.585),(-1,0,0),.54)])
im.save('/tmp/pintura.png');b=io.BytesIO();im.save(b,'WEBP',quality=88)
def cod(l):
    u=l.copy();u[:,:3]*=8000;u[:,3:]*=30000;return base64.b64encode(np.clip(np.round(u),-32767,32767).astype('<i2').tobytes()).decode()
json.dump({'caja':cod(caja),'rueda':cod(rueda),'im':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),'motor':'data:audio/mpeg;base64,'+base64.b64encode(open('motor.mp3','rb').read()).decode()},open('camioneta.json','w'));print(os.path.getsize('camioneta.json')//1024,'KB')
