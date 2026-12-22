import {RAIZ} from './cargar.mjs';
const {renderToStaticMarkup:r}=await import('react-dom/server'); const {jsx}=await import('react/jsx-runtime');
const B=RAIZ+'/src/juego/';
const chica=await import(B+'chica/chica-cuerpo-ropa-y-poses.tsx'); const chico=await import(B+'chico/chico-cuerpo-y-poses.tsx');
const c3=await import(B+'cuerpo3d/cuerpo-3d.ts');
export const {gestoPorId}=await import(B+'caras/caras-lista-de-gestos.ts');
const LOOKS={el:{piel:'#e9bf9b',pelo:'#2b1d14',ropa:'#4d6fa8',pantalon:'#2a2f3f'},otro:{piel:'#d9a878',pelo:'#1c1512',ropa:'#5f7f63',pantalon:'#3b3a44'},testigo:{piel:'#e3b792',pelo:'#5a4636',ropa:'#9a958c',pantalon:'#4a4a52'}};
let n=0;
/** Dibujo de una postura, encuadrado en un cuadro donde quepa todo el cuerpo. */
export function dibujo(quien,pose,cara,giro=35){
  const g=gestoPorId(cara); if(!g) throw new Error('no existe la cara '+cara);
  const look=LOOKS[quien]??LOOKS.otro;
  const c=quien==='ella'?jsx(chica.Cuerpo,{g,ropa:chica.ROPA_CASUAL,pose,giro}):jsx(chico.CuerpoChico,{look,g,pose,giro});
  n++; const cuerpo=r(c).replace(/(id="|url\(#)([^")]+)/g,(m,a,b)=>a+b+'_'+n);
  const pj=quien==='ella'?c3.ELLA_3D:c3.hombre3D(look), p3=quien==='ella'?c3.poseDeElla(pose):c3.poseDeEl(pose);
  const pts=Object.entries(c3.articulaciones3D(pj,p3,giro)).filter(([k])=>!k.startsWith('pene')).map(([,v])=>v);
  const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);
  // misma escala para todos: de pie mide 140 x 412; si se acuesta o estira, el cuadro se ensancha
  const x0=Math.min(50,Math.min(...xs)-42),x1=Math.max(190,Math.max(...xs)+42),y0=Math.min(40,Math.min(...ys)-66),y1=452;
  const w=x1-x0,h=y1-y0,k=0.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w*k)}" height="${Math.round(h*k)}" viewBox="${x0} ${y0} ${w} ${h}"><g>${cuerpo}</g></svg>`;
}
