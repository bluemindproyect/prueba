// Arma el PDF de las listas de situaciones: `node hacer-situaciones.mjs` desde esta carpeta.
import fs from 'node:fs'; import {createRequire} from 'node:module'; import {execFileSync} from 'node:child_process';
const {ACCION_1}=await import('./situaciones-1.mjs'); const {ACCION_5}=await import('./situaciones-5.mjs');
const {ACCION_9}=await import('./situaciones-9.mjs'); const {ACCION_10}=await import('./situaciones-10.mjs');
const {ESTADO,ACCION_3,ACCION_19,ACCION_36}=await import('./cambios-negativas.mjs');
const esc=(s)=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const TITULO='Acciones negativas'; const FECHA='22 de diciembre de 2026'; const SALIDA='acciones-negativas-situaciones-borrador.pdf';

// ---------- revisiones ----------
const listas=[[ACCION_1,50],[ACCION_5,20],[ACCION_9,20],[ACCION_10,30]];
const todos=[]; const PROHIBIDAS=/miembro viril|falo\b|zona íntima|trasero|hacer el amor|éxtasis|lujuria|escalofrío|olas de placer|tuvieron sexo|tener sexo(?!»)/i;
for(const [a,min] of listas){
  const items=a.bloques.flatMap((b)=>b.items); a.total=items.length;
  if(items.length<min) throw new Error(`la ${a.id} tiene ${items.length} y deben ser al menos ${min}`);
  items.forEach((x,i)=>{ x.cod=`${a.id}.${String(i+1).padStart(2,'0')}`;
    for(const k of ['t','m','tr','in','out','rec']) if(!x[k]||!x[k].trim()) throw new Error(`${x.cod} sin ${k}`);
    if(a.id===10&&!x.sen) throw new Error(`${x.cod} sin señal`);
    todos.push(x); });
}
const rep=(k)=>{const v=todos.map((x)=>x[k]); const d=v.filter((y,i)=>v.indexOf(y)!==i); if(d.length) throw new Error(`repetido en ${k}: ${d[0]}`)};
rep('t'); rep('m');
for(const x of [...todos,ACCION_3.ficha,ACCION_19.ficha,ACCION_36.ficha]) for(const k of ['m','out','tr','in']) if(PROHIBIDAS.test(x[k])) throw new Error(`palabra que el juego no usa en ${x.cod??x.t}: ${x[k]}`);
ACCION_3.opciones.forEach((o,i)=>{o.cod=`3.${String(i+1).padStart(2,'0')}`});
const nExisten=ACCION_3.opciones.filter((o)=>o.existe).length;

// ---------- piezas ----------
const campo=(et,v)=>v?`<div class="f"><span>${et}</span><div>${esc(v)}</div></div>`:'';
const ficha=(x)=>`<article class="card"><h4>${x.cod?`<i>${x.cod}</i>`:''}${esc(x.t)}</h4><p class="m">${esc(x.m)}</p>${campo('Señal',x.sen)}${campo('Trigger',x.tr)}${campo('Input',x.in)}${campo('Output',x.out)}${campo('Recursos',x.rec)}</article>`;
const PARTES=[ACCION_1,ACCION_3,ACCION_5,ACCION_9,ACCION_10,ACCION_19,ACCION_36];
const cabeza=(a,i)=>`<p class="arriba">Parte ${i+1} de ${PARTES.length}</p><h1>Acción ${a.id}</h1><h2>${esc(a.nombre)}</h2><p class="sub">${esc(a.detalle)}</p>`;
const cuerpo=(a)=>{
  if(a.bloques) return a.bloques.map((b)=>`<h3 class="bloque">${esc(b.nombre)}<span>${b.items[0].cod} a ${b.items[b.items.length-1].cod}</span></h3>${b.items.map(ficha).join('')}`).join('');
  let h=ficha(a.ficha);
  if(a.opciones) h+=`<h3 class="bloque">Las ${a.opciones.length} opciones<span>${nExisten} ya existen, ${a.opciones.length-nExisten} son nuevas</span></h3>`+a.opciones.map((o)=>`<article class="card op"><h4><i>${o.cod}</i>${esc(o.t)}<em>${o.min} min · ${o.existe?'ya existe':'nueva'}</em></h4><p class="m">${esc(o.dice)}</p><p class="nota">${esc(o.nota)}</p></article>`).join('');
  if(a.reglas) h+=`<h3 class="bloque">Las reglas</h3><ul class="lista">${a.reglas.map((r)=>`<li>${esc(r)}</li>`).join('')}</ul>`;
  if(a.reacciones) h+=`<h3 class="bloque">Cómo reacciona el segundo si no te bañaste</h3>`+a.reacciones.map((r)=>`<article class="card ancha"><h4>${esc(r.quien)}<em>${esc(r.rasgo)}</em></h4>${campo('Siempre',r.sin)}${campo('Si sabe quién',r.conoce)}</article>`).join('');
  return h;
};
const queTrae=(a)=>a.bloques?`${a.total} situaciones`:a.opciones?`${a.opciones.length} opciones`:a.reacciones?`${a.reacciones.length} reacciones`:'1 ficha';

const css=`
@page{size:Letter;margin:0.6in 0.85in 0.75in}
*{box-sizing:border-box} body{margin:0;font-family:Inter,system-ui,sans-serif;color:#1B1F1C;font-size:13px;line-height:1.5;-webkit-print-color-adjust:exact}
h1{font-weight:400;font-size:30px;margin:0 0 4px;letter-spacing:-.3px} h2{font-weight:400;font-size:19px;margin:0 0 6px;letter-spacing:-.1px;max-width:560px;line-height:1.3} h3{font-weight:500;font-size:15px;margin:0} b{font-weight:500}
.sub{color:#6B716D;margin:0 0 26px;max-width:560px} .arriba{color:#9AA09C;font-size:12px;margin:0 0 4px}
.salto{break-before:page}
.portada h3{margin:30px 0 8px} .portada p{margin:0 0 8px;max-width:560px}
.portada ul{margin:0;padding:0;list-style:none;max-width:580px} .portada li{padding:6px 0;border-bottom:1px solid #E3E6E3;display:grid;grid-template-columns:96px 1fr;column-gap:10px} .portada li:last-child{border-bottom:0}
.portada li.una{display:block} .portada li i{font-style:normal;color:#1F5C3F;font-weight:500} .portada li.no i{color:#9AA09C}
.portada li.ind{grid-template-columns:96px 1fr 60px} .portada li.ind em{font-style:normal;color:#9AA09C;text-align:right}
.bloque{margin:22px 0 2px;padding-bottom:8px;border-bottom:1px solid #1B1F1C;break-after:avoid} .bloque span{color:#9AA09C;font-weight:400;font-size:12px;margin-left:10px}
.card{break-inside:avoid;padding:8px 0 9px;border-bottom:1px solid #E3E6E3}
.card h4{margin:0 0 3px;font-size:14px;font-weight:500} .card h4 i{font-style:normal;color:#1F5C3F;margin-right:10px;font-variant-numeric:tabular-nums} .card h4 em{font-style:normal;font-weight:400;color:#9AA09C;font-size:12px;margin-left:10px}
.m{margin:0 0 4px;max-width:none;line-height:1.45} .nota{margin:0;color:#6B716D;font-size:12.5px}
.f{display:grid;grid-template-columns:70px 1fr;font-size:12.5px;line-height:1.4;padding:1px 0} .f span{color:#6B716D}
.op .m{margin-bottom:2px} .ancha .f{grid-template-columns:96px 1fr}
.lista{margin:0;padding:0;list-style:none} .lista li{padding:7px 0;border-bottom:1px solid #E3E6E3}
`;
const armar=(pag)=>`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${TITULO} · situaciones · borrador</title><style>${css}</style></head><body>
<section class="portada">
<h1>${TITULO}</h1>
<p class="sub" style="margin-bottom:40px">Tus cambios y las listas que pediste · Borrador · ${FECHA}</p>
<h3 style="margin-top:0">Lo que entendí de tu respuesta</h3>
<p>Los números son los de la lista de 80 que te mandé antes. No registré nada en la base de datos.</p>
<h3>Se quedan</h3>
<ul>${ESTADO.seQuedan.map((x)=>`<li><i>${esc(x.n)}</i><span>${esc(x.nota)}</span></li>`).join('')}</ul>
<h3>Se van</h3>
<ul>${ESTADO.seVan.map((x)=>`<li class="no"><i>${esc(x.n)}</i><span>${esc(x.nota)}</span></li>`).join('')}</ul>
<h3>De estas no me dijiste nada</h3>
<p>${esc(ESTADO.sinRespuesta)}.</p>
<p>Las dejé aparte y no las toco. Varias ya caben dentro de la lista de la acción 1: la tina, su escritorio, los vestidores.</p>
</section>
<section class="portada salto">
<h3 style="margin-top:0">Qué trae este documento</h3>
<ul>${PARTES.map((a,i)=>`<li class="ind"><i>Acción ${a.id}</i><span>${esc(a.nombre)} · ${queTrae(a)}</span><em>hoja ${pag[i]??'–'}</em></li>`).join('')}</ul>
<h3>Cómo leer cada situación</h3>
<ul>
<li><i>Texto</i><span>Debajo del título va cómo se vive el momento, escrito como el juego.</span></li>
<li><i>Trigger</i><span>Lo que tiene que estar pasando para que esa situación aparezca.</span></li>
<li><i>Input</i><span>Lo que tú tocas o eliges en la pantalla.</span></li>
<li><i>Output</i><span>Lo que cambia después. Los números son los que ya usa tu juego.</span></li>
<li><i>Recursos</i><span>Lo que el juego necesita para mostrarla. Dice qué ya existe y qué es nuevo.</span></li>
<li><i>Señal</i><span>Solo en la acción 10: lo que él nota y lo hace sospechar.</span></li>
</ul>
<h3>Palabras que vas a ver</h3>
<ul>
<li class="una"><b>Tú</b> eres ella. <b>Él</b> es tu pareja. <b>El otro</b> es con quien lo engañas.</li>
<li class="una"><b>Satisfacción:</b> los puntos que ganas. <b>Sospecha:</b> qué tanto desconfía él.</li>
<li class="una"><b>«¡Ya viene!»</b> es la parte del juego donde él está por entrar y tienes segundos para esconder todo.</li>
</ul>
<h3>Cómo contestarme</h3>
<p>Cada situación tiene su número. Con una frase basta: «todo sí», «quita la 5.21» o «la 10.08 cámbiala».</p>
</section>
${PARTES.map((a,i)=>`<section class="salto">${cabeza(a,i)}${cuerpo(a)}</section>`).join('\n')}
</body></html>`;

const {chromium}=createRequire('/opt/')('playwright'); const b=await chromium.launch();
const pie=`<div style="width:100%;font-family:Inter,sans-serif;font-size:8.5pt;color:#9AA09C;padding:0 0.95in;display:flex;justify-content:space-between"><span>${TITULO} · borrador</span><span><span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`;
const sacar=async(pag)=>{ fs.writeFileSync('situaciones.html',armar(pag)); const pg=await b.newPage(); await pg.goto('file://'+process.cwd()+'/situaciones.html'); await pg.evaluate(()=>document.fonts.ready);
  await pg.pdf({path:'contenido-sit.pdf',format:'Letter',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:pie,preferCSSPageSize:true}); await pg.close(); };
// en qué hoja empieza cada parte (se lee del PDF ya hecho)
const PY=`
import sys,re
from pypdf import PdfReader
r=PdfReader('contenido-sit.pdf'); n=int(sys.argv[1]); out=[]
for k in range(1,n+1):
    out.append(next((i+1 for i,p in enumerate(r.pages) if re.search(r'Parte %d de %d'%(k,n),p.extract_text() or '')),0))
print(','.join(map(str,out)),len(r.pages))
`;
const hojas=()=>{const [l,t]=execFileSync('python3',['-c',PY,String(PARTES.length)],{stdio:['ignore','pipe','ignore']}).toString().trim().split(' '); return [l.split(',').map(Number),Number(t)]};
await sacar([]); let [pag]=hojas(); await sacar(pag); let [pag2,total]=hojas();
if(pag.join()!==pag2.join()) throw new Error('las hojas del índice se movieron');
const f=await b.newPage(); await f.setContent('<style>@page{size:Letter;margin:0}html,body{margin:0;height:100%;background:#FAFAFA}</style><body></body>'); await f.pdf({path:'fondo.pdf',format:'Letter',printBackground:true,preferCSSPageSize:true}); await b.close();
execFileSync('python3',['-c',`
from pypdf import PdfReader, PdfWriter
c=PdfReader('contenido-sit.pdf'); w=PdfWriter()
for p in c.pages:
    f=PdfReader('fondo.pdf').pages[0]; f.merge_page(p); w.add_page(f)
w.add_metadata({'/Title':'Acciones negativas - situaciones - borrador'}); w.write('${SALIDA}')
`],{stdio:['ignore','ignore','ignore']});
console.log('listo ·', listas.map(([a])=>`acción ${a.id}: ${a.total}`).join(' · '), '·', total, 'hojas · empiezan en', pag2.join(', '));
