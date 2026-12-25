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
# ---- la pintura: la de siempre a cuatro veces, más blanca, con la franja y el dibujo del mercado
L=512;im=Image.open(A+'Car8.png').convert('RGB').resize((L,L),Image.BICUBIC).filter(ImageFilter.UnsharpMask(3,120,2))
a=np.asarray(im).astype(float);gris=(a.max(2)-a.min(2)<16)&(a.mean(2)>95)
a[gris]=np.clip((a[gris]-178)*1.05+226,0,255);im=Image.fromarray(a.astype('uint8'))
S=4;g=Image.new('RGBA',(L*S,L*S),(0,0,0,0));d=ImageDraw.Draw(g)
MAR,VERDE,VERDE2,CREMA=(24,104,122),(98,158,62),(150,196,92),(250,246,234)
def el(cx,cy,rx,ry,c,gi=0):
    P=[((cx+rx*math.cos(t)*math.cos(gi)-ry*math.sin(t)*math.sin(gi))*S,(cy+rx*math.cos(t)*math.sin(gi)+ry*math.sin(t)*math.cos(gi))*S) for t in np.linspace(0,6.283,48)];d.polygon(P,fill=c)
# la franja de abajo, de punta a punta de la caja y de la cabina
d.rectangle([40*S,438*S,303*S,449*S],fill=MAR);d.rectangle([312*S,438*S,376*S,449*S],fill=MAR);d.rectangle([40*S,453*S,303*S,457*S],fill=VERDE)
cx,cy=172,372
el(cx,cy,92,47,CREMA);el(cx,cy,92,47,CREMA)
# la lechuga, atrás: hojas de afuera para adentro
for i in range(9):
    t=-2.95+i*.34;el(cx+34+math.cos(t)*21,cy+4+math.sin(t)*20,15,10,VERDE if i%2 else (82,140,52),t)
for i in range(7):
    t=-2.8+i*.42;el(cx+34+math.cos(t)*11,cy+7+math.sin(t)*11,12,8,VERDE2 if i%2 else (124,178,76),t)
el(cx+34,cy+10,11,9,(196,222,140))
# el pescado, adelante
el(cx-24,cy+6,44,16,MAR);d.polygon([((cx-24-38)*S,(cy+6)*S),((cx-24-62)*S,(cy-12)*S),((cx-24-55)*S,(cy+6)*S),((cx-24-62)*S,(cy+24)*S)],fill=MAR)
d.polygon([((cx-36)*S,(cy-7)*S),((cx-14)*S,(cy-22)*S),((cx-4)*S,(cy-8)*S)],fill=MAR)
el(cx-24,cy+11,36,8,(92,164,176));el(cx+6,cy+2,3.6,3.6,CREMA);el(cx+6.6,cy+2,1.8,1.8,(20,30,34))
d.arc([(cx-14)*S,(cy-6)*S,(cx+2)*S,(cy+18)*S],90,270,fill=CREMA,width=2*S)
im.paste(g.resize((L,L),Image.LANCZOS),(0,0),g.resize((L,L),Image.LANCZOS))
im.save('/tmp/pintura.png');b=io.BytesIO();im.save(b,'WEBP',quality=88)
def cod(l):
    u=l.copy();u[:,:3]*=8000;u[:,3:]*=30000;return base64.b64encode(np.clip(np.round(u),-32767,32767).astype('<i2').tobytes()).decode()
json.dump({'caja':cod(caja),'rueda':cod(rueda),'im':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),'motor':'data:audio/mpeg;base64,'+base64.b64encode(open('motor.mp3','rb').read()).decode()},open('camioneta.json','w'));print(os.path.getsize('camioneta.json')//1024,'KB')
