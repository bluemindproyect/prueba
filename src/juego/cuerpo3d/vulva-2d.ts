/**
 * La parte íntima de ella dibujada en 2D, en un marco propio: x = 0 al centro; y va de 0 (el monte,
 * arriba) a `alto` (hacia el perineo). El cuerpo 3D la pone de frente o volteada (vista desde atrás).
 * Reacciona en el acto: se hincha, se moja, se abre alrededor de él, sigue cada embestida y aprieta
 * cuando ella se viene.
 * Archivo puro: devuelve SVG en texto, sin importar nada.
 */

/** Cómo reacciona su parte íntima en el acto (todo de 0 a 1, salvo `tira`). */
export interface IntimoElla {
  /** qué tan excitada: se hincha, se pone más rosa y asoma el clítoris */
  excita: number;
  /** qué tan mojada: brillo en los labios y la entrada */
  moja: number;
  /** qué tan abierta la tiene él: 1 mientras está adentro; baja despacio al salir (queda abierta un rato) */
  dentro: number;
  /** -1 a 1: con cada embestida los labios de adentro se meten (1) o salen arrastrados (-1) */
  tira: number;
  /** 0 a 1: las contracciones cuando ella se viene */
  late: number;
  /** 0 a 1: cuánta leche le dejaron adentro: blanca y espesa, se junta en la entrada y escurre */
  leche?: number;
}

export interface VulvaOp {
  /** prefijo único para los ids de filtros y degradados (dos en la misma página no deben chocar) */
  id: string;
  /** medio ancho de los labios de afuera en reposo, en unidades del dibujo */
  ancho: number;
  /** alto: del monte (y = 0) al perineo (y = alto) */
  alto: number;
  /** 0 a 1: qué tan abiertas tiene las piernas */
  apertura: number;
  /** el color de su piel (#rrggbb): de aquí salen todos los rosas */
  piel: string;
  /** el color de la sombra de su piel (#rrggbb) */
  sombra: string;
  /** cómo reacciona en el acto; sin esto, en reposo */
  intimo?: IntimoElla;
  /** hacia dónde escurre lo que cae, en el eje y del dibujo: 1 hacia el perineo (de pie o boca arriba), −1 hacia el monte (en cuatro), 0 no escurre. Sin esto, 1 */
  cae?: number;
}

const f = (n: number): string => n.toFixed(1);
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
/** Mezcla dos colores #rrggbb: 0 deja el primero, 1 el segundo. */
const mezclaHex = (a: string, b: string, t: number): string => {
  const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t).toString(16).padStart(2, '0')).join('');
};
const REPOSO: IntimoElla = { excita: 0, moja: 0, dentro: 0, tira: 0, late: 0 };

/** Su parte íntima vista de frente. Devuelve SVG suelto (sin <svg>), listo para meter en un <g>. */
export function vulvaSvg(op: VulvaOp): string {
  const { id, piel } = op, W0 = op.ancho, H = op.alto, a = clamp(op.apertura, 0, 1), S = op.sombra, io = op.intimo ?? REPOSO;
  // Los tonos de adentro salen de su piel, corridos hacia el rosa: así sirven para cualquier color de piel.
  const rosa = (t: number, hacia = '#c46a72'): string => mezclaHex(piel, hacia, t);
  const cLabio = rosa(0.2), cDentro = rosa(0.66, '#d27680'), cHondo = rosa(0.85, '#84384a'), cBordeV = rosa(0.6, '#9c5058');
  // el difuminado suave (el mismo del cuerpo), en el marco de este dibujo
  const fs = `filter="url(#${id}s)"`;
  const ex = clamp(io.excita, 0, 1), mo = clamp(io.moja, 0, 1), den = clamp(io.dentro, 0, 1), tira = clamp(io.tira, -1, 1), late = clamp(io.late, 0, 1);
  const R0 = 3.1 * den, W = Math.max(W0 * (1 + 0.12 * ex), R0 * 1.45 + 1.2), y = (v: number) => f(v * H), x = (v: number) => f(v);
  const cL = mezclaHex(cLabio, rosa(0.45, '#d0707c'), ex * 0.55);
  const cIn = mezclaHex(rosa(0.6, '#c06672'), '#b24a5c', ex * 0.4);
  const cAd = mezclaHex(cDentro, '#c4505f', ex * 0.35);
  const t1 = 0.14, t2 = 0.94, tm = (t1 + t2) / 2, yE = 0.7;
  const R = R0 * (1 - 0.12 * late);
  const iw = 0.42 + a * 2.3 + ex * 0.6;
  const abierta = a > 0.3 || ex > 0.45 || den > 0.05;
  // Texturas: grano fino de piel en los labios de afuera, y pliegues finitos (de lado a lado) en los de adentro.
  // Reflejos: un difuminado chiquito para que el brillo se vea mojado y no dibujado.
  const grano = (fr: string, sem: number, nombre: string, col: string, k: number): string =>
    `<filter id="${id}${nombre}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="${fr}" numOctaves="2" seed="${sem}" result="n"/>` +
    `<feColorMatrix in="n" type="matrix" values="0 0 0 0 ${col} 0 0 0 0 ${col} 0 0 0 0 ${col} 0 0 0 ${k} ${f(-k * 0.42)}"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
  let r = `<defs><filter id="${id}s" filterUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="160"><feGaussianBlur stdDeviation="1.3"/></filter>${grano('2.8', 4, 'p', '0.3', 1.3)}${grano('0.9 4.5', 9, 'm', '0.25', 1.5)}${grano('1.6', 2, 'l', '1', 1.2)}` +
    `<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0.14"/></filter></defs>`;
  // un reflejo: una lente fina que se adelgaza en las puntas, difuminada, y su punto de luz
  const reflejo = (x1: number, y1: number, x2: number, y2: number, w: number, o: number): string => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l * w, ny = (x2 - x1) / l * w;
    return `<path d="M${f(x1)} ${f(y1)} Q${f(mx + nx)} ${f(my + ny)} ${f(x2)} ${f(y2)} Q${f(mx - nx * 0.4)} ${f(my - ny * 0.4)} ${f(x1)} ${f(y1)}Z" fill="#fff" fill-opacity="${f(o)}" filter="url(#${id}b)"/>` +
      `<circle cx="${f(mx + nx * 0.3)}" cy="${f(my + ny * 0.3)}" r="${f(w * 0.22)}" fill="#fff" fill-opacity="${f(Math.min(0.7, o))}" filter="url(#${id}b)"/>`;
  };
  // la sombra suave alrededor (sin contorno) y el bulto de los labios de afuera
  const forma = `M0 0 C${x(-W * 0.9)} ${y(0.09)} ${x(-W * 1.15)} ${y(0.6)} ${x(-W * 0.55)} ${y(0.92)} Q0 ${y(1.03)} ${x(W * 0.55)} ${y(0.92)} C${x(W * 1.15)} ${y(0.6)} ${x(W * 0.9)} ${y(0.09)} 0 0Z`;
  r += `<path d="${forma}" fill="none" stroke="${S}" stroke-width="1.7" stroke-opacity="${f(0.18 + den * 0.08)}" ${fs}/>`;
  r += `<path d="${forma}" fill="${cL}" fill-opacity="0.5" ${fs}/><path d="${forma}" fill="${cL}" fill-opacity="0.35" transform="translate(0 ${y(0.5)}) scale(0.84 0.9) translate(0 ${y(-0.5)})"/>`;
  r += [-1, 1].map((sg) => `<ellipse cx="${x(sg * W * 0.52)}" cy="${y(0.5)}" rx="${f(W * 0.42)}" ry="${f(H * 0.42)}" fill="${cL}" fill-opacity="0.35" ${fs}/>` +
    // la luz ancha y difusa en lo más redondo de cada labio, y la sombra hacia la raja
    `<ellipse cx="${x(sg * W * 0.6)}" cy="${y(0.4)}" rx="${f(W * 0.15)}" ry="${f(H * 0.19)}" fill="#fff" fill-opacity="${f(0.1 + mo * 0.06)}" ${fs}/>` +
    `<path d="M${x(sg * W * 0.2)} ${y(0.16)} Q${x(sg * (W * 0.32 + iw * 0.3))} ${y(tm)} ${x(sg * W * 0.2)} ${y(0.9)}" stroke="${cHondo}" stroke-width="1.2" stroke-opacity="0.16" fill="none" ${fs}/>`).join('');
  // el grano de la piel encima de los labios de afuera: poros oscuros y puntitos de luz
  r += `<path d="${forma}" fill="#000" filter="url(#${id}p)" opacity="0.1" transform="translate(0 ${y(0.5)}) scale(0.9 0.94) translate(0 ${y(-0.5)})"/><path d="${forma}" fill="#000" filter="url(#${id}l)" opacity="0.08" transform="translate(0 ${y(0.5)}) scale(0.9 0.94) translate(0 ${y(-0.5)})"/>`;
  // el hundido del centro
  r += `<path d="M0 ${y(t1 - 0.04)} L0 ${y(t2)}" stroke="${cHondo}" stroke-width="${f(1.4 + a * 2.2 + R * 0.6)}" stroke-opacity="0.24" stroke-linecap="round" fill="none" ${fs}/>`;
  if (!abierta) {
    r += `<path d="M0 ${y(t1)} Q${x(-0.25)} ${y(tm)} 0 ${y(t2)}" stroke="${cHondo}" stroke-width="0.55" stroke-opacity="0.65" stroke-linecap="round" fill="none"/>`;
    if (ex > 0.15) r += `<path d="M${x(0.12)} ${y(0.3)} Q${x(0.45)} ${y(0.55)} ${x(0.1)} ${y(0.78)}" stroke="${cIn}" stroke-width="0.5" stroke-opacity="${f(ex)}" fill="none"/>`;
  } else {
    const iwE = Math.max(iw, R * 0.95);
    const abre = `M0 ${y(t1)} C${x(-iw * 0.9)} ${y(t1 + 0.12)} ${x(-iwE)} ${y(yE - 0.2)} ${x(-iwE)} ${y(yE)} Q${x(-iwE * 0.7)} ${y(t2)} 0 ${y(t2)} Q${x(iwE * 0.7)} ${y(t2)} ${x(iwE)} ${y(yE)} C${x(iwE)} ${y(yE - 0.2)} ${x(iw * 0.9)} ${y(t1 + 0.12)} 0 ${y(t1)}Z`;
    r += `<path d="${abre}" fill="${cAd}" fill-opacity="0.55" ${fs}/><path d="${abre}" fill="${cAd}" fill-opacity="0.8" transform="translate(0 ${y(tm)}) scale(0.86 0.95) translate(0 ${y(-tm)})"/>`;
    r += `<path d="${abre}" fill="#000" filter="url(#${id}m)" opacity="0.14" transform="translate(0 ${y(tm)}) scale(0.86 0.95) translate(0 ${y(-tm)})"/>`;
    // Los labios de adentro: cada orilla con su ondulado propio (no son iguales), hinchados con la
    // excitación; con él adentro se abren alrededor, al sacarla salen arrastrados y al meterla se meten.
    const sale = 1 + Math.max(0, -tira) * 0.28 * den, mete = 1 - Math.max(0, tira) * 0.18 * den;
    const dentroE = den > 0.05 ? R * 0.98 : iw * 0.45;
    r += [-1, 1].map((sg) => {
      const pw = Math.max((iw * 0.72 + 0.35 + ex * 0.35) * (sg < 0 ? 1.08 : 0.94), R * 1.08 + 0.35) * sale * mete;
      const a0 = t1 + 0.08, a1 = t2 - 0.03 + (sale - 1) * 0.15;
      const N = 26, afuera: string[] = [], adentro: string[] = [];
      for (let k2 = 0; k2 <= N; k2++) {
        const u = k2 / N, yy = a0 + (a1 - a0) * u;
        // el ancho: crece rápido arriba, lo más ancho un poco abajo de la mitad, y cierra redondo
        const forma1 = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), 0.7) * (0.82 + 0.18 * u);
        const onda = 1 + 0.09 * Math.sin(u * Math.PI * (sg < 0 ? 7 : 6) + (sg < 0 ? 0.4 : 1.9)) + 0.05 * Math.sin(u * Math.PI * 13 + sg);
        afuera.push(`${x(sg * pw * forma1 * onda)} ${y(yy)}`);
        const cerca = Math.exp(-Math.pow((yy - yE) / 0.16, 2));
        adentro.push(`${x(sg * Math.max(0.05, dentroE * (den > 0.05 ? cerca : Math.sin(Math.PI * u) * 0.9)))} ${y(yy)}`);
      }
      const d = `M${afuera.join(' L')} L${adentro.reverse().join(' L')}Z`;
      const borde = `M${afuera.join(' L')}`;
      const xr = sg * pw * 0.62, yr = (tm - 0.1) * H;
      return `<path d="${d}" fill="${cIn}" fill-opacity="0.82"/>` +
        `<path d="${d}" fill="#000" filter="url(#${id}m)" opacity="0.16"/>` +
        // la orilla un poco más oscura y fina, como piel delgada
        `<path d="${borde}" stroke="${cBordeV}" stroke-width="0.32" stroke-opacity="0.5" stroke-linejoin="round" fill="none"/>` +
        // el reflejo húmedo sobre la cresta del pétalo, que sigue su curva
        reflejo(xr * 0.7, yr - 0.22 * H, xr * 1.0, yr + 0.16 * H, 0.18 + mo * 0.1, 0.22 + mo * 0.35);
    }).join('');
    if (den > 0.05) {
      r += `<ellipse cx="0" cy="${y(yE)}" rx="${f(R)}" ry="${f(R * 0.9)}" fill="${cHondo}" fill-opacity="0.92"/>`;
      r += `<ellipse cx="0" cy="${y(yE)}" rx="${f(R + 0.35)}" ry="${f(R * 0.9 + 0.35)}" fill="none" stroke="${mezclaHex(cIn, '#ffffff', 0.18)}" stroke-width="0.5" stroke-opacity="0.7"/>`;
      r += `<ellipse cx="0" cy="${y(yE)}" rx="${f(R + 1.2)}" ry="${f(R * 0.9 + 1.2)}" fill="none" stroke="${cAd}" stroke-width="1.3" stroke-opacity="0.35" ${fs}/>`;
      // el brillo de la piel tensa sobre el anillo
      r += reflejo(-R * 0.7, yE * H - R * 0.6, R * 0.35, yE * H - R * 0.92, 0.2, 0.3 + mo * 0.35);
    } else {
      r += `<ellipse cx="0" cy="${y(yE)}" rx="${f(iw * 0.32)}" ry="${f(0.9 + a * 1.1 + ex * 0.4)}" fill="${cHondo}" fill-opacity="0.65" ${fs}/><ellipse cx="0" cy="${y(yE)}" rx="${f(iw * 0.17)}" ry="${f(0.55 + a * 0.6)}" fill="${cHondo}" fill-opacity="0.8"/>`;
    }
    // lo mojado: dos destellos chiquitos donde se junta la humedad
    if (mo > 0.15) r += reflejo(-iw * 0.25, 0.42 * H, -iw * 0.18, 0.52 * H, 0.12, mo * 0.5) + reflejo(iw * 0.2, 0.58 * H, iw * 0.26, 0.66 * H, 0.1, mo * 0.4);
  }
  // el capuchón y el clítoris, que se hincha con la excitación
  const yC = t1 + 0.02;
  r += `<path d="M0 ${f(yC * H - 1.4)} q${f(-1 - a * 0.5 - ex * 0.3)} 1.5 0 ${f(2.9 + ex * 0.4)} q${f(1 + a * 0.5 + ex * 0.3)} -1.4 0 ${f(-2.9 - ex * 0.4)}Z" fill="${mezclaHex(cL, cBordeV, 0.45)}" fill-opacity="0.85"/>`;
  if (abierta) {
    const rc = 0.5 + a * 0.2 + ex * 0.4;
    r += `<circle cx="0" cy="${f(yC * H + 1.1)}" r="${f(rc)}" fill="${mezclaHex(rosa(0.7, '#e3939a'), '#d45a6c', ex * 0.5)}"/>` +
      `<circle cx="0" cy="${f(yC * H + 1.1 + rc * 0.35)}" r="${f(rc * 0.8)}" fill="${cHondo}" fill-opacity="0.15" ${fs}/>` +
      `<circle cx="${f(-rc * 0.3)}" cy="${f(yC * H + 1.1 - rc * 0.35)}" r="${f(rc * 0.28)}" fill="#fff" fill-opacity="0.75" filter="url(#${id}b)"/>`;
  }
  return r;
}
