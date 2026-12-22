// Une los movimientos que ya existen en el juego con los nuevos, y revisa que cada animación use solo movimientos y caras reales.
import {RAIZ} from './cargar.mjs'; import fs from 'node:fs';
export const A=JSON.parse(fs.readFileSync(RAIZ+'/src/juego/ajustes/ajustes.json','utf8'));
export const {NUEVOS}=await import('./movimientos.mjs');
const {gestoPorId}=await import(RAIZ+'/src/juego/caras/caras-lista-de-gestos.ts');
const M=A.actos.momento;
export const EXISTENTES={ella:{},ellos:{}};
for(const q of A.ella.poses) EXISTENTES.ella[q.id]=q;
for(const acto of ['abrazo','mamada','momento']){ for(const [k,v] of Object.entries(A.actos[acto].ella??{})) EXISTENTES.ella[acto+'/'+k]=v; for(const [k,v] of Object.entries(A.actos[acto].el??{})) EXISTENTES.ellos[acto+'/'+k]=v; }
for(const [k,v] of Object.entries(M.posturas)){ EXISTENTES.ella['postura/'+k]=v.ella; EXISTENTES.ellos['postura/'+k]=v.el; }
for(const [k,v] of Object.entries(M.reaccionesEl)) EXISTENTES.ellos['reaccion/'+k]=v;
EXISTENTES.ellos.parado=A.el.parado;
export const NUEVOS_POR={ella:{},ellos:{}};
for(const m of NUEVOS) NUEVOS_POR[m.de==='ella'?'ella':'ellos'][m.id]=m;
export const cuerpoDe=(quien)=>quien==='ella'?'ella':'ellos';
export function resolver(quien,mov){ const c=cuerpoDe(quien); if(EXISTENTES[c][mov]) return {pose:EXISTENTES[c][mov],nuevo:false}; if(NUEVOS_POR[c][mov]) return {pose:NUEVOS_POR[c][mov].pose,nuevo:true}; throw new Error(`no existe el movimiento ${quien}/${mov}`); }
export function caraOk(c){ if(!gestoPorId(c)) throw new Error('no existe la cara '+c); return c; }
/** Todas las listas de pasos de una animación (sola o con casos). */
export function listas(anim){ if(!anim) return []; const arr=Array.isArray(anim)?anim:[anim]; const out=[];
  for(const a of arr){
    if(a.casos) for(const [k,pasos] of Object.entries(a.casos)) out.push({quien:a.quien,etiqueta:k,pasos});
    else if(a.caras) for(const [k,cs] of Object.entries(a.caras)){ if(cs.length!==a.pasos.length) throw new Error('caras y pasos no coinciden en '+k); out.push({quien:a.quien,etiqueta:k,pasos:a.pasos.map((s,i)=>({...s,cara:cs[i]}))}); }
    else out.push({quien:a.quien,etiqueta:a.si?'si '+a.si:'',pasos:a.pasos??[]});
  } return out; }
