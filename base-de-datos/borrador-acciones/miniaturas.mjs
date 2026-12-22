// Convierte cada postura en una imagen chica (PNG) para ponerla en el PDF.
import fs from 'node:fs'; import crypto from 'node:crypto'; import {createRequire} from 'node:module';
const {dibujo}=await import('./dibujo.mjs');
export const claveDe=(quien,pose,cara)=>crypto.createHash('md5').update(JSON.stringify([quien,pose,cara])).digest('hex').slice(0,12);
export async function miniaturas(lista){ // lista: [{quien,pose,cara}]
  fs.mkdirSync('mini',{recursive:true});
  const faltan=[...new Map(lista.map(t=>[claveDe(t.quien,t.pose,t.cara),t])).entries()].filter(([k])=>!fs.existsSync(`mini/${k}.png`));
  if(!faltan.length) return;
  const {chromium}=createRequire('/opt/')('playwright'); const b=await chromium.launch();
  for(let i=0;i<faltan.length;i+=24){
    const lote=faltan.slice(i,i+24);
    fs.writeFileSync('lote.html',`<meta charset=utf8><style>body{margin:0;display:flex;flex-wrap:wrap;align-items:flex-start}div{line-height:0}svg{display:block}</style>${lote.map(([k,t])=>`<div id="m${k}">${dibujo(t.quien,t.pose,t.cara)}</div>`).join('')}`);
    const p=await b.newPage({viewport:{width:1400,height:1100},deviceScaleFactor:1}); await p.goto('file://'+process.cwd()+'/lote.html');
    for(const [k] of lote) await p.locator('#m'+k).screenshot({path:`mini/${k}.png`,omitBackground:true});
    await p.close();
  }
  await b.close();
}
