# Del logo del Gremio Orbital de Comercio (negro y celeste sobre blanco) a goc.png: 512 x 512, recortado y sin fondo.   python3 goc.py <logo.jpeg> [goc-dibujo.png, si es el que no tiene letras]
import sys
import numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
cel=(a[...,2]-a[...,0])>40
CEL=np.median(a[cel&((a[...,2]-a[...,0])>150)],0);print('celeste',CEL)
al=np.where(cel,(255-a[...,0])/(255-CEL[0]),(255-a.mean(2))/235);al=np.clip((al-.06)/.9,0,1)
o=np.zeros(a.shape[:2]+(4,));o[...,:3]=np.where(cel[...,None],CEL,(16,18,22));o[...,3]=al*255
ys,xs=np.where(al>.5);cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2
R=np.hypot(xs-cx,ys-cy).max()*1.05;print('centro',cx,cy,'radio',R)
i=Image.fromarray(o.astype('uint8'),'RGBA').crop([round(q) for q in (cx-R,cy-R,cx+R,cy+R)])
# premultiplicado al achicar, para que no quede borde claro
p=np.asarray(i).astype(float);p[...,:3]*=p[...,3:]/255;p=np.asarray(Image.fromarray(p.astype('uint8'),'RGBA').resize((512,512),Image.LANCZOS)).astype(float)
p[...,:3]=np.where(p[...,3:]>0,np.clip(p[...,:3]*255/np.maximum(p[...,3:],1),0,255),0)
Image.fromarray(p.astype('uint8'),'RGBA').save(sys.argv[2] if len(sys.argv)>2 else 'goc.png',optimize=True)
