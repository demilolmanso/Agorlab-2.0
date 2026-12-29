# Hornea los modelos del bosque: Stylized Nature MegaKit de Quaternius (CC0). Uso: python3 bosque.py CARPETA_glTF
# De cada uno salen tres versiones (cerca, medio, lejos), y todas las imágenes van juntas en una de 512 x 512.
# Salen horno/bosque.json y horno/bosque.png. Pide: numpy, pillow, scipy, fast-simplification
import sys,json,base64,numpy as np
from PIL import Image
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import fast_simplification as fs
D=sys.argv[1].rstrip('/')+'/'; A=__file__.rsplit('/',1)[0]+'/' if '/' in __file__ else './'
rng=np.random.default_rng(4)
# ---- la imagen ----
LUG={'Leaves':(0,0,256),'Rocks_Diffuse':(256,0,256),'Leaves_NormalTree':(0,256,128),'Leaves_TwistedTree':(128,256,128),'Leaf_Pine':(0,384,128),'Flowers':(128,384,128),'Mushrooms':(256,256,128)}
at=np.zeros((512,512,4),np.uint8)
for n,(x,y,l) in LUG.items():
    im=Image.open(D+n+'.png').convert('RGBA');a=np.asarray(im).copy()
    # el color sigue para afuera del dibujo: si no, de lejos los bordes quedan negros
    v=a[...,3]<120
    if v.any() and not v.all():
        i=ndimage.distance_transform_edt(v,return_distances=False,return_indices=True);a[...,:3]=a[i[0],i[1],:3]
    c=Image.fromarray(a[...,:3]).resize((l,l),Image.LANCZOS);t=Image.fromarray(a[...,3]).resize((l,l),Image.LANCZOS)
    at[y:y+l,x:x+l,:3]=np.asarray(c);at[y:y+l,x:x+l,3]=np.asarray(t) if n not in('Rocks_Diffuse','Mushrooms') else 255
at[256:,384:]=255;at[384:,256:]=255
# Las hojas del paquete son grandes y redondas, de dibujito. Demián mandó una foto de un bosque real: acá se pintan otras, finas y desparejas
def pintar(lado,hacer):
    from PIL import ImageDraw
    S=512;c=Image.new('L',(S,S),150);a=Image.new('L',(S,S),0);hacer(ImageDraw.Draw(c),ImageDraw.Draw(a),S)
    c=np.asarray(c.resize((lado,lado),Image.LANCZOS));a=np.asarray(a.resize((lado,lado),Image.LANCZOS)).astype('f4')
    return np.dstack([c,c,c,np.clip(a*1.25,0,255)]).astype(np.uint8)
def hojitas(n,largo,ancho):
    def f(c,a,S):
        for k in range(n):
            t=rng.uniform(0,6.283);r=np.sqrt(rng.uniform())*S*.46*(.78+.22*np.sin(t*5+1));x,y=S/2+np.cos(t)*r,S/2+np.sin(t)*r;g=rng.uniform(0,6.283);l=largo*rng.uniform(.7,1.3);w=ancho*rng.uniform(.8,1.2)
            d=np.array([np.cos(g),np.sin(g)]);e=np.array([-d[1],d[0]]);p=[tuple(np.array([x,y])+d*l*u+e*w*v) for u,v in((-.5,0),(-.15,.5),(.2,.42),(.5,0),(.2,-.42),(-.15,-.5))]
            c.polygon(p,fill=int(rng.uniform(120,255)));a.polygon(p,fill=255)
    return f
def rama(c,a,S):
    for i in range(46):
        v=i/45;y=S*(.985-v*.95);m=S*.31*np.sin(min(1,(1-v)*1.25+.06)*1.57)*(1-.25*(i%3==0))*(.25+.75*min(1,v*5+.3))
        for s in(-1,1):
            L=m*rng.uniform(.75,1.08)
            for k in range(13):
                u=k/12;x0=S/2+s*L*u;y0=y-L*u*.55;h=S*.034*rng.uniform(.7,1.25)*(1.1-u*.5);f=int(rng.uniform(105,235))
                for q in(-1,1):p=[(x0,y0),(x0+s*h*1.2,y0-h*.35+q*h*.75)];c.line(p,fill=f,width=9);a.line(p,fill=255,width=6)
# corteza de pino, en placas alargadas, y de abedul, blanca con rayas oscuras
def ruido(l,ax,ay):
    r=ndimage.zoom(np.pad(rng.uniform(size=(ay,ax)),1,mode='wrap'),(l/ay,l/ax),order=3)[:l*(ay+2)//ay,:l*(ax+2)//ax];oy,ox=l//ay,l//ax;return r[oy:oy+l,ox:ox+l]
l=128;yy,xx=np.mgrid[0:l,0:l]/l;n1=ruido(l,8,4);px=(xx+n1*.16+(ruido(l,16,8)-.5)*.05)*9;py=(yy+ruido(l,4,4)*.1)*3+np.floor(px)*.37
gr=np.minimum(np.abs((px%1)-.5)*2,1);gy=np.abs((py%1)-.5)*2;placa=np.clip(1-np.maximum(gr**4,.45*gy**9*(ruido(l,16,8)>.5)),0,1);v=.44+.36*placa+.42*(ruido(l,32,16)-.5)+.16*(n1-.5)
B=np.clip(np.dstack([v*.60,v*.50,v*.42]),0,1);at[256:384,384:512,:3]=(B*255).astype(np.uint8);LUG['corteza']=(384,256,128)
v=.86+.12*(ruido(l,8,16)-.5);w=np.ones((l,l))
for i in range(34):
    y0,x0=rng.integers(0,l,2);L=int(rng.uniform(6,34));h=int(rng.choice([1,1,2,3]));w[np.ix_(np.arange(y0,y0+h)%l,np.arange(x0,x0+L)%l)]=rng.uniform(.18,.5)
v=v*ndimage.gaussian_filter(w,.6);at[384:512,256:384,:3]=(np.clip(np.dstack([v,v*.975,v*.93]),0,1)*255).astype(np.uint8);LUG['abedul']=(256,384,128)
for n,f in(('Leaves_NormalTree',hojitas(330,40,21)),('Leaves_TwistedTree',hojitas(420,34,19)),('Leaf_Pine',rama)):
    x,y,l=LUG[n];at[y:y+l,x:x+l]=pintar(l,f)
Image.fromarray(at).save(A+'bosque.png',optimize=True)
BLANCO=(.88,.88)
def pone(uv,n):
    x,y,l=LUG[n];return (np.clip(uv,.004,.996)*l+[x,y])/512
# ---- leer ----
def leer(n):
    g=json.load(open(D+n+'.gltf'));b=open(D+n+'.bin','rb').read();o={}
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];T={5126:'f4',5121:'u1',5123:'u2',5125:'u4'}[a['componentType']]
        d=np.frombuffer(b,T,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k).astype('f8');return d/65535 if T=='u2' and k==4 else d
    for p in g['meshes'][0]['primitives']:
        t=p['attributes'];m=g['materials'][p['material']]['name'];o[m]=dict(P=acc(t['POSITION']),N=acc(t['NORMAL']),U=acc(t['TEXCOORD_0']),I=acc(p['indices']).astype(int).reshape(-1,3),C=acc(t['COLOR_0'])[:,:3] if 'COLOR_0' in t else None)
    return o
def normales(P,F):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N=np.zeros_like(P)
    for k in range(3):np.add.at(N,F[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
class M:
    def __init__(s):s.p=[];s.n=[];s.u=[];s.c=[];s.w=[];s.i=[];s.k=0
    def add(s,P,N,U,C,W,I):
        s.p.append(P);s.n.append(N);s.u.append(U);s.c.append(np.clip(C,0,1.99));s.w.append(W);s.i.append(I+s.k);s.k+=len(P)
def corteza(m,q,tris,col,alto,manchas=0):
    P,inv=np.unique(q['P'].round(4),axis=0,return_inverse=True);F=inv.reshape(-1)[q['I']];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    if tris<len(F):P,F=fs.simplify(P.astype('f4'),F.astype('i4'),target_count=tris,agg=6);P=P.astype('f8')
    N=normales(P,F);y=np.clip(P[:,1]/alto,0,1);r=rng.uniform(.84,1.12,len(P));C=np.array(col)*(r*(.72+.4*np.minimum(y*2.5,1)))[:,None]
    if manchas:C*=np.where(rng.uniform(size=len(P))<.22,.35,1)[:,None]*np.where(P[:,1]<.5,.6,1)[:,None]
    m.add(P,N,np.tile(BLANCO,(len(P),1)),C,y*y*.03,F)
def tarjetas(m,q,n,tex,col,viento,crece=1,sombra=.45):
    P,N,U,I=q['P'],q['N'],q['U'],q['I'];e=np.concatenate([I[:,[0,1]],I[:,[1,2]]]);k,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(P),)*2),directed=False)
    c=P.mean(0);R=np.abs(P-c).max(0)+1e-6;g=np.random.default_rng(len(P));el=g.permutation(k)[:n];to=g.uniform(.88,1.12,k);f=1 if n>=k else np.sqrt(k/n)*crece;P2=P.copy();usa=np.zeros(len(P),bool);tono=np.ones(len(P))
    for j in el:
        s=l==j;h=P[s].mean(0);P2[s]=c+(h-c)*max(.68,1-.085*(f-1))+(P[s]-h)*f;usa|=s;tono[s]=to[j]
    id=np.cumsum(usa)-1;F=id[I[usa[I[:,0]]]];d=(P-c)/R;a=np.clip(np.linalg.norm(d,axis=1),0,1);luz=(1-sombra)+sombra*np.clip(.55*a+.45*(d[:,1]*.5+.5)+.05,0,1)
    # la luz pega como en una copa redonda, no hoja por hoja
    n2=N*.35+d*.9;n2/=np.maximum(np.linalg.norm(n2,axis=1,keepdims=True),1e-6);base=P[:,1].min();v=viento*(.4+.6*np.clip((P[:,1]-base)/(np.ptp(P[:,1])+1e-6),0,1))
    m.add(P2[usa],n2[usa],pone(U[usa],tex),(np.array(col)*(tono*luz)[:,None])[usa],v[usa],F)
def planta(m,q,tex,viento,col=(1,1,1),paso=1):
    P,I,q=q['P'].copy(),q['I'],dict(q)
    if paso<1: # de lejos, menos hojas y más grandes
        e=np.concatenate([I[:,[0,1]],I[:,[1,2]]]);k,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(P),)*2),directed=False)
        el=rng.permutation(k)[:max(3,int(k*paso))];s=np.isin(l,el)
        for j in el:
            a=l==j;b=P[a][np.argmin(P[a][:,1])];P[a]=b+(P[a]-b)*[1.3,1.1,1.3]
        id=np.cumsum(s)-1;I=id[I[s[I[:,0]]]];P=P[s];q['N']=q['N'][s];q['U']=q['U'][s]
    h=np.clip(P[:,1]/P[:,1].max(),0,1);C=np.ones((len(P),3))*(np.array(col)*(.55+.5*h[:,None]));m.add(P,q['N']*.4+[0,.75,0],pone(q['U'],tex),C,h*h*viento,I)
CORT=(.36,.27,.20);VER=(.52,.60,.27);PIN=(.42,.52,.29);ROJ=(.86,.42,.18);MATA=(.46,.54,.25);ABE=(.62,.67,.31)
S={}
def forma(id,n,esc,hacer):
    global rng
    q=leer(n);l=[]
    for k in range(3):
        rng=np.random.default_rng(len(id)*7+ord(id[-1])) # el mismo azar en las tres: así una es la otra con menos hojas, y no otro árbol
        m=M();hacer(m,q,k);P=np.concatenate(m.p)*np.array(esc);N=np.concatenate(m.n);U=np.concatenate(m.u);C=np.concatenate(m.c);W=np.concatenate(m.w);I=np.concatenate(m.i)
        E=np.abs(P).max();L=np.linalg.norm(N,axis=1,keepdims=True);N=np.where(L>1e-3,N/np.maximum(L,1e-6),[0,1,0])
        b=np.zeros(len(P),np.dtype([('p','<i2',3),('w','<i2'),('u','<u2',2),('n','i1',3),('x','i1'),('c','u1',4)]))
        b['p']=(P/E*32767).round();b['w']=(np.clip(W,0,.5)*2*32767).round();b['u']=(U*65535).round();b['n']=(N*127).round();b['c'][:,:3]=(np.clip(C/2,0,1)*255).round();b['c'][:,3]=255
        l.append({'e':round(float(E),4),'v':base64.b64encode(b.tobytes()).decode(),'i':base64.b64encode(I.astype('<u2').tobytes()).decode()});print(id,k,len(I),'t',len(P),'v alto %.1f'%P[:,1].max())
    S[id]=l
def arbol(tb,hojas,mat,tex,col,vi=.1,cr=.92,cor=None):
    b='Bark_TwistedTree' if mat=='Leaves_TwistedTree' else 'Bark_NormalTree'
    def f(m,q,k):
        alto=q[mat]['P'][:,1].max();corteza(m,q[b],tb[k],cor or CORT,alto,cor is not None and cor[0]>.7);tarjetas(m,q[mat],hojas[k],tex,col,vi,cr)
    return f
for i,n in enumerate((1,3)):forma('arbol%d'%i,'CommonTree_%d'%n,((1.05,1.3,1.05),(1,1.3,1),(.9,1.25,.9))[i],arbol((420,100,22),(300,95,30),'Leaves_NormalTree','Leaves_NormalTree',VER))
# ---- los árboles del bosque de verdad: hechos acá, mirando la segunda foto. Tronco recto y alto con corteza, y la copa bien arriba ----
def tira(m,P,N,U,C,W,F):m.add(np.array(P,float),np.array(N,float),np.array(U,float),np.array(C,float),np.array(W,float),np.array(F,int).reshape(-1,3))
def tronco(m,a,b,r0,r1,lados,anillos,tex,col,raiz=0,musgo=0,curva=0,alto=30,luz=1):
    # la imagen va y viene (0, 1, 0...) para que no se note dónde se repite
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;u=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]);u/=np.linalg.norm(u);v=np.cross(d,u);f=rng.uniform(0,6.283);x,y,l=LUG[tex]
    P,N,U,C,W,F=[],[],[],[],[],[];ph=rng.uniform(0,6.283,3)
    for k in range(anillos+1):
        t=k/anillos;t=t**1.35 if raiz else t;c=a+d*L*t+(u*np.cos(f)+v*np.sin(f))*curva*np.sin(t*3.1416);h=L*t
        for i in range(lados+1):
            g=i/lados*6.2832;n=u*np.cos(g)+v*np.sin(g);e=raiz*np.exp(-h/.75)*(.35+.65*max(0,np.sin(g*3+ph[0]))**1.5);r=(r0+(r1-r0)*t)*(1+e)*(1+.05*np.sin(g*2+ph[1]));p=c+n*r
            q=np.array(col)*luz*rng.uniform(.88,1.1);mu=musgo*np.exp(-max(p[1],0)/1.1)*(.5+.5*np.sin(g*2+ph[2]))+musgo*.75*max(0,n[1])**2
            q=q*(1-min(mu,1))+np.array((.42,.55,.18))*min(mu,1);P.append(p);N.append(n);U.append(((x+l*(.03+.94*(i/lados)))/512,(y+l*(.03 if k%2 else .97))/512));C.append(q);W.append(.02*(max(p[1],0)/alto)**2)
    for k in range(anillos):
        for i in range(lados):o=k*(lados+1)+i;F+=[o,o+1,o+lados+1,o+1,o+lados+2,o+lados+1]
    tira(m,P,N,U,C,W,F)
def fronda(m,p,ang,L,an,cae,sube,col,tex='Leaf_Pine',vi=.05,tramos=2):
    # una rama entera: una tira que sale, y cae con el peso
    d=np.array([np.cos(ang),0,np.sin(ang)]);s=np.array([-d[2],0,d[0]]);x,y,l=LUG[tex];P,N,U,C,W=[],[],[],[],[]
    for k,t in enumerate((0,.5,1) if tramos==2 else (0,1)):
        c=np.array(p)+d*L*t+[0,sube*L*t-cae*L*t*t,0]
        for e in(-1,1):P.append(c+s*an*e*.5+[0,-.14*an,0]);N.append([d[0]*.5,.8,d[2]*.5]);U.append(((x+l*(.5+.36*e))/512,(y+l*(.985-.97*t))/512));C.append(np.array(col)*(.62+.46*t));W.append(vi*t)
    tira(m,P,N,U,C,W,[0,1,2,2,1,3,2,3,4,4,3,5][:6*tramos])
def abeto(H,r,base,largo,n,fino=1):
    def f(m,q,k):
        g=np.random.default_rng(int(H*10));cur=g.uniform(-.25,.25);tronco(m,(0,-.3,0),(0,H*.97,0),r,.03,(10,6,4)[k],(10,5,2)[k],'corteza',(1,1,1),.75 if k<2 else .6,1 if base>1 else 0,cur,H)
        salto=(1,2,3)[k];cre=(1,1.5,1.75)[k];a=g.uniform(0,6)
        for i in range(n):
            t=(i+.5)/n;t=t**.92;y=base+(H-base)*t;a+=2.39996+g.uniform(-.4,.4);L=largo*(1-t)**.75*g.uniform(.72,1.12)+.35;x=cur*np.sin(y/H*3.14)*0
            co=g.uniform(.8,1.15)
            # de lejos: más ramas, de un solo tramo, y cada una con su vuelta. Una de cada cinco con el giro de siempre quedaba en espiral, y se notaba al cambiar
            if i%salto==0:fronda(m,(x,y,0),a if k<2 else i//salto*2.39996,L,(.42*L+.35)*cre,.30+.2*(1-t),.12*t-.02,np.array(PIN)*co*(.72+.42*t),vi=.04+.03*t,tramos=2 if k<2 else 1)
        if base>3:
            # ramas secas, peladas, abajo de la copa
            for i in range((12,5,3)[k]):
                y=g.uniform(1.8,base+1);b=g.uniform(0,6.28);L=g.uniform(.5,1.7);tronco(m,(np.cos(b)*r*.7,y,np.sin(b)*r*.7),(np.cos(b)*(r+L),y+g.uniform(-.35,.25)*L,np.sin(b)*(r+L)),.028,.008,3,1,'corteza',(.62,.58,.55),alto=99)
    return f
Q='CommonTree_1'
forma('pino0',Q,1,abeto(25,.44,7.5,3.9,165));forma('pino1',Q,1,abeto(21,.36,5.5,3.5,155));forma('pino2',Q,1,abeto(28,.52,10,4.1,155))
forma('pinito',Q,1,abeto(3.1,.05,.18,1.15,46));forma('pinito1',Q,1,abeto(6.5,.1,.5,1.9,70))
def abedul(H,r,base):
    def f(m,q,k):
        g=np.random.default_rng(int(H*7));fl=g.uniform(-.5,.5);tronco(m,(0,-.3,0),(fl,H*.93,g.uniform(-.4,.4)),r,.035,(8,5,4)[k],(9,5,2)[k],'abedul',(1,1,1),.3,.25,g.uniform(.15,.4),H)
        N=(120,60,34)[k];cre=(1,1.4,1.8)[k];x0,y0,l=LUG['Leaves_NormalTree']
        for i in range(N):
            t=g.uniform()**.85;y=base+(H-base)*t;R=(1.9*np.sin(min(1,(1-t)*1.3+.12)*1.57))*g.uniform(.35,1);a=g.uniform(0,6.28);c=np.array([fl*y/H+np.cos(a)*R,y-.35*R,np.sin(a)*R]);e=g.uniform(.75,1.15)*cre
            # colgadas, como caen las ramitas del abedul
            n=np.array([np.cos(a),g.uniform(-.1,.5),np.sin(a)]);n/=np.linalg.norm(n);s=np.cross(n,[0,1,0]);s/=np.linalg.norm(s);v=np.cross(s,n);co=np.array(ABE)*g.uniform(.82,1.15)*(.62+.42*R/1.9);nn=n*.7+[0,.5,0]
            tira(m,[c-s*e*.5-v*e*.62,c+s*e*.5-v*e*.62,c+s*e*.5+v*e*.62,c-s*e*.5+v*e*.62],[nn]*4,[((x0+l*u)/512,(y0+l*w)/512) for u,w in((.01,.99),(.99,.99),(.99,.01),(.01,.01))],[co]*4,[.11,.11,.05,.05],[0,1,2,0,2,3])
        if k<2:
            for i in range(7):y=base*.8+(H-base)*i/8;a=i*2.4;tronco(m,(fl*y/H,y,0),(fl*y/H+np.cos(a)*1.3,y+.9,np.sin(a)*1.3),.045,.012,3,1,'abedul',(.7,.68,.66),alto=99)
    return f
forma('abedul0',Q,1,abedul(17,.17,6.5));forma('abedul1',Q,1,abedul(13,.13,4.5))
def caido(m,q,k):
    g=np.random.default_rng(3);tronco(m,(-4.2,.24,0),(4.2,.36,.5),.31,.17,(9,6,4)[k],(7,4,2)[k],'corteza',(.95,.9,.86),0,.9,.1,99)
    for i in range((9,4,0)[k]):x=g.uniform(-2.5,4);a=g.uniform(-1.3,1.3);L=g.uniform(.35,1.1);tronco(m,(x,.35,.25),(x+.35*L,.4+np.cos(a)*L,.25+np.sin(a)*L),.035,.012,3,1,'corteza',(.75,.7,.66),alto=99)
forma('caido',Q,1,caido)
def ramitas(m,q,k):
    g=np.random.default_rng(8)
    for i in range((7,5,3)[k]):x,z=g.normal(0,.9,2);a=g.uniform(0,6.28);L=g.uniform(.35,1.1);tronco(m,(x,.03,z),(x+np.cos(a)*L,g.uniform(.03,.13),z+np.sin(a)*L),.025,.012,3,1,'corteza',(.72,.62,.52),curva=.06,alto=99)
forma('ramitas',Q,1,ramitas)
forma('rojo','TwistedTree_1',.85,arbol((1100,200,40),(700,170,34),'Leaves_TwistedTree','Leaves_TwistedTree',ROJ,.12,.92,(.46,.42,.37)))
forma('seco','DeadTree_1',.8,lambda m,q,k:corteza(m,q['Bark_DeadTree'],(700,190,60)[k],(.40,.36,.33),9))
forma('mata','Bush_Common',.95,lambda m,q,k:tarjetas(m,q['Leaves_TwistedTree'],(170,60,16)[k],'Leaves_TwistedTree',MATA,.03,.9))
def flor(m,q,k):
    tarjetas(m,q['Leaves_NormalTree'],(150,55,16)[k],'Leaves_NormalTree',(.44,.51,.23),.03,.9)
    if k<2:planta(m,q['Flowers'],'Flowers',.03,(1,1,1))
forma('mataflor','Bush_Common_Flowers',.9,flor)
def simple(k2,fl=None):
    def f(m,q,k):
        for a in q:planta(m,q[a],a,.05,(.64,.70,.47) if a=='Leaves' else (1,1,1),(1,.5,.3)[k])
    return f
forma('helecho','Fern_1',1.7/np.ptp(leer('Fern_1')['Leaves']['P'][:,0]),simple(0));forma('hoja','Plant_1_Big',.24,simple(0));forma('trebol','Clover_1',.42,simple(0))
forma('florA','Flower_3_Group',.42,simple(0));forma('florB','Flower_4_Single',.38,simple(0))
def hongo(m,q,k):
    q=q['Mushrooms'];P,F=q['P'],q['I'];m.add(P,q['N'],pone(q['U'],'Mushrooms'),np.ones((len(P),3)),np.zeros(len(P)),F)
forma('hongo','Mushroom_Common',.85,hongo)
def roca(m,q,k):
    q=q['Rocks'];P,I=q['P'],q['I']
    if k==2:return corteza(m,q,60,(.40,.43,.42),2)
    m.add(P,q['N'],pone(q['U'],'Rocks_Diffuse'),np.ones((len(P),3))*1.25,np.zeros(len(P)),I)
for i in range(3):forma('roca%d'%i,'Rock_Medium_%d'%(i+1),.62,roca)
def guijarros(m,q,k):
    q=list(q.values())[0];P,I=q['P'],q['I'];P=P/np.ptp(P[:,0])*.3
    for j in range((7,5,3)[k]):
        g=rng.uniform(0,6.283);e=rng.uniform(.35,1.1);R=np.array([[np.cos(g),0,np.sin(g)],[0,1,0],[-np.sin(g),0,np.cos(g)]]);t=rng.uniform(.78,1.1)
        m.add((P@R)*e*[1,.8,1]+[rng.normal()*.75,-.02,rng.normal()*.75],q['N']@R,np.tile(BLANCO,(len(P),1)),np.tile(np.array((.52,.50,.46))*t,(len(P),1)),np.zeros(len(P)),I)
forma('guijarros','Pebble_Round_1',1,guijarros)
json.dump(S,open(A+'bosque.json','w'),separators=(',',':'))
