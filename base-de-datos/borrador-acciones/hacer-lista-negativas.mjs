// Arma el PDF de la lista de acciones negativas: `node hacer-lista-negativas.mjs` desde esta carpeta.
import fs from 'node:fs'; import {createRequire} from 'node:module';
const {GRUPOS}=await import('./negativas.mjs');
const esc=(s)=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const todas=GRUPOS.flatMap((g)=>g.acciones);
if(todas.length!==80) throw new Error('deben ser 80 y son '+todas.length);
if(new Set(todas).size!==todas.length) throw new Error('hay acciones repetidas');
for(const g of GRUPOS) if(g.acciones.length!==10) throw new Error(g.nombre+' no tiene 10');
const num=(t)=>todas.indexOf(t)+1;
const TITULO='Acciones negativas'; const FECHA='22 de diciembre de 2026';
const css=`
@page{size:Letter;margin:0}
*{box-sizing:border-box} html,body{margin:0} body{font-family:Inter,system-ui,sans-serif;color:#1B1F1C;font-size:13.5px;line-height:1.5;-webkit-print-color-adjust:exact}
.hoja{width:8.5in;height:11in;padding:0.8in 0.95in 0.9in;background:#FAFAFA;position:relative;break-after:page;overflow:hidden}
.hoja:last-child{break-after:auto}
h1{font-weight:400;font-size:30px;margin:0 0 6px;letter-spacing:-.3px} h3{font-weight:500;font-size:15px;margin:0}
.sub{color:#6B716D;margin:0 0 46px}
.portada h3{margin:34px 0 8px} .portada p{margin:0 0 8px;max-width:540px}
.portada ul{margin:0;padding:0;list-style:none;max-width:560px} .portada li{padding:7px 0;border-bottom:1px solid #E3E6E3} .portada li:last-child{border-bottom:0} b{font-weight:500}
.grupo{margin:0 0 46px} .grupo:last-of-type{margin-bottom:0}
.grupo h3 span{color:#9AA09C;font-weight:400;margin-left:8px;font-size:12px}
.des{color:#6B716D;font-size:12.5px;margin:2px 0 10px}
.grupo ol{list-style:none;margin:0;padding:0}
.grupo li{display:grid;grid-template-columns:34px 1fr;padding:6.5px 0;border-bottom:1px solid #E3E6E3;align-items:baseline}
.grupo li:last-child{border-bottom:0}
.grupo li i{font-style:normal;color:#1F5C3F;font-weight:500;font-variant-numeric:tabular-nums}
.pie{position:absolute;left:0.95in;right:0.95in;bottom:0.45in;display:flex;justify-content:space-between;font-size:11px;color:#9AA09C}
`;
const grupo=(g)=>`<div class="grupo"><h3>${esc(g.nombre)}<span>${num(g.acciones[0])} a ${num(g.acciones[9])}</span></h3><p class="des">${esc(g.detalle)}</p><ol>${g.acciones.map((t)=>`<li><i>${num(t)}</i><span>${esc(t)}</span></li>`).join('')}</ol></div>`;
const hojas=[];
hojas.push(`<h1>${TITULO}</h1>
<p class="sub">Lista de 80 · Borrador para que me digas sí o no · ${FECHA}</p>
<div class="portada">
<h3 style="margin-top:0">Qué es esto</h3>
<p>Son 80 acciones para engañarlo y hacerlo sentir mal. Cada una dice qué haces, con quién y dónde, como tus tres ejemplos.</p>
<p>Por ahora es solo la lista de nombres. No registré nada en la base de datos.</p>
<h3>Cómo leerla</h3>
<ul>
<li><b>Tú</b> eres ella. <b>Él</b> es tu pareja. <b>Otro</b> es la persona con la que lo engañas.</li>
<li>Van en 8 grupos de 10. Dentro de cada grupo, de la más leve a la más fuerte.</li>
<li>Tus tres ejemplos son la <b>1</b>, la <b>11</b> y la <b>61</b>.</li>
</ul>
<h3>Lo que decidí yo y puedes cambiar</h3>
<ul>
<li>Usé las personas y los lugares que ya tiene tu juego: su hermano, su mejor amigo, su compañero, tu ex, su oficina, el gym, el hotel.</li>
<li>Usé las palabras del juego: «coger» en lugar de «tener sexo», y «tú» en lugar de «ella».</li>
<li>Los 8 grupos y sus nombres.</li>
</ul>
<h3>Cómo contestarme</h3>
<p>Con una frase basta. Por ejemplo: «todo sí», «quita la 20» o «cambia la 34 por otra».</p>
</div>`);
for(let i=0;i<GRUPOS.length;i+=2) hojas.push(grupo(GRUPOS[i])+grupo(GRUPOS[i+1]));
const html=`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${TITULO} · lista · borrador</title><style>${css}</style></head><body>
${hojas.map((h,i)=>`<section class="hoja">${h}<div class="pie"><span>${TITULO} · borrador</span><span>${i+1} de ${hojas.length}</span></div></section>`).join('\n')}
</body></html>`;
fs.writeFileSync('negativas.html',html);
const {chromium}=createRequire('/opt/')('playwright'); const b=await chromium.launch(); const pg=await b.newPage();
await pg.goto('file://'+process.cwd()+'/negativas.html'); await pg.evaluate(()=>document.fonts.ready);
// ninguna hoja se debe desbordar
const sobra=await pg.evaluate(()=>[...document.querySelectorAll('.hoja')].map((h)=>{const p=h.querySelector('.pie').getBoundingClientRect().top;const u=[...h.children].filter((c)=>!c.classList.contains('pie')).pop().getBoundingClientRect().bottom;return Math.round(p-u)}));
await pg.pdf({path:'acciones-negativas-lista-borrador.pdf',format:'Letter',printBackground:true,preferCSSPageSize:true});
await b.close(); console.log('lista lista', todas.length, 'acciones ·', hojas.length, 'hojas · espacio libre por hoja (px):', sobra.join(', '));
