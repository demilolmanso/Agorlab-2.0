# Arma modelos.json (los triángulos y las imágenes del campamento) con los dos paquetes de modelos.
# python3 hornear.py <carpeta de CampsiteEnvironment_3Dexter> <carpeta de Bamboo_Survival_Base_Free_Sampler>   (necesita: pip install bpy pillow numpy)
import bpy,sys,math,json,base64,io,os
import numpy as np
from mathutils import Matrix,Vector
from PIL import Image
A,B=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'
SALE={}
def limpio(): bpy.ops.wm.read_factory_settings(use_empty=True)
def tris(o,M=None):
    # [x, y, z, u, v] por punto, en las medidas del juego: x a la derecha, y arriba, z al frente
    me=o.data;me.calc_loop_triangles();uv=me.uv_layers[0].data;R=(M or Matrix())@o.matrix_world;l=[]
    for t in me.loop_triangles:
        for q in t.loops:
            p=R@me.vertices[me.loops[q].vertex_index].co;l.append((p.x,p.z,-p.y,uv[q].uv[0],1-uv[q].uv[1]))
    return np.array(l)
def menos(o,r):
    m=o.modifiers.new('d','DECIMATE');m.ratio=r;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=m.name)
def partes(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
    return [q for q in bpy.context.scene.objects if q.type=='MESH']
def imagen(f,l,q=80):
    b=io.BytesIO();Image.open(f).convert('RGB').resize((l,l),Image.LANCZOS).save(b,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def guardar(n,l,im):
    # enteros de 16 bits: el lugar en diez milésimas de metro y el dibujo en 30 mil avos
    u=l.copy();u[:,:3]*=10000;u[:,3:]*=30000
    SALE[n]={'im':im,'t':base64.b64encode(np.clip(np.round(u),-32767,32767).astype('<i2').tobytes()).decode()}
    print(n,len(l)//3,'triángulos',l[:,:3].min(0).round(2),l[:,:3].max(0).round(2))
gl=lambda n:(limpio(),bpy.ops.import_scene.gltf(filepath=B+'glTF/'+n+'.gltf'),[o for o in bpy.context.scene.objects if o.type=='MESH'][0])[2]
# ---- la carpa abierta, mirando para adelante
limpio();bpy.ops.wm.obj_import(filepath=A+'Mesh/Tents/OBJ/Tents_Orange.obj',use_split_groups=True,use_split_objects=False)
O={o.name:o for o in bpy.context.scene.objects};c,b=O['Tent_Base.001_Material'],O['Tent_SupportBar.001_Material.159']
P=[b.matrix_world@v.co for v in b.data.vertices];mx,my=(min(p.x for p in P)+max(p.x for p in P))/2,(min(p.y for p in P)+max(p.y for p in P))/2
# la cumbrera va de un palo al otro
giro=Matrix.Rotation(-math.pi/2-math.atan2(1.61,-1.22),4,'Z')@Matrix.Translation(Vector((-mx,-my,.42)))
E=Matrix.Diagonal((1.3,1.3,1.38,1))
guardar('carpa',tris(c,E@giro),'carpa');guardar('palos',tris(b,E@giro),'palos')
# ---- la bolsa de dormir abierta
limpio();bpy.ops.wm.obj_import(filepath=A+'Mesh/Sleeping Bags/OBJ/SleepingBags_Green.obj',use_split_groups=True,use_split_objects=False)
def acomodar(l):
    # al medio, acostada a lo largo de z
    l=l.copy();p=l[:,[0,2]];p=p-p.mean(0);w,v=np.linalg.eigh(np.cov(p.T));d=v[:,1];s,k=d[0],d[1];x=p[:,0]*k-p[:,1]*s;z=p[:,0]*s+p[:,1]*k
    l[:,0]=x-(x.min()+x.max())/2;l[:,2]=z-(z.min()+z.max())/2;l[:,1]-=l[:,1].min();return l
guardar('bolsa',acomodar(np.concatenate([tris(o) for o in bpy.context.scene.objects if o.type=='MESH' and any(n in o.name for n in ('Cube.014','Cube.021'))])),'bolsa')
# ---- el fogón: las piedras, la ceniza y las brasas por un lado; los leños, más bajos, por otro
o=gl('SM_Campfire');piedras,lenos=[],[]
for p in partes(o):
    l=tris(p);h=l[:,1].max()-l[:,1].min()
    (lenos if h>.28 else piedras).append(l)
print('  fogón: partes',len(piedras),len(lenos),'alto de las piedras',max(l[:,1].max() for l in piedras))
z=np.concatenate(lenos);z[:,1]*=.42;guardar('piedras',np.concatenate(piedras),'madera');guardar('lenos',z,'madera')
# ---- el baúl y su tapa (con la bisagra en el cero)
o=gl('SM_StorageChest');menos(o,.6);guardar('baul',tris(o),'madera')
o=gl('SM_StorageChest_Lid');menos(o,.6);guardar('tapa',tris(o),'madera')
# ---- la leñera: los palos, y cada leño aparte, de abajo para arriba
o=gl('SM_LogPile');postes,troncos=[],[]
for p in partes(o):
    l=tris(p);d=l[:,:3].max(0)-l[:,:3].min(0);(postes if d[1]>.4 else troncos).append(l)
troncos.sort(key=lambda l:(round(l[:,1].mean(),1),l[:,2].mean()));print('  leñera: postes',len(postes),'leños',len(troncos),[len(t)//3 for t in troncos])
guardar('postes',np.concatenate(postes),'madera')
for i,t in enumerate(troncos): guardar('tronco%d'%i,t,'madera')
SALE['im']={'madera':imagen(B+'Textures/T_BSB_Stations_BaseColor.png',1024,78),'carpa':imagen(A+'Texture/Tents/Tent_Orange.png',512),'palos':imagen(A+'Texture/Tent Accessories/Poles.png',64),'bolsa':imagen(A+'Texture/SleepingBags/SleepingBag_Green.png',384)}
for k,v in SALE['im'].items(): print(k,len(v)//1024,'KB')
json.dump(SALE,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'modelos.json'),'w'));print(os.path.getsize('modelos.json')//1024 if os.path.exists('modelos.json') else '','KB en total')
