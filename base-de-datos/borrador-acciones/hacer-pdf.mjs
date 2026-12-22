// Arma el PDF del borrador: `node hacer-pdf.mjs && python3 unir.py` desde esta carpeta.
import fs from 'node:fs'; import {createRequire} from 'node:module';
const R=await import('./registro.mjs'); const {ACCIONES,TIPOS}=await import('./acciones.mjs'); const {miniaturas,claveDe}=await import('./miniaturas.mjs');
const esc=(s)=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const SING={Positivas:'Positiva',Negativas:'Negativa','Dañinas':'Dañina','Ultra dañinas':'Ultra dañina',Crueles:'Cruel',Neutras:'Neutra'};
const QUIEN={ella:'Tú',el:'Él',otro:'La otra persona',testigo:'Un testigo'};

/* ---------- JSON compacto: en una línea si cabe, si no se abre un nivel ---------- */
function fmt(v,ind=0,ya=0,ancho=92){
  const uno=JSON.stringify(v,null,1).replace(/\n\s*/g,' ').replace(/\[ /g,'[').replace(/ \]/g,']');
  if(typeof v!=='object'||v===null||uno.length+ind+ya<=ancho) return uno;
  const sp=' '.repeat(ind+2);
  if(Array.isArray(v)) return '[\n'+v.map(x=>sp+fmt(x,ind+2,0,ancho)).join(',\n')+'\n'+' '.repeat(ind)+']';
  return '{\n'+Object.entries(v).map(([k,x])=>sp+JSON.stringify(k)+': '+fmt(x,ind+2,JSON.stringify(k).length+2,ancho)).join(',\n')+'\n'+' '.repeat(ind)+'}';
}
const J=JSON.stringify, uno=(v)=>JSON.stringify(v,null,1).replace(/\n\s*/g,' ').replace(/\[ /g,'[').replace(/ \]/g,']');
const pasoTxt=(s)=>'{ '+Object.entries(s).map(([k,v])=>`${J(k)}: ${J(v)}`).join(', ')+' }';
const GRANDES=['pasos','casos','caras','probabilidad_por_etapa'], ANCHO=90;
/** Una animación en JSON apretado: un paso por línea. */
function fmtAnim(a,ind=0){
  const sp=' '.repeat(ind), L=[]; let cur='{ ';
  for(const [k,v] of Object.entries(a)){ if(GRANDES.includes(k)) continue; const parte=`${J(k)}: ${typeof v==='object'?uno(v):J(v)}, `; if((sp+cur+parte).length>ANCHO&&cur.trim()!=='{'){ L.push(cur.trimEnd()); cur='  '; } cur+=parte; }
  const big=GRANDES.filter(k=>a[k]!==undefined);
  big.forEach((k,bi)=>{ const cierra=bi===big.length-1?' }':',';
    if((sp+cur).length+J(k).length+4>ANCHO){ L.push(cur.trimEnd()); cur='  '; }
    if(k==='pasos'){ L.push(cur+'"pasos": ['); a.pasos.forEach((s,i)=>L.push('    '+pasoTxt(s)+(i<a.pasos.length-1?',':' ]'+cierra))); }
    else if(k==='casos'){ L.push(cur+'"casos": {'); const es=Object.entries(a.casos); es.forEach(([ck,ps],i)=>{ const fin=i<es.length-1?',':' }'+cierra;
        const una='    '+J(ck)+': [ '+ps.map(pasoTxt).join(', ')+' ]'+fin;
        if((sp+una).length<=ANCHO) L.push(una); else { L.push('    '+J(ck)+': ['); ps.forEach((s,j)=>L.push('      '+pasoTxt(s)+(j<ps.length-1?',':' ]'+fin))); } }); }
    else { L.push(cur+J(k)+': {'); const es=Object.entries(a[k]); es.forEach(([ck,v],i)=>L.push('    '+J(ck)+': '+uno(v)+(i<es.length-1?',':' }'+cierra))); }
    cur='  '; });
  if(!big.length) L.push(cur.replace(/, $/,'')+' }');
  return L.map(l=>sp+l).join('\n');
}
function fmtLista(arr){ const t=arr.map(x=>fmtAnim(x,2)).join(',\n'); return '[ '+t.slice(2)+' ]'; }
const orden=(v)=>Array.isArray(v)?v.map(orden):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,orden(v[k])])):v;
const igual=(txt,obj)=>{ if(J(orden(JSON.parse(txt)))!==J(orden(obj))) throw new Error('el JSON impreso no coincide con el dato'); return txt; };
const limpia=(a)=>{ if(!a) return a; const o={...a}; if(o.pasos&&!o.pasos.length) delete o.pasos; return o; };

/* ---------- miniaturas ---------- */
const pedir=[]; 
function mini(quien,paso){ const r=R.resolver(quien,paso.mov); const cara=paso.cara??r.pose.cara??(quien==='ella'?'neutra':'sereno'); pedir.push({quien,pose:r.pose,cara}); return `mini/${claveDe(quien,r.pose,cara)}.png`; }
const clave=(pasos)=>pasos.reduce((m,s)=>s.quedarse>m.quedarse?s:m,pasos[0]);
function nuevosDe(anim){ const s=new Set(); for(const l of R.listas(anim)) for(const p of l.pasos) if(R.resolver(l.quien,p.mov).nuevo) s.add(p.mov); return [...s]; }
function etiqueta(a,anim,esProvoca){ const n=nuevosDe(anim);
  if(n.length) return `${a.existe?'Parte ya existe. ':'Animación nueva. '}Movimientos nuevos: ${n.map(x=>`<b>${esc(x)}</b>`).join(', ')}.`;
  return a.existe?'Ya existe en el juego.':'Animación nueva, armada con movimientos que ya existen.'; }

function tiraHace(a){ const h=a.hace; return `<div class="tira">${h.pasos.map((s,i)=>`${i?'<span class="fl">→</span>':''}<figure><img src="${mini('ella',s)}"><figcaption>${esc(s.mov.split('/').pop())}</figcaption></figure>`).join('')}${h.repetir?`<span class="rep">↻ se repite</span>`:''}</div>`; }
const BONITO={timido:'tímido',culpa:'con culpa',miedo:'con miedo',carcel:'cárcel',psiquiatrico:'psiquiátrico'};
function tiraProvoca(a){ const fs_=R.listas(a.provoca).filter(l=>l.pasos.length).map(l=>({quien:l.quien,et:BONITO[l.etiqueta]??l.etiqueta,paso:clave(l.pasos)}));
  return `<div class="tira provoca">${fs_.map(f=>`<figure><img src="${mini(f.quien,f.paso)}"><figcaption><i>${QUIEN[f.quien]}</i>${f.et?esc(f.et):''}</figcaption></figure>`).join('')}</div>`; }

function hoja(a,i){
  const pr=a.provoca;
  return `<section class="accion">
  <p class="arriba">Acción ${i+1} de ${ACCIONES.length}</p>
  <div class="cab"><p class="et1"><span class="n">1</span><span class="et">Nombre de la acción</span></p><h2>${esc(a.nombre)}</h2>${a.nota?`<p class="nota">${esc(a.nota)}</p>`:''}</div>
  <div class="dos"><div class="p"><span class="n">2</span><span class="et">Tipo</span><div class="v">${SING[a.tipo]}</div></div><div class="p"><span class="n">3</span><span class="et">Nivel</span><div class="v">${a.nivel} de 5</div></div></div>
  <div class="p"><span class="n">4</span><span class="et">Qué impacta</span><div class="v"><ul>${a.impacta.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>
  <div class="p ancho"><span class="n">5</span><span class="et">Animación que hace</span><div class="v">${tiraHace(a)}<pre>${esc(igual(fmtAnim(a.hace),a.hace))}</pre><p class="pie">${etiqueta(a,a.hace)}</p></div></div>
  <div class="p"><span class="n">6</span><span class="et">Cosas con las que interactúa</span><div class="v">${a.cosas.map(esc).join(' · ')}</div></div>
  ${pr?`<div class="p ancho"><span class="n">7</span><span class="et">Animación que provoca</span><div class="v">${tiraProvoca(a)}<pre>${esc(igual(fmtLista(pr.map(limpia)),pr.map(limpia)))}</pre><p class="pie">${etiqueta(a,pr,true)}</p></div></div>`:`<div class="p"><span class="n">7</span><span class="et">Animación que provoca</span><div class="v">${esc(a.provocaTexto)}</div></div>`}
  <div class="p"><span class="n">8</span><span class="et">Puntos de satisfacción</span><div class="v">${esc(a.sat)}</div></div>
</section>`;
}

/* ---------- movimientos nuevos ---------- */
const usados={ella:new Set(),ellos:new Set()};
for(const a of ACCIONES) for(const an of [a.hace,a.provoca]) for(const l of R.listas(an)) for(const s of l.pasos) if(R.resolver(l.quien,s.mov).nuevo) usados[R.cuerpoDe(l.quien)].add(s.mov);
const sinUsar=R.NUEVOS.filter(m=>!usados[m.de==='ella'?'ella':'ellos'].has(m.id)); if(sinUsar.length) throw new Error('movimientos nuevos sin usar: '+sinUsar.map(m=>m.id));
const nExist=Object.keys(R.EXISTENTES.ella).length+Object.keys(R.EXISTENTES.ellos).length, nNuevos=R.NUEVOS.length;
function movNuevo(m){ const quien=m.de==='ella'?'ella':'el'; const cara=m.pose.cara??m.cara; pedir.push({quien,pose:m.pose,cara}); const {id,nombre,cara:_c,...ang}=m.pose;
  return `<div class="mov"><img src="mini/${claveDe(quien,m.pose,cara)}.png"><div><p class="mn"><code>${esc(m.id)}</code> ${esc(m.nombre)}</p><pre>${esc(uno(ang))}</pre></div></div>`; }

const hojas=ACCIONES.map(hoja).join('\n');
const nSat=ACCIONES.filter(a=>a.sat!=='No cambia.').length, nExisteAnim=ACCIONES.filter(a=>a.existe).length;
const grupo=([t,d])=>{ const l=ACCIONES.map((a,i)=>({a,i})).filter(x=>x.a.tipo===t); return `<div class="grupo"><h3>${t} <span>${l.length}</span></h3><p class="des">${d}</p><ul>${l.map(x=>`<li><span>${x.i+1}</span>${esc(x.a.nombre)}</li>`).join('')}</ul></div>`; };
const indice=`<div>${TIPOS.slice(0,3).map(grupo).join('')}</div><div>${TIPOS.slice(3).map(grupo).join('')}</div>`;
const movsElla=R.NUEVOS.filter(m=>m.de==='ella').map(movNuevo).join(''), movsEl=R.NUEVOS.filter(m=>m.de!=='ella').map(movNuevo).join('');
await miniaturas(pedir);

const css=`
@page{size:Letter;margin:0.6in 0.85in 0.75in}
*{box-sizing:border-box} body{margin:0;font-family:Inter,system-ui,sans-serif;color:#1B1F1C;font-size:13px;line-height:1.55;-webkit-print-color-adjust:exact}
h1{font-weight:400;font-size:30px;margin:0 0 6px;letter-spacing:-.3px} h2{font-weight:400;font-size:23px;margin:2px 0 4px;letter-spacing:-.2px} h3{font-weight:500;font-size:15px;margin:0}
.sub{color:#6B716D;margin:0 0 44px} .portada h3{margin:30px 0 8px} .portada p{margin:0 0 8px;max-width:560px} .portada ul{margin:0;padding:0;list-style:none;max-width:580px} .portada li{padding:5px 0;border-bottom:1px solid #E3E6E3} .portada li b{font-weight:500}
.portada li:last-child{border-bottom:0}
.salto{break-before:page}
.indice{display:grid;grid-template-columns:1fr 1fr;column-gap:48px;margin-top:20px} .grupo{break-inside:avoid;margin:0 0 14px} .grupo h3 span{color:#9AA09C;font-weight:400;margin-left:6px} .des{color:#6B716D;font-size:12px;margin:2px 0 6px}
.portada .grupo ul{list-style:none;margin:0;padding:0;max-width:none} .portada .grupo li{padding:1.5px 0;font-size:12px;line-height:1.4;border:0} .grupo li span{display:inline-block;width:26px;color:#1F5C3F}
.accion{break-before:page}
.arriba{color:#9AA09C;font-size:12px;margin:0} .nota{color:#6B716D;margin:0 0 4px;font-size:12.5px}
.cab{padding-bottom:10px;border-bottom:1px solid #E3E6E3;margin:10px 0 6px} .cab h2{margin:0 0 0 22px} .et1{margin:0;display:grid;grid-template-columns:22px 1fr} .cab .nota{margin:2px 0 0 22px} .dos{display:grid;grid-template-columns:1fr 1fr} .dos .p{grid-template-columns:22px 56px 1fr}
.p{display:grid;grid-template-columns:22px 158px 1fr;align-items:baseline;padding:4px 0;break-inside:avoid}
.p.ancho{grid-template-columns:22px 1fr;break-inside:auto} .p.ancho .v{grid-column:2;margin-top:2px}
.n{color:#1F5C3F;font-weight:500} .et{color:#6B716D} .v ul{margin:0;padding:0;list-style:none} .v li{padding:1.5px 0 1.5px 12px;position:relative} .v li:before{content:'';position:absolute;left:0;top:10px;width:4px;height:4px;border-radius:2px;background:#9AA09C}
code,pre{font-family:'JetBrains Mono','DejaVu Sans Mono',monospace} code.id{font-size:11px;color:#9AA09C;margin-left:8px}
pre{font-size:11px;line-height:1.42;background:#F1F3F1;border-radius:10px;padding:8px 12px;margin:3px 0 2px;white-space:pre-wrap;word-break:break-word;color:#2a2f2b}
.pie{font-size:11.5px;color:#9AA09C;margin:3px 0 0} .pie b{color:#1F5C3F;font-weight:500}
.tira{display:flex;align-items:flex-start;gap:2px;margin:2px 0 2px;break-inside:avoid;flex-wrap:wrap} figure{margin:0;min-width:64px;text-align:center} figure img{height:84px;width:auto;display:block;margin:0 auto}
figcaption{font-size:11px;color:#6B716D;line-height:1.25;min-height:14px} figcaption i{display:block;font-style:normal;color:#1B1F1C}
.provoca figure{min-width:96px;max-width:120px}
.fl{color:#C5CAC6;align-self:flex-start;margin:36px 0 0} .rep{color:#9AA09C;font-size:11.5px;align-self:flex-start;margin:36px 0 0 10px}
.mov{display:grid;grid-template-columns:96px 1fr;gap:14px;align-items:center;padding:4px 0;border-bottom:1px solid #E3E6E3;break-inside:avoid} .mov img{height:84px;width:auto;max-width:96px;object-fit:contain;margin:0 auto;display:block} .mn{margin:0 0 2px} .mn code{color:#1F5C3F;font-size:12px;margin-right:8px} .mov pre{margin:2px 0 0;padding:6px 10px}
.cierre li{padding:6px 0}
`;
const html=`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Acciones del juego · borrador</title><style>${css}</style></head><body>
<section class="portada">
<h1>Acciones del juego</h1>
<p class="sub">Borrador para que me digas sí o no · 21 de diciembre de 2026</p>
<h3>Qué es esto</h3>
<p>Son las ${ACCIONES.length} acciones que hoy existen en tu juego. Cada una viene en una hoja, con los 8 puntos que me pediste.</p>
<p>Todavía no registré nada en la base de datos. Primero necesito tu visto bueno.</p>
<h3>Cómo contestarme</h3>
<p>Con una frase basta. Por ejemplo: «todo sí», «la 12 no» o «a la 24 ponle nivel 4».</p>
<h3>Cómo leer cada hoja</h3>
<ul>
<li><b>Tipo.</b> Positiva, Negativa, Dañina, Ultra dañina, Cruel o Neutra.</li>
<li><b>Nivel.</b> Del 1 al 5: qué tanto cambia la historia. El 1 es casi nada. El 5 ya no tiene vuelta atrás.</li>
<li><b>Qué impacta.</b> Lo que cambia en las personas o en tu vida. Los números son los que usa hoy el juego.</li>
<li><b>Animación.</b> Es una lista de movimientos, uno tras otro. Arriba de cada una puse los dibujos, para que la veas sin leer el código.</li>
<li><b>Satisfacción.</b> Cuánto sube. Son los números que usa hoy el juego.</li>
</ul>
</section>
<section class="portada salto">
<h3 style="margin-top:0">Palabras que vas a ver</h3>
<ul>
<li><b>Él</b> es tu pareja. <b>La otra persona</b> es con quien estás en ese momento. <b>{nombre}</b> es su nombre: el juego lo pone solo.</li>
<li><b>Sospecha:</b> qué tanto desconfía él. <b>Cariño:</b> qué tanto te quiere. <b>Quiebre:</b> qué tan roto está por dentro.</li>
<li><b>Intriga:</b> qué tanto se pregunta qué pasa. <b>Vecinos:</b> qué tanto sospecha la gente de alrededor.</li>
<li>En el código de las animaciones: <b>mov</b> es el movimiento, <b>cara</b> es el gesto, <b>ir</b> son los segundos que tarda en llegar a esa postura y <b>quedarse</b> los segundos que se queda así.</li>
</ul>
<h3>Lo que decidí yo y puedes cambiar</h3>
<ul>
<li>El <b>tipo</b> y el <b>nivel</b> de cada acción.</li>
<li>Un sexto tipo, <b>Neutras</b>, para cosas como bañarte o esperar.</li>
<li>Las <b>animaciones</b>. Hoy el juego solo anima ${nExisteAnim} acciones. Las otras ${ACCIONES.length-nExisteAnim} las armé yo.</li>
<li><b>${nNuevos} movimientos nuevos</b> que no existían. Están dibujados al final.</li>
<li>La <b>satisfacción</b>. Hoy solo ${nSat} acciones la cambian. En las demás puse «No cambia». Si quieres que alguna sume o reste, dime cuál y cuánto.</li>
</ul>
</section><section class="portada salto"><h1>Las ${ACCIONES.length} acciones</h1><p class="sub" style="margin-bottom:0">Cada una tiene su hoja más adelante, en este orden</p>
<div class="indice">${indice}</div>
</section>
${hojas}
<section class="portada salto">
<h1>Movimientos nuevos</h1>
<p class="sub">${nNuevos} posturas que no existían en el juego</p>
<p>Un movimiento es una postura del cuerpo. Una animación es una lista de movimientos, uno tras otro.</p>
<p>Tu juego ya tiene ${nExist} movimientos. Estos ${nNuevos} no existían y los creé para estas acciones. Los dos grupos se registran en «Movimientos».</p>
<p>También les agregué a los personajes el giro de la muñeca, para que la mano se vea bien cuando estiran el brazo.</p>
<h3>Para ella · ${R.NUEVOS.filter(m=>m.de==='ella').length}</h3>
${movsElla}
<h3 class="salto" style="margin-top:0">Para él y los demás · ${R.NUEVOS.filter(m=>m.de!=='ella').length}</h3>
${movsEl}
</section>
<section class="portada salto cierre">
<h1>Si me dices que sí</h1>
<p class="sub">Esto es lo que registro en tu base de datos de Neon</p>
<ul>
<li><b>Tipos de acción:</b> ${TIPOS.length}.</li>
<li><b>Acciones:</b> ${ACCIONES.length}, cada una con sus 8 puntos tal como están aquí.</li>
<li><b>Movimientos:</b> ${nExist+nNuevos}. Los ${nExist} que ya existen y los ${nNuevos} nuevos.</li>
</ul>
<h3>Lo que sigue después</h3>
<p>Personajes, lugares, cosas y celular. Cada uno con su borrador antes de registrarlo, igual que este.</p>
</section>
</body></html>`;
fs.writeFileSync('acciones.html',html);
const {chromium}=createRequire('/opt/')('playwright'); const b=await chromium.launch(); const pg=await b.newPage();
await pg.goto('file://'+process.cwd()+'/acciones.html'); await pg.evaluate(()=>document.fonts.ready);
const pie=`<div style="width:100%;font-family:Inter,sans-serif;font-size:8.5pt;color:#9AA09C;padding:0 0.9in;display:flex;justify-content:space-between"><span>Acciones del juego · borrador</span><span><span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`;
await pg.pdf({path:'contenido.pdf',format:'Letter',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:pie,preferCSSPageSize:true});
const f=await b.newPage(); await f.setContent('<style>@page{size:Letter;margin:0}html,body{margin:0;height:100%;background:#FAFAFA}</style><body></body>'); await f.pdf({path:'fondo.pdf',format:'Letter',printBackground:true,preferCSSPageSize:true});
await b.close(); console.log('pdf listo', nExist, nNuevos, nSat, nExisteAnim, pedir.length);
