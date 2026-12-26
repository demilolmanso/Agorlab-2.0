# Arma barco.json: el barquito pesquero. El modelo es nuestro, hecho acá. El logo sale de goc.png.
# python3 barco.py   (necesita: pip install pillow numpy)
# El cero es la línea del agua, en el medio. La proa va para +z y el piso está a DECK
import json,base64,io,os,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
AQ=os.path.dirname(os.path.abspath(__file__))
DECK=.6
U_=2000                                            # la red llega a 16 metros
L=1024
U={'banda':(0,0,1024,250),'piso':(0,252,512,508),'blanco':(516,252,640,376),'celeste':(644,252,768,376),'oscuro':(772,252,896,376),'gris':(900,252,1024,376),
   'madera':(516,380,640,504),'goma':(644,380,768,504),'metal':(772,380,896,504),'techo':(900,380,1024,504),'goc':(0,512,384,896),'tablero':(388,512,644,640),'naranja':(648,512,712,576),'red':(716,512,972,768),'negro':(648,580,712,644),'interior':(388,644,712,768),'fondo':(388,772,700,896),'lona':(716,772,972,896)}
def uvde(r,u,v):
    a,b,c,d=U[r];return (a+1+(c-a-2)*u)/L,(b+1+(d-b-2)*v)/L
def tri(l,ps,r,uvs):
    for P,(u,v) in zip(ps,uvs): l.append((*P,*uvde(r,u,v)))
def quad(l,p,r,uv=((0,1),(1,1),(1,0),(0,0))):      # vistos de afuera, desde abajo a la izquierda y para la derecha
    tri(l,[p[0],p[1],p[2]],r,[uv[0],uv[1],uv[2]]);tri(l,[p[0],p[2],p[3]],r,[uv[0],uv[2],uv[3]])
def caja(l,c,m,r,ry=0,rx=0):
    x,y,z=c;a,b,d=(q/2 for q in m)
    def P(i,j,k):
        X,Y,Z=i*a,j*b,k*d
        Y,Z=Y*math.cos(rx)-Z*math.sin(rx),Y*math.sin(rx)+Z*math.cos(rx)
        X,Z=X*math.cos(ry)+Z*math.sin(ry),-X*math.sin(ry)+Z*math.cos(ry)
        return (x+X,y+Y,z+Z)
    for f in ([(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)],[(1,-1,-1),(-1,-1,-1),(-1,1,-1),(1,1,-1)],[(1,-1,1),(1,-1,-1),(1,1,-1),(1,1,1)],[(-1,-1,-1),(-1,-1,1),(-1,1,1),(-1,1,-1)],[(-1,1,1),(1,1,1),(1,1,-1),(-1,1,-1)],[(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)]): quad(l,[P(*q) for q in f],r)
def palo(l,a,b,r,R,n=6):
    a,b=np.array(a,float),np.array(b,float);d=b-a;d/=np.linalg.norm(d);u=np.cross(d,(0,1,0) if abs(d[1])<.9 else (1,0,0));u/=np.linalg.norm(u);v=np.cross(d,u)
    P=[u*math.cos(2*math.pi*i/n)*R+v*math.sin(2*math.pi*i/n)*R for i in range(n)]
    for i in range(n):
        p,q=P[i],P[(i+1)%n];quad(l,[tuple(a+q),tuple(a+p),tuple(b+p),tuple(b+q)],r)
    for i in range(1,n-1):
        tri(l,[tuple(b+P[0]),tuple(b+P[i+1]),tuple(b+P[i])],r,[(0,0),(1,0),(1,1)]);tri(l,[tuple(a+P[0]),tuple(a+P[i]),tuple(a+P[i+1])],r,[(0,0),(1,0),(1,1)])
# ==================== el casco: secciones de popa a proa ====================
# z, medio ancho arriba, medio ancho en el pantoque, alto de la borda, alto del pantoque, hondo de la quilla
S=[(-3.5,1.22,1.08,1.12,-.02,-.36),(-2.4,1.3,1.16,1.12,-.05,-.42),(-1,1.34,1.18,1.13,-.06,-.46),(.4,1.33,1.12,1.16,-.04,-.48),(1.5,1.22,.94,1.23,.02,-.47),(2.4,.98,.64,1.33,.12,-.42),(3.1,.66,.33,1.43,.26,-.3),(3.6,.34,.12,1.52,.42,-.1),(3.95,.05,.02,1.6,.62,.3)]
casco,tapa,rueda,motor,montones=[],[],[],[],[]
z0,z1=S[0][0],S[-1][0];uz=lambda z:(z-z0)/(z1-z0)
vb=lambda y:min(1,max(0,(1.62-y)/2.12))           # de alto a renglón de la pintura de la banda
G=.09                                              # el grueso de la borda
for A,B in zip(S,S[1:]):
    for s in (1,-1):
        def P(q,k):
            z,w,c,h,hc,q_=q
            return {'t':(s*w,h,z),'m':(s*(c+(w-c)*.55),hc+(h-hc)*.5,z),'c':(s*c,hc,z),'k':(0,q_,z),'i':(s*max(w-G,.0),h,z),'d':(s*max(c+(w-c)*(DECK-hc)/(h-hc)-G,0),DECK,z)}[k]
        def cara(k1,k2,r,f=None):                  # k1 abajo, k2 arriba
            p=[P(A,k1),P(B,k1),P(B,k2),P(A,k2)];uv=[(uz(A[0]) if s<0 else 1-uz(A[0]),vb(p[0][1])),(uz(B[0]) if s<0 else 1-uz(B[0]),vb(p[1][1])),(uz(B[0]) if s<0 else 1-uz(B[0]),vb(p[2][1])),(uz(A[0]) if s<0 else 1-uz(A[0]),vb(p[3][1]))]
            if f: uv=f(p)
            if s>0: p,uv=[p[1],p[0],p[3],p[2]],[uv[1],uv[0],uv[3],uv[2]]
            quad(casco,p,r,uv)
        cara('c','m','banda');cara('m','t','banda');cara('k','c','banda')
        # el canto de la borda, y por adentro
        p=[P(A,'t'),P(B,'t'),P(B,'i'),P(A,'i')];p=p if s<0 else [p[1],p[0],p[3],p[2]];quad(casco,p,'celeste')
        if B[0]<3.7:
            p=[P(B,'d'),P(A,'d'),P(A,'i'),P(B,'i')];p=p if s<0 else [p[1],p[0],p[3],p[2]];quad(casco,p,'interior',((uz(B[0]),1),(uz(A[0]),1),(uz(A[0]),0),(uz(B[0]),0)) if s<0 else ((uz(A[0]),1),(uz(B[0]),1),(uz(B[0]),0),(uz(A[0]),0)))
# el piso, de tramo en tramo
def ancho(z):
    for A,B in zip(S,S[1:]):
        if A[0]<=z<=B[0]:
            k=(z-A[0])/(B[0]-A[0]);w,c,h,hc=(A[i]+(B[i]-A[i])*k for i in (1,2,3,4));return max(c+(w-c)*(DECK-hc)/(h-hc)-G,0)
ZS=[-3.42,-2.4,-1.45,-.45,.4,1.5,2.4,3.1,3.6]
BO=(-.55,.55,-1.45,-.45)                           # la boca de la bodega: x0, x1, z0, z1
piso=lambda ps: quad(casco,ps,'piso',tuple((uz(p[2]),.5+p[0]/2.8) for p in ps))
for a,b in zip(ZS,ZS[1:]):
    wa,wb=ancho(a),ancho(b)
    if a==BO[2]:
        piso([(-wa,DECK,a),(-wb,DECK,b),(BO[0],DECK,b),(BO[0],DECK,a)]);piso([(BO[1],DECK,a),(BO[1],DECK,b),(wb,DECK,b),(wa,DECK,a)])
    else: piso([(-wa,DECK,a),(-wb,DECK,b),(wb,DECK,b),(wa,DECK,a)])
# la bodega: un pozo con brocal
x0,x1,a,b=BO;f=-.12
quad(casco,[(x0,f,a),(x0,f,b),(x1,f,b),(x1,f,a)],'fondo')
for p in ([(x1,f,a),(x0,f,a),(x0,DECK+.1,a),(x1,DECK+.1,a)][::-1][2:]+[(x1,f,a),(x0,f,a)][:0],): pass
quad(casco,[(x0,f,a),(x1,f,a),(x1,DECK+.1,a),(x0,DECK+.1,a)],'fondo');quad(casco,[(x1,f,b),(x0,f,b),(x0,DECK+.1,b),(x1,DECK+.1,b)],'fondo')
quad(casco,[(x0,f,b),(x0,f,a),(x0,DECK+.1,a),(x0,DECK+.1,b)],'fondo');quad(casco,[(x1,f,a),(x1,f,b),(x1,DECK+.1,b),(x1,DECK+.1,a)],'fondo')
for z in (a-.03,b+.03): caja(casco,(0,DECK+.05,z),(x1-x0+.12,.11,.06),'celeste')
for x in (x0-.03,x1+.03): caja(casco,(x,DECK+.05,(a+b)/2),(.06,.11,b-a),'celeste')
# el espejo de popa
z,w,c,h,hc,q=S[0]
quad(casco,[(c,hc,z),(-c,hc,z),(-w,h,z),(w,h,z)],'blanco');tri(casco,[(0,q,z),(-c,hc,z),(c,hc,z)],'oscuro',[(0,0),(1,0),(1,1)])
di=ancho(-3.5);quad(casco,[(-di,DECK,z+G),(di,DECK,z+G),(w-G,h,z+G),(-w+G,h,z+G)],'interior');quad(casco,[(w,h,z),(-w,h,z),(-w+G,h,z+G),(w-G,h,z+G)],'celeste')
# la proa por adentro: una tapa a la altura de la borda, para apoyar el ancla
quad(casco,[(-.36,1.4,2.95),(-.0,1.55,3.86),(.0,1.55,3.86),(.36,1.4,2.95)][0:1]+[(-.02,1.55,3.86),(.02,1.55,3.86),(.36,1.4,2.95)],'blanco')
quad(casco,[(.55,DECK,2.95),(-.55,DECK,2.95),(-.62,1.41,2.95),(.62,1.41,2.95)],'interior')
# la cucheta: el cajón, el colchón, la almohada, una frazada, y la capota de lona que tapa la cabeza
def losa(x0,x1,y0,y1,a,b,r,x2=None):               # más angosta para la proa si se dice x2
    w=x1 if x2 is None else x2
    P=lambda s,y,z:(s*(x1 if z==a else w),y,z)
    quad(casco,[P(-1,y1,b),P(1,y1,b),P(1,y1,a),P(-1,y1,a)][::-1],r);quad(casco,[P(1,y0,a),P(-1,y0,a),P(-1,y1,a),P(1,y1,a)],r)
    quad(casco,[P(-1,y0,b),P(1,y0,b),P(1,y1,b),P(-1,y1,b)],r)
    for s in (1,-1):
        p=[P(s,y0,b),P(s,y0,a),P(s,y1,a),P(s,y1,b)];quad(casco,p if s>0 else [p[1],p[0],p[3],p[2]],r)
losa(0,.62,DECK,DECK+.16,1.08,2.93,'madera',.5);losa(0,.58,DECK+.16,DECK+.29,1.11,2.9,'blanco',.46)
losa(0,.6,DECK+.165,DECK+.315,1.1,2.2,'lona',.53)
for s in (-1,1): caja(casco,(s*.235,DECK+.34,2.6),(.4,.1,.3),'blanco')
AR=[(math.cos(a)*.74,.62+math.sin(a)*.62) for a in np.linspace(0,math.pi,9)]
ZT=(2.15,2.95)
for i in range(8):
    (x0,y0),(x1,y1)=AR[i],AR[i+1];p=[(x0,DECK+y0,ZT[1]),(x0,DECK+y0,ZT[0]),(x1,DECK+y1,ZT[0]),(x1,DECK+y1,ZT[1])]
    n_=[(q[0]*.975,DECK+(q[1]-DECK)*.982,q[2]) for q in p]
    quad(casco,p[::-1],'lona');quad(casco,n_,'interior')
    palo(casco,(x0,DECK+y0,ZT[0]),(x1,DECK+y1,ZT[0]),'metal',.018,4)
    tri(casco,[(0,DECK+.62,ZT[1]),(x0,DECK+y0,ZT[1]),(x1,DECK+y1,ZT[1])],'lona',[(0,0),(1,0),(1,1)]);tri(casco,[(0,DECK+.62,ZT[1]-.01),(x1,DECK+y1,ZT[1]-.01),(x0,DECK+y0,ZT[1]-.01)],'interior',[(0,0),(1,0),(1,1)])
for s in (-1,1): palo(casco,(s*.74,DECK,ZT[0]),(s*.74,DECK+.62,ZT[0]),'metal',.018,4)
# defensas de goma y cornamusas
for s in (-1,1):
    for z in (-2.9,-1.1,1.55): palo(casco,(s*(1.4 if z<1.2 else 1.3),.98,z),(s*(1.36 if z<1.2 else 1.2),.48,z),'goma',.075,7)
    for z in (-3,2.1): caja(casco,(s*(1.2 if z<0 else 1.0),S[0][3]+(.06 if z<0 else .2),z),(.05,.06,.24),'metal')
# ==================== la timonera ====================
CZ=.95                                             # el frente
for s in (-1,1):
    caja(casco,(s*.78,DECK+.45,CZ-.45),(.07,.9,1.0),'blanco')
    caja(casco,(s*.78,DECK+.93,CZ-.45),(.09,.05,1.04),'celeste')
    palo(casco,(s*.78,DECK+.9,CZ),(s*.74,DECK+1.98,CZ-.16),'blanco',.035);palo(casco,(s*.78,DECK+.9,CZ-.92),(s*.74,DECK+1.98,CZ-.92),'blanco',.035)
caja(casco,(0,DECK+.5,CZ),(1.62,1.0,.08),'blanco');caja(casco,(0,DECK+1.02,CZ),(1.66,.05,.12),'celeste')
palo(casco,(0,DECK+1,CZ),(0,DECK+1.98,CZ-.16),'blanco',.022)
# el tablero, inclinado
quad(casco,[(-.74,DECK+.86,CZ-.34),(.74,DECK+.86,CZ-.34),(.74,DECK+1.0,CZ-.04),(-.74,DECK+1.0,CZ-.04)][::-1],'tablero',((1,0),(0,0),(0,1),(1,1)))
quad(casco,[(.74,DECK+.0,CZ-.3),(-.74,DECK+.0,CZ-.3),(-.74,DECK+.86,CZ-.34),(.74,DECK+.86,CZ-.34)],'blanco')
caja(casco,(.5,DECK+1.02,CZ-.24),(.05,.16,.05),'metal',rx=.3);caja(casco,(.5,DECK+1.12,CZ-.26),(.09,.05,.05),'negro')
# el techo
caja(casco,(0,DECK+2.02,CZ-.6),(1.9,.08,1.5),'techo');caja(casco,(0,DECK+1.985,CZ-.6),(1.94,.03,1.54),'celeste')
# la antena y el farol van adelante, y dos rieles: ahí se apoyan los paneles
palo(casco,(.88,DECK+2.05,CZ+.06),(.88,DECK+2.95,CZ-.02),'metal',.014,5);caja(casco,(-.35,DECK+2.1,CZ+.05),(.3,.1,.08),'metal')
for z in (-.1,.66): caja(casco,(0,DECK+2.075,z),(1.78,.03,.05),'metal')
# ==================== la popa: el arco y el rodillo de la red ====================
for s in (-1,1): palo(casco,(s*.98,DECK,-3.0),(s*.9,DECK+1.75,-3.2),'metal',.04);palo(casco,(s*.98,DECK,-2.3),(s*.92,DECK+1.35,-3.13),'metal',.028)
palo(casco,(-.92,DECK+1.75,-3.2),(.92,DECK+1.75,-3.2),'metal',.04)
palo(casco,(-.95,1.2,-3.44),(.95,1.2,-3.44),'metal',.07,9)
for s in (-1,1): caja(casco,(s*.98,1.16,-3.44),(.05,.2,.16),'oscuro')
# la plaqueta del mini molino
caja(casco,(-.9,DECK+1.785,-3.2),(.22,.025,.22),'metal')
# donde cuelga el motor
caja(casco,(0,.86,-3.56),(.3,.5,.14),'oscuro');caja(casco,(0,.98,-3.66),(.22,.1,.16),'metal')
# la escalerita, para subir desde el agua
for s in (-1,1): palo(casco,(.78+s*.2,1.16,-3.52),(.78+s*.2,-.55,-3.62),'metal',.022)
for i in range(6): palo(casco,(.58,.95-i*.28,-3.53-i*.015),(.98,.95-i*.28,-3.53-i*.015),'metal',.02,5)
# cajones de pescado apilados
for i in range(2): caja(casco,(.93,DECK+.12+i*.2,.0),(.34,.19,.52),('naranja','celeste')[i])
# el cajón de las baterías, contra la banda de estribor: diez lugares, con el cable que va al motor
bx0,bx1,bz0,bz1=-1.14,-.66,-2.13,-.09
caja(casco,((bx0+bx1)/2,DECK+.02,(bz0+bz1)/2),(bx1-bx0,.04,bz1-bz0),'negro')
for x in (bx0+.01,bx1-.01): caja(casco,(x,DECK+.11,(bz0+bz1)/2),(.024,.22,bz1-bz0),'celeste')
for z in (bz0+.01,bz1-.01): caja(casco,((bx0+bx1)/2,DECK+.11,z),(bx1-bx0,.22,.024),'celeste')
for i in range(1,10): caja(casco,((bx0+bx1)/2,DECK+.09,-2.01-.099+.198*i),(bx1-bx0-.03,.1,.012),'gris')
cb=[(-1.1,DECK+.1,-2.13),(-1.1,DECK+.05,-2.35),(-1.08,DECK+.05,-3.3),(-.5,DECK+.05,-3.36),(-.14,DECK+.1,-3.38),(-.12,1.1,-3.48),(-.08,1.06,-3.7)]
for a,b in zip(cb,cb[1:]): palo(casco,a,b,'negro',.02,5)
# el reloj de la carga, parado arriba del tablero
caja(casco,(-.42,DECK+1.07,CZ-.19),(.36,.12,.05),'negro');caja(casco,(-.42,DECK+1.0,CZ-.17),(.06,.06,.04),'metal')
# el logo, adelante en las dos bandas y en el techo de la timonera no: una calcomanía de cada lado
def calco(s,z,y,r,n=28):
    for i in range(n):
        A,B=(i/n*2*math.pi,(i+1)/n*2*math.pi);ps=[];uv=[]
        for q,k in ((0,0),(A,1),(B,1)):
            dx,dy=math.cos(q)*r*k,math.sin(q)*r*k;zz=z-s*dx;yy=y+dy
            for P,Q in zip(S,S[1:]):
                if P[0]<=zz<=Q[0]:
                    t=(zz-P[0])/(Q[0]-P[0]);w,c,h,hc=(P[j]+(Q[j]-P[j])*t for j in (1,2,3,4));m=(yy-hc)/(h-hc);x=c+(w-c)*(m*1.1 if m<.5 else .55+(m-.5)*.9);break
            ps.append((s*(x+.012),yy,zz));uv.append((.5+dx/r*.495,.5-dy/r*.495))
        tri(casco,ps,'goc',uv)
for s in (1,-1): calco(s,.3,.62,.4)
# ==================== lo que se mueve ====================
# la tapa de la bodega: la bisagra en el cero, abre para proa
caja(tapa,(0,.03,-.53),(1.2,.06,1.1),'blanco');caja(tapa,(0,.065,-.53),(1.06,.012,.96),'gris');caja(tapa,(0,.09,-.96),(.3,.03,.03),'metal')
for s in (-1,1): caja(tapa,(s*.13,.075,-.96),(.03,.04,.03),'metal')
# el timón, parado en el cero mirando a popa
R=.19
for i in range(12):
    a,b=(k*math.pi/6 for k in (i,i+1));palo(rueda,(math.cos(a)*R,math.sin(a)*R,0),(math.cos(b)*R,math.sin(b)*R,0),'negro',.018,5)
for i in range(3): a=i*2*math.pi/3+.5;palo(rueda,(0,0,0),(math.cos(a)*R,math.sin(a)*R,0),'metal',.012,4)
caja(rueda,(0,0,-.01),(.07,.07,.04),'celeste')
# el motor fuera de borda: el cero es donde gira
caja(motor,(0,.38,-.2),(.36,.42,.5),'gris');caja(motor,(0,.6,-.2),(.32,.05,.44),'celeste');caja(motor,(0,-.36,-.18),(.13,1.1,.22),'oscuro');caja(motor,(0,-.86,-.24),(.3,.03,.42),'oscuro');caja(motor,(0,-1.02,-.16),(.12,.14,.4),'oscuro')
for i in range(3): a=i*2.094;caja(motor,(math.cos(a)*.09,-1.02+math.sin(a)*.09,-.38),(.12,.12,.025),'metal')
# la red a bordo: un montón, con sus boyas
random.seed(5)
N=10
def m_(i,j):
    r=[0,.36,.62,.8][i];h=[.42,.34,.17,.0][i];q=random.Random(i*50+j%N);a=j/N*2*math.pi
    return (math.cos(a)*r*(1+q.uniform(-.12,.12)),h+(q.uniform(-.05,.05) if 0<i<3 else 0),math.sin(a)*r*.62*(1+q.uniform(-.12,.12)))
for i in range(3):
    for j in range(N):
        p=[m_(i+1,j+1),m_(i+1,j),m_(i,j),m_(i,j+1)];quad(montones,p,'red',((( j+1)/N,(i+1)/3),(j/N,(i+1)/3),(j/N,i/3),((j+1)/N,i/3)))
for j in range(7): a=j*.95;r=.3+.07*(j%4);caja(montones,(math.cos(a)*r*1.3,.36-.25*(r-.3)*2,math.sin(a)*r*.8),(.13,.1,.1),'naranja',a)
# la red abierta en el agua. El cero es abajo del arco de popa, a la altura del agua: la hilera de boyas y la bolsa que cuelga
AL=0.;redA=[]
borde=[(math.sin(a)*2.6,-AL,-9.5-math.cos(a)*5.5) for a in np.linspace(-1.57,1.57,17)]
borde=[(-2.6,-AL,-7)]+borde+[(2.6,-AL,-7)]
for i,(p,q) in enumerate(zip(borde,borde[1:])):
    palo(redA,p,q,'red',.02,4)
    hondo=lambda P: (P[0]*.62,P[1]-1.5,P[2]+(-1.1 if P[2]<-9 else -.4))
    A_=[p,q,hondo(q),hondo(p)];uv=((i/9,0),(min(1,(i+1)/9),0),(min(1,(i+1)/9),1),(i/9,1));uv=tuple((u%1 if u%1 or not u else 1,v) for u,v in uv)
    quad(redA,A_,'red',uv);quad(redA,A_[::-1],'red',uv[::-1])
    caja(redA,(p[0],p[1]+.03,p[2]),(.17,.15,.17),'naranja',i*.7)
caja(redA,(0,-AL+.09,-15.2),(.34,.3,.34),'naranja',.6)
# un metro de red recogida, como sale y como vuelve: un rollo flojo, con su boya. Y un metro de soga. A lo largo de z, con el cero en el medio
tramo,soga=[],[]
random.seed(11)
AN=[[(math.cos(k/7*2*math.pi)*(.2+random.uniform(-.05,.06)),math.sin(k/7*2*math.pi)*(.12+random.uniform(-.03,.04))) for k in range(7)] for _ in range(4)]
AN.append(AN[0])
for a in range(4):
    for k in range(7):
        z0_,z1_=-.54+a*.27,-.54+(a+1)*.27;P=lambda an,k,z:(AN[an][k%7][0],AN[an][k%7][1],z)
        quad(tramo,[P(a,k,z0_),P(a,k+1,z0_),P(a+1,k+1,z1_),P(a+1,k,z1_)][::-1],'red',((k/7,1),((k+1)/7,1),((k+1)/7,0),(k/7,0)))
caja(tramo,(.13,.12,.1),(.16,.14,.16),'naranja',.5);caja(tramo,(-.15,.06,-.32),(.13,.12,.13),'naranja',1.1)
palo(soga,(0,0,-.53),(0,0,.53),'red',.022,5)
# ==================== la pintura ====================
random.seed(3);np.random.seed(3)
im=Image.new('RGB',(L,L),(120,124,128));d=ImageDraw.Draw(im)
BL,CE,CE2,NE,GR=(233,236,236),(62,170,235),(44,128,190),(28,34,42),(176,184,190)
Z=lambda r,c:(d.rectangle([U[r][0],U[r][1],U[r][2]-1,U[r][3]-1],fill=c),U[r])[1]
x,y,X,Y=Z('banda',BL);fil=lambda h:y+int((Y-y)*vb(h))
d.rectangle([x,fil(1.02),X,fil(.84)],fill=CE);d.rectangle([x,fil(.81),X,fil(.78)],fill=NE);d.rectangle([x,fil(.1),X,Y],fill=(32,62,92));d.rectangle([x,fil(.17),X,fil(.1)],fill=NE)
for i in range(1,9): d.line([x+i*114,fil(1.6),x+i*114,fil(.1)],fill=(214,219,220))
x,y,X,Y=Z('piso',(150,158,162))
for i in range(0,Y-y,16): d.line([x,y+i,X,y+i],fill=(118,126,131))
for i in range(0,X-x,8):
    for j in range(4,Y-y,16): d.point([(x+i+(j//16%2)*4,y+j+4)],fill=(182,188,190))
for r,c in (('blanco',BL),('celeste',CE),('oscuro',(46,56,66)),('gris',(92,100,108)),('madera',(150,112,74)),('goma',(34,36,40)),('metal',(150,158,164)),('techo',(240,242,242)),('naranja',(236,108,38)),('negro',(24,26,30)),('interior',(206,213,215)),('fondo',(170,182,188)),('lona',(38,108,158))): Z(r,c)
x,y,X,Y=U['interior']
for i in range(1,8): d.line([x+i*40,y,x+i*40,Y],fill=(180,188,191))
d.rectangle([x,Y-14,X,Y],fill=(160,168,172))
x,y,X,Y=Z('tablero',(52,60,68));d.rectangle([x+20,y+18,x+104,y+84],fill=(18,40,54));d.line([x+28,y+66,x+50,y+48,x+70,y+60,x+96,y+34],fill=(90,220,255),width=3);d.ellipse([x+128,y+22,x+166,y+60],fill=(226,230,230));d.line([x+147,y+41,x+158,y+30],fill=(200,40,30),width=3);d.ellipse([x+176,y+22,x+214,y+60],fill=(226,230,230));d.line([x+195,y+41,x+186,y+28],fill=(200,40,30),width=3)
for i in range(5): d.rectangle([x+130+i*20,y+80,x+140+i*20,y+94],fill=[(220,70,40),(70,200,110),(230,200,60),BL,BL][i])
x,y,X,Y=U['red'];re=Image.new('RGB',(X-x,Y-y),(38,74,66));dr=ImageDraw.Draw(re)
for i in range(-300,560,16): dr.line([i,0,i+256,Y-y],fill=(96,148,126),width=2);dr.line([i+256,0,i,Y-y],fill=(70,118,100),width=2)
im.paste(re,(x,y))
x,y,X,Y=Z('goc',BL);lo=Image.open(AQ+'/goc.png').resize((376,376),Image.LANCZOS);f=Image.new('RGB',(376,376),BL);f.paste(lo,(0,0),lo);f=f.filter(ImageFilter.MinFilter(5)).resize((150,150),Image.LANCZOS).resize((376,376),Image.BICUBIC);im.paste(f,(x+4,y+4))
# uso: manchas suaves, chorreaduras y grano
A=np.asarray(im).astype(float);m=np.random.rand(20,20);m=np.asarray(Image.fromarray((m*255).astype('uint8')).resize((L,L),Image.BICUBIC)).astype(float)/255
A*=(.94+.1*m)[...,None];A+=np.random.normal(0,2.4,(L,L,1));x,y,X,Y=U['banda']
for i in range(46):
    q=random.randrange(X);h=random.randrange(20,90);k=fil(.78) if random.random()<.5 else fil(1.45);yy=np.arange(h);A[k:k+h,q:q+2]-=(18*(1-yy/h))[:,None,None]*np.array([.6,1,1.4])
im=Image.fromarray(np.clip(A,0,255).astype('uint8')).resize((512,512),Image.LANCZOS)
b=io.BytesIO();im.save(b,'WEBP',quality=86)
px=np.asarray(im).astype(float)
def bin_(l):
    a=np.array(l);return base64.b64encode(np.concatenate([np.round(a[:,:3]*U_),np.round(a[:,3:]*30000)],1).astype('<i2').tobytes()).decode()
def tonos(l):
    o=bytearray()
    for i in range(0,len(l),3):
        u=sum(p[3] for p in l[i:i+3])/3*512;v=sum(p[4] for p in l[i:i+3])/3*512;o+=bytes(int(q) for q in px[min(511,int(v)),min(511,int(u))])
    return base64.b64encode(o).decode()
# la foto de la Tienda: de tres cuartos, desde adelante
def foto():
    W,H=960,720;o=Image.new('RGBA',(W,H),(0,0,0,0));z=np.full((H,W),-1e9);buf=np.zeros((H,W,4));tx=np.asarray(im).astype(float)
    ry,rx=math.radians(-52),math.radians(24);cy,sy,cx,sx=math.cos(ry),math.sin(ry),math.cos(rx),math.sin(rx)
    def R(p):
        x,y,q=p[0],p[1]-.9,p[2];x,q=x*cy+q*sy,-x*sy+q*cy;y,q=y*cx-q*sx,y*sx+q*cx;return np.array([x,y,q])
    L_=np.array([.35,.8,.5]);L_/=np.linalg.norm(L_)
    todo=[(p[:3],p[3:]) for p in casco]
    for l,(X,Y,Z_) in ((tapa,(0,.7,-.42)),(rueda,(0,1.55,.52)),(motor,(0,.72,-3.72)),(montones,(0,.6,-2.62))): todo+=[((p[0]+X,p[1]+Y,p[2]+Z_),p[3:]) for p in l]
    for i in range(0,len(todo),3):
        P=[R(q[0]) for q in todo[i:i+3]];S_=[(W/2+p[0]*118,H/2-p[1]*118) for p in P];n=np.cross(P[1]-P[0],P[2]-P[0]);k=np.linalg.norm(n)
        if k<1e-9 or n[2]<=0: continue
        lu=.62+.45*max(0,float(np.dot(n/k,L_)));(x0,y0),(x1,y1),(x2,y2)=S_;D=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        a,b=int(max(0,min(x0,x1,x2))),int(min(W-1,max(x0,x1,x2)))+1;c,d_=int(max(0,min(y0,y1,y2))),int(min(H-1,max(y0,y1,y2)))+1
        if a>=b or c>=d_ or abs(D)<1e-9: continue
        X,Y=np.meshgrid(np.arange(a,b)+.5,np.arange(c,d_)+.5);w1=((X-x0)*(y2-y0)-(x2-x0)*(Y-y0))/D;w2=((x1-x0)*(Y-y0)-(X-x0)*(y1-y0))/D;w0=1-w1-w2
        zz=w0*P[0][2]+w1*P[1][2]+w2*P[2][2];m=(w0>=0)&(w1>=0)&(w2>=0)&(zz>z[c:d_,a:b])
        if not m.any(): continue
        u=[q[1] for q in todo[i:i+3]];U1=w0*u[0][0]+w1*u[1][0]+w2*u[2][0];V1=w0*u[0][1]+w1*u[1][1]+w2*u[2][1]
        co=tx[np.clip((V1*512).astype(int),0,511),np.clip((U1*512).astype(int),0,511)]*lu
        z[c:d_,a:b][m]=zz[m];buf[c:d_,a:b][m]=np.concatenate([np.clip(co,0,255),np.full(co.shape[:2]+(1,),255.)],2)[m]
    f=Image.fromarray(buf.astype('uint8'),'RGBA');f=f.crop(f.getbbox());f.thumbnail((640,480));g=Image.new('RGBA',(640,480),(0,0,0,0));g.paste(f,((640-f.width)//2,(480-f.height)//2));g=g.resize((240,180),Image.LANCZOS)
    b=io.BytesIO();g.save(b,'WEBP',quality=88);g.save('/tmp/fotobarco.png');return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
T={'casco':casco,'tapa':tapa,'rueda':rueda,'motor':motor,'red':montones,'redA':redA,'tramo':tramo,'soga':soga}
json.dump({'im':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),'t':{k:bin_(v) for k,v in T.items()},'c':{'casco':tonos(casco)},'S':[[q[0],q[1]] for q in S],'u':U_,'al':AL,'foto':foto()},open(AQ+'/barco.json','w'))
print({k:len(v)//3 for k,v in T.items()},os.path.getsize(AQ+'/barco.json')//1024,'KB');im.save('/tmp/barco.png')
