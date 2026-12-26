# Arma dron.json: el dron que vacía las trampas, y su base. Es propio.   python3 dron.py   (necesita: pip install pillow numpy)
import json,base64,io,os,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
L=256
U={'cuerpo':(0,0,150,60),'arriba':(0,62,120,162),'base':(122,62,256,196),'red':(0,164,120,224),'oscuro':(152,0,200,30),'celeste':(202,0,256,30),'blanco':(152,32,200,60),'metal':(202,32,256,60),'aro':(0,226,120,240),'pala':(0,242,120,256),'canto':(122,198,256,212),'gris':(122,214,256,256)}
def en(r,u,v): a,b,c,d=U[r];return ((a+1+(c-a-2)*min(max(u,0),1))/L,(b+1+(d-b-2)*min(max(v,0),1))/L)
def quad(l,p,r,uv=((0,1),(1,1),(1,0),(0,0))): q=[(*P,*en(r,*t)) for P,t in zip(p,uv)];l+=[q[0],q[1],q[2],q[0],q[2],q[3]]
def caja(l,c,m,r,giro=0,arriba=None,ch=0):
    x,y,z=c;a,b,d=(q/2 for q in m);s,k=math.sin(giro),math.cos(giro)
    def P(i,j,e):
        X,Z=i*(a-(ch if j>0 else 0)),e*(d-(ch if j>0 else 0));return (x+X*k+Z*s,y+j*b,z-X*s+Z*k)
    for n,f in enumerate(([(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)],[(1,-1,-1),(-1,-1,-1),(-1,1,-1),(1,1,-1)],[(1,-1,1),(1,-1,-1),(1,1,-1),(1,1,1)],[(-1,-1,-1),(-1,-1,1),(-1,1,1),(-1,1,-1)],[(-1,1,1),(1,1,1),(1,1,-1),(-1,1,-1)],[(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)])): quad(l,[P(*q) for q in f],arriba if arriba and n==4 else r)
def aro(l,c,R,g,al,n=16):                    # un anillo parado: el protector de cada hélice
    x,y,z=c
    for i in range(n):
        a,b=i/n*2*math.pi,(i+1)/n*2*math.pi;p=lambda A,r,h:(x+math.sin(A)*r,y+h,z+math.cos(A)*r)
        w=((i%4)/4,(i%4+1)/4);uv=((w[0],1),(w[1],1),(w[1],0),(w[0],0))
        quad(l,[p(a,R,0),p(b,R,0),p(b,R,al),p(a,R,al)],'aro',uv);quad(l,[p(b,R-g,0),p(a,R-g,0),p(a,R-g,al),p(b,R-g,al)],'aro',uv)
        quad(l,[p(a,R,al),p(b,R,al),p(b,R-g,al),p(a,R-g,al)],'celeste');quad(l,[p(b,R,0),p(a,R,0),p(a,R-g,0),p(b,R-g,0)],'metal')
BR=.4;HE=[(s*BR,t*BR) for s in (-1,1) for t in (-1,1)];RH=.225
dron,helice,luz,base,baseluz=[],[],[],[],[]
# el cuerpo, en dos pisos con los cantos caídos; el cero está donde apoya
Y=.34
caja(dron,(0,Y,0),(.36,.11,.52),'cuerpo');caja(dron,(0,Y+.085,0),(.36,.06,.52),'blanco',arriba='arriba',ch=.05)
caja(dron,(0,Y-.07,0),(.28,.03,.42),'oscuro')
for x,z in HE:                                # los brazos, el motor y el aro
    an=math.atan2(x,z);caja(dron,(x*.55,Y+.01,z*.55),(.055,.045,.42),'celeste',giro=an)
    caja(dron,(x,Y-.0,z),(.075,.075,.075),'oscuro');aro(dron,(x,Y+.005,z),RH+.03,.022,.07)
    for q in (0,math.pi/2): caja(dron,(x,Y+.012,z),(.018,.018,2*RH+.02),'metal',giro=an+math.pi/4+q)
# el ojo de adelante y la antena
caja(dron,(0,Y,.275),(.16,.075,.04),'oscuro');caja(dron,(.09,Y+.15,-.19),(.012,.1,.012),'metal')
# las patas
for s in (-1,1):
    caja(dron,(s*.235,.012,0),(.024,.024,.5),'oscuro')
    for t in (-1,1): caja(dron,(s*.215,.15,t*.16),(.02,.28,.02),'metal')
# la canasta: abierta arriba, con la red a los costados
B,C,D0,D1=.165,.2,.05,.255
for f in ([(-B,D0,C),(B,D0,C),(B,D1,C),(-B,D1,C)],[(B,D0,-C),(-B,D0,-C),(-B,D1,-C),(B,D1,-C)],[(B,D0,C),(B,D0,-C),(B,D1,-C),(B,D1,C)],[(-B,D0,-C),(-B,D0,C),(-B,D1,C),(-B,D1,-C)]):
    quad(dron,f,'red');g=[f[1],f[0],f[3],f[2]];quad(dron,[(x*.95,y,z*.95) for x,y,z in g],'red')
quad(dron,[(-B,D0,C),(B,D0,C),(B,D0,-C),(-B,D0,-C)],'gris');quad(dron,[(-B,D0-.002,-C),(B,D0-.002,-C),(B,D0-.002,C),(-B,D0-.002,C)],'gris')
for s in (-1,1): caja(dron,(s*B,D1,0),(.022,.018,2*C+.02),'celeste');caja(dron,(0,D1,s*C),(2*B,.018,.022),'celeste')
# la luz: una línea a cada costado y el punto del ojo
for s in (-1,1): caja(luz,(s*.182,Y+.03,0),(.006,.012,.4),'blanco')
caja(luz,(0,Y,.297),(.05,.022,.006),'blanco');caja(luz,(.09,Y+.21,-.19),(.022,.022,.022),'blanco')
# la hélice, centrada: tres palas con un poco de vuelta
caja(helice,(0,.0,0),(.04,.03,.04),'oscuro')
for i in range(3):
    a=i*2*math.pi/3;s,k=math.sin(a),math.cos(a);p=lambda x,y,z:(x*k+z*s,y,-x*s+z*k);q=[p(-.022,-.006,.02),p(.022,.008,.02),p(.03,.006,RH-.012),p(-.012,-.004,RH-.012)]
    quad(helice,q,'pala');quad(helice,q[::-1],'pala')
# la base: una placa con los cantos caídos, y un poste con su luz
caja(base,(0,.03,0),(1.24,.06,1.24),'canto',arriba='base',ch=.03)
for s in (-1,1):
    for t in (-1,1): caja(base,(s*.56,.045,t*.56),(.1,.06,.1),'oscuro')
caja(base,(-.56,.33,-.56),(.05,.6,.05),'metal');caja(base,(-.56,.66,-.56),(.09,.07,.09),'oscuro')
caja(baseluz,(-.56,.705,-.56),(.07,.02,.07),'blanco')
for s in (-1,1): caja(baseluz,(s*.36,.0615,0),(.012,.004,.5),'blanco')
# ---- la pintura
S=4;R=random.Random(3);im=Image.new('RGB',(L*S,L*S),(230,236,240));d=ImageDraw.Draw(im)
BL,BL2,GR,CE,CE2,AZ,OS,ME=(236,241,244),(218,227,233),(176,190,199),(122,200,232),(86,170,212),(38,84,112),(34,44,54),(120,132,142)
def zona(n,c): a,b,c1,d1=U[n];d.rectangle([a*S,b*S,c1*S-1,d1*S-1],fill=c);return a,b,c1-a,d1-b
def rec(x,y,w,h,c,r=0): d.rounded_rectangle([x*S,y*S,(x+w)*S,(y+h)*S],r*S,fill=c)
x,y,w,h=zona('cuerpo',BL);rec(x,y+h-16,w,16,CE2);rec(x,y+h-18,w,2,AZ);rec(x,y+10,w,1,GR)
for i in range(8): rec(x+76+i*8,y+18,4,16,GR,1)
x,y,w,h=zona('arriba',BL);rec(x+10,y+10,w-20,h-20,BL2,8);
for u in (16,w-16):
    for v in (16,h-16): d.ellipse([(x+u-2)*S,(y+v-2)*S,(x+u+2)*S,(y+v+2)*S],fill=ME)
x,y,w,h=zona('base',(62,67,73));rec(x+6,y+6,w-12,h-12,(74,80,87),6);cx,cy=x+w/2,y+h/2
for r,c in ((50,CE2),(45,(74,80,87)),(34,(66,72,78))): d.ellipse([(cx-r)*S,(cy-r)*S,(cx+r)*S,(cy+r)*S],fill=c)
for s in (0,1): 
    for i in range(6): d.polygon([((x+8+i*20+a)*S,(y+(8 if not s else h-14)+b)*S) for a,b in ((0,6),(6,0),(14,0),(8,6))],fill=(222,196,92))
x,y,w,h=zona('red',(58,66,74))
for i in range(0,w+1,8): rec(x+i-1,y,2,h,(150,162,172))
for i in range(0,h+1,8): rec(x,y+i-1,w,2,(150,162,172))
zona('oscuro',OS);zona('celeste',CE);zona('blanco',BL);zona('metal',ME);x,y,w,h=zona('aro',BL);rec(x,y+9,w,5,CE2);zona('pala',(70,78,86));rec(U['pala'][0]+100,U['pala'][1],20,14,CE);zona('canto',(56,61,67));zona('gris',(92,100,108))
im=im.resize((L,L),Image.LANCZOS);A=np.asarray(im).astype(float);r=np.random.default_rng(2);nub=np.asarray(Image.fromarray((r.random((20,20))*255).astype('uint8')).resize((L,L),Image.BICUBIC)).astype(float)/255-.5;A+=(r.normal(0,1,(L,L))*2.4+nub*12)[...,None]
for _ in range(70):
    a,b,c,e=U[R.choice(['cuerpo','arriba','base','base','aro'])];X,Y_=R.randrange(a,c-6),R.randrange(b,e);A[Y_,X:X+R.randrange(2,6)]-=R.uniform(14,34)
AQ=os.path.dirname(os.path.abspath(__file__))
# el logo del gremio (goc.png), al doble de tamaño que el resto. En la base, que es oscura, lo negro va en blanco.
# ancho y alto distintos porque la pintura del lomo y de los costados está estirada
G=np.asarray(Image.open(AQ+'/goc.png').convert('RGBA'));neg=G[...,:3].max(2)<90
# el dibujo del medio: lo pegado a lo celeste o al planeta
DIB=np.asarray(Image.open(AQ+'/goc.png').convert('RGBA'))[...,3]>30;_y,_x=np.mgrid[:512,:512];DIB&=(np.hypot((_x-256)/1.0,(_y-256)/.78)<197)
# solo: sin las letras, para donde es muy chico
def goc(cx,cy,w,h,claro=False,gordo=5,solo=False):
    g=G.copy()
    if solo: g[~DIB]=0
    if claro: g[neg,:3]=BL
    a=Image.fromarray(g);f=Image.new('RGBA',(512,512),BL+(0,) if claro else (16,18,22,0));f.paste(a,(0,0),a)
    al=Image.fromarray(g[...,3]).filter(ImageFilter.MaxFilter(gordo));co=Image.fromarray(np.where(g[...,3:]>40,g[...,:3],0 if claro else 255).astype('uint8')).filter((ImageFilter.MaxFilter if claro else ImageFilter.MinFilter)(gordo))
    t=(round(w*2),round(h*2));im.paste(co.resize(t,Image.LANCZOS),(round(cx*2-w),round(cy*2-h)),al.resize(t,Image.LANCZOS))
im=Image.fromarray(np.clip(A,0,255).astype('uint8')).resize((L*2,L*2),Image.BICUBIC)
goc(60,112,142,92,gordo=9,solo=True);goc(189,129,74,74,True);goc(34,24,32,52,gordo=13,solo=True)
q=io.BytesIO();im.save(q,'WEBP',quality=86);px=np.asarray(im.resize((L,L),Image.BOX)).astype(float)
def b64(l): u=np.array(l,float);u[:,:3]*=10000;u[:,3:]*=30000;return base64.b64encode(np.clip(np.round(u),-32767,32767).astype('<i2').tobytes()).decode()
def tonos(l): return base64.b64encode(bytes(int(c) for i in range(0,len(l),3) for c in np.mean([px[int(sum(k*l[i+j][4] for j,k in enumerate(w))*L)%L,int(sum(k*l[i+j][3] for j,k in enumerate(w))*L)%L] for w in ((.6,.2,.2),(.2,.6,.2),(.2,.2,.6),(.34,.33,.33))],0))).decode()
t={'dron':dron,'helice':helice,'luz':luz,'base':base,'baseluz':baseluz}
json.dump({'he':HE,'hy':Y+.045,'im':'data:image/webp;base64,'+base64.b64encode(q.getvalue()).decode(),'t':{n:b64(l) for n,l in t.items()},'c':{n:tonos(t[n]) for n in ('dron','base','helice')}},open(AQ+'/dron.json','w'))
im.save('/tmp/dron.png');print({n:len(l)//3 for n,l in t.items()},os.path.getsize(AQ+'/dron.json')//1024,'KB')
