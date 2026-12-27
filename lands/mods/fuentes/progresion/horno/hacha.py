# El hacha: AxeV1.fbx, que pasó Demián el 27/12/2026 (hecha en Blender, de un paquete "PolyPack"). Uso: python3 hacha.py AxeV1.fbx
# Trae los colores en los materiales; la imagen que nombra no viene, y no hace falta. Sale horno/hacha.json, con el mango para arriba
# (la mano de arriba en y = 0) y el filo para +z, en metros
import sys,struct,zlib,json,os
d=open(sys.argv[1],'rb').read();A=os.path.dirname(os.path.abspath(__file__))+'/'
def nodo(o):
    e,n,l=struct.unpack('<III',d[o:o+12]);o+=12
    if e==0:return None,o+1
    k=d[o];nm=d[o+1:o+1+k].decode();o+=1+k;P=[];q=o
    for _ in range(n):
        t=chr(d[q]);q+=1
        if t in 'YCIFDL':
            f={'Y':'<h','C':'<?','I':'<i','F':'<f','D':'<d','L':'<q'}[t];z=struct.calcsize(f);P.append(struct.unpack(f,d[q:q+z])[0]);q+=z
        elif t in 'SR':
            z=struct.unpack('<I',d[q:q+4])[0];P.append(d[q+4:q+4+z]);q+=4+z
        else:
            a,en,cl=struct.unpack('<III',d[q:q+12]);q+=12;b=d[q:q+cl];q+=cl
            if en:b=zlib.decompress(b)
            P.append(struct.unpack('<%d%s'%(a,{'f':'f','d':'d','l':'q','i':'i','b':'?'}[t]),b))
    q=o+l;C=[]
    while q<e:
        c,q=nodo(q)
        if c is None:break
        C.append(c)
    return (nm,P,C),e
g=lambda n,k:[c for c in n[2] if c[0]==k][0]
o=27
while True:
    n,o=nodo(o)
    if n[0]=='Objects':break
G=g(n,'Geometry');v=g(G,'Vertices')[1][0];M=g(g(G,'LayerElementMaterial'),'Materials')[1][0]
E=.0155;B=-15.2
V=[[round(-v[i+2]*E,4),round((v[i+1]-B)*E-.2,4),round(v[i]*E,4)] for i in range(0,len(v),3)]
T=[];K=[];c=[];k=0
for i in g(G,'PolygonVertexIndex')[1][0]:
    c.append(~i if i<0 else i)
    if i<0:
        for j in range(1,len(c)-1):T+=[c[0],c[j],c[j+1]];K.append(M[k])
        c=[];k+=1
json.dump({'v':V,'t':T,'k':K,'c':['#8a6046','#8f96ad','#e9e9ef']},open(A+'hacha.json','w'),separators=(',',':'))
print(len(V),len(K),[(round(min(p[a] for p in V),2),round(max(p[a] for p in V),2)) for a in range(3)])
