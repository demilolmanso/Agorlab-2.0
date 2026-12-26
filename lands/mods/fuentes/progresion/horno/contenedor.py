# Arma contenedor.json: el contenedor que reemplaza al baúl. Parte de TrashCan, de "Retro Psx Street Furniture", de Kkryy (CC0, https://kkryy.itch.io/streetfurniture):
# las medidas y el perfil de la tapa son los de ese modelo, sin las abolladuras ni la basura. El interior, los herrajes y la pintura son nuevos.
# python3 contenedor.py   (necesita: pip install pillow numpy)
import json,base64,io,os,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
E=.45                                     # de las medidas del modelo a las del juego
X,Z=1.74*E,1.03*E                         # medio largo y medio fondo
Y0,Y1,Y2=.075,1.68*E,1.77*E               # donde arranca la chapa, y el borde de arriba
PERFIL=[(1.03,1.77),(.96,1.97),(.76,2.12),(.49,2.22),(.17,2.27)]   # la tapa, por afuera y por adentro
DENTRO=[(.97,1.77),(.91,1.95),(.73,2.08),(.47,2.18),(.16,2.22)]
L=512
U={'frente':(0,0,348,168),'atras':(0,170,348,338),'tapa':(0,340,348,512),'lado':(350,0,512,134),'punta':(350,136,512,196),'adentro':(350,198,512,330),
   'borde':(350,332,512,350),'oscuro':(352,354,400,400),'celeste':(404,354,452,400),'blanco':(456,354,508,400),'metal':(352,404,400,450),'goc':(403,403,512,512),'dib':(352,452,401,501)}
def quad(l,p,r,uv=((0,1),(1,1),(1,0),(0,0))):
    # p: cuatro puntos vistos de afuera, desde abajo a la izquierda y para la derecha
    a,b,c,d=U[r];q=[(*P,(a+1+(c-a-2)*u)/L,(b+1+(d-b-2)*v)/L) for P,(u,v) in zip(p,uv)]
    l+= [q[0],q[1],q[2],q[0],q[2],q[3]]
def caja(l,c,m,r):
    x,y,z=c;a,b,d=(q/2 for q in m)
    P=lambda i,j,k:(x+i*a,y+j*b,z+k*d)
    for f in ([(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)],[(1,-1,-1),(-1,-1,-1),(-1,1,-1),(1,1,-1)],[(1,-1,1),(1,-1,-1),(1,1,-1),(1,1,1)],[(-1,-1,-1),(-1,-1,1),(-1,1,1),(-1,1,-1)],[(-1,1,1),(1,1,1),(1,1,-1),(-1,1,-1)],[(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)]): quad(l,[P(*q) for q in f],r)
cuerpo,tapa,luz=[],[],[]
# ---- las cuatro chapas, un poco más angostas abajo
a,b=X*.955,Z*.93
quad(cuerpo,[(-a,Y0,b),(a,Y0,b),(X,Y1,Z),(-X,Y1,Z)],'frente');quad(cuerpo,[(a,Y0,-b),(-a,Y0,-b),(-X,Y1,-Z),(X,Y1,-Z)],'atras')
quad(cuerpo,[(a,Y0,b),(a,Y0,-b),(X,Y1,-Z),(X,Y1,Z)],'lado');quad(cuerpo,[(-a,Y0,-b),(-a,Y0,b),(-X,Y1,Z),(-X,Y1,-Z)],'lado')
quad(cuerpo,[(-a,Y0,-b),(a,Y0,-b),(a,Y0,b),(-a,Y0,b)],'oscuro')
# el zócalo, hundido, y las cuatro patas
caja(cuerpo,(0,.05,0),(X*1.78,.05,Z*1.66),'oscuro')
for s in (-1,1):
    for t in (-1,1): caja(cuerpo,(s*X*.78,.0225,t*Z*.68),(.17,.045,.13),'metal')
# el borde de arriba
B=1.06*E;W=1.78*E;I,J=1.65*E,.97*E
for p,r in (([(-W,Y1,B),(W,Y1,B),(W,Y2,B),(-W,Y2,B)],'borde'),([(W,Y1,-B),(-W,Y1,-B),(-W,Y2,-B),(W,Y2,-B)],'borde'),([(W,Y1,B),(W,Y1,-B),(W,Y2,-B),(W,Y2,B)],'borde'),([(-W,Y1,-B),(-W,Y1,B),(-W,Y2,B),(-W,Y2,-B)],'borde'),
    ([(-W,Y1,Z),(W,Y1,Z),(W,Y1,B),(-W,Y1,B)][::-1],'oscuro'),([(-W,Y1,-Z),(W,Y1,-Z),(W,Y1,-B),(-W,Y1,-B)],'oscuro'),
    ([(-W,Y2,B),(W,Y2,B),(I,Y2,J),(-I,Y2,J)],'borde'),([(W,Y2,-B),(-W,Y2,-B),(-I,Y2,-J),(I,Y2,-J)],'borde'),([(W,Y2,B),(W,Y2,-B),(I,Y2,-J),(I,Y2,J)],'borde'),([(-W,Y2,-B),(-W,Y2,B),(-I,Y2,J),(-I,Y2,-J)],'borde')): quad(cuerpo,p,r)
# ---- adentro: vacío, con piso y paredes
F,G,H=.105,I*.95,J*.93
quad(cuerpo,[(G,F,-H),(-G,F,-H),(-I,Y2,-J),(I,Y2,-J)][1::-1]+[(I,Y2,-J),(-I,Y2,-J)],'adentro')
quad(cuerpo,[(G,F,H),(-G,F,H),(-I,Y2,J),(I,Y2,J)],'adentro')
quad(cuerpo,[(G,F,-H),(G,F,H),(I,Y2,J),(I,Y2,-J)],'adentro');quad(cuerpo,[(-G,F,H),(-G,F,-H),(-I,Y2,-J),(-I,Y2,J)],'adentro')
quad(cuerpo,[(-G,F,H),(G,F,H),(G,F,-H),(-G,F,-H)],'adentro')
# ---- herrajes: las cuatro esquinas, las manijas de los costados y el cierre
for s in (-1,1):
    for t in (-1,1): caja(cuerpo,(s*X*.985,Y1*.53,t*Z*.975),(.05,Y1*.86,.05),'celeste')
    caja(cuerpo,(s*(X+.022),.5,0),(.03,.035,.3),'metal')
    for t in (-1,1): caja(cuerpo,(s*(X+.0),.5,t*.13),(.05,.035,.03),'metal')
    # las bisagras
    caja(cuerpo,(s*X*.55,Y2-.012,-B-.012),(.16,.05,.03),'metal')
caja(cuerpo,(0,Y1-.03,Z+.012),(.2,.12,.03),'oscuro')
# ---- la tapa: el perfil del modelo, de punta a punta. La bisagra queda en el cero
zb,yb=-1.03*E,Y2
fuera=[(-x*E-zb,y*E-yb) for x,y in PERFIL]+[(x*E-zb,y*E-yb) for x,y in PERFIL[::-1]]     # [z, y], de atrás para adelante
den=[(-x*E-zb,y*E-yb) for x,y in DENTRO]+[(x*E-zb,y*E-yb) for x,y in DENTRO[::-1]]
largo=np.cumsum([0]+[np.hypot(fuera[i+1][0]-fuera[i][0],fuera[i+1][1]-fuera[i][1]) for i in range(9)]);largo/=largo[-1]
for i in range(9):
    (z0,y0),(z1,y1)=fuera[i],fuera[i+1];v0,v1=largo[i],largo[i+1]
    quad(tapa,[(-X,y1,z1),(X,y1,z1),(X,y0,z0),(-X,y0,z0)],'tapa',((0,v1),(1,v1),(1,v0),(0,v0)))
    (z0,y0),(z1,y1)=den[i],den[i+1]
    quad(tapa,[(-I,y0,z0),(I,y0,z0),(I,y1,z1),(-I,y1,z1)],'adentro',((0,v0),(1,v0),(1,v1),(0,v1)))
an=2*Z;al=max(y for _,y in fuera)
for s in (-1,1):
    for lista,xx,r,inv in ((fuera,X,'punta',False),(den,I,'adentro',True)):
        P=[((s*xx),y,z,(1-z/an) if s>0 else z/an,1-y/al) for z,y in lista]
        a_,b_,c_,d_=U[r];P=[(x,y,z,(a_+1+(c_-a_-2)*u)/L,(b_+1+(d_-b_-2)*min(max(v,0),1))/L) for x,y,z,u,v in P]
        for i in range(1,9):
            t=[P[0],P[i],P[i+1]]
            tapa+= t if (s>0)==inv else t[::-1]
    # el canto de abajo, a los costados
    quad(tapa,[(s*I,0,an*.03),(s*X,0,0),(s*X,0,an),(s*I,0,an*.97)][::s],'borde')
quad(tapa,[(-X,0,an),(-I,0,an*.97),(I,0,an*.97),(X,0,an)],'borde');quad(tapa,[(X,0,0),(I,0,an*.03),(-I,0,an*.03),(-X,0,0)],'borde')
# dos costillas y la manija
for s in (-1,1):
    for i in range(1,8):
        (z0,y0),(z1,y1)=fuera[i],fuera[i+1];m=((z0+z1)/2,(y0+y1)/2);k=.014
        n=np.array([-(y1-y0),(z1-z0)]);n=n/np.hypot(*n)*k
        w=.045;x0,x1=s*X*.62-w,s*X*.62+w;q=lambda x,z,y:(x,y,z)
        A,C=(z0+n[0],y0+n[1]),(z1+n[0],y1+n[1])
        quad(tapa,[q(x0,*C),q(x1,*C),q(x1,*A),q(x0,*A)],'celeste')
        quad(tapa,[q(x1,*C),q(x1,z1,y1),q(x1,z0,y0),q(x1,*A)],'celeste');quad(tapa,[q(x0,z1,y1),q(x0,*C),q(x0,*A),q(x0,z0,y0)],'celeste')
caja(tapa,(0,.035,an+.022),(.34,.03,.03),'metal')
for s in (-1,1): caja(tapa,(s*.15,.035,an+.008),(.03,.03,.03),'metal')
# ---- lo que alumbra: una línea finita abajo del borde, y el cierre
yl=Y1-.018;f=(yl-Y0)/(Y1-Y0);zl=b+(Z-b)*f+.004
for s in (-1,1): caja(luz,(s*(X*.5+.05),yl,zl),(X*.84,.012,.008),'blanco')
caja(luz,(0,Y1-.03,Z+.0285),(.11,.012,.004),'blanco')
# ==================== el baúl del principio: una caja de transporte de la misma familia, más chica y sin luces ====================
bc,bt=[],[]
x1,z1,h0,h1=.5,.3,.05,.46
sub=lambda r,u0,v0,u1,v1:((u0,v1),(u1,v1),(u1,v0),(u0,v0))
p1=sub('atras',.0,.06,.66,1);p2=sub('atras',.34,.06,1,1);ld=sub('lado',.05,.05,.95,1)
quad(bc,[(-x1*.96,h0,z1*.95),(x1*.96,h0,z1*.95),(x1,h1,z1),(-x1,h1,z1)],'frente',sub('frente',0,.06,.66,1));quad(bc,[(x1*.96,h0,-z1*.95),(-x1*.96,h0,-z1*.95),(-x1,h1,-z1),(x1,h1,-z1)],'atras',p2)
quad(bc,[(x1*.96,h0,z1*.95),(x1*.96,h0,-z1*.95),(x1,h1,-z1),(x1,h1,z1)],'lado',ld);quad(bc,[(-x1*.96,h0,-z1*.95),(-x1*.96,h0,z1*.95),(-x1,h1,z1),(-x1,h1,-z1)],'lado',ld)
quad(bc,[(-x1*.96,h0,-z1*.95),(x1*.96,h0,-z1*.95),(x1*.96,h0,z1*.95),(-x1*.96,h0,z1*.95)],'oscuro')
i1,k1=x1-.035,z1-.035
quad(bc,[(-x1,h1,z1),(x1,h1,z1),(i1,h1,k1),(-i1,h1,k1)],'borde');quad(bc,[(x1,h1,-z1),(-x1,h1,-z1),(-i1,h1,-k1),(i1,h1,-k1)],'borde');quad(bc,[(x1,h1,z1),(x1,h1,-z1),(i1,h1,-k1),(i1,h1,k1)],'borde');quad(bc,[(-x1,h1,-z1),(-x1,h1,z1),(-i1,h1,k1),(-i1,h1,-k1)],'borde')
g=.065
quad(bc,[(-i1,g,-k1),(i1,g,-k1),(i1,h1,-k1),(-i1,h1,-k1)],'adentro');quad(bc,[(i1,g,k1),(-i1,g,k1),(-i1,h1,k1),(i1,h1,k1)],'adentro');quad(bc,[(i1,g,-k1),(i1,g,k1),(i1,h1,k1),(i1,h1,-k1)],'adentro');quad(bc,[(-i1,g,k1),(-i1,g,-k1),(-i1,h1,-k1),(-i1,h1,k1)],'adentro')
quad(bc,[(-i1,g,k1),(i1,g,k1),(i1,g,-k1),(-i1,g,-k1)],'adentro')
for s in (-1,1):
    for t in (-1,1):
        caja(bc,(s*x1*.985,h1*.53,t*z1*.975),(.06,h1*.92,.06),'metal');caja(bc,(s*x1*.8,.025,t*z1*.72),(.13,.05,.1),'oscuro')
    caja(bc,(s*(x1+.03),.32,0),(.022,.028,.2),'oscuro')
    for t in (-1,1): caja(bc,(s*(x1+.012),.32,t*.09),(.045,.028,.02),'oscuro')
    # los dos cierres
    caja(bc,(s*.24,h1-.045,z1+.012),(.08,.09,.03),'celeste')
pb=[(0,0),(0,.085),(.045,.13),(2*z1-.045,.13),(2*z1,.085),(2*z1,0)]     # [z, y]: chata, con los cantos cortados
vs=[0,.16,.28,.72,.84,1]
for i in range(5):
    (za,ya),(zc,yc)=pb[i],pb[i+1]
    quad(bt,[(-x1,yc,zc),(x1,yc,zc),(x1,ya,za),(-x1,ya,za)],'tapa',((0,vs[i+1]),(1,vs[i+1]),(1,vs[i]),(0,vs[i])))
a_,b_,c_,d_=U['punta']
for s in (-1,1):
    P=[(s*x1,y,z,(a_+1+(c_-a_-2)*((1-z/(2*z1)) if s>0 else z/(2*z1)))/L,(b_+8+(d_-b_-10)*(1-y/.13))/L) for z,y in pb]
    for i in range(1,5):
        t=[P[0],P[i],P[i+1]];bt+= t[::-1] if s>0 else t
quad(bt,[(-x1,0,0),(x1,0,0),(x1,0,2*z1),(-x1,0,2*z1)],'adentro')
for s in (-1,1):
    for t in (.05,2*z1-.05): caja(bt,(s*(x1-.05),.115,t),(.112,.045,.112),'metal')
    caja(bt,(s*.24,.03,2*z1+.012),(.08,.06,.03),'celeste')
caja(bt,(0,.145,z1),(.26,.02,.03),'oscuro')
for s in (-1,1): caja(bt,(s*.12,.132,z1),(.02,.03,.03),'oscuro')
# el logo del gremio (goc.png), adelante y atrás de los dos: acompaña la inclinación de la chapa
def sello(l,y,r,ab,ar,y0,y1,z_):
    z=lambda q: ab+(ar-ab)*(q-y0)/(y1-y0)+.003
    for s in (1,-1): quad(l,[(-r*s,y-r,s*z(y-r)),(r*s,y-r,s*z(y-r)),(r*s,y+r,s*z(y+r)),(-r*s,y+r,s*z(y+r))],z_)
sello(cuerpo,.462,.205,b,Z,Y0,Y1,'goc');sello(bc,.3,.152,z1*.95,z1,h0,h1,'dib')      # en el baúl, que es chico, sin letras
# ==================== la pintura ====================
S=2;R=random.Random(4);im=Image.new('RGB',(L*S,L*S),(230,236,240));d=ImageDraw.Draw(im)
BL,BL2,GR,CE,CE2,AZ,OS,ME=(236,241,244),(222,230,235),(176,190,199),(122,200,232),(86,170,212),(38,84,112),(34,44,54),(120,132,142)
def zona(n,c): a,b,c1,d1=U[n];d.rectangle([a*S,b*S,c1*S-1,d1*S-1],fill=c);return a,b,c1-a,d1-b
def panel(x,y,w,h,c,r=6): d.rounded_rectangle([x*S,y*S,(x+w)*S,(y+h)*S],r*S,fill=c,outline=GR,width=S);d.line([(x+r)*S,(y+1)*S,(x+w-r)*S,(y+1)*S],fill=(250,252,253),width=S)
def tornillo(x,y): d.ellipse([(x-1.6)*S,(y-1.6)*S,(x+1.6)*S,(y+1.6)*S],fill=(150,164,174));d.point((x*S,y*S),fill=OS)
for n in ('frente','atras'):
    x,y,w,h=zona(n,BL2);d.rectangle([x*S,(y+h-30)*S,(x+w)*S,(y+h)*S],fill=CE2);d.rectangle([x*S,(y+h-34)*S,(x+w)*S,(y+h-31)*S],fill=AZ)
    for i in range(3): panel(x+8+i*112,y+18,108,h-60,BL)
    for i in range(3):
        for u in (6,102):
            for v in (6,h-66): tornillo(x+8+i*112+u,y+18+v)
    # rejilla, abajo
    for i in range(16): d.rectangle([(x+18+i*7)*S,(y+h-22)*S,(x+21+i*7)*S,(y+h-9)*S],fill=AZ)
    d.polygon([((x+w-90+q)*S,(y+h-v)*S) for q,v in ((0,8),(16,24),(26,24),(10,8))],fill=BL);d.polygon([((x+w-68+q)*S,(y+h-v)*S) for q,v in ((0,8),(16,24),(26,24),(10,8))],fill=BL);d.polygon([((x+w-46+q)*S,(y+h-v)*S) for q,v in ((0,8),(16,24),(26,24),(10,8))],fill=BL)
x,y,w,h=U['frente'][0],U['frente'][1],348,168
for i,q in enumerate((44,34,52)): d.rectangle([(x+248)*S,(y+44+i*9)*S,(x+248+q)*S,(y+48+i*9)*S],fill=GR if i else CE2)
d.rounded_rectangle([(x+248)*S,(y+78)*S,(x+314)*S,(y+100)*S],3*S,fill=OS)
for i in range(7): d.rectangle([(x+253+i*8)*S,(y+94-3-i*1.6)*S,(x+258+i*8)*S,(y+95)*S],fill=CE)
x,y,w,h=zona('lado',BL2);d.rectangle([x*S,(y+h-24)*S,(x+w)*S,(y+h)*S],fill=CE2);d.rectangle([x*S,(y+h-27)*S,(x+w)*S,(y+h-25)*S],fill=AZ);panel(x+12,y+14,w-24,h-48,BL)
for u in (18,w-18):
    for v in (20,h-40): tornillo(x+u,y+v)
d.rectangle([(x+34)*S,(y+34)*S,(x+w-34)*S,(y+52)*S],fill=GR)
x,y,w,h=zona('tapa',BL)
for i in range(1,4): d.line([x*S,(y+h*i/4)*S,(x+w)*S,(y+h*i/4)*S],fill=GR,width=S)
for u in (0,w-14): d.rectangle([(x+u)*S,y*S,(x+u+14)*S,(y+h)*S],fill=CE)
d.rounded_rectangle([(x+116)*S,(y+48)*S,(x+232)*S,(y+124)*S],8*S,fill=BL2,outline=GR,width=S)
for i in range(5): d.rounded_rectangle([(x+128)*S,(y+60+i*11)*S,(x+220)*S,(y+64+i*11)*S],2*S,fill=(196,208,216))
for u in (24,w-24):
    for v in (10,h/2,h-10): tornillo(x+u,y+v)
x,y,w,h=zona('punta',BL);d.rectangle([x*S,(y+h-12)*S,(x+w)*S,(y+h)*S],fill=CE)
for i in range(7): d.rounded_rectangle([(x+45+i*11)*S,(y+18)*S,(x+50+i*11)*S,(y+40)*S],2*S,fill=GR)
x,y,w,h=zona('adentro',(150,170,182))
for i in range(0,w,18): d.rectangle([(x+i)*S,y*S,(x+i+2)*S,(y+h)*S],fill=(132,152,165));d.rectangle([(x+i+3)*S,y*S,(x+i+4)*S,(y+h)*S],fill=(168,187,198))
zona('borde',CE2);x,y,w,h=U['borde'][0],U['borde'][1],162,18;d.line([x*S,(y+2)*S,(x+w)*S,(y+2)*S],fill=CE,width=2*S);d.line([x*S,(y+h-3)*S,(x+w)*S,(y+h-3)*S],fill=AZ,width=2*S)
for n,c in (('oscuro',OS),('celeste',CE),('blanco',(255,255,255)),('metal',ME)): zona(n,c)
x,y,w,h=U['celeste'][0],U['celeste'][1],48,46;d.line([(x+4)*S,y*S,(x+4)*S,(y+h)*S],fill=CE2,width=2*S);d.line([(x+w-5)*S,y*S,(x+w-5)*S,(y+h)*S],fill=CE2,width=2*S)
a_,b_,c_,d_=zona('goc',BL)[:2]+(218,218);lo=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'goc.png'));f=Image.new('RGB',(512,512),BL);f.paste(lo,(0,0),lo);f=f.filter(ImageFilter.MinFilter(5)).resize((210,210),Image.LANCZOS);im.paste(f,(a_*S+4,b_*S+4))
a_,b_,c_,d_=zona('dib',BL)[:2]+(98,98);lo=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'goc-dibujo.png'));f=Image.new('RGB',(512,512),BL);f.paste(lo,(0,0),lo);im.paste(f.filter(ImageFilter.MinFilter(9)).resize((94,94),Image.LANCZOS),(a_*S+2,b_*S+2))
im=im.resize((L,L),Image.LANCZOS)
# un uso leve: grano, chorreaduras y bordes gastados, para que no parezca de plástico
A=np.asarray(im).astype(float);r=np.random.default_rng(3);g=r.normal(0,1,(L,L));gr=np.asarray(Image.fromarray(((r.random((32,32)))*255).astype('uint8')).resize((L,L),Image.BICUBIC)).astype(float)/255-.5
A+=(g*2.6+gr*13)[...,None]
ch=np.zeros((L,L))
for _ in range(90):
    n=R.choice(['frente','atras','lado']);a_,b_,c_,d_=U[n];x=R.randrange(a_+3,c_-3);y=R.randrange(b_+4,d_-30);q=R.randrange(8,30);ch[y:min(d_-2,y+q),x]+=np.linspace(R.uniform(5,17),0,min(d_-2,y+q)-y)
A-=ch[...,None]*np.array([.75,.9,1.05])
for _ in range(120):
    n=R.choice(['frente','atras','lado','tapa','borde','celeste']);a_,b_,c_,d_=U[n];x,y=R.randrange(a_,c_-3),R.choice([b_+R.randrange(0,3),d_-1-R.randrange(0,4),R.randrange(b_,d_)]);A[y:y+1,x:x+R.randrange(1,4)]=(128,140,150)
im=Image.fromarray(np.clip(A,0,255).astype('uint8'));q=io.BytesIO();im.save(q,'WEBP',quality=84)
def b64(l):
    u=np.array(l,float);u[:,:3]*=10000;u[:,3:]*=30000;return base64.b64encode(np.clip(np.round(u),-32767,32767).astype('<i2').tobytes()).decode()
AQ=os.path.dirname(os.path.abspath(__file__))
# un color por triángulo, para verlo mientras se lo pone desde Construir
px=np.asarray(im).astype(float)
def tonos(l): return base64.b64encode(bytes(int(c) for i in range(0,len(l),3) for c in np.mean([px[int(sum(k*l[i+j][4] for j,k in enumerate(w))*L)%L,int(sum(k*l[i+j][3] for j,k in enumerate(w))*L)%L] for w in ((.6,.2,.2),(.2,.6,.2),(.2,.2,.6),(.34,.33,.33))],0))).decode()
json.dump({'c':{'cuerpo':tonos(cuerpo[:-12])+base64.b64encode(bytes(BL)*4).decode(),'tapa':tonos(tapa)},'im':'data:image/webp;base64,'+base64.b64encode(q.getvalue()).decode(),'t':{'cuerpo':b64(cuerpo),'tapa':b64(tapa),'luz':b64(luz),'baul':b64(bc),'baultapa':b64(bt)}},open(AQ+'/contenedor.json','w'))
im.save('/tmp/contenedor.png');print({n:len(l)//3 for n,l in (('cuerpo',cuerpo),('tapa',tapa),('luz',luz))},os.path.getsize(AQ+'/contenedor.json')//1024,'KB','bisagra',round(zb,4),round(yb,4),'medidas',round(2*W,2),round(yb+al,2),round(2*B,2))
