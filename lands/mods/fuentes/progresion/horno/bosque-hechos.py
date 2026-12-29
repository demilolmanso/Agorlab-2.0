# Rehace solo los árboles inventados acá (pinos, pinitos y abedules), sin la carpeta de Quaternius, y los pone en bosque.json. Uso: python3 bosque-hechos.py
# Saca las funciones de bosque.py, así hay una sola versión de cada una. La imagen no se toca
import json,base64,re,numpy as np
A=__file__.rsplit('/',1)[0]+'/' if '/' in __file__ else './'
t=open(A+'bosque.py').read()
def entre(a,b):return t[t.index(a):t.index(b)]
LUG={'Leaves':(0,0,256),'Rocks_Diffuse':(256,0,256),'Leaves_NormalTree':(0,256,128),'Leaves_TwistedTree':(128,256,128),'Leaf_Pine':(0,384,128),'corteza':(384,256,128),'abedul':(256,384,128)}
leer=lambda n:None
exec(entre('class M:','def corteza('));exec(entre('CORT=','def arbol('));exec(entre('def tira(',"def caido("))
v=json.load(open(A+'bosque.json'));v.update(S);json.dump(v,open(A+'bosque.json','w'),separators=(',',':'))
