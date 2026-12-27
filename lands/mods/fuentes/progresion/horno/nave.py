# Arma nave.json con la SUV con cabina de proyect/models/suv.json (se sacó el 16/12/2026; está en el historial: git show 5f842b4^:proyect/models/suv.json),
# ya arreglada (franja, espejos, cola, tablero). python3 nave.py <suv-nave.json> <foto.png>
import sys,json,base64,io,os
import numpy as np
from PIL import Image
d=json.load(open(sys.argv[1]))
A=Image.open(io.BytesIO(base64.b64decode(d['tex'].split(',')[1]))).convert('RGBA')
# el dibujo: 1024x1024. De 2560 de alto se reparte: la vieja (256x256), la cola, el mapita, el costado y el tablero
B=Image.new('RGBA',(1024,1024),(40,40,44,255))
R=[((0,0,1024,1024),(0,0,256,256)),((0,1536,1024,2048),(256,0,768,256)),((0,2248,512,2440),(768,0,1024,96)),((0,1024,1024,1536),(0,256,1024,768)),((0,2048,1024,2240),(0,768,1024,960))]
BRILLA=(2,4)
for i,(o,q) in enumerate(R):
    im=A.crop(o).resize((q[2]-q[0],q[3]-q[1]),Image.LANCZOS)
    a=np.array(im); a[...,3]=np.where(a[...,3]<128,0,255)
    if i in BRILLA: a[...,3]=128   # con medio alfa, el motor lo hace brillar solo
    B.paste(Image.fromarray(a),q[:2])
pal={}
def color(c):
    c=tuple(int(round(min(1,max(0,x))*255)) for x in c)
    if c not in pal:
        n=len(pal);x,y=(n%64)*16,960+(n//64)*16
        assert y<1024,'muchos colores'
        B.paste(Image.new('RGBA',(16,16),c+(255,)),(x,y));pal[c]=((x+8)/1024,(y+8)/1024)
    return pal[c]
def uvs(U):
    out=np.zeros_like(U)
    for t in range(len(U)):
        px=U[t,:,0]*1024;py=(1-U[t,:,1])*2560;c=(px.mean(),py.mean())
        for o,q in R:
            if o[0]<=c[0]<=o[2] and o[1]<=c[1]<=o[3]: break
        else: o=None
        if o is None: out[t]=color((.15,.15,.16)) if c[0]<650 else color((.27,.27,.29)); continue   # el volante, liso
        e=.6
        out[t,:,0]=(q[0]+np.clip((px-o[0])/(o[2]-o[0])*(q[2]-q[0]),e,q[2]-q[0]-e))/1024
        out[t,:,1]=(q[1]+np.clip((py-o[1])/(o[3]-o[1])*(q[3]-q[1]),e,q[3]-q[1]-e))/1024
    return out
def pieza(g,centro=(0,0,0),piv=True):
    P=np.array(g['p'],float).reshape(-1,3,3)+(np.array(g.get('piv') or [0,0,0]) if piv else 0)-centro
    N=np.array(g['n'],float).reshape(-1,3,3).mean(1)
    n=len(P)
    if g.get('c') is not None:
        # los colores de la cabina, por cara y redondeados: son lisos
        C=np.array(g['c'],float).reshape(n,3,3).mean(1);U=np.zeros((n,3,2))
        for i in range(n): U[i]=color(np.round(C[i]*20)/20)
    else: U=uvs(np.array(g['u'],float).reshape(n,3,2))
    # que cada cara mire para donde dice su normal
    w=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);m=(w*N).sum(1)<0
    P[m]=P[m][:,::-1];U[m]=U[m][:,::-1]
    return P,U
I=d['int'];PIV=dict((k,d[k]['piv']) for k in ('FLWheel','FRWheel','RLWheel','RRWheel'))
P,U=pieza(I['Static'])
aux=P[...,2].min(1)<-2.075; aux|=(P[...,2].max(1)<-1.94)&(np.abs(P[...,0]+.145).max(1)<.40)&(P[...,1].min(1)>.585)
cen=(P[aux].reshape(-1,3).min(0)+P[aux].reshape(-1,3).max(0))/2
partes={'auxilio':(P[aux]-cen,U[aux])}
caja=[(P[~aux],U[~aux])]+[pieza(I[k]) for k in ('LDoor','RDoor','Cabin','DSeat','Throttle','Brake','Tablero')]
partes['caja']=(np.concatenate([q[0] for q in caja]),np.concatenate([q[1] for q in caja]))
partes['volante']=pieza(I['SteeringWheel'],piv=False)
partes['rueda']=pieza(d['FLWheel'],piv=False)
out={'t':{}}
for k,(p,u) in partes.items():
    q=np.concatenate([p*8000,u*30000],2).round();assert abs(q).max()<32767
    out['t'][k]=base64.b64encode(q.astype('<i2').tobytes()).decode();print(k,len(p),p.reshape(-1,3).min(0).round(2),p.reshape(-1,3).max(0).round(2))
b=io.BytesIO();B.save(b,'PNG',optimize=True);out['im']='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
out['foto']='data:image/png;base64,'+base64.b64encode(open(sys.argv[2],'rb').read()).decode()
out.update(aux=cen.round(4).tolist(),volante=I['SteeringWheel']['piv'],ruedas=PIV)
json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'nave.json'),'w'),separators=(',',':'))
print(len(pal),'colores',len(json.dumps(out))//1024,'KB',out['aux'],PIV);B.save('/tmp/suv_s/atlas.png')
