# Arma pesca-herramientas.json: la carretilla y el balde de Pesca, y lo mete en ../pesca.landsmod (la línea "const HERRA = ...").
# La carretilla parte de wheelbarrow.fbx, de PensamientoAzul (https://pensamientoazul.itch.io, CC BY 4.0: hay que nombrarlo). Se le cambian las medidas, se la alivia y se la
# pinta de nuevo. El balde es propio. El fbx no va en el repositorio: el autor pide no repartirlo suelto.
# python3 pesca-herramientas.py ruta/a/wheelbarrow.fbx      (necesita: pip install bpy pillow numpy)
import bpy,sys,math,json,base64,io,os,random,re
import numpy as np
from PIL import Image,ImageDraw
AQ=os.path.dirname(os.path.abspath(__file__));L=512
U={'chapa':(0,0,512,150),'lado':(0,152,300,262),'adentro':(302,152,512,262),'piso':(0,264,150,392),'fierro':(152,264,250,392),'goma':(252,264,380,328),'cara':(252,330,316,392),
   'llanta':(318,330,380,392),'celeste':(382,264,440,326),'borde':(442,264,512,326),'agua':(382,328,440,392),'frente':(0,394,150,512),'dentro':(152,394,400,512),'gris':(442,328,512,392),'fondo':(402,394,512,512)}
def en(r,u,v):
    a,b,c,d=U[r];return ((a+1.5+(c-a-3)*min(max(u,0),1))/L,(b+1.5+(d-b-3)*min(max(v,0),1))/L)
# ==================== la carretilla ====================
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.fbx(filepath=sys.argv[1])
LAR,ANC,ALT=.80,.60,.90                    # cuánto se achica a lo largo, a lo ancho y a lo alto
for o in list(bpy.context.scene.objects):
    if o.name=='MainBody':
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
def tris(o,k=1):
    if k<1:
        m=o.modifiers.new('d','DECIMATE');m.ratio=k
    g=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=g.to_mesh();me.calc_loop_triangles();w=[o.matrix_world@v.co for v in me.vertices]
    r=[[tuple(w[i]) for i in t.vertices] for t in me.loop_triangles];g.to_mesh_clear();return r
PIV=(-.524,.218)                           # el eje de la rueda, en el modelo: x, z
RR=.282*LAR                                # radio de la rueda
def lugar(p,cuba=False):
    x,y,z=p
    if cuba: z=.35+(z-.35)*1.45            # la batea, más honda
    return (-y*ANC,RR+(z-PIV[1])*ALT,-(x-PIV[0])*LAR)       # la rueda adelante (+z), el eje en z = 0
def rueda(p):
    x,y,z=p;return (-y*ANC*1.15,(z-PIV[1])*LAR,-(x-PIV[0])*LAR)
carro,rue=[],[]
def nor(t):
    a,b,c=map(np.array,t);n=np.cross(b-a,c-a);return n/(np.linalg.norm(n)+1e-12)
for o in list(bpy.context.scene.objects):
    if o.type!='MESH': continue
    n=len(o.data.vertices)
    if o.name.lower()=='wheel':
        for t in tris(o):
            q=[rueda(p) for p in t];nn=nor(q);cara=abs(nn[0])>.75
            for x,y,z in q:
                r=math.hypot(y,z);a=math.atan2(y,z)
                rue.append((x,y,z,*(en('cara',.5+.5*math.cos(a)*r/RR,.5+.5*math.sin(a)*r/RR) if cara else en('goma',(a/math.pi*4)%1 if False else abs((a/math.pi*3)%2-1),x/.08+.5))))
    elif o.name.startswith('Whee'):
        for t in tris(o):
            for x,y,z in [rueda(p) for p in t]: rue.append((x,y,z,*en('llanta',z/RR*.6+.5,y/RR*.6+.5)))
    elif n==94:
        P=[lugar(p,True) for t in tris(o) for p in t];lo=np.min(P,0);hi=np.max(P,0);me=(lo+hi)/2;BAT=(lo,hi)
        for t in tris(o):
            q=[lugar(p,True) for p in t];nn=nor(q);c=np.mean(q,0);top=min(p[1] for p in q)>hi[1]-.012
            hacia=np.array([c[0]-me[0],0,c[2]-me[2]]);ade=nn@hacia<0
            for x,y,z in q:
                u=(z-lo[2])/(hi[2]-lo[2]);w=(x-lo[0])/(hi[0]-lo[0]);v=1-(y-lo[1])/(hi[1]-lo[1])
                if top: k=en('borde',u,w)
                elif abs(nn[1])>.8: k=en('piso',w,u) if nn[1]>0 else en('gris',w,u)
                elif ade: k=en('adentro',u if abs(nn[0])>abs(nn[2])*.9 else w,v)
                elif abs(nn[0])>abs(nn[2])*.9: k=en('lado',u if nn[0]<0 else 1-u,v)
                else: k=en('frente',w,v)
                carro.append((x,y,z,*k))
    else:
        for t in tris(o,.24 if n>1000 else .5):
            q=[lugar(p) for p in t];nn=nor(q)
            mango=n>1000 and np.mean([p[0] for p in t])>.93
            for x,y,z in q: carro.append((x,y,z,*en('celeste' if mango else 'fierro',(z*2.3)%1 if False else abs((z*2.3)%2-1),abs(((x+y)*4)%2-1))))
# que se apoye: lo más bajo de las patas, al piso
pat=min(p[1] for p in carro);print('patas',round(pat,3),'batea',[np.round(b,3).tolist() for b in BAT],'mangos',np.round(min(p[2] for p in carro),3),'alto del mango',np.round(max(p[1] for p in carro if p[2]<min(q[2] for q in carro)+.06),3),'radio',RR,'ancho',np.round(max(p[0] for p in carro),3))
carro=[(x,y-pat*(1 if y<.12 else max(0,1-(y-.12)/.2)) if y<.32 and -1<z<-.2 else y,z,u,v) for x,y,z,u,v in carro]
# ==================== el balde ====================
balde,man0,man1=[],[],[];N=20;AB=.34
def torno(l,perfil,r):                      # perfil: [radio, alto, v]; de abajo para arriba por afuera
    for (r0,y0,v0),(r1,y1,v1) in zip(perfil,perfil[1:]):
        for i in range(N):
            a,b=i/N*2*math.pi,(i+1)/N*2*math.pi;P=lambda R,y,A,w,v:(R*math.sin(A),y,R*math.cos(A),*en(r,w,v))
            A,B,C,D=P(r0,y0,a,i/N,v0),P(r0,y0,b,(i+1)/N,v0),P(r1,y1,b,(i+1)/N,v1),P(r1,y1,a,i/N,v1)
            if r0>1e-6: l+=[A,B,C]
            if r1>1e-6: l+=[A,C,D]
            if r0<=1e-6 and r1>1e-6: pass
torno(balde,[(0,.012,.5),(.118,.012,.5)],'fondo');balde=[(x,y,z,u,v) for i in range(0,len(balde),3) for (x,y,z,u,v) in balde[i:i+3]]
torno(balde,[(.112,.012,1),(.118,0,1),(.13,.003,.985),(.134,.03,.91),(.150,.2,.41),(.158,.285,.16),(.158,.286,.155)],'chapa')
torno(balde,[(.158,.286,1),(.171,.288,.85),(.173,.306,.5),(.165,.309,.3),(.165,.318,.2),(.175,.321,.15),(.177,AB,.05),(.172,AB+.007,0),(.163,AB+.004,0)],'celeste')
torno(balde,[(.163,AB+.004,0),(.157,.285,.16),(.149,.2,.42),(.133,.06,.9),(.128,.02,1)],'dentro')
torno(balde,[(.149,.2,0),(0,.2,.5)],'agua')
def caja(l,c,m,r):
    x,y,z=c;a,b,d=(q/2 for q in m);P=lambda i,j,k,u,v:(x+i*a,y+j*b,z+k*d,*en(r,u,v))
    for f in ([(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)],[(1,-1,-1),(-1,-1,-1),(-1,1,-1),(1,1,-1)],[(1,-1,1),(1,-1,-1),(1,1,-1),(1,1,1)],[(-1,-1,-1),(-1,-1,1),(-1,1,1),(-1,1,-1)],[(-1,1,1),(1,1,1),(1,1,-1),(-1,1,-1)],[(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)]):
        A,B,C,D=[P(*q,u,v) for q,(u,v) in zip(f,((0,1),(1,1),(1,0),(0,0)))];l+=[A,B,C,A,C,D]
for s in (-1,1): caja(balde,(s*.176,.297,0),(.022,.05,.056),'gris');caja(balde,(s*.189,.300,0),(.01,.024,.024),'fierro')
def manija(alza):
    l=[];M=14
    def p(i):
        a=i/M*math.pi;h=math.sin(a)*.2;return np.array([math.cos(a)*.189,.3+h*alza+(1-alza)*math.sin(a)*.02,h*(1-alza)])
    def tubo(A,B,g,r,k=6):
        d=(B-A)/np.linalg.norm(B-A);u=np.array([0,0,1.]) if alza else np.array([0,1.,0]);w=np.cross(d,u);w/=np.linalg.norm(w);u=np.cross(w,d)
        for q in range(k):
            V=lambda P,e,c:(*(P+(u*math.cos(e/k*2*math.pi)+w*math.sin(e/k*2*math.pi))*g),*en(r,c,e/k));a,b,c,e=V(A,q,0),V(A,q+1,0),V(B,q+1,1),V(B,q,1)
            for t in ([a,b,c],[a,c,e]):
                n=np.cross(np.array(t[1][:3])-np.array(t[0][:3]),np.array(t[2][:3])-np.array(t[0][:3]));m=np.mean([x[:3] for x in t],0)-(A+B)/2
                m=m-d*(m@d);l.extend(t if n@m>0 else t[::-1])
    for i in range(M):
        if not 5<=i<M-5: tubo(p(i),p(i+1),.005,'fierro',5)
    a,b=p(5),p(M-5);c0=p(M/2);tubo(a,(c0*.999+a*.001),.015,'celeste',8);tubo((c0*.999+b*.001),b,.015,'celeste',8)
    return l
man0,man1=manija(0),manija(1)
# ==================== la pintura ====================
S=2;R=random.Random(7);im=Image.new('RGB',(L*S,L*S),(60,64,69));d=ImageDraw.Draw(im)
BL,BL2,GR,CE,CE2,AZ,OS=(236,241,244),(221,230,235),(176,190,199),(122,200,232),(86,170,212),(38,84,112),(34,44,54)
PL,PL2,PL3=(66,71,77),(52,56,62),(84,90,97)
def zona(n,c): a,b,c1,d1=U[n];d.rectangle([a*S,b*S,c1*S-1,d1*S-1],fill=c);return a,b,c1-a,d1-b
def rec(x,y,w,h,c,r=0,o=None): d.rounded_rectangle([x*S,y*S,(x+w)*S,(y+h)*S],r*S,fill=c,outline=o,width=S)
def pez(x,y,k,c,f,e=1):
    P=lambda q:[((x+u*k*e)*S,(y+v*k)*S) for u,v in q]
    d.polygon(P([(-1,0),(-.6,-.34),(0,-.44),(.55,-.26),(.8,0),(.55,.26),(0,.44),(-.6,.34)]),fill=c);d.polygon(P([(.7,0),(1.25,-.42),(1.12,0),(1.25,.42)]),fill=c)
    X=x-.6*k*e;d.ellipse([(X-.08*k)*S,(y-.16*k)*S,(X+.08*k)*S,(y)*S],fill=f)
# el balde por afuera: plástico blanco, con una franja celeste abajo, nervios y la medida
x,y,w,h=zona('chapa',BL)
rec(x,y+112,w,h-112,CE2);rec(x,y+108,w,3,AZ);rec(x,y+20,w,2,GR);rec(x,y+23,w,1,(250,252,253))
for i in range(4):
    X=x+i*128;rec(X,y,5,108,BL2);rec(X+5,y,1,108,GR);rec(X-1 if i else X,y,1,108,(250,252,253))
for i in range(32): rec(x+i*16+4,y+122,8,16,AZ if i%2 else CE,2)
for q in (0,256):
    pez(q+64,y+66,30,CE2,BL)
    X=q+128+30
    for i,t in enumerate((34,20,20,34,20,20,34)): rec(X,y+34+i*10,t,3,CE2 if t==34 else GR)
    rec(X+46,y+36,26,60,OS,3)
    for i in range(6): rec(X+50,y+88-i*9,18,5,CE if i<4 else (70,92,106))
x,y,w,h=zona('dentro',(206,218,225))
for i in range(h): c=tuple(int(q*(1-.42*(i/h)**1.3)) for q in (214,225,231));d.rectangle([x*S,(y+i)*S,(x+w)*S,(y+i+1)*S],fill=c)
for i in range(1,5): rec(x,y+i*22,w,1,(150,170,182))
zona('agua',(74,122,138));x,y,w,h=U['agua'][0],U['agua'][1],58,64
for i in range(14): rec(x+R.randrange(2,40),y+R.randrange(2,60),R.randrange(5,16),1,(112,162,176))
x,y,w,h=zona('celeste',CE);rec(x,y+h-9,w,9,CE2);rec(x,y,w,3,(178,226,246))
for i in range(6): rec(x,y+14+i*7,w,2,CE2)
zona('fondo',GR);zona('gris',PL2)
# la carretilla: plástico gris oscuro, con nervios moldeados
x,y,w,h=zona('lado',PL)
for i in range(h): k=1.06-.2*i/h;d.rectangle([x*S,(y+i)*S,(x+w)*S,(y+i+1)*S],fill=tuple(int(q*k) for q in PL))
rec(x,y,w,13,PL3);rec(x,y+13,w,2,PL2);rec(x,y+16,w,1,(98,105,112))
for i in range(9): X=x+22+i*32;rec(X,y+20,5,h-22,PL3,2);rec(X+5,y+20,2,h-22,PL2)
rec(x+92,y+30,112,46,PL2,5,PL3);pez(x+148,y+53,24,CE2,PL2)
rec(x,y+h-14,w,3,CE2)
x,y,w,h=zona('frente',PL);rec(x,y,w,13,PL3);rec(x,y+13,w,2,PL2);rec(x+24,y+32,w-48,h-62,PL2,5,PL3)
for i in range(4): rec(x+36,y+42+i*11,w-72,4,PL3,2)
rec(x,y+h-14,w,3,CE2)
x,y,w,h=zona('adentro',PL)
for i in range(h): k=1.0-.38*(i/h)**1.2;d.rectangle([x*S,(y+i)*S,(x+w)*S,(y+i+1)*S],fill=tuple(int(q*k) for q in PL))
for i in range(7): rec(x+12+i*30,y+8,3,h-10,PL2,1)
x,y,w,h=zona('piso',(46,50,55))
for i in range(8): rec(x+10+i*18,y+8,5,h-16,(58,63,69),2)
x,y,w,h=zona('borde',PL3);rec(x,y,w,3,(112,119,127));rec(x,y+h-3,w,3,PL2)
x,y,w,h=zona('fierro',(104,112,120))
for i in range(w): k=.82+.3*math.sin(i/w*math.pi);d.rectangle([(x+i)*S,y*S,(x+i+1)*S,(y+h)*S],fill=tuple(int(q*k) for q in (104,112,120)))
zona('goma',(33,35,38));x,y,w,h=U['goma'][0],U['goma'][1],128,64
for i in range(8):
    for t in (0,1): d.polygon([((x+i*16+a)*S,(y+(b if not t else h-b))*S) for a,b in ((2,6),(9,6),(14,28),(7,28))],fill=(20,21,23))
rec(x,y+31,w,2,(20,21,23))
x,y,w,h=zona('cara',(36,38,41));cx,cy=x+w/2,y+h/2
for r,c in ((29,(48,51,55)),(27,(36,38,41)),(22,(52,56,60)),(20,(38,40,43))): d.ellipse([(cx-r)*S,(cy-r)*S,(cx+r)*S,(cy+r)*S],fill=c)
zona('llanta',(150,166,176));x,y,w,h=U['llanta'][0],U['llanta'][1],62,62;d.ellipse([(x+21)*S,(y+21)*S,(x+41)*S,(y+41)*S],fill=CE2)
im=im.resize((L,L),Image.LANCZOS)
# grano del plástico, manchas suaves, rayones y roces
A=np.asarray(im).astype(float);r=np.random.default_rng(5);g=r.normal(0,1,(L,L));nube=np.asarray(Image.fromarray((r.random((40,40))*255).astype('uint8')).resize((L,L),Image.BICUBIC)).astype(float)/255-.5
A+=(g*2.8+nube*14)[...,None]
for _ in range(150):
    n=R.choice(['lado','lado','frente','adentro','piso','chapa','chapa','borde']);a_,b_,c_,d_=U[n];x,y=R.randrange(a_+2,c_-14),R.randrange(b_+2,d_-3);q=R.randrange(4,13);s=R.choice([-1,0,0,1])
    for i in range(q):
        Y=min(max(y+s*i//3,b_),d_-1);A[Y,x+i]+=(R.uniform(12,24) if n not in('chapa',) else -R.uniform(12,30))
for n,c in (('chapa',(150,136,112)),('lado',(120,112,98))):           # barro, abajo de todo
    a_,b_,c_,d_=U[n]
    for x in range(a_,c_):
        q=int(4+5*abs(math.sin(x*.21))+R.random()*5)
        for i in range(q): k=.55*(1-i/q);A[d_-1-i,x]=A[d_-1-i,x]*(1-k)+np.array(c)*k
im=Image.fromarray(np.clip(A,0,255).astype('uint8'));q=io.BytesIO();im.save(q,'WEBP',quality=84)
px=np.asarray(im).astype(float)
def b64(l): u=np.array(l,float);u[:,:3]*=10000;u[:,3:]*=30000;return base64.b64encode(np.clip(np.round(u),-32767,32767).astype('<i2').tobytes()).decode()
def tonos(l):                              # un color por triángulo, para la foto y para ponerlo desde Construir
    o=bytearray()
    for i in range(0,len(l),3):
        c=np.zeros(3)
        for a,b,e in ((.6,.2,.2),(.2,.6,.2),(.2,.2,.6),(.34,.33,.33)):
            u=sum(k*l[i+j][3] for j,k in enumerate((a,b,e)));v=sum(k*l[i+j][4] for j,k in enumerate((a,b,e)));c+=px[int(v*L)%L,int(u*L)%L]
        o+=bytes(int(x) for x in c/4)
    return base64.b64encode(bytes(o)).decode()
todo={'carro':carro,'rueda':rue,'balde':balde,'manija0':man0,'manija1':man1}
t='{"im":"data:image/webp;base64,'+base64.b64encode(q.getvalue()).decode()+'","t":'+json.dumps({n:b64(l) for n,l in todo.items()})+',"c":'+json.dumps({n:tonos(l) for n,l in todo.items() if n!='manija1'})+'}'
im.save('/tmp/herra.png');json.dump(todo,open('/tmp/herra.json','w'))
f=AQ+'/../pesca.landsmod';s=open(f).read()
linea='const HERRA = '+t+';\n'
if '/*HERRA*/' in s: s=s.replace('/*HERRA*/','// prettier-ignore\n'+linea.rstrip('\n'),1)
else: s=re.sub(r'const HERRA = .*\n',lambda _:linea,s,count=1)
if len(sys.argv)<3: open(f,'w').write(s)
print({n:len(l)//3 for n,l in todo.items()},len(t)//1024,'KB')
