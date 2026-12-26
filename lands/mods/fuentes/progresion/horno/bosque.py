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
def corteza(m,q,tris,col,alto,anillo=0):
    P,inv=np.unique(q['P'].round(4),axis=0,return_inverse=True);F=inv.reshape(-1)[q['I']];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    if tris<len(F):P,F=fs.simplify(P.astype('f4'),F.astype('i4'),target_count=tris,agg=6);P=P.astype('f8')
    N=normales(P,F);y=np.clip(P[:,1]/alto,0,1);r=rng.uniform(.84,1.12,len(P));C=np.array(col)*(r*(.72+.4*np.minimum(y*2.5,1)))[:,None]
    m.add(P,N,np.tile(BLANCO,(len(P),1)),C,y*y*.03,F)
def tarjetas(m,q,n,tex,col,viento,crece=1,sombra=.45):
    P,N,U,I=q['P'],q['N'],q['U'],q['I'];e=np.concatenate([I[:,[0,1]],I[:,[1,2]]]);k,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(P),)*2),directed=False)
    c=P.mean(0);R=np.abs(P-c).max(0)+1e-6;el=rng.permutation(k)[:n];f=1 if n>=k else np.sqrt(k/n)*crece;P2=P.copy();usa=np.zeros(len(P),bool);tono=np.ones(len(P))
    for j in el:
        s=l==j;h=P[s].mean(0);P2[s]=c+(h-c)*max(.68,1-.085*(f-1))+(P[s]-h)*f;usa|=s;tono[s]=rng.uniform(.88,1.12)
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
CORT=(.40,.27,.19);VER=(.46,.60,.17);PIN=(.19,.36,.15);ROJ=(.86,.34,.10);MATA=(.31,.45,.14)
S={}
def forma(id,n,esc,hacer):
    q=leer(n);l=[]
    for k in range(3):
        m=M();hacer(m,q,k);P=np.concatenate(m.p)*esc;N=np.concatenate(m.n);U=np.concatenate(m.u);C=np.concatenate(m.c);W=np.concatenate(m.w);I=np.concatenate(m.i)
        E=np.abs(P).max();L=np.linalg.norm(N,axis=1,keepdims=True);N=np.where(L>1e-3,N/np.maximum(L,1e-6),[0,1,0])
        b=np.zeros(len(P),np.dtype([('p','<i2',3),('w','<i2'),('u','<u2',2),('n','i1',3),('x','i1'),('c','u1',4)]))
        b['p']=(P/E*32767).round();b['w']=(np.clip(W,0,.5)*2*32767).round();b['u']=(U*65535).round();b['n']=(N*127).round();b['c'][:,:3]=(np.clip(C/2,0,1)*255).round();b['c'][:,3]=255
        l.append({'e':round(float(E),4),'v':base64.b64encode(b.tobytes()).decode(),'i':base64.b64encode(I.astype('<u2').tobytes()).decode()});print(id,k,len(I),'t',len(P),'v alto %.1f'%P[:,1].max())
    S[id]=l
def arbol(tb,hojas,mat,tex,col,vi=.1,cr=.92):
    b='Bark_TwistedTree' if mat=='Leaves_TwistedTree' else 'Bark_NormalTree'
    def f(m,q,k):
        alto=q[mat]['P'][:,1].max();corteza(m,q[b],tb[k],(.52,.49,.44) if mat=='Leaves_TwistedTree' else CORT,alto);tarjetas(m,q[mat],hojas[k],tex,col,vi,cr)
    return f
for i,n in enumerate((1,3,5)):forma('arbol%d'%i,'CommonTree_%d'%n,(1.25,1.2,1.05)[i],arbol((420,100,22),(230,75,22),'Leaves_NormalTree','Leaves_NormalTree',VER))
for i,n in enumerate((2,4,5)):forma('pino%d'%i,'Pine_%d'%n,(1.15,1.2,1.25)[i],arbol((420,80,16),(999,60,20),'Leaves_Pine','Leaf_Pine',PIN,.06,.8))
forma('rojo','TwistedTree_1',.85,arbol((1100,200,40),(700,170,34),'Leaves_TwistedTree','Leaves_TwistedTree',ROJ,.12))
forma('seco','DeadTree_1',.8,lambda m,q,k:corteza(m,q['Bark_DeadTree'],(700,190,60)[k],(.40,.36,.33),9))
forma('mata','Bush_Common',.95,lambda m,q,k:tarjetas(m,q['Leaves_TwistedTree'],(170,60,16)[k],'Leaves_TwistedTree',MATA,.03,.9))
def flor(m,q,k):
    tarjetas(m,q['Leaves_NormalTree'],(150,55,16)[k],'Leaves_NormalTree',(.38,.52,.17),.03,.9)
    if k<2:planta(m,q['Flowers'],'Flowers',.03,(1,1,1))
forma('mataflor','Bush_Common_Flowers',.9,flor)
def simple(k2,fl=None):
    def f(m,q,k):
        for a in q:planta(m,q[a],a,.05,(.86,.92,.8) if a=='Leaves' else (1,1,1),(1,.5,.3)[k])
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
json.dump(S,open(A+'bosque.json','w'),separators=(',',':'))
