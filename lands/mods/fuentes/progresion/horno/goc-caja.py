# El sello de las cajas de cartón: goc-dibujo.png, sin letras, chico y grueso sobre el color del cartón.   python3 goc-caja.py
import base64,io
from PIL import Image,ImageFilter
i=Image.open('goc-dibujo.png');b=Image.new('RGB',(512,512),(0xb9,0x8d,0x5f));b.paste(i,(0,0),i);b=b.filter(ImageFilter.MinFilter(7)).resize((96,96),Image.LANCZOS)
o=io.BytesIO();b.save(o,'WEBP',quality=92);open('goc-caja.txt','w').write('data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode())
