from pypdf import PdfReader, PdfWriter
import re
c=PdfReader('contenido.pdf'); w=PdfWriter()
for p in c.pages:
    f=PdfReader('fondo.pdf').pages[0]
    f.merge_page(p); w.add_page(f)
w.add_metadata({'/Title':'Acciones del juego - borrador'})
w.write('acciones-del-juego-borrador.pdf')
r=PdfReader('acciones-del-juego-borrador.pdf'); print('paginas',len(r.pages))
ini={}
for i,p in enumerate(r.pages):
    m=re.search(r'Acción (\d+) de 50',p.extract_text() or '')
    if m: ini[int(m.group(1))]=i+1
fin=max(i+1 for i,p in enumerate(r.pages) if 'Movimientos nuevos' in (p.extract_text() or '') and 'posturas que no' in (p.extract_text() or ''))
ks=sorted(ini); print('acciones',len(ks),'| de dos hojas:',[k for k in ks if (ini.get(k+1,fin))-ini[k]>1])
