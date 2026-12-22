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


// ===== AYUDANTES COMUNES (los usan todos los aspectos) =====

const f = (n: number): string => n.toFixed(1);
/** Con dos decimales: para los detalles finos (pliegues, orillas, brillos). */
const f2 = (n: number): string => n.toFixed(2);
/** Recorta a [a, b]; si llega algo que no es número (NaN, infinito), usa a. */
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, Number.isFinite(v) ? v : a));
/** Paso suave de 0 a 1 entre e0 y e1 (nada prende de golpe). */
const suave01 = (e0: number, e1: number, x: number): number => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
/** Lo mismo, con el nombre que usan la piel y la humedad. */
const suave = suave01;
/** El mayor de dos valores, pero redondeado (sin esquina donde se cruzan). */
const maxSuave = (a: number, b: number, k: number): number => (a + b + Math.sqrt((a - b) * (a - b) + k * k)) / 2;
/** Seno sin negativos chiquitos (para que las potencias no den NaN). */
const senoPos = (u: number): number => Math.max(0, Math.sin(Math.PI * clamp(u, 0, 1)));
const mezcla = (a: number, b: number, t: number): number => a + (b - a) * t;
/** «Ruido» fijo: un número entre 0 y 1 que depende solo de `n` (misma entrada → mismo dibujo). */
const ruido = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Ondulación suave (0 a 1) a lo largo de s: para orillas irregulares pero sin dientes. */
const ondula = (s: number, sem: number): number => 0.5 + 0.3 * Math.sin(s * 5.1 + ruido(sem) * 6.28) + 0.2 * Math.sin(s * 11.3 + ruido(sem + 1) * 6.28);
const REPOSO: IntimoElla = { excita: 0, moja: 0, dentro: 0, tira: 0, late: 0 };

type Punto = [number, number];
type Pt = Punto;
/** Curva suave (Catmull-Rom pasada a Bézier) por una lista de puntos: nunca quiebres ni dientes de sierra. */
const curva = (p: Punto[], cerrada: boolean): string => {
  const n = p.length, q = (i: number): Punto => (cerrada ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]);
  let d = `M${f2(p[0][0])} ${f2(p[0][1])}`;
  const fin = cerrada ? n : n - 1;
  for (let i = 0; i < fin; i++) {
    const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2);
    d += `C${f2(b[0] + (c[0] - a[0]) / 6)} ${f2(b[1] + (c[1] - a[1]) / 6)} ${f2(c[0] - (e[0] - b[0]) / 6)} ${f2(c[1] - (e[1] - b[1]) / 6)} ${f2(c[0])} ${f2(c[1])}`;
  }
  return cerrada ? d + 'Z' : d;
};
const curvaCerrada = (p: Pt[]): string => curva(p, true);
const curvaAbierta = (p: Pt[]): string => curva(p, false);

/** Una cinta que baja de y0 a y1: centro y medio ancho son funciones de la altura (y de u, de 0 a 1).
 *  Se adelgaza sola en las puntas: sirve para sombras y luces que siguen una forma sin parecer brochazo. */
const cinta = (y0: number, y1: number, centro: (y: number, u: number) => number, ancho: (y: number, u: number) => number, N = 24, punta = 0.5): string => {
  const izq: Punto[] = [], der: Punto[] = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N, y = y0 + (y1 - y0) * u, c = centro(y, u), w = Math.max(0, ancho(y, u)) * Math.pow(senoPos(u), punta);
    izq.push([c - w, y]); der.push([c + w, y]);
  }
  return curva([...izq, ...der.reverse()], true);
};

// ===== ASPECTO: piel, color rosado, sombras y contraste =====
// Todos los rosas, rojos y vinos salen de su piel: se tiñe como lo hace la sangre (el rojo casi no
// baja, el verde y el azul sí), así un tono claro da rosa y uno moreno da rosa-café, sin pegotes.

/** Los tres canales (0 a 255) de un #rrggbb; si viene mal, un tono claro de piel. */
const aRgb = (h: string): number[] => {
  const v = /^#[0-9a-fA-F]{6}$/.test(h) ? h : '#f4cfb0';
  return [0, 1, 2].map((i) => parseInt(v.slice(1 + i * 2, 3 + i * 2), 16));
};
const aHex = (c: number[]): string => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
/** Mezcla dos colores #rrggbb: 0 deja el primero, 1 el segundo. */
const mezclaHex = (a: string, b: string, t: number): string => {
  const p = aRgb(a), q = aRgb(b), k = clamp(t, 0, 1);
  return aHex(p.map((v, i) => v + (q[i] - v) * k));
};
/** Qué tan clara es la piel (0 oscura, 1 blanca). */
const claridad = (h: string): number => { const [r, g, b] = aRgb(h); return (0.3 * r + 0.59 * g + 0.11 * b) / 255; };

/** Los tonos de la zona íntima, de la piel de afuera al fondo de la entrada. */
interface PaletaIntima {
  /** la luz mate en lo más redondo de los labios de afuera */
  luz: string;
  /** el rubor amplio que tiñe la piel alrededor */
  rubor: string;
  /** rosa de los labios de afuera hacia la hendidura */
  rosa: string;
  /** rosa fuerte / coral de la mucosa mojada que da a la luz */
  coral: string;
  /** la mucosa de los labios de adentro */
  mucosa: string;
  /** la orilla enrollada de los labios de adentro (más pigmentada) */
  orilla: string;
  /** rojo intenso del vestíbulo hacia la entrada */
  rojo: string;
  /** vino de los surcos y pliegues */
  vino: string;
  /** el fondo de la entrada: lo más hondo */
  fondo: string;
  /** la sombra suave de la piel (ingle, donde se juntan los lomos) */
  sombraPiel: string;
}

/**
 * La paleta sale de la piel: cada tono es la piel multiplicada (como sangre debajo) y jalada un poco
 * hacia un rosa de referencia que se oscurece con la piel (así en piel morena no queda un rosa chillón
 * pegado). La excitación sube el color: más rojo y más hondo.
 */
function paletaIntima(piel: string, sombra: string, ex: number): PaletaIntima {
  const c = aRgb(piel), L = claridad(piel), e = clamp(ex, 0, 1);
  const tine = (fr: number, fg: number, fb: number): number[] => [c[0] * fr, c[1] * fg, c[2] * fb];
  // el rosa de referencia, escalado a lo claro u oscuro de la piel; pesa más en piel oscura
  const peso = 0.14 + 0.3 * (1 - L), escala = 0.5 + 0.5 * L;
  const tono = (fr: number, fg: number, fb: number, ref: string, extra = 0): string => {
    const t = tine(fr, fg, fb), rf = aRgb(ref).map((v) => v * escala), w = clamp(peso + extra, 0, 1);
    return aHex(t.map((v, i) => v + (rf[i] - v) * w));
  };
  // el rubor y el rosa de la piel nunca más claros que ella: la sangre solo tiñe hacia abajo
  const bajo = (h: string): string => aHex(aRgb(h).map((v, i) => Math.min(v, c[i])));
  // en piel oscura los rosas de referencia se corren a vino-malva (si no, la mucosa queda chillona y pegada)
  const osc = clamp((0.72 - L) / 0.4, 0, 1), malva = (ref: string, hacia: string): string => mezclaHex(ref, hacia, osc * 0.75);
  const rojoMalva = (fr: number, fg: number, fb: number, ref: string, hacia: string, extra = 0): string => tono(fr, fg, fb, malva(ref, hacia), extra + 0.2 * osc);
  return {
    luz: mezclaHex(piel, '#fff1e8', 0.08 + 0.16 * L),
    rubor: mezclaHex(bajo(tono(1, 0.8 - 0.06 * e, 0.86 - 0.04 * e, '#f0a6a8', -0.06)), piel, 0.5 * suave01(0.8, 0.95, L)),
    rosa: bajo(tono(0.99, 0.69 - 0.08 * e, 0.78 - 0.06 * e, '#e48c96')),
    coral: rojoMalva(1, 0.64 - 0.09 * e, 0.7 - 0.07 * e, '#f08a94', '#a35a74', 0.05),
    mucosa: rojoMalva(0.96, 0.56 - 0.08 * e, 0.64 - 0.06 * e, '#dc7280', '#8e4560', 0.05),
    orilla: rojoMalva(0.8, 0.42 - 0.06 * e, 0.52 - 0.05 * e, '#b04e62', '#6a2c46'),
    rojo: rojoMalva(0.86, 0.36 - 0.06 * e, 0.43 - 0.06 * e, '#bc3e4a', '#7a2a44', 0.08),
    vino: tono(0.56, 0.15 - 0.02 * e, 0.24 - 0.02 * e, '#72182a', 0.1),
    fondo: tono(0.34, 0.07, 0.13, '#3e0812', 0.15),
    sombraPiel: aHex(aRgb(mezclaHex(sombra, tono(0.9, 0.62, 0.7, '#c87a80'), 0.35)).map((v, i) => Math.min(v, aRgb(sombra)[i]))),
  };
}

/**
 * Los filtros de la piel: textura fina en relieve (poros y arruguitas, apenas) hecha con ruido
 * iluminado de lado, que se desvanece en las orillas de la forma (sin corte, sin vetas), y los
 * difuminados de las sombras. Todo en unidades del dibujo: a tamaño de juego el grano se promedia
 * y no ensucia.
 */
function filtrosPiel(id: string, p: PaletaIntima): string {
  const region = 'filterUnits="userSpaceOnUse" x="-24" y="-12" width="48" height="48" color-interpolation-filters="sRGB"';
  // ruido → relieve iluminado → oscuro donde queda en sombra y claro donde le pega la luz, solo dentro de la forma (con orilla suave)
  const relieve = (nombre: string, frec: string, octavas: number, semilla: number, alto: number, elev: number, oscuro: string, k: number, kLuz: number, borde: number): string => {
    const [r, g, b] = aRgb(oscuro).map((v) => f2(v / 255));
    return `<filter id="${id}${nombre}" ${region}>` +
      `<feTurbulence type="fractalNoise" baseFrequency="${frec}" numOctaves="${octavas}" seed="${semilla}" result="n"/>` +
      `<feDiffuseLighting in="n" surfaceScale="${f2(alto)}" diffuseConstant="1" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="${elev}"/></feDiffuseLighting>` +
      `<feColorMatrix in="l" type="matrix" values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} ${f2(-k)} 0 0 0 ${f2(k * 0.86)}" result="os"/>` +
      `<feColorMatrix in="l" type="matrix" values="0 0 0 0 1 0 0 0 0 0.97 0 0 0 0 0.96 ${f2(kLuz)} 0 0 0 ${f2(-kLuz * 0.9)}" result="cl"/>` +
      `<feMerge result="t"><feMergeNode in="os"/><feMergeNode in="cl"/></feMerge>` +
      `<feGaussianBlur in="SourceAlpha" stdDeviation="${f2(borde)}" result="m"/><feComposite in="t" in2="m" operator="in"/></filter>`;
  };
  // el grano fino de la piel: el mismo relieve pero sin filtro de luz (los filtros de luz se rompen cuando
  // el dibujo va volteado): el ruido contra sí mismo corrido hacia la luz da el lado claro y el lado en
  // sombra de cada granito. Solo dentro de la forma, con orilla suave.
  const grano = (nombre: string, frec: string, octavas: number, semilla: number, corre: number, oscuro: string, claro: string, k: number, kLuz: number, borde: number): string =>
    `<filter id="${id}${nombre}" ${region}>` +
    `<feTurbulence type="fractalNoise" baseFrequency="${frec}" numOctaves="${octavas}" seed="${semilla}" result="n"/>` +
    `<feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0" result="a"/>` +
    `<feOffset in="a" dx="${f2(-corre)}" dy="${f2(-corre)}" result="ao"/>` +
    `<feComposite in="a" in2="ao" operator="arithmetic" k2="${f2(k)}" k3="${f2(-k)}" result="s"/>` +
    `<feComposite in="ao" in2="a" operator="arithmetic" k2="${f2(kLuz)}" k3="${f2(-kLuz)}" result="c"/>` +
    `<feFlood flood-color="${oscuro}"/><feComposite in2="s" operator="in" result="os"/>` +
    `<feFlood flood-color="${claro}"/><feComposite in2="c" operator="in" result="cl"/>` +
    `<feMerge result="t"><feMergeNode in="os"/><feMergeNode in="cl"/></feMerge>` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation="${f2(borde)}" result="m"/><feComposite in="t" in2="m" operator="in"/></filter>`;
  const difu = (nombre: string, d: number): string =>
    `<filter id="${id}${nombre}" filterUnits="userSpaceOnUse" x="-30" y="-20" width="60" height="64"><feGaussianBlur stdDeviation="${f2(d)}"/></filter>`;
  // el manchado de la piel: la zona rosa no es un degradado parejo; a manchas amplias y blandas (alargadas
  // con la raja) va un poco más subida de color o un poco más clara. Ruido grueso, sin orilla ninguna.
  const manchado = `<filter id="${id}mz" filterUnits="userSpaceOnUse" x="-15" y="-6" width="30" height="34" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.62 0.38" numOctaves="2" seed="29" result="n"/>` +
    `<feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.4 0 0 0 -1.16" result="a"/>` +
    `<feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.2 0 0 -1.12" result="b"/>` +
    `<feFlood flood-color="${mezclaHex(p.rosa, p.sombraPiel, 0.3)}"/><feComposite in2="a" operator="in" result="os"/>` +
    `<feFlood flood-color="${p.luz}"/><feComposite in2="b" operator="in" result="cl"/>` +
    `<feMerge result="t"><feMergeNode in="os"/><feMergeNode in="cl"/></feMerge>` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="m"/><feComposite in="t" in2="m" operator="in"/></filter>`;
  return manchado + grano('tp', '7 4.5', 3, 7, 0.04, p.sombraPiel, mezclaHex(p.luz, '#ffffff', 0.25), 4, 2.2, 1.2) +
    relieve('tm', '1.9 2.2', 2, 11, 0.5, 55, p.vino, 1.1, 0.7, 0.25) +
    difu('d1', 0.22) + difu('d2', 0.45) + difu('d3', 1.6) +
    // grano fino sobre los degradados grandes: sin él, en piel oscura se ven curvas de nivel
    `<filter id="${id}di" filterUnits="userSpaceOnUse" x="-30" y="-20" width="60" height="64" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="3.1" numOctaves="1" seed="21" result="n"/><feComposite in="SourceGraphic" in2="n" operator="arithmetic" k2="1" k3="0.035" k4="-0.0175" result="r"/><feComposite in="r" in2="SourceGraphic" operator="in"/></filter>`;
}

/** Un degradado radial con sus paradas [posición, color, opacidad]. */
function radial(gid: string, paradas: [number, string, number][], extra = ''): string {
  return `<radialGradient id="${gid}" ${extra}>` + paradas.map(([o, c, a]) => `<stop offset="${f2(o)}" stop-color="${c}" stop-opacity="${f2(clamp(a, 0, 1))}"/>`).join('') + '</radialGradient>';
}

/**
 * La zona rosa y el volumen de los labios de afuera: un rubor amplio sin orilla que tiñe la piel
 * (más ancho que los labios), el coral que sube hacia el centro, la luz mate en lo más redondo de
 * cada lomo y la sombra suave hacia la ingle. Todo con degradados: nada de contorno.
 * `abre` (0–1) dice cuánto se ve de adentro; `ex` la excitación.
 */
function zonaRosa(id: string, p: PaletaIntima, W: number, H: number, abre: number, ex: number, forma: string): string {
  const k = 0.45 + 0.55 * abre, e = ex;
  // (amplia: el rosa cubre los labios de afuera enteros y sigue un poco más allá, perdiéndose sin orilla)
  let d = radial(`${id}gr`, [[0, p.rosa, 0.66 * k + 0.16 * e], [0.4, p.rubor, 0.56 * k + 0.14 * e], [0.72, p.rubor, 0.28 * k + 0.1 * e], [0.98, p.rubor, 0]]);
  d += radial(`${id}gc`, [[0, p.coral, 0.55 * abre + 0.2 * e], [0.4, p.rosa, 0.5 * k + 0.1 * e], [0.72, p.rosa, 0.22 * k + 0.06 * e], [1, p.rosa, 0]]);
  // (la luz de cada lomo y la sombra de la ingle las pinta la forma, siguiendo cada labio)
  let r = `<defs>${d}</defs>`;
  // (más compacto arriba: no sube hasta el pliegue del monte; y no más ancho de lo que pide la piel)
  r += `<ellipse cx="0" cy="${f(H * 0.64)}" rx="${f(Math.min(14.4, W * 1.85 + 1.2))}" ry="${f(H * 0.57)}" fill="url(#${id}gr)" filter="url(#${id}di)"/>`;
  r += `<ellipse cx="0" cy="${f(H * 0.61)}" rx="${f(W * 1.2 + 0.5)}" ry="${f(H * 0.51)}" fill="url(#${id}gc)" filter="url(#${id}di)"/>`;
  // el manchado natural de la piel (se pierde antes de la orilla del rubor)
  r += `<ellipse cx="0" cy="${f(H * 0.63)}" rx="${f(Math.min(8.5, W * 0.95 + 0.3))}" ry="${f(H * 0.4)}" fill="#000" filter="url(#${id}mz)" opacity="${f2(0.22 + 0.2 * k)}"/>`;
  // la textura fina de la piel encima (sin vello, sin cáscara)
  // (en piel morena el relieve se nota más: se baja para que no quede un óvalo granulado)
  r += `<path d="${forma}" fill="#000" filter="url(#${id}tp)" opacity="${f2(0.58 * (0.55 + 0.45 * claridad(p.luz)))}"/>`;
  return r;
}

/**
 * El hundido del centro: donde los lomos se meten hacia adentro. Una sombra en óvalo con degradado
 * (sin orilla, ni siquiera difuminada: el degradado llega a cero antes del borde).
 */
function hundidoCentro(id: string, p: PaletaIntima, H: number, t1: number, t2: number, medio: number, abre: number): string {
  const cy = (t1 + t2) / 2 * H, ry = (t2 - t1) / 2 * H + 1.2, rx = medio * 1.7 + 0.6;
  return `<defs>${radial(`${id}gu`, [[0, p.vino, 0.2 + 0.16 * abre], [0.45, p.vino, 0.14 + 0.1 * abre], [0.8, p.rojo, 0.04], [0.97, p.rojo, 0]])}</defs>` +
    `<ellipse cx="0" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${id}gu)"/>`;
}

// ===== FIN ASPECTO: piel, color rosado, sombras y contraste =====

// ===== ASPECTO: FORMA =====
// La anatomía: dónde está cada parte y qué tan ancha es en cada altura, para toda la apertura (de
// cerrada de pie a piernas muy abiertas). Todo sale de funciones continuas: nada prende de golpe.

/** Los colores de la forma: todos salen de su piel, corridos hacia rosas, rojos y vinos. */
interface ColoresForma {
  piel: string; sombra: string; labio: string; flanco: string; menor: string; orilla: string;
  vestibulo: string; hondo: string; fondo: string; luz: string; capuchon: string; clitoris: string; anillo: string;
}

/** Las medidas de la forma en cada momento (en unidades del dibujo). */
interface GeoForma {
  H: number; W: number; O: number; ex: number; mo: number; den: number; tira: number; late: number;
  /** radio del hueco (él) y ancho del anillo de piel estirada que lo rodea */
  R: number; anillo: number;
  /** alturas: arriba de la raja, clítoris, comienzo de los labios de adentro, uretra, entrada, fin del vestíbulo, horquilla (fin de los de adentro), fin de los de afuera */
  yArriba: number; yC: number; rC: number; yS: number; yU: number; yE: number; yF: number; yF2: number; yB: number;
  /** medio ancho del capuchón */
  hw: number;
  /** cuánto se ve lo de adentro (0 cerrada de pie → 1 abierta) */
  verAdentro: number;
}

/** Calcula todas las medidas a partir de la apertura y de cómo reacciona ella. */
function geometriaForma(op: VulvaOp, io: IntimoElla): GeoForma {
  const H = clamp(op.alto, 4, 40), a = clamp(op.apertura, 0, 1);
  const ex = clamp(io.excita, 0, 1), mo = clamp(io.moja, 0, 1), den = clamp(io.dentro, 0, 1), tira = clamp(io.tira, -1, 1), late = clamp(io.late, 0, 1);
  const R = 3.1 * den * (1 - 0.12 * late);
  // el anillo de piel estirada: más ancho cuando sale (se voltea hacia afuera), más fino cuando empuja, más grueso al apretar
  const anillo = den * (0.42 + 0.38 * Math.max(0, -tira) - 0.12 * Math.max(0, tira) + 0.22 * late);
  // qué tan abierta se ve: las piernas, la hinchazón y él adentro
  const O = clamp(a * 0.92 + ex * 0.32 + den * 0.35, 0, 1.4);
  const W = Math.max(clamp(op.ancho, 1, 12) * (1 + 0.1 * ex), R * 1.25 + 1.6);
  const yE = 0.7 * H;
  const rC = 0.27 + 0.1 * O + 0.28 * ex;
  // (la raja empieza un poco abajo del pliegue del monte que pinta el cuerpo encima: así no lo cruza)
  const yArriba = 0.21 * H, yC = 0.275 * H + 0.25 * O, yS = yC - rC * 0.1;
  const yF = yE + maxSuave(2.0 + 0.6 * O, R + anillo + 0.45, 0.4);
  const yF2 = yF + (0.3 + 0.5 * Math.min(1, O)) * (1 - 0.7 * den);
  const yB = maxSuave(0.95 * H, yF2 + 0.7, 0.4);
  const yU = Math.min(yE - 1.6 - 0.5 * O, yE - R - anillo - 0.45);
  const hw = 0.25 + 0.75 * Math.min(1, O) + 0.25 * ex;
  return { H, W, O, ex, mo, den, tira, late, R, anillo, yArriba, yC, rC, yS, yU, yE, yF, yF2, yB, hw, verAdentro: suave01(0, 0.32, O) };
}

/** Medio ancho del vestíbulo (la mucosa entre los labios de adentro) a la altura y: rodea el hueco si él está. */
function anchoVestibulo(g: GeoForma, y: number): number {
  const y0 = g.yS + 0.4, u = (y - y0) / (g.yF - y0);
  const reposo = (0.04 + 0.62 * Math.min(1.2, g.O)) * Math.pow(senoPos(u), 0.55) * (0.55 + 0.6 * clamp(u, 0, 1));
  // alrededor de la entrada en reposo: el fruncido ocupa un poco más
  const fruncido = (0.15 + 0.4 * Math.min(1, g.O)) * Math.exp(-Math.pow((y - g.yE) / 1.4, 2)) * Math.pow(senoPos(u), 0.3);
  const Rr = g.R + g.anillo + 0.1, dy = (y - g.yE) / Math.max(0.01, Rr);
  const hueco = Rr * Math.sqrt(Math.max(0, 1 - dy * dy));
  return Math.max(0, maxSuave(maxSuave(reposo, fruncido, 0.15), hueco, 0.3) - 0.075);
}

/** Las ondas propias de cada labio de adentro (cada lado distinto): curvas, nunca zigzag. */
const ONDAS: Record<number, ReadonlyArray<readonly [number, number, number]>> = {
  [-1]: [[0.14, 1.6, 0.4], [0.1, 2.9, 1.7], [0.07, 4.6, 0.2], [0.045, 7.3, 1.1]],
  [1]: [[0.12, 1.9, 2.1], [0.11, 3.4, 0.9], [0.06, 5.3, 2.6], [0.04, 8.1, 0.3]],
};
/** Lóbulos de la orilla (donde el labio se ensancha y se enrolla más), distintos de cada lado. */
const LOBULOS: Record<number, ReadonlyArray<readonly [number, number, number]>> = {
  [-1]: [[0.6, 0.38, 0.17], [0.3, 0.2, 0.08], [0.84, 0.16, 0.06]],
  [1]: [[0.44, 0.24, 0.1], [0.74, 0.3, 0.12], [0.2, 0.1, 0.06]],
};

/** Cuánto sobresale el labio de adentro (de su base en el vestíbulo a su orilla) a la altura y, de un lado. */
function grosorMenor(g: GeoForma, y: number, sg: number): number {
  const u = (y - g.yS) / (g.yF2 - g.yS);
  if (u <= 0 || u >= 1) return 0;
  // nace fino junto al capuchón, se ensancha de la mitad para abajo y cierra redondo (en U) en la horquilla
  const sube = 0.25 + 0.75 * Math.pow(Math.sin((Math.PI / 2) * Math.min(1, u / 0.32)), 0.8);
  const baja = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.5) / 0.5), 2)));
  const perfil = sube * baja * (0.66 + 0.5 * u);
  const cerca = Math.exp(-Math.pow((y - g.yE) / Math.max(1, g.R + 1.2), 2)) * g.den;
  // donde él la estira, las ondas y los lóbulos se aplanan (la piel tensa no hace olas)
  const tensa = 1 - 0.8 * cerca;
  let onda = 1;
  for (const [amp, fr, fa] of ONDAS[sg]) onda += amp * tensa * Math.sin(u * Math.PI * 2 * fr + fa);
  for (const [uc, amp, an] of LOBULOS[sg]) onda += amp * tensa * Math.exp(-Math.pow((u - uc) / an, 2));
  const T = (0.14 + 1.35 * Math.min(1.1, g.O) + 0.75 * g.ex) * (sg < 0 ? 1.14 : 0.88)
    // con él adentro se estiran (más finos); al sacarla salen arrastrados (más gruesos); al empujar se meten
    * (1 - 0.42 * cerca) * (1 + 0.35 * Math.max(0, -g.tira) * cerca) * (1 - 0.5 * Math.max(0, g.tira) * cerca);
  // arriba, los labios suben hasta los lados del capuchón (ahí se continúan en él)
  const arriba = Math.max(0, g.hw * 0.82 - anchoVestibulo(g, y)) * (1 - suave01(0.08, 0.32, u)) * Math.sqrt(suave01(0, 0.08, u));
  // abajo de él, la horquilla queda estirada y delgada
  const estira = 1 - 0.75 * g.den * suave01(g.yE, g.yE + g.R * 0.8 + 0.3, y);
  return maxSuave(T * perfil * onda, arriba, 0.15) * estira;
}

/** Medio ancho de la abertura entre los labios de afuera a la altura y (de un lado). */
function abertura(g: GeoForma, y: number, sg: number): number {
  const e = anchoVestibulo(g, y) + grosorMenor(g, y, sg);
  // arriba la abren el capuchón y el clítoris
  const cap = g.hw * 1.0 * Math.exp(-Math.pow((y - g.yC) / 1.8, 2));
  const u = (y - g.yArriba) / (g.yB - g.yArriba);
  return Math.max(0, maxSuave(e * 0.78, cap, 0.25) - 0.12) * Math.pow(senoPos(u), 0.25);
}

/** La orilla de afuera de cada labio de afuera (hacia la ingle). */
function orillaMayor(g: GeoForma, y: number, sg: number): number {
  const u = clamp(y / g.yB, 0, 1), p = Math.pow(senoPos(u * 0.94 + 0.03), 0.55);
  return maxSuave(g.W * p * (sg < 0 ? 1.02 : 0.98), abertura(g, y, sg) + 1.9 * p + 0.2, 0.6);
}

/** Ids internos de la forma. */
const idForma = (id: string, n: string): string => `${id}F${n}`;

/** Filtros y degradados de la forma: difuminados de varios tamaños (orillas perdidas o encontradas). */
function defsForma(id: string, g: GeoForma, c: ColoresForma): string {
  const reg = 'filterUnits="userSpaceOnUse" x="-25" y="-15" width="50" height="55"';
  const dif = (n: string, s: number) => `<filter id="${idForma(id, n)}" ${reg}><feGaussianBlur stdDeviation="${f2(s)}"/></filter>`;
  const rad = (n: string, stops: ReadonlyArray<readonly [number, string, number]>, extra = '') =>
    `<radialGradient id="${idForma(id, n)}" ${extra}>${stops.map(([o, col, op]) => `<stop offset="${f2(o)}" stop-color="${col}" stop-opacity="${f2(op)}"/>`).join('')}</radialGradient>`;
  const yRel = clamp((g.yE - (g.yS + 0.4)) / Math.max(0.1, g.yF - g.yS - 0.4), 0, 1);
  return dif('d0', 0.05) + dif('d1', 0.12) + dif('d2', 0.25) + dif('d3', 0.5) + dif('d4', 0.9) + dif('d5', 1.6) +
    // el vestíbulo: se oscurece hacia la entrada
    rad('vest', [[0, mezclaHex(c.fondo, c.hondo, 0.5), 1], [0.4, c.hondo, 1], [1, mezclaHex(c.hondo, c.vestibulo, 0.55), 1]], `cx="0.5" cy="${f2(yRel)}" r="0.7" fx="0.5" fy="${f2(yRel)}"`) +
    // el hueco: fondo casi vino negro, sube de tono hacia el borde (profundidad, no disco plano)
    rad('hueco', [[0, c.fondo, 1], [0.35, mezclaHex(c.fondo, c.hondo, 0.06), 1], [0.62, mezclaHex(c.fondo, c.hondo, 0.18), 1], [0.8, mezclaHex(c.fondo, c.hondo, 0.34), 1], [1, mezclaHex(c.fondo, c.hondo, 0.5), 1]], 'cx="0.5" cy="0.52" r="0.56"') +
    // grano fino sobre los degradados oscuros: rompe las bandas escalonadas
    `<filter id="${idForma(id, 'di')}" ${reg} color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0.12" result="b"/><feTurbulence type="fractalNoise" baseFrequency="2.7" numOctaves="2" seed="9" result="n"/><feComposite in="b" in2="n" operator="arithmetic" k2="1" k3="0.06" k4="-0.03" result="r"/><feComposite in="r" in2="b" operator="in"/></filter>` +
    // el capuchón: claro arriba en su lomo, más pigmentado a los lados
    rad('cap', [[0, mezclaHex(c.capuchon, c.luz, 0.1), 1], [0.55, c.capuchon, 1], [1, mezclaHex(c.capuchon, c.orilla, 0.7), 1]], 'cx="0.47" cy="0.4" r="0.65"') +
    // el clítoris: perlita mate, más oscura abajo
    rad('cli', [[0, mezclaHex(c.clitoris, c.luz, 0.2), 1], [0.6, c.clitoris, 1], [1, mezclaHex(c.clitoris, c.hondo, 0.5), 1]], 'cx="0.42" cy="0.35" r="0.7"');
}

/** Los labios de afuera: dos lomos de piel con volumen (luz en lo redondo, flanco rosa hacia la raja,
 *  sombra leve hacia la ingle). Sin contorno: todo se pierde en la piel. */
function formaLabiosDeAfuera(id: string, g: GeoForma, c: ColoresForma): string {
  const fl = (n: string) => `filter="url(#${idForma(id, n)})"`;
  const y0 = g.yArriba * 0.6, y1 = g.yB;
  // en piel morena la luz mate es mucho más discreta (si no, queda un halo claro alrededor)
  const mate = 0.15 + 0.85 * suave01(0.35, 0.75, claridad(c.piel));
  // (la zona rosa amplia la pinta zonaRosa, del aspecto de piel)
  return [-1, 1].map((sg) => {
    const ab = (y: number) => abertura(g, y, sg), om = (y: number) => orillaMayor(g, y, sg);
    // la ingle: sombra ancha y suave por fuera del lomo
    const ingle = cinta(y0 + 1, y1 - 0.5, (y) => sg * (om(y) + 0.45), () => 0.65, 20, 0.8);
    // el lomo: un poco más rosa que la piel, se pierde en todas sus orillas
    const lomo = cinta(y0, y1, (y) => sg * (ab(y) + om(y)) / 2, (y) => (om(y) - ab(y)) / 2 + 0.2, 24, 0.35);
    // el flanco de adentro: el lomo gira y se mete hacia la raja (rosa y más oscuro), y el giro mismo
    const flanco = cinta(y0 + 0.3, y1 - 0.1, (y) => sg * (ab(y) + 0.45 + 0.15 * g.O), (_, u) => (0.5 + 0.2 * g.O) * (0.85 + 0.15 * Math.sin(u * 7 + sg)), 24, 0.6);
    const giro = cinta(y0 + 0.5, y1 - 0.4, (y) => sg * (ab(y) + 0.12), () => 0.2 + 0.08 * g.O, 24, 0.7);
    // la luz larga sobre lo más redondo del lomo
    const luz = cinta(g.yArriba + 0.3, g.H * 0.88, (y) => sg * (ab(y) + (om(y) - ab(y)) * 0.52), (y, u) => (om(y) - ab(y)) * (0.17 + 0.04 * Math.sin(u * 3 + sg)), 24, 0.8);
    // la ladera de adentro del lomo: se va poniendo rosa hacia los labios de adentro
    const ladera = cinta(y0 + 0.5, y1 - 0.3, (y) => sg * (ab(y) + (om(y) - ab(y)) * 0.28), (y) => (om(y) - ab(y)) * 0.25, 24, 0.7);
    // la ladera de afuera del lomo, que gira hacia la ingle y queda en sombra
    const ladAfuera = cinta(y0 + 0.8, y1 - 0.6, (y) => sg * (ab(y) + (om(y) - ab(y)) * 0.9), (y) => (om(y) - ab(y)) * 0.22, 24, 0.7);
    return `<path d="${ingle}" fill="${c.sombra}" fill-opacity="0.34" ${fl('d5')}/>` +
      `<path d="${ladAfuera}" fill="${c.sombra}" fill-opacity="${f2(0.22 + 0.1 * mate)}" ${fl('d4')}/>` +
      `<path d="${lomo}" fill="${c.labio}" fill-opacity="0.5" ${fl('d4')}/>` +
      `<path d="${flanco}" fill="${c.flanco}" fill-opacity="${f2(0.4 + 0.1 * g.ex)}" ${fl('d4')}/>` +
      `<path d="${giro}" fill="${c.hondo}" fill-opacity="${f2(0.3 + 0.15 * g.verAdentro)}" ${fl('d2')}/>` +
      `<path d="${luz}" fill="${c.luz}" fill-opacity="${f2((0.5 + 0.08 * g.mo) * mate)}" ${fl('d4')}/>` +
      `<path d="${ladera}" fill="${c.flanco}" fill-opacity="${f2(0.16 + 0.1 * g.ex)}" ${fl('d4')}/>`;
  }).join('');
}

/** La raja cerrada: no es una raya, es la sombra de contacto entre los dos lomos. Más oscura al centro,
 *  se adelgaza y se pierde en las puntas; arriba un hoyuelo. Se desvanece al abrir. */
function formaHendidura(id: string, g: GeoForma, c: ColoresForma): string {
  const v = 1 - suave01(0.04, 0.6, g.O);
  if (v <= 0.001) return '';
  const fl = (n: string) => `filter="url(#${idForma(id, n)})"`;
  const y0 = g.yArriba + 0.1, y1 = g.yB - 0.5;
  const xc = (_: number, u: number) => 0.07 * Math.sin(u * 5.1 + 0.6) - 0.05 * u;
  const lente = (ancho: number, p: number): string => cinta(y0, y1, xc, (_, u) => ancho * (0.75 + 0.35 * Math.sin(u * Math.PI * 0.9)), 18, p);
  return `<path d="${lente(0.6, 0.6)}" fill="${c.flanco}" fill-opacity="${f2(0.4 * v)}" ${fl('d3')}/>` +
    `<path d="${lente(0.2 + 0.2 * g.ex, 0.5)}" fill="${c.menor}" fill-opacity="${f2(0.6 * v)}" ${fl('d1')}/>` +
    `<path d="${cinta(y0 + (y1 - y0) * 0.12, y1 - (y1 - y0) * 0.06, xc, () => 0.06, 18, 0.9)}" fill="${c.hondo}" fill-opacity="${f2(0.75 * v)}" ${fl('d1')}/>` +
    `<ellipse cx="0.02" cy="${f2(y0 + 0.2)}" rx="0.28" ry="0.45" fill="${c.hondo}" fill-opacity="${f2(0.3 * v)}" ${fl('d2')}/>`;
}

/** El vestíbulo (mucosa entre los labios de adentro) y la uretra. */
function formaVestibulo(id: string, g: GeoForma, c: ColoresForma): string {
  if (g.verAdentro <= 0.001) return '';
  const fl = (n: string) => `filter="url(#${idForma(id, n)})"`, v = g.verAdentro;
  const y0 = g.yS + 0.1, y1 = g.yF + 0.1;
  const forma = cinta(y0, y1, () => 0, (y) => anchoVestibulo(g, y) + 0.14, 30, 0.2);
  let r = `<path d="${forma}" fill="url(#${idForma(id, 'vest')})" fill-opacity="${f2(v)}" ${fl('d1')}/>`;
  r += `<path d="${forma}" fill="#000" filter="url(#${id}tm)" opacity="${f2(0.14 * v)}"/>`;
  // el surco hondo a lo largo del centro: la mucosa se mete
  r += `<path d="${cinta(y0 + 0.5, y1 - 0.3, (_, u) => 0.04 * Math.sin(u * 7), (y) => anchoVestibulo(g, y) * 0.35 + 0.05, 24, 0.6)}" fill="${mezclaHex(c.fondo, c.hondo, 0.3)}" fill-opacity="${f2(0.5 * v)}" ${fl('d2')}/>`;
  // la uretra: un hoyuelo mínimo arriba de la entrada
  const vu = v * suave01(0.2, 0.7, g.O);
  // (un rodetito claro alrededor y el punto hondo al centro)
  r += `<ellipse cx="0" cy="${f2(g.yU)}" rx="0.3" ry="0.34" fill="${mezclaHex(c.vestibulo, c.luz, 0.2)}" fill-opacity="${f2(0.3 * vu)}" ${fl('d2')}/>` +
    `<ellipse cx="0" cy="${f2(g.yU + 0.02)}" rx="0.09" ry="0.16" fill="${c.fondo}" fill-opacity="${f2(0.5 * vu)}" ${fl('d1')}/>`;
  return r;
}

/** La entrada: en reposo un fruncido vertical irregular con fondo oscuro; con él (o recién salió) un
 *  anillo de piel estirada alrededor de un hueco con profundidad. Pasa de uno a otro sin saltos. */
function formaEntrada(id: string, g: GeoForma, c: ColoresForma): string {
  if (g.verAdentro <= 0.001) return '';
  const fl = (n: string) => `filter="url(#${idForma(id, n)})"`, v = g.verAdentro, yE = g.yE;
  const reposo = v * (1 - suave01(0, 0.4, g.den));
  let r = '';
  if (reposo > 0.001) {
    const L = 0.9 + 0.8 * g.O + 0.3 * g.ex, w = 0.05 + 0.16 * g.O + 0.06 * g.ex;
    // el fondo oscuro del fruncido, que se funde
    r += `<ellipse cx="0" cy="${f2(yE)}" rx="${f2(0.3 + 0.45 * g.O)}" ry="${f2(L * 0.9)}" fill="${c.hondo}" fill-opacity="${f2(0.45 * reposo)}" ${fl('d3')}/>`;
    r += `<path d="${cinta(yE - L * 0.5, yE + L * 0.5, (_, u) => 0.06 * Math.sin(u * 6.3) + 0.03 * Math.sin(u * 13), (_, u) => w * (1 + 0.35 * Math.sin(u * 9.4 + 1)), 16, 0.7)}" fill="${c.fondo}" fill-opacity="${f2(0.65 * reposo)}" ${fl('d1')}/>`;
    // el fruncido: pliegues blandos y curvos que se juntan hacia la entrada (lomo claro y su surco al lado)
    const PL: ReadonlyArray<readonly [number, number, number, number]> = [
      [-1, -0.42, 0.55, 0.5], [1, -0.3, 0.5, -0.4], [-1, -0.05, 0.62, 0.3], [1, 0.1, 0.58, -0.35], [-1, 0.32, 0.5, -0.2], [1, 0.4, 0.52, 0.3], [0, 0.62, 0.45, 0],
    ];
    const vis = reposo * suave01(0.15, 0.6, g.O);
    r += PL.map(([lado, dy, lar, cu], i) => {
      const y0 = yE + dy * L, x0 = lado * (w * 0.8), x1 = lado === 0 ? 0.25 : lado * (w + lar * (0.5 + 0.5 * g.O)), y1 = y0 + (lado === 0 ? 0.1 : 0.15 * cu);
      const d = lado === 0 ? `M-0.3 ${f2(y0)} Q0 ${f2(y0 + 0.22)} 0.3 ${f2(y0)}` : `M${f2(x0)} ${f2(y0)} Q${f2((x0 + x1) / 2)} ${f2(y0 + cu * 0.3)} ${f2(x1)} ${f2(y1)}`;
      return `<path d="${d}" fill="none" stroke="${c.hondo}" stroke-width="0.12" stroke-opacity="${f2(0.4 * vis)}" stroke-linecap="round" transform="translate(0 0.09)" ${fl('d1')}/>` +
        `<path d="${d}" fill="none" stroke="${mezclaHex(c.vestibulo, c.luz, 0.22 + 0.04 * (i % 3))}" stroke-width="0.14" stroke-opacity="${f2(0.45 * vis)}" stroke-linecap="round" ${fl('d1')}/>`;
    }).join('');
  }
  const ab = v * suave01(0, 0.1, g.den);
  if (ab > 0.001) r += entradaConEl(id, g, c, ab);
  return r;
}

// ===== ASPECTO: entrada con él (abierta, empuja, sale, aprieta) =====
// El hueco no es de compás: arriba lo aplanan los labios y el capuchón, a los lados se estira y tiene
// ondas propias. El borde es piel estirada de grosor desigual (fino arriba, ancho abajo en la horquilla),
// y cambia con cada movimiento: al empujar se mete (pliegue hondo alrededor), al sacarla se voltea (sale
// una franja de mucosa más roja, estirada) y al venirse se frunce en pliegues que aprietan.

/** Un punto del contorno del hueco en el ángulo t, corrido `e` hacia afuera. */
function puntoHueco(g: GeoForma, t: number, e: number, fase = 0.7): Pt {
  const R = Math.max(0.05, g.R), s = Math.sin(t);
  const onda = 1 + 0.04 * Math.sin(3 * t + fase) + 0.025 * Math.sin(5 * t + fase * 1.7) + 0.015 * Math.sin(7 * t + 0.4);
  // más ancho que alto, y aplanado arriba (ahí empujan los labios de adentro)
  return [Math.cos(t) * (R * 1.06 * onda + e), g.yE + s * (R * (0.9 + 0.06 * s) * onda + e * (0.85 + 0.15 * s))];
}

/** Un contorno alrededor del hueco: `extra(t)` lo agranda hacia afuera según el ángulo t. */
const contornoHueco = (g: GeoForma, extra: (t: number) => number, fase: number, N = 30): Pt[] =>
  Array.from({ length: N }, (_, i) => { const t = (i / N) * Math.PI * 2; return puntoHueco(g, t, extra(t), fase); });

/** Grosor del borde estirado según el ángulo: fino arriba, medio a los lados, ancho abajo. */
const grosorBorde = (g: GeoForma, t: number): number => {
  const s = Math.sin(t);
  return g.anillo * (0.58 + 0.3 * s + 0.12 * s * s) * (1 + 0.12 * Math.sin(t * 4 + 1.3)) * (1 + 0.6 * g.late);
};

/** La entrada abierta alrededor de él (o del hueco que dejó al salir). */
function entradaConEl(id: string, g: GeoForma, c: ColoresForma, ab: number): string {
  const fl = (n: string) => `filter="url(#${idForma(id, n)})"`;
  const R = Math.max(0.05, g.R), A = g.anillo;
  const pt = Math.max(0, g.tira) * g.den, po = Math.max(0, -g.tira) * g.den, lt = g.late * g.den;
  const cc = (ex: (t: number) => number, fase: number) => curvaCerrada(contornoHueco(g, ex, fase));
  let r = '';
  // al empujar, la piel de alrededor se va hacia adentro: un pliegue hondo y suave rodea el borde
  r += `<path d="${cc((t) => grosorBorde(g, t) + 0.22 + 0.12 * pt, 0.7)}" fill="none" stroke="${mezclaHex(c.hondo, c.fondo, 0.15 + 0.15 * pt)}" stroke-width="${f2(0.3 + 0.4 * pt)}" stroke-opacity="${f2(ab * (0.1 + 0.5 * pt))}" ${fl('d2')}/>`;
  // el borde de piel estirada: más pálido y tenso que la mucosa; al apretar se oscurece
  const tenso = mezclaHex(mezclaHex(c.menor, c.anillo, 0.45 - 0.3 * lt), c.hondo, 0.55 * lt + 0.2 * pt);
  r += `<path d="${cc((t) => grosorBorde(g, t), 0.7)}" fill="${tenso}" fill-opacity="${f2(ab)}" ${fl('d1')}/>`;
  // la cara de adentro del borde, que gira hacia el hueco (más roja)
  r += `<path d="${cc((t) => grosorBorde(g, t) * 0.4, 1.1)}" fill="${mezclaHex(c.vestibulo, c.hondo, 0.3)}" fill-opacity="${f2(ab * (0.55 + 0.2 * pt))}" ${fl('d1')}/>`;
  // al sacarla, el borde sale volteado: una franja de mucosa roja, hinchada y estirada, pegada a él
  if (po > 0.01) {
    const fr = (t: number) => (0.15 + 0.75 * A) * po * (0.75 + 0.35 * Math.max(0, Math.sin(t)) + 0.1 * Math.sin(t * 5 + 0.4));
    r += `<path d="${cc(fr, 1.9)}" fill="${mezclaHex(c.vestibulo, c.orilla, 0.25)}" fill-opacity="${f2(ab * po)}" ${fl('d1')}/>`;
    // las estrías de lo que se estira hacia afuera (siguiendo a él), finas y suaves
    const M = 22;
    r += Array.from({ length: M }, (_, i) => {
      const t = ((i + 0.5 * ruido(i + 7)) / M) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t), l = fr(t) * (0.55 + 0.4 * ruido(i + 19));
      const rx = R * 1.06 + 0.05, ry = R * (0.9 + 0.06 * si) + 0.05;
      const x0 = co * rx, y0 = g.yE + si * ry, x1 = co * (rx + l), y1 = g.yE + si * (ry + l);
      return `<path d="M${f2(x0)} ${f2(y0)} L${f2(x1)} ${f2(y1)}" stroke="${i % 2 ? c.hondo : mezclaHex(c.vestibulo, c.luz, 0.35)}" stroke-width="${f2(0.07 + 0.05 * ruido(i))}" stroke-opacity="${f2(ab * po * (i % 2 ? 0.35 : 0.3))}" stroke-linecap="round" ${fl('d1')}/>`;
    }).join('');
  }
  // al venirse aprieta: el borde se frunce en pliegues cortos que se juntan hacia el hueco
  if (lt > 0.01) {
    const M = 15;
    r += Array.from({ length: M }, (_, i) => {
      const t = ((i + 0.6 * ruido(i + 3)) / M) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t), gb = grosorBorde(g, t);
      const l = gb + 0.12 + 0.3 * ruido(i + 11), rx = R * 1.06, ry = R * (0.9 + 0.06 * si), cu = 0.25 * (ruido(i + 5) - 0.5);
      const x0 = co * rx, y0 = g.yE + si * ry, x1 = co * (rx + l), y1 = g.yE + si * (ry + l);
      const xm = (x0 + x1) / 2 - si * cu, ym = (y0 + y1) / 2 + co * cu;
      const d = `M${f2(x0)} ${f2(y0)} Q${f2(xm)} ${f2(ym)} ${f2(x1)} ${f2(y1)}`;
      return `<path d="${d}" stroke="${c.hondo}" stroke-width="${f2(0.22 + 0.14 * ruido(i + 2))}" stroke-opacity="${f2(ab * lt * 0.7)}" stroke-linecap="round" ${fl('d2')}/>` +
        `<path d="${d}" transform="translate(${f2(-si * 0.16)} ${f2(co * 0.16)})" stroke="${mezclaHex(c.anillo, c.luz, 0.25)}" stroke-width="0.13" stroke-opacity="${f2(ab * lt * 0.45)}" stroke-linecap="round" ${fl('d1')}/>`;
    }).join('');
  }
  // el hueco: hondo al centro, sube de tono hacia el borde, sin bandas (con grano fino)
  r += `<path d="${cc(() => 0, 2.2)}" fill="url(#${idForma(id, 'hueco')})" fill-opacity="${f2(ab)}" filter="url(#${idForma(id, 'di')})"/>`;
  // la pared de abajo del hueco recibe algo de luz (recortada al hueco: no sale de él)
  const ch = idForma(id, 'ch');
  r += `<clipPath id="${ch}"><path d="${cc(() => 0, 2.2)}"/></clipPath>` +
    `<ellipse cx="${f2(-R * 0.05)}" cy="${f2(g.yE + R * 0.62)}" rx="${f2(R * 0.78)}" ry="${f2(R * 0.32)}" fill="${c.hondo}" fill-opacity="${f2(ab * 0.4)}" clip-path="url(#${ch})" ${fl('d4')}/>`;
  // el filo del borde que se mete: oscuro, más marcado al empujar
  r += `<path d="${cc(() => -0.1, 2.2)}" fill="none" stroke="${c.fondo}" stroke-width="${f2(0.16 + 0.1 * A + 0.12 * pt)}" stroke-opacity="${f2(ab * (0.35 + 0.3 * pt))}" ${fl('d1')}/>`;
  // arriba la orilla tapa la luz: sombra pegada al borde de arriba, por dentro del hueco
  r += `<ellipse cx="0" cy="${f2(g.yE - R * 0.78)}" rx="${f2(R * 0.95)}" ry="${f2(R * 0.32)}" fill="${c.fondo}" fill-opacity="${f2(ab * 0.6)}" clip-path="url(#${ch})" ${fl('d3')}/>`;
  // las paredes de adentro: pliegues blandos y desiguales que se van hacia el fondo
  r += ([[0.78, 0.2, 0.3], [0.52, 0.12, 1.7]] as const).map(([k, op, fa]) => {
    const p: Pt[] = [];
    for (let i = 0; i <= 6; i++) { const u = i / 6, t = Math.PI * (0.22 + 0.5 * u + 0.06 * fa); p.push([Math.cos(t) * R * k * (1 + 0.08 * Math.sin(u * 7 + fa)), g.yE + R * k * (0.15 + 0.62 * Math.sin(t))]); }
    return `<path d="${curvaAbierta(p)}" fill="none" stroke="${mezclaHex(c.hondo, c.vestibulo, 0.25)}" stroke-width="${f2(0.1 + R * 0.06 * k)}" stroke-opacity="${f2(op * ab)}" stroke-linecap="round" ${fl('d2')}/>`;
  }).join('');
  return r;
}

/** Los labios de adentro: dos pliegues carnosos, cada uno distinto. Tienen grosor: cara de afuera en
 *  sombra, orilla enrollada (más pigmentada, ahí pega la luz) y cara de adentro roja que se mete. */
function formaLabiosDeAdentro(id: string, g: GeoForma, c: ColoresForma): string {
  if (g.verAdentro <= 0.001) return '';
  const fl = (n: string) => `filter="url(#${idForma(id, n)})"`, v = g.verAdentro;
  const y0 = g.yS, y1 = g.yF2, N = 44;
  return [-1, 1].map((sg) => {
    const b = (y: number) => anchoVestibulo(g, y), gr = (y: number) => grosorMenor(g, y, sg);
    const ys = Array.from({ length: N + 1 }, (_, k) => y0 + (y1 - y0) * (1 - Math.cos((Math.PI * k) / N)) / 2);
    const orilla: Punto[] = ys.map((y) => [sg * (b(y) + gr(y)), y]);
    const raiz: Punto[] = ys.map((y) => [sg * (b(y) - 0.1), y]);
    const banda = curva([...orilla, ...raiz.slice().reverse()], true);
    const gMax = Math.max(...ys.map(gr)), det = v * suave01(0.15, 0.9, gMax), m = (y: number) => Math.min(1, gr(y) * 1.2), fino = (y: number) => suave01(0.08, 0.45, gr(y));
    const clip = idForma(id, `m${sg < 0 ? 'i' : 'd'}`);
    const fase = sg < 0 ? 0.3 : 2.1;
    // pliegues finos que cruzan el labio desde la orilla (dónde y qué tan largos, fijo por lado)
    const PLI: ReadonlyArray<readonly [number, number]> = sg < 0 ? [[0.2, 0.42], [0.29, 0.55], [0.4, 0.38], [0.5, 0.62], [0.58, 0.45], [0.68, 0.5], [0.76, 0.36], [0.85, 0.48]] : [[0.24, 0.5], [0.34, 0.4], [0.44, 0.6], [0.53, 0.38], [0.62, 0.55], [0.71, 0.44], [0.8, 0.52], [0.89, 0.34]];
    const pliegues = PLI.map(([u, lar]) => {
      const y = y0 + (y1 - y0) * u, e = b(y) + gr(y), bb = b(y) + gr(y) * (1 - lar);
      const d = `M${f2(sg * (e - 0.06))} ${f2(y)} Q${f2(sg * (e + bb) / 2)} ${f2(y + 0.3 + lar * 0.35)} ${f2(sg * bb)} ${f2(y + 0.25)}`;
      return `<path d="${d}" fill="none" stroke="${c.hondo}" stroke-width="0.13" stroke-opacity="${f2(0.42 * det)}" ${fl('d1')}/>` +
        `<path d="${d}" fill="none" stroke="${c.luz}" stroke-width="0.1" stroke-opacity="${f2(0.22 * det)}" transform="translate(0 -0.16)" ${fl('d1')}/>`;
    }).join('');
    // la sombra que la orilla echa sobre el labio de afuera (corta, definida cerca y suave lejos)
    const sombra = cinta(y0 + 0.2, y1, (y) => sg * (b(y) + gr(y) + 0.2), (y) => 0.16 + 0.26 * m(y), N, 0.5);
    const capa = (centro: (y: number, u: number) => number, ancho: (y: number, u: number) => number, col: string, op: number, fil: string, p = 0.6) =>
      `<path d="${cinta(y0, y1, centro, ancho, N, p)}" fill="${col}" fill-opacity="${f2(op)}" ${fl(fil)}/>`;
    return `<clipPath id="${clip}"><path d="${banda}"/></clipPath>` +
      `<path d="${sombra}" fill="${c.hondo}" fill-opacity="${f2(0.42 * v)}" ${fl('d3')}/>` +
      `<path d="${banda}" fill="${c.menor}" fill-opacity="${f2(v)}" ${fl('d0')}/>` +
      `<path d="${banda}" fill="#000" filter="url(#${id}tm)" opacity="${f2(0.2 * v)}"/>` +
      `<g clip-path="url(#${clip})" opacity="${f2(v)}">` +
      // la cara de adentro: se mete hacia el vestíbulo, en sombra roja
      capa((y) => sg * b(y), (y, u) => (0.1 + gr(y) * (0.32 + 0.08 * Math.sin(u * 11 + fase))) * suave01(0, 0.25, b(y)), c.hondo, 0.72, 'd2', 0.3) +
      // la cara de afuera, que gira hacia el labio de afuera: un poco más oscura
      capa((y) => sg * (b(y) + gr(y) * 0.82), (y) => gr(y) * 0.2, c.orilla, 0.3 * det, 'd2') +
      // el lomo del pliegue, donde más le pega la luz
      capa((y) => sg * (b(y) + gr(y) * 0.52), (y, u) => gr(y) * (0.12 + 0.06 * Math.sin(u * 8 + fase)) * fino(y), mezclaHex(c.menor, c.luz, 0.6), 0.55 * det, 'd2') +
      // la orilla enrollada: más pigmentada; adentro de ella el rollito con su luz y su pliegue
      capa((y) => sg * (b(y) + gr(y)), (y) => 0.08 + 0.14 * m(y), c.orilla, 0.5 * det + 0.1, 'd1') +
      capa((y) => sg * (b(y) + gr(y) - 0.24 * m(y)), (y, u) => (0.06 + 0.08 * m(y)) * (0.6 + 0.5 * Math.pow(Math.sin(u * 9 + fase), 2)) * fino(y), mezclaHex(c.menor, c.luz, 0.55), (0.5 + 0.25 * g.mo) * det, 'd1') +
      capa((y) => sg * (b(y) + gr(y) - 0.42 * m(y)), (y, u) => (0.035 + 0.05 * m(y)) * (0.5 + 0.6 * Math.pow(Math.cos(u * 7 + fase), 2)) * fino(y), c.hondo, 0.55 * det, 'd1') +
      pliegues + `</g>`;
  }).join('') +
    // abajo los dos labios son un solo pliegue (la horquilla): se funden sin costura
    `<ellipse cx="0" cy="${f2(g.yF + (g.yF2 - g.yF) * 0.5)}" rx="${f2(0.2 + 0.25 * Math.min(1, g.O))}" ry="${f2((g.yF2 - g.yF) * 0.42)}" fill="${c.menor}" fill-opacity="${f2(0.85 * v)}" ${fl('d2')}/>`;
}

/** La horquilla y el comienzo del perineo: los labios se juntan abajo en una U y la piel sigue. */
function formaHorquilla(id: string, g: GeoForma, c: ColoresForma): string {
  const fl = (n: string) => `filter="url(#${idForma(id, n)})"`, v = g.verAdentro;
  const w = 0.6 + 0.5 * Math.min(1, g.O) + g.R * 0.3;
  // la sombra corta debajo de la horquilla (ahí la piel se hunde un poco antes del perineo)
  return `<ellipse cx="0" cy="${f2(g.yF + 0.35)}" rx="${f2(w)}" ry="0.45" fill="${c.hondo}" fill-opacity="${f2(0.22 * v)}" ${fl('d3')}/>` +
    `<ellipse cx="0" cy="${f2(g.yF + 1.1)}" rx="${f2(w * 0.8)}" ry="0.4" fill="${c.luz}" fill-opacity="${f2(0.12 * v)}" ${fl('d3')}/>`;
}

/** Dónde queda la orilla libre del capuchón (arriba del clítoris): con la excitación se retira y asoma más. */
const bordeCapuchon = (g: GeoForma): number => g.yC + g.rC * (0.05 - 0.75 * g.ex);

/** El capuchón: un pliegue carnoso en arco (como U al revés) que baja y se abre en los dos labios de
 *  adentro; debajo, el clítoris: una perlita medio tapada, con la sombra de la orilla encima. */
function formaCapuchon(id: string, g: GeoForma, c: ColoresForma): string {
  const fl = (n: string) => `filter="url(#${idForma(id, n)})"`, v = suave01(0, 0.4, g.O);
  if (v <= 0.001) return '';
  const hw = g.hw, yT = g.yArriba + 0.75 - 0.9 * suave01(0.3, 1, g.O), rc = g.rC, yC = g.yC, yBorde = bordeCapuchon(g);
  // las patas bajan hasta donde los labios de adentro ya tienen su grosor: ahí se continúan en ellos
  const yPie = yC + 1.5 + 0.6 * Math.min(1, g.O);
  const adentro = (y: number) => anchoVestibulo(g, y) + 0.04, afuera = (sg: number, y: number) => anchoVestibulo(g, y) + Math.max(grosorMenor(g, y, sg) * 0.9, hw * 0.55);
  let r = '';
  // el clítoris: una perlita mate, medio tapada
  const vc = v * suave01(0.1, 0.5, g.O + g.ex * 0.5);
  r += `<ellipse cx="0" cy="${f2(yC + rc * 0.35)}" rx="${f2(rc * 1.35)}" ry="${f2(rc * 1.2)}" fill="${c.hondo}" fill-opacity="${f2(0.5 * vc)}" ${fl('d2')}/>`;
  r += `<ellipse cx="0.02" cy="${f2(yC)}" rx="${f2(rc * 0.95)}" ry="${f2(rc * 0.9)}" fill="url(#${idForma(id, 'cli')})" fill-opacity="${f2(vc)}" ${fl('d0')}/>`;
  // las dos crestitas (frenillo) que bajan del clítoris hacia los labios de adentro
  const xb = anchoVestibulo(g, yC + 1.4) + 0.12;
  r += [-1, 1].map((sg) => `<path d="M${f2(sg * rc * 0.35)} ${f2(yC + rc * 0.85)} Q${f2(sg * (xb * 0.5 + 0.08))} ${f2(yC + rc + 0.45)} ${f2(sg * xb)} ${f2(yC + 1.5)}" fill="none" stroke="${c.orilla}" stroke-width="0.12" stroke-opacity="${f2(0.4 * vc)}" ${fl('d1')}/>`).join('');
  // la sombra que la orilla del capuchón echa sobre el clítoris (corta y definida)
  r += `<ellipse cx="0" cy="${f2(yBorde + 0.08)}" rx="${f2(rc * 1.25)}" ry="${f2(rc * 0.45)}" fill="${c.hondo}" fill-opacity="${f2(0.6 * vc)}" ${fl('d1')}/>`;
  // el arco: por fuera de pata a pata pasando por arriba; por dentro, la abertura donde asoma el clítoris
  const ext = (sg: number): Pt[] => [[sg * afuera(sg, yPie), yPie], [sg * (hw * 1.0 + 0.05), yC + 0.25], [sg * hw * 0.72, yT + (yC - yT) * 0.5], [sg * hw * 0.28, yT + (yC - yT) * 0.16]];
  const int = (sg: number): Pt[] => [[sg * rc * 1.45, yBorde + 0.3], [sg * Math.max(rc * 1.75, adentro(yC + 0.9) + 0.15), yC + 0.9], [sg * adentro(yPie), yPie]];
  const contorno: Pt[] = [...ext(-1), [0, yT], ...ext(1).reverse(), ...int(1).reverse(), [0, yBorde], ...int(-1)];
  // arriba se pierde en la raja: una máscara redonda (sigue el arco; una recta dejaría tapa plana)
  const mk = idForma(id, 'mc'), gm = idForma(id, 'gc'), ryM = yC - yT + 0.35, rxM = hw * 1.5 + 0.3;
  r += `<radialGradient id="${gm}"><stop offset="0.5" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<mask id="${mk}" maskUnits="userSpaceOnUse" x="-8" y="${f2(yT - 2)}" width="16" height="${f2(yPie - yT + 4)}"><ellipse cx="0" cy="${f2(yC)}" rx="${f2(rxM)}" ry="${f2(ryM)}" fill="url(#${gm})"/>` +
    `<rect x="-8" y="${f2(yC)}" width="16" height="${f2(yPie - yC + 2)}" fill="#fff"/></mask>`;
  // el lomo del arco: claro arriba y al centro de cada pata; los lados giran y se oscurecen
  const lomo: Pt[] = [[-afuera(-1, yPie) * 0.62, yPie - 0.2], [-hw * 0.62, yC], [-hw * 0.4, yT + (yC - yT) * 0.3], [0, yT + 0.3], [hw * 0.4, yT + (yC - yT) * 0.3], [hw * 0.62, yC], [afuera(1, yPie) * 0.62, yPie - 0.2]];
  r += `<g mask="url(#${mk})" opacity="${f2(v)}"><path d="${curvaCerrada(contorno)}" fill="url(#${idForma(id, 'cap')})" ${fl('d1')}/>` +
    `<path d="${curvaAbierta(lomo)}" fill="none" stroke="${mezclaHex(c.capuchon, c.luz, 0.35)}" stroke-width="${f2(hw * 0.35)}" stroke-opacity="${f2(0.3 + 0.1 * g.mo)}" stroke-linecap="round" ${fl('d3')}/>` +
    // los flancos de afuera del arco, en sombra (donde se mete hacia los labios de afuera)
    [-1, 1].map((sg) => `<path d="${curvaAbierta(ext(sg).slice(0, 3))}" fill="none" stroke="${c.orilla}" stroke-width="0.3" stroke-opacity="0.25" ${fl('d3')}/>`).join('') + `</g>`;
  // arriba del capuchón, donde se juntan los labios de afuera: un surco corto y suave (la comisura)
  r += `<path d="${cinta(g.yArriba - 0.2, yT + 0.6, (_, u) => 0.04 * Math.sin(u * 4), (_, u) => 0.08 + 0.12 * u, 12, 0.7)}" fill="${c.hondo}" fill-opacity="${f2(0.3 * v)}" ${fl('d2')}/>`;
  // la orilla libre: un rollito definido encima del clítoris (luz arriba, filo más oscuro abajo)
  const orilla = curvaAbierta([...int(-1).slice(0, 2).reverse(), [0, yBorde], ...int(1).slice(0, 2)]);
  r += `<path d="${orilla}" fill="none" stroke="${mezclaHex(c.orilla, c.hondo, 0.3)}" stroke-width="0.12" stroke-opacity="${f2(0.6 * v)}" stroke-linecap="round" ${fl('d0')}/>` +
    `<path d="${orilla}" fill="none" stroke="${mezclaHex(c.capuchon, c.luz, 0.4)}" stroke-width="0.14" stroke-opacity="${f2((0.3 + 0.15 * g.mo) * v)}" stroke-linecap="round" transform="translate(0 -0.17)" ${fl('d1')}/>`;
  return r;
}

// ===== ASPECTO: HUMEDAD =====
// Lo mojado: brillos blancos nítidos e irregulares (lengüetas y manchitas) que siguen los lomos de cada
// pliegue, película en la mucosa, charquito con filo de luz, gotas y un hilo que escurre hacia `cae`, y
// destellos chiquitos sobre la piel de los labios de afuera. Todo crece con `moja`, sin brincos: cada
// brillo tiene su umbral propio y aparece despacio.

/** Cuánto pesan los brillos blancos de lo mojado: qué tan fuerte es el blanco, su halo, y el tamaño de cada
 *  pieza (ancho y largo). Menos de 1 = más discretos; siguen siendo blancos y nítidos, solo más chicos. */
const BRILLO_FUERZA = 0.8, BRILLO_HALO = 0.7, BRILLO_ANCHO = 0.8, BRILLO_LARGO = 0.9;

/** Filtros de lo mojado: orilla nítida pero irregular para los brillos, halo suave y destellos de piel. */
function defsHumedad(id: string): string {
  const reg = `filterUnits="userSpaceOnUse" x="-17" y="-7" width="34" height="34"`;
  // el brillo de la piel mojada (`hp`): bandas anchas y blandas que el ruido ondula y apaga por tramos
  return `<filter id="${id}hn" ${reg}><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="5" result="t"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="t" scale="0.09" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="0.03"/></filter>` +
    `<filter id="${id}hh" ${reg}><feGaussianBlur stdDeviation="0.2"/></filter><filter id="${id}hw" ${reg}><feGaussianBlur stdDeviation="0.55"/></filter>` +
    `<filter id="${id}s2" ${reg}><feGaussianBlur stdDeviation="0.18"/></filter>` +
    `<filter id="${id}hp" ${reg} color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.5" numOctaves="2" seed="13" result="t"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="t" scale="0.3" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="0.09" result="b"/>` +
    `<feColorMatrix in="t" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 2.4 0 -0.5" result="q"/><feComposite in="b" in2="q" operator="in"/></filter>`;
}

/** Una manchita de brillo irregular (5 a 7 puntas suaves) alrededor de (cx, cy). */
function motita(cx: number, cy: number, r: number, sem: number): Pt[] {
  const n = 5 + Math.floor(ruido(sem) * 3), giro = ruido(sem + 1) * 6.28, est = 0.6 + ruido(sem + 2) * 0.8;
  const p: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const t = giro + (i / n) * Math.PI * 2, k = r * (0.65 + 0.6 * ruido(sem + 3 + i));
    p.push([cx + Math.cos(t) * k * est, cy + Math.sin(t) * k / est]);
  }
  return p;
}

/** Un punto del lomo (polilínea) en la fracción u, con su normal (hacia un lado). */
const enLomo = (lomo: Pt[], u: number): { p: Pt; n: Pt } => {
  const m = lomo.length - 1, s = clamp(u, 0, 1) * m, i = Math.min(m - 1, Math.floor(s)), t = s - i;
  const a = lomo[i], b = lomo[i + 1];
  const tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
  return { p: [a[0] + tx * t, a[1] + ty * t], n: [-ty / l, tx / l] };
};

/**
 * Una lengüeta de brillo mojado a lo largo de un lomo, entre u0 y u1: angosta en las puntas, con las
 * dos orillas onduladas cada una a su modo (no es una raya ni un óvalo).
 */
function lenguetaDeBrillo(lomo: Pt[], u0: number, u1: number, ancho: number, desp: number, sem: number): string {
  const M = 11, lado1: Pt[] = [], lado2: Pt[] = [];
  for (let k = 0; k < M; k++) {
    const s = k / (M - 1), { p, n } = enLomo(lomo, mezcla(u0, u1, s));
    const perfil = Math.max(0.1, Math.pow(Math.sin(Math.PI * s), 0.6)) * (0.6 + 0.8 * ondula(s, sem));
    const centro = desp + ancho * 0.3 * (ondula(s, sem + 7) - 0.5);
    const w1 = ancho * 0.5 * perfil * (0.6 + 0.8 * ondula(s, sem + 40)), w2 = ancho * 0.5 * perfil * (0.6 + 0.8 * ondula(s, sem + 80));
    lado1.push([p[0] + n[0] * (centro + w1), p[1] + n[1] * (centro + w1)]);
    lado2.push([p[0] + n[0] * (centro - w2), p[1] + n[1] * (centro - w2)]);
  }
  return curvaCerrada([...lado1, ...lado2.reverse()]);
}

/**
 * Brillos de un pliegue: unas lengüetas grandes sobre el lomo y manchitas alrededor. `hay` (0 a 1) dice
 * cuánta humedad; cada pieza aparece a su propio umbral, poco a poco.
 */
function brillosDePliegue(lomo: Pt[], tramos: readonly (readonly [number, number])[], ancho: number, desp: number, sem: number, hay: number, motas: number): string {
  let s = '';
  tramos.forEach(([ua, ub], i) => {
    const umbral = i === 0 ? -0.15 : 0.1 + 0.5 * ruido(sem + i * 9.3);
    const vis = suave(umbral, umbral + 0.35, hay);
    if (vis <= 0.01) return;
    // (cada lengüeta se acorta hacia su centro y se angosta: menos blanco, misma forma)
    const um = (ua + ub) / 2, u0 = um + (ua - um) * BRILLO_LARGO, u1 = um + (ub - um) * BRILLO_LARGO;
    const w = ancho * BRILLO_ANCHO * (0.55 + 0.45 * hay) * (0.75 + 0.5 * ruido(sem + i * 4.1));
    // las láminas grandes tienen un hueco irregular adentro (la película se rompe), no son manchas llenas
    const largo = Math.abs(u1 - u0), hu = suave(0.1, 0.2, largo) * suave(0.12, 0.25, w);
    const { p: pc, n: nc } = enLomo(lomo, mezcla(u0, u1, 0.45 + 0.2 * ruido(sem + i)));
    const huecoD = hu > 0.01 ? ' ' + curvaCerrada(motita(pc[0] + nc[0] * desp, pc[1] + nc[1] * desp, w * 0.2 * hu, sem + i * 23)) : '';
    s += `<path d="${lenguetaDeBrillo(lomo, u0, u1, w, desp, sem + i * 17)}${huecoD}" fill-rule="evenodd" fill-opacity="${f2(vis * (0.5 + 0.45 * clamp(hay, 0, 1)))}"/>`;
  });
  for (let j = 0; j < motas; j++) {
    const umbral = 0.15 + 0.75 * ruido(sem + j * 5.7 + 200);
    const vis = suave(umbral, umbral + 0.3, hay);
    if (vis <= 0.01) continue;
    const { p, n } = enLomo(lomo, 0.14 + 0.8 * ruido(sem + j * 3.3 + 300));
    const o = desp + (ruido(sem + j * 6.1 + 400) - 0.45) * ancho * 2.2;
    s += `<path d="${curvaCerrada(motita(p[0] + n[0] * o, p[1] + n[1] * o, ancho * BRILLO_ANCHO * (0.18 + 0.3 * ruido(sem + j + 500)) * (0.6 + 0.4 * hay), sem + j * 11))}" fill-opacity="${f2(vis * 0.85)}"/>`;
  }
  return s;
}

/** Envuelve brillos: un halo tenue (la película que brilla alrededor) y encima el brillo nítido. */
const capaDeBrillo = (id: string, piezas: string, halo: number): string =>
  piezas ? `<g fill="#fff" filter="url(#${id}hw)" opacity="${f2(halo * 0.6 * BRILLO_HALO)}">${piezas}</g><g fill="#fff" filter="url(#${id}hh)" opacity="${f2(halo * BRILLO_HALO)}">${piezas}</g><g fill="#fff" filter="url(#${id}hn)" opacity="${f2(BRILLO_FUERZA)}">${piezas}</g>` : '';

/** Dónde brilla la piel mojada de cada labio de afuera: bandas a lo largo del labio, sobre el lomo que
 *  queda entre dos pliegues. [a lo ancho (0 junto a los labios de adentro, 1 la orilla de afuera), altura
 *  donde empieza y donde acaba (0 arriba, 1 abajo), ancho, desde qué tan mojada aparece]. Cada lado, distinto. */
const BANDAS_MOJADAS: Record<number, ReadonlyArray<readonly [number, number, number, number, number]>> = {
  [-1]: [[0.2, 0.24, 0.6, 0.5, 0.05], [0.44, 0.42, 0.74, 0.42, 0.25], [0.5, 0.22, 0.44, 0.3, 0.45]],
  [1]: [[0.26, 0.34, 0.68, 0.46, 0.1], [0.5, 0.2, 0.5, 0.4, 0.3], [0.4, 0.62, 0.84, 0.3, 0.5]],
};

/**
 * El brillo de la piel mojada de los labios de afuera: zonas amplias y blandas a lo largo de cada labio (la
 * luz resbalando sobre la piel húmeda), con un corazón más claro del lado de la luz. No son manchas llenas
 * ni chispas: bandas irregulares, de orilla suave, que dejan ver la piel; los pliegues se pintan encima.
 */
function brilloDePielMojada(id: string, g: GeoForma, piel: string): string {
  if (g.mo <= 0.05) return '';
  const y0 = g.yArriba + 0.4, y1 = g.yB - 0.6;
  let anchas = '', finas = '';
  for (const sg of [-1, 1]) BANDAS_MOJADAS[sg].forEach(([t, ua, ub, ancho, umbral], i) => {
    const vis = suave(umbral, umbral + 0.45, g.mo);
    if (vis <= 0.01) return;
    const lomo: Pt[] = [];
    for (let k = 0; k <= 10; k++) {
      const y = mezcla(y0, y1, mezcla(ua, ub, k / 10)), a0 = abertura(g, y, sg);
      lomo.push([sg * (a0 + 0.25 + (orillaMayor(g, y, sg) - a0) * t), y]);
    }
    const sem = (sg < 0 ? 700 : 760) + i * 13, w = ancho * (0.7 + 0.3 * g.mo);
    anchas += `<path d="${lenguetaDeBrillo(lomo, 0, 1, w, 0, sem)}" fill-opacity="${f2(vis)}"/>`;
    // el corazón: más angosto y corto, corrido hacia la luz (arriba a la izquierda)
    finas += `<path d="${lenguetaDeBrillo(lomo.map(([x, y]): Pt => [x - 0.07, y]), 0.18, 0.7, w * 0.3, 0, sem + 5)}" fill-opacity="${f2(vis * suave(0.3, 0.9, g.mo))}"/>`;
  });
  if (!anchas) return '';
  // en piel morena el brillo de la piel es más apagado y toma su color (blanco puro se vería como gis)
  const claro = suave01(0.35, 0.75, claridad(piel)), tono = mezclaHex(piel, '#ffffff', 0.55 + 0.45 * claro), kk = 0.55 + 0.45 * claro;
  return `<g fill="${tono}" filter="url(#${id}hw)" opacity="${f2(0.13 * kk)}">${anchas}</g><g fill="${tono}" filter="url(#${id}hp)" opacity="${f2(0.42 * kk)}">${anchas}</g>` +
    `<g fill="${tono}" filter="url(#${id}hp)" opacity="${f2(0.62 * BRILLO_FUERZA * kk)}">${finas}</g>`;
}

/**
 * Lo que escurre: un charquito con filo de luz donde se junta (abajo en la horquilla o arriba junto al
 * capuchón, según `cae`), y un hilo con su gota que baja hacia donde diga `cae`. Es transparente: se nota
 * por su filo brillante y su sombrita, no por estar pintado.
 */
function charcoYGotas(id: string, iw: number, yArr: number, yAbj: number, mo: number, cae: number, abre: number, hondo: string): string {
  const k = suave(0.3, 0.9, mo);
  if (k <= 0.01) return '';
  let s = '';
  // el charquito: donde cae más (abajo si cae > 0, arriba si cae < 0); sin escurrir, se reparte en los dos
  const pesos: [number, number, number][] = [[1, yAbj - 0.55, 0.5 + 0.5 * cae], [-1, yArr + 0.4, 0.5 - 0.5 * cae]];
  for (const [lado, cy, p] of pesos) {
    const tam = k * (0.35 + 0.65 * p) * (0.4 + 0.6 * abre);
    if (tam <= 0.02) continue;
    const rx = (0.3 + iw * 0.3) * tam + 0.15, ry = (0.38 + 0.25 * tam) * tam + 0.08;
    const borde: Pt[] = [];
    for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2; borde.push([Math.cos(t) * rx * (0.85 + 0.3 * ruido(i + 60 + lado)), cy + Math.sin(t) * ry * (0.85 + 0.3 * ruido(i + 90 + lado))]); }
    // lo mojado oscurece y satura un poco lo de abajo
    s += `<path d="${curvaCerrada(borde)}" fill="${hondo}" fill-opacity="${f2(0.28 * tam)}" filter="url(#${id}s2)"/>`;
    // el filo luminoso del lado de abajo (donde la luz atraviesa el líquido), en pedazos, y un reflejo arriba
    const filo: Pt[] = [];
    for (let i = 0; i <= 10; i++) { const t = Math.PI * (0.15 + 0.7 * i / 10); filo.push([Math.cos(t) * rx * 0.9, cy + lado * Math.sin(t) * ry * 0.9]); }
    const pz = brillosDePliegue(filo, [[0.05, 0.42], [0.56, 0.86]], 0.07 + 0.04 * tam, 0, 61 + lado, tam, 1) +
      `<path d="${curvaCerrada(motita(-rx * 0.4, cy - lado * ry * 0.45, (0.06 + 0.1 * tam) * BRILLO_LARGO, 66 + lado))}" fill-opacity="${f2(0.8 * tam)}"/>`;
    s += `<g fill="#fff" filter="url(#${id}hn)" opacity="${f2(0.85 * tam * BRILLO_FUERZA)}">${pz}</g>`;
  }
  // el hilo que escurre y su gota, hacia `cae`
  const c = Math.abs(cae), dir = cae >= 0 ? 1 : -1, vis = k * suave(0.05, 0.4, c);
  if (vis > 0.01) {
    const y0 = dir > 0 ? yAbj - 0.15 : yArr, x0 = dir > 0 ? 0.25 : -0.15;
    const L = (0.8 + 2.2 * mo) * c, lim = dir > 0 ? 23.4 : -4.4;
    const y1 = dir > 0 ? Math.min(lim, y0 + L) : Math.max(lim, y0 - L);
    const pts: Pt[] = [];
    // el hilo baja curvo (sigue la piel), más grueso donde nace y adelgazándose hacia la gota
    for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([x0 + 0.35 * Math.sin(t * 2.6 + 0.4) * t - 0.1 * t, mezcla(y0, y1, t)]); }
    const gx = pts[8][0], gy = y1, gr = 0.22 + 0.2 * mo;
    const anchoH = (i: number) => 0.16 - 0.1 * Math.pow(i / 8, 0.7);
    const izq = pts.map(([px, py], i): Pt => [px - anchoH(i), py]);
    const der = pts.map(([px, py], i): Pt => [px + anchoH(i), py]);
    // es transparente: casi no tiñe; se nota por su filo (un lado oscuro, el otro con luz)
    s += `<path d="${curvaCerrada([...izq, ...der.slice().reverse()])}" fill="${hondo}" fill-opacity="${f2(0.07 * vis)}" filter="url(#${id}hn)"/>`;
    s += `<path d="${curvaAbierta(der)}" fill="none" stroke="${hondo}" stroke-width="0.05" stroke-opacity="${f2(0.3 * vis)}" filter="url(#${id}hn)"/>`;
    s += `<g fill="#fff" filter="url(#${id}hn)" opacity="${f2(BRILLO_FUERZA)}">${brillosDePliegue(izq.map(([x, y]): Pt => [x + 0.05, y]), [[0.04, 0.38], [0.55, 0.72]], 0.05, 0, 151, vis, 0)}</g>`;
    // la gota: más llena del lado al que cae, con sombra del lado contrario a la luz y su brillo
    const gota: Pt[] = [];
    for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2; const sy = Math.sin(t); gota.push([gx + Math.cos(t) * gr * (1 + 0.15 * Math.max(0, sy * dir)), gy + sy * gr * (1.2 + 0.35 * Math.max(0, sy * dir))]); }
    s += `<path d="${curvaCerrada(gota)}" fill="${hondo}" fill-opacity="${f2(0.18 * vis)}" filter="url(#${id}hn)"/>`;
    s += `<path d="${curvaCerrada(gota.map(([x, y]): Pt => [gx + (x - gx) * 0.72, gy + (y - gy) * 0.72 + dir * gr * 0.18]))}" fill="${hondo}" fill-opacity="${f2(0.1 * vis)}"/>`;
    s += `<path d="${curvaCerrada(motita(gx - gr * 0.35, gy - dir * gr * 0.35, gr * 0.38 * BRILLO_LARGO, 33))}" fill="#fff" fill-opacity="${f2(0.9 * vis * BRILLO_FUERZA)}" filter="url(#${id}hn)"/>`;
    s += `<path d="${curvaCerrada(motita(gx + gr * 0.4, gy + dir * gr * 0.55, gr * 0.16, 39))}" fill="#fff" fill-opacity="${f2(0.6 * vis * BRILLO_FUERZA)}" filter="url(#${id}hn)"/>`;
  }
  return s;
}

/** El brillo que se junta alrededor de él (o del hueco que dejó): pedazos cortos sobre la cresta del borde
 *  estirado, solo donde hace contacto (abajo, en la horquilla tensa, y a los lados donde llegan los labios).
 *  Al apretar se angostan. */
function brilloDelAnillo(g: GeoForma, sem: number, hay: number): string {
  if (g.R < 0.05) return '';
  const arco = (t0: number, t1: number, k: number): Pt[] => {
    const p: Pt[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = Math.PI * mezcla(t0, t1, i / 12);
      p.push(puntoHueco(g, t, grosorBorde(g, t) * k + 0.04));
    }
    return p;
  };
  const w = clamp(0.1 + g.anillo * 0.22, 0.08, 0.26) * clamp(g.R / 1.5, 0.3, 1) * (1 - 0.35 * g.late);
  return brillosDePliegue(arco(0.3, 0.62, 0.55), [[0.15, 0.45], [0.62, 0.8]], w, 0, sem, hay, 2) +
    brillosDePliegue(arco(0.86, 1.02, 0.5), [[0.2, 0.75]], w * 0.75, 0, sem + 50, hay * 0.85, 1) +
    brillosDePliegue(arco(1.98, 2.12, 0.5), [[0.25, 0.8]], w * 0.7, 0, sem + 80, hay * 0.8, 1);
}

// ===== ASPECTO: leche =====
// Cuando se vienen adentro (`intimo.leche` de 0 a 1): leche blanca, espesa y perlada que se junta en la
// entrada, sale entre los labios y escurre hacia donde diga `cae`. Todas las piezas se pintan juntas en
// un grupo con un filtro de luz: el alfa difuminado sirve de relieve (lo grueso se abomba y brilla),
// lo delgado de las orillas queda un poco translúcido y debajo va una sombra de contacto cálida.

/** Lo que la leche necesita saber del dibujo de alrededor. */
interface GeoLeche {
  /** prefijo de ids, alto del dibujo, radio del hueco, qué tan abierta, ancho de entre los labios de adentro */
  id: string; H: number; R: number; den: number; iw: number;
  /** cuánta leche, hacia dónde cae, altura de la entrada (fracción de H), color de piel y de los surcos */
  le: number; cae: number; yE: number; piel: string; hondo: string;
}

const sstepL = (e0: number, e1: number, v: number): number => { const t = clamp((v - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const mixL = (p: number, q: number, t: number): number => p + (q - p) * t;
const g2 = (n: number): string => n.toFixed(2);

/** Contorno cerrado y liso (Catmull-Rom → curvas de Bézier) que pasa por los puntos dados. */
const contornoLiso = (pts: ReadonlyArray<readonly [number, number]>): string => {
  const n = pts.length;
  if (n < 3) return '';
  let d = `M${g2(pts[0][0])} ${g2(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${g2(p1[0] + (p2[0] - p0[0]) / 6)} ${g2(p1[1] + (p2[1] - p0[1]) / 6)} ${g2(p2[0] - (p3[0] - p1[0]) / 6)} ${g2(p2[1] - (p3[1] - p1[1]) / 6)} ${g2(p2[0])} ${g2(p2[1])}`;
  }
  return d + 'Z';
};

/** El charco: una gota aplastada, irregular (sin compás), centrada en (cx, cy). */
const charcoLeche = (cx: number, cy: number, rx: number, ry: number, fase: number): string => {
  const pts: Array<[number, number]> = [];
  const N = 18;
  for (let k = 0; k < N; k++) {
    const t = (k / N) * Math.PI * 2;
    const m = 1 + 0.08 * Math.sin(3 * t + fase) + 0.04 * Math.sin(5 * t + fase * 2.3) + 0.02 * Math.sin(7 * t + 0.6);
    // pesa: abajo se cuelga y se redondea, arriba es más angosta
    const llena = 1 + 0.06 * Math.sin(t), cuelga = 1 + 0.18 * Math.max(0, Math.sin(t));
    pts.push([cx + Math.cos(t) * rx * m * llena, cy + Math.sin(t) * ry * m * cuelga]);
  }
  return contornoLiso(pts);
};

/**
 * Un hilo que escurre: sale de (x0, y0) y avanza `largo` en y con el signo `dir`; `ladeo(u)` lo corre de
 * lado (sigue la curva de los labios). Se adelgaza, y al final se junta en una gota.
 */
const hiloLeche = (x0: number, y0: number, dir: number, largo: number, ancho0: number, gota: number, ladeo: (u: number) => number, fase: number): string => {
  if (largo < 0.05 || ancho0 < 0.02) return '';
  const N = 16, izq: Array<[number, number]> = [], der: Array<[number, number]> = [];
  // el largo útil termina donde empieza la gota
  for (let k = 0; k <= N; k++) {
    const u = k / N;
    const yy = y0 + dir * largo * u, xx = x0 + ladeo(u);
    // angosto al bajar, con un cuello antes de la gota y ondulaciones chicas (no es tubo)
    const cuello = 1 - 0.2 * Math.exp(-Math.pow((u - 0.8) / 0.12, 2));
    const w = Math.max(0.03, (ancho0 * (1 - 0.82 * Math.pow(u, 0.55)) * cuello) * (1 + 0.12 * Math.sin(u * 7 + fase)));
    const wg = gota * Math.exp(-Math.pow((u - 1) / 0.12, 2)) * 0.85;
    const ww = Math.max(w, wg);
    izq.push([xx - ww, yy]); der.push([xx + ww * (1 + 0.15 * Math.sin(u * 5 + fase)), yy]);
  }
  // la punta redonda de la gota
  const ult = y0 + dir * largo, xu = x0 + ladeo(1);
  const punta: Array<[number, number]> = [[xu + gota * 0.6, ult + dir * gota * 0.45], [xu + gota * 0.2, ult + dir * gota * 0.8], [xu - gota * 0.25, ult + dir * gota * 0.78], [xu - gota * 0.6, ult + dir * gota * 0.42]];
  return contornoLiso([...izq, ...punta, ...der.reverse()]);
};

/**
 * Filtros de la leche. Sin filtros de luz (se rompen al voltear el dibujo): el relieve sale de comparar
 * el alfa difuminado con él mismo corrido hacia la luz. Lo que sube hacia la luz brilla, lo que baja se
 * sombrea con un gris perla; lo delgado de la orilla deja ver la piel.
 */
const filtrosLeche = (id: string, crema: string, luz: string, perla: string): string =>
  `<filter id="${id}leF" filterUnits="userSpaceOnUse" x="-16" y="-8" width="32" height="34" color-interpolation-filters="sRGB">` +
  `<feGaussianBlur in="SourceAlpha" stdDeviation="0.06" result="o"/>` +
  `<feGaussianBlur in="SourceAlpha" stdDeviation="0.34" result="h"/>` +
  // grosor → opacidad: delgado en las orillas (un poco translúcido), opaco en lo grueso
  `<feComponentTransfer in="h" result="g"><feFuncA type="table" tableValues="0 0.45 0.8 0.94 1"/></feComponentTransfer>` +
  `<feComposite in="g" in2="o" operator="in" result="g2"/>` +
  `<feFlood flood-color="${crema}"/><feComposite in2="g2" operator="in" result="c"/>` +
  // relieve: el alfa corrido hacia la luz (arriba a la izquierda) contra sí mismo
  `<feOffset in="h" dx="-0.12" dy="-0.15" result="hl"/>` +
  `<feComposite in="hl" in2="h" operator="arithmetic" k2="1" k3="-1" result="sube"/>` +
  `<feComposite in="h" in2="hl" operator="arithmetic" k2="1" k3="-1" result="baja"/>` +
  // la cara que no ve la luz: gris perla tibio
  `<feComponentTransfer in="baja" result="b2"><feFuncA type="linear" slope="5" intercept="0.03"/></feComponentTransfer>` +
  `<feFlood flood-color="${perla}"/><feComposite in2="b2" operator="in"/><feComposite in2="g2" operator="in" result="sb"/>` +
  // la cara que ve la luz: más clara, ancha y suave
  `<feComponentTransfer in="sube" result="s1"><feFuncA type="linear" slope="7" intercept="0"/></feComponentTransfer>` +
  `<feFlood flood-color="${luz}"/><feComposite in2="s1" operator="in"/><feComposite in2="g2" operator="in" result="sl"/>` +
  // su brillo propio: manchones nítidos e irregulares en la cresta de lo grueso (del lado de la luz),
  // partidos en islas con ruido; y un filo de luz tenue donde la orilla sube hacia la luz
  `<feMorphology in="SourceAlpha" operator="erode" radius="0.1" result="nu0"/>` +
  `<feGaussianBlur in="nu0" stdDeviation="0.09" result="nu"/>` +
  `<feOffset in="nu" dx="0.19" dy="0.25" result="nu2"/>` +
  `<feComposite in="nu" in2="nu2" operator="arithmetic" k2="1" k3="-1" result="cr"/>` +
  `<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="ru"/>` +
  `<feColorMatrix in="ru" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.2 0 0 0 -0.85" result="isl"/>` +
  `<feComposite in="cr" in2="isl" operator="in" result="cri"/>` +
  `<feDisplacementMap in="cri" in2="ru" scale="0.16" xChannelSelector="G" yChannelSelector="B" result="crd"/>` +
  `<feComponentTransfer in="crd" result="s2"><feFuncA type="linear" slope="3" intercept="-0.4"/></feComponentTransfer>` +
  `<feComponentTransfer in="sube" result="fi"><feFuncA type="linear" slope="9" intercept="-0.9"/></feComponentTransfer>` +
  `<feComposite in="s2" in2="fi" operator="arithmetic" k2="1" k3="0.25" result="s3"/>` +
  `<feGaussianBlur in="s3" stdDeviation="0.02" result="s4"/>` +
  `<feFlood flood-color="#ffffff"/><feComposite in2="s4" operator="in"/><feComposite in2="g2" operator="in" result="br"/>` +
  `<feMerge><feMergeNode in="c"/><feMergeNode in="sb"/><feMergeNode in="sl"/><feMergeNode in="br"/></feMerge></filter>` +
  `<filter id="${id}leS" filterUnits="userSpaceOnUse" x="-16" y="-8" width="32" height="34"><feGaussianBlur stdDeviation="0.28"/></filter>` +
  `<filter id="${id}leB" filterUnits="userSpaceOnUse" x="-16" y="-8" width="32" height="34"><feGaussianBlur stdDeviation="0.035"/></filter>` +
  `<filter id="${id}leV" filterUnits="userSpaceOnUse" x="-16" y="-8" width="32" height="34"><feGaussianBlur stdDeviation="0.5"/></filter>`;

/** La leche que le dejaron adentro. Con `le` = 0 no dibuja nada. */
function lecheSvg(g: GeoLeche): string {
  const { id, H, R, den, iw, le, cae } = g;
  if (le <= 0.001) return '';
  // tamaño general: nace de cero sin saltos y crece con la cantidad
  const k = sstepL(0, 0.18, le) * (0.45 + 0.75 * le);
  const caeAbs = Math.abs(cae), dir = cae >= 0 ? 1 : -1;
  const escurre = sstepL(0.05, 0.9, caeAbs);
  const abre = sstepL(0.02, 0.5, den);
  const yEnt = g.yE * H;
  // el charco en la entrada: si está abierta, se junta en el borde de abajo del hueco (o arriba si cuelga
  // hacia el monte); si no escurre, se extiende más
  const extiende = 1 + 0.35 * (1 - escurre) * le;
  const hueco = Math.max(0.2, iw * 0.42);
  const rxC = Math.min(mixL(0.72 * k, R * 0.62 + 0.45 * k, abre), mixL(hueco, R + 0.4, abre)) * extiende;
  const ryC = mixL(1.35 * k, (0.5 + 0.45 * le) * (0.4 + 0.6 * k), abre) * extiende;
  const lado = cae >= -0.05 ? 1 : mixL(1, -1, sstepL(-0.05, -0.6, cae));
  const cyC = yEnt + mixL(0.25, R * 0.9, abre) * lado;
  const formas: string[] = [charcoLeche(0, cyC, rxC, ryC, 1.3)];
  // con él adentro (o recién salido) también se asoma un filito por el borde del anillo
  if (den > 0.02) {
    const anillo: Array<[number, number, number]> = [], N = 14, gr = 0.3 * k * abre;
    for (let i = 0; i <= N; i++) {
      const t = Math.PI * (0.18 + 0.64 * (i / N)) * lado;
      anillo.push([Math.cos(t), Math.sin(t), Math.pow(Math.sin(Math.PI * i / N), 1.4) * (1 + 0.25 * Math.sin(i * 1.7))]);
    }
    // un filo que abraza el borde: grueso abajo, se adelgaza a cero hacia los lados
    const Rr = Math.max(R, 0.1);
    const fuera = anillo.map(([c, s2, w]) => [c * (Rr + gr * w), yEnt + s2 * (Rr * 0.9 + gr * w)] as [number, number]);
    const dentroA = anillo.map(([c, s2, w]) => [c * (Rr - gr * w * 0.5), yEnt + s2 * (Rr * 0.9 - gr * w * 0.5)] as [number, number]);
    if (gr > 0.01) formas.push(contornoLiso([...fuera, ...dentroA.reverse()]));
  }
  // el hilo principal: baja por la horquilla (o sube hacia el clítoris), siguiendo la línea del centro
  const y0 = cyC + dir * ryC * 0.55;
  const tope = dir > 0 ? Math.min(22.5, H * 1.22) : Math.max(-3.5, H * 0.1);
  const largo = Math.min(Math.abs(tope - y0), (1.2 + 4.4 * Math.pow(le, 0.8)) * escurre);
  const ancho0 = Math.min(rxC * 0.8, 0.3 + 0.45 * le) * sstepL(0, 0.25, le) * sstepL(0, 0.6, largo);
  formas.push(hiloLeche(0.05, y0, dir, largo, ancho0, (0.16 + 0.32 * le) * escurre, (u) => 0.22 * Math.sin(u * 2.4 + 0.6) * u - 0.1 * u, 0.7));
  // un hilo más delgado que resbala por la orilla de un labio: se abre de lado y vuelve al centro (la U)
  const otro = sstepL(0.3, 0.85, le) * escurre;
  if (otro > 0.01) {
    const xs = rxC * 0.35;
    formas.push(hiloLeche(xs, cyC + dir * ryC * 0.2, dir, largo * 0.55, ancho0 * 0.5 * otro, (0.1 + 0.16 * le) * otro, (u) => Math.sin(u * Math.PI) * 0.35 - xs * 0.7 * u * u, 2.1));
  }
  // con mucha leche, una gota más que asoma pegada al charco por un lado (no suelta: unida a él)
  const sueltas = sstepL(0.55, 1, le) * (1 - 0.75 * abre);
  if (sueltas > 0.01) formas.push(charcoLeche(-rxC * 0.62, cyC + ryC * 0.4, 0.3 * sueltas, 0.4 * sueltas, 0.4));
  const piezas = (col: string): string => formas.filter((d) => d).map((d) => `<path d="${d}" fill="${col}"/>`).join('');
  const crema = mezclaHex('#d9d5d2', g.piel, 0.1), luz = '#eeedeb', perla = mezclaHex('#b5abae', g.hondo, 0.22);
  // sombra de contacto (cálida, del mismo vino de los surcos), apenas corrida, y la leche encima
  // lo que queda dentro del hueco está en sombra: más hondo, más oscuro (oclusión cálida, recortada a la leche)
  const hondura = `<clipPath id="${id}leC">${piezas('#000')}</clipPath>` + (abre <= 0.01 ? '' :
    `<radialGradient id="${id}leH"><stop offset="0" stop-color="${g.hondo}" stop-opacity="0.75"/><stop offset="0.72" stop-color="${g.hondo}" stop-opacity="0.35"/><stop offset="1" stop-color="${g.hondo}" stop-opacity="0"/></radialGradient>`);
  const sombraHueco = abre > 0.01 ? `<ellipse cx="0" cy="${g2(yEnt)}" rx="${g2(R * 1.05)}" ry="${g2(R * 0.95)}" fill="url(#${id}leH)" opacity="${g2(abre * sstepL(0.4, 1.6, R))}" clip-path="url(#${id}leC)"/>` : '';
  return `<defs>${filtrosLeche(id, crema, luz, perla)}${hondura}</defs>` +
    `<g opacity="${g2(0.45 * sstepL(0, 0.3, le))}" filter="url(#${id}leS)" transform="translate(0 0.12)">${piezas(g.hondo)}</g>` +
    // un velo lechoso: la leche revuelta con lo mojado, que empaña la piel alrededor y la une con ella
    `<g opacity="${g2(0.18 * sstepL(0, 0.4, le))}" filter="url(#${id}leV)" transform="translate(0 ${g2(cyC + 0.25 * dir * escurre)}) scale(1.15 1.04) translate(0 ${g2(-cyC)})">${piezas(mezclaHex('#f4f1ee', g.piel, 0.35))}</g>` +
    `<g filter="url(#${id}leF)">${piezas('#000')}</g>` + sombraHueco +
    // el brillo mayor: un manchón nítido e irregular arriba del charco y otro donde arranca el hilo
    `<g clip-path="url(#${id}leC)" filter="url(#${id}leB)" fill="#ffffff">` +
    `<path d="${charcoLeche(-rxC * 0.38, cyC - ryC * 0.42, rxC * 0.26, ryC * 0.16, 2.2)}" fill-opacity="${g2(0.85 * k / (k + 0.15))}"/>` +
    `<path d="${charcoLeche(rxC * 0.18, cyC - ryC * 0.12, rxC * 0.08, ryC * 0.07, 0.9)}" fill-opacity="${g2(0.7 * k / (k + 0.15))}"/>` +
    (largo > 0.3 ? `<path d="${charcoLeche(-ancho0 * 0.45, y0 + dir * largo * 0.22, ancho0 * 0.16, Math.min(largo * 0.12, 0.7), 3.1)}" fill-opacity="${g2(0.75 * sstepL(0.3, 1.2, largo))}"/>` : '') +
    `</g>`;
}

// ===== UNIÓN: los colores de la piel sobre la forma, la humedad sobre sus pliegues y la leche =====

/** Los colores de la forma salen de la paleta de la piel. Lo mojado oscurece y satura la mucosa. */
function coloresDeLaForma(piel: string, P: PaletaIntima, g: GeoForma): ColoresForma {
  const L = claridad(piel), oscura = clamp((0.8 - L) / 0.55, 0, 1);
  // mojada: un poco más honda y más roja (nunca gris)
  const moja = (h: string, k: number): string => mezclaHex(h, P.rojo, k * g.mo);
  const luz = mezclaHex(piel, '#ffffff', 0.6 - 0.3 * oscura);
  return {
    piel, sombra: P.sombraPiel,
    labio: mezclaHex(piel, P.rosa, 0.5 + 0.2 * g.ex),
    flanco: mezclaHex(P.rosa, P.orilla, 0.4 + 0.2 * g.ex),
    menor: moja(P.mucosa, 0.14),
    orilla: moja(P.orilla, 0.1),
    vestibulo: moja(mezclaHex(P.mucosa, P.rojo, 0.3), 0.12),
    hondo: mezclaHex(P.rojo, P.vino, 0.55),
    fondo: P.fondo,
    luz,
    capuchon: moja(mezclaHex(P.mucosa, P.rosa, 0.35), 0.1),
    clitoris: moja(mezclaHex(P.coral, P.rojo, 0.3), 0.15),
    anillo: mezclaHex(P.coral, luz, 0.18),
  };
}

/** El contorno de afuera de los labios de afuera (para la textura y el rubor de la piel). */
function contornoMayor(g: GeoForma): string {
  return cinta(g.yArriba * 0.6, g.yB, () => 0, (y) => (orillaMayor(g, y, -1) + orillaMayor(g, y, 1)) / 2 + 0.3, 30, 0.45);
}

// ===== ASPECTO: relieve de la piel de alrededor (pliegues suaves) =====
// La piel de los labios de afuera y de la zona rosa no es lisa: tiene unos pocos pliegues largos y blandos
// que nacen junto a la raja y se pierden hacia afuera, abriéndose en abanico desde las dos comisuras.
// Se dibujan como relieve (el surco apenas más oscuro, un hombro con luz y el otro en sombra), nunca como
// rayas: son anchos y difusos, ondulan, cada lado es distinto y se desvanecen hacia la piel normal.

/** Filtro de los pliegues de la piel: los hace ondular con ruido y los pasa a relieve: el surco suave, su
 *  hombro con luz, y alrededor el lomo ancho que se abomba (luz de un lado, sombra del otro). */
function filtroPliegues(id: string, surco: string, sombra: string, luz: string, kLuz: number, kSombra: number): string {
  const reg = 'filterUnits="userSpaceOnUse" x="-16" y="-5" width="32" height="31" color-interpolation-filters="sRGB"';
  const tinta = (col: string, de: string, sal: string): string => `<feFlood flood-color="${col}"/><feComposite in2="${de}" operator="in" result="${sal}"/>`;
  return `<filter id="${id}ar" ${reg}>` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.6 0.9" numOctaves="2" seed="17" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="0.16" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
    `<feGaussianBlur in="d" stdDeviation="0.1" result="h0"/>` +
    `<feComponentTransfer in="h0" result="h"><feFuncA type="linear" slope="${f2(1.2 * kSombra)}"/></feComponentTransfer>` +
    // el hombro que ve la luz: el surco corrido contra sí mismo
    `<feOffset in="h0" dx="0.09" dy="0.07" result="ho"/>` +
    `<feComposite in="ho" in2="h0" operator="arithmetic" k2="${f2(0.5 * kLuz)}" k3="${f2(-0.5 * kLuz)}" result="lz"/>` +
    // el lomo ancho a cada lado del pliegue: luz de un lado, sombra del otro
    `<feGaussianBlur in="d" stdDeviation="0.24" result="H"/>` +
    `<feOffset in="H" dx="0.24" dy="0.18" result="Ho"/>` +
    `<feComposite in="Ho" in2="H" operator="arithmetic" k2="${f2(2.4 * kLuz)}" k3="${f2(-2.4 * kLuz)}" result="LZ"/>` +
    `<feComposite in="H" in2="Ho" operator="arithmetic" k2="${f2(4.4 * kSombra)}" k3="${f2(-4.4 * kSombra)}" result="SM"/>` +
    tinta(sombra, 'SM', 'c1') + tinta(luz, 'LZ', 'c2') + tinta(surco, 'h', 'c3') + tinta(luz, 'lz', 'c4') +
    `<feMerge><feMergeNode in="c1"/><feMergeNode in="c2"/><feMergeNode in="c3"/><feMergeNode in="c4"/></feMerge></filter>` +
    // los lomitos: ondas anchas de la piel entre pliegue y pliegue; solo su luz y su sombra, muy difusas
    `<filter id="${id}ao" ${reg}>` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.5 0.7" numOctaves="2" seed="23" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="0.22" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
    `<feGaussianBlur in="d" stdDeviation="0.22" result="H"/><feOffset in="H" dx="0.2" dy="0.15" result="Ho"/>` +
    `<feComposite in="Ho" in2="H" operator="arithmetic" k2="${f2(1.6 * kLuz)}" k3="${f2(-1.6 * kLuz)}" result="LZ"/>` +
    `<feComposite in="H" in2="Ho" operator="arithmetic" k2="${f2(2.4 * kSombra)}" k3="${f2(-2.4 * kSombra)}" result="SM"/>` +
    tinta(sombra, 'SM', 'c1') + tinta(luz, 'LZ', 'c2') + `<feMerge><feMergeNode in="c1"/><feMergeNode in="c2"/></feMerge></filter>`;
}

/** Los pliegues de cada lado: [altura donde nace, a lo ancho donde nace, altura donde se pierde, a lo ancho
 *  donde se pierde, qué tanto se curva, hondura, medio ancho]. Alturas de 0 (comisura de arriba) a 1 (la de
 *  abajo); a lo ancho, 0 = junto a los labios de adentro y 1 = la orilla de afuera del labio de afuera. */
const PLIEGUES: Record<number, ReadonlyArray<readonly [number, number, number, number, number, number, number]>> = {
  [-1]: [[0.17, 0.1, 0.8, 0.24, 1, 0.85, 0.055], [0.22, 0.3, 0.72, 0.56, 1.2, 0.7, 0.05], [0.14, 0.16, 0.46, 0.84, 1.5, 0.7, 0.05],
    [0.92, 0.12, 0.6, 0.76, 1.4, 0.7, 0.05], [0.86, 0.36, 0.66, 0.98, 1.2, 0.45, 0.04], [0.5, 0.16, 0.74, 0.44, 1, 0.5, 0.04]],
  [1]: [[0.21, 0.12, 0.86, 0.2, 1, 0.8, 0.05], [0.3, 0.34, 0.8, 0.62, 1.3, 0.6, 0.05], [0.13, 0.2, 0.5, 0.74, 1.6, 0.7, 0.045],
    [0.94, 0.16, 0.64, 0.88, 1.5, 0.65, 0.05], [0.78, 0.14, 0.55, 0.38, 1, 0.5, 0.04], [0.18, 0.44, 0.42, 0.98, 1.2, 0.4, 0.04]],
};

/** Los lomitos de cada lado (ondas anchas entre los pliegues): mismas columnas que `PLIEGUES`; aquí la
 *  hondura es qué tanto se abomba. Son más anchos y no llevan surco. */
const LOMITOS: Record<number, ReadonlyArray<readonly [number, number, number, number, number, number, number]>> = {
  [-1]: [[0.2, 0.2, 0.62, 0.7, 1.3, 0.8, 0.2], [0.36, 0.42, 0.7, 0.86, 1.2, 0.6, 0.18], [0.88, 0.24, 0.56, 0.6, 1.3, 0.7, 0.2], [0.1, 0.5, 0.34, 1, 1.2, 0.5, 0.16]],
  [1]: [[0.16, 0.3, 0.56, 0.8, 1.4, 0.7, 0.2], [0.42, 0.24, 0.76, 0.7, 1.2, 0.7, 0.19], [0.9, 0.3, 0.6, 0.96, 1.3, 0.6, 0.18], [0.3, 0.6, 0.5, 1.05, 1.1, 0.45, 0.16]],
};

/**
 * Los pliegues de la piel de alrededor. Cada uno sigue el labio de afuera: nace junto a la raja (hondo) y
 * corre hacia afuera adelgazándose hasta perderse; por eso van con la raja y se abren en abanico desde las
 * comisuras. Entre ellos, los lomitos: ondas anchas que solo ponen luz y sombra. Cerrada de pie se ven
 * menos; estirada alrededor de él, la piel se alisa un poco.
 */
function plieguesDePiel(id: string, g: GeoForma, c: ColoresForma): string {
  const y0 = g.yArriba * 0.6 + 0.3, y1 = g.yB - 0.1, M = 16;
  const vis = (0.45 + 0.55 * g.verAdentro) * (1 - 0.15 * g.den);
  const tiras = (tabla: typeof PLIEGUES, semBase: number): string => {
    let piezas = '';
    for (const sg of [-1, 1]) {
      const ab = (y: number) => abertura(g, y, sg), om = (y: number) => orillaMayor(g, y, sg);
      tabla[sg].forEach(([ua, ta, ub, tb, cu, hon, w], i) => {
        const sem = semBase + (sg < 0 ? 510 : 930) + i * 7.3, amp = 0.04 + 0.05 * ruido(sem), fr = 3 + 3 * ruido(sem + 1), fa = 6.28 * ruido(sem + 2);
        const izq: Pt[] = [], der: Pt[] = [];
        for (let k = 0; k <= M; k++) {
          const v = k / M, y = y0 + (y1 - y0) * mezcla(ua, ub, v), a0 = ab(y);
          // nace corriendo con la raja y se va abriendo hacia afuera
          const x = a0 + 0.1 + (om(y) - a0) * (1 + 0.6 * g.den) * mezcla(ta, tb, Math.pow(v, cu)) + amp * Math.sin(v * fr + fa) * v;
          // hondo cerca de donde nace; se adelgaza y se pierde hacia afuera
          const hw = w * Math.sqrt(suave01(0, 0.14, v)) * Math.pow(1 - suave01(0.3, 1, v), 0.8) * (0.8 + 0.4 * ondula(v, sem + 9));
          izq.push([sg * (x - hw), y]); der.push([sg * (x + hw), y]);
        }
        piezas += `<path d="${curvaCerrada([...izq, ...der.reverse()])}" fill-opacity="${f2(hon * vis)}"/>`;
      });
    }
    return piezas;
  };
  const surco = mezclaHex(c.flanco, c.orilla, 0.22 + 0.2 * g.ex), sombra = mezclaHex(c.sombra, c.flanco, 0.5);
  // en piel morena la luz del hombro casi no se pone (si no, quedan rayas claras) y el relieve lo lleva
  // la sombra, un poco más marcada
  const mate = 0.15 + 0.85 * suave01(0.35, 0.75, claridad(c.piel));
  return `<defs>${filtroPliegues(id, surco, sombra, mezclaHex(c.piel, c.luz, 0.75), mate, 1 + 0.7 * (1 - mate))}</defs>` +
    `<g fill="#000" filter="url(#${id}ao)">${tiras(LOMITOS, 40)}</g><g fill="#000" filter="url(#${id}ar)">${tiras(PLIEGUES, 0)}</g>`;
}

/**
 * Lo mojado puesto sobre la forma real: lengüetas de brillo sobre la orilla enrollada y la cara de
 * adentro de cada labio, el vestíbulo, el anillo alrededor de él, el capuchón, el clítoris y la rajita
 * cerrada; más el charquito y el hilo que escurre hacia `cae`.
 */
function humedadSobreForma(id: string, g: GeoForma, c: ColoresForma, cae: number): string {
  const v = g.verAdentro, hay = 0.3 + 0.7 * g.mo;
  let r = '';
  // la rajita cerrada: brillos sobre la orilla de cada lomo, que se van conforme abre
  const cerr = 1 - suave01(0.04, 0.6, g.O);
  if (cerr > 0.01) {
    const y0 = g.yArriba + 0.4, y1 = g.yB - 0.8, iz: Pt[] = [], de: Pt[] = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, y = y0 + (y1 - y0) * u, xc = 0.07 * Math.sin(u * 5.1 + 0.6) - 0.05 * u, w = 0.2 + 0.12 * Math.sin(u * Math.PI);
      iz.push([xc - w, y]); de.push([xc + w, y]);
    }
    const hayR = (0.1 + 0.9 * g.mo) * cerr;
    r += capaDeBrillo(id, brillosDePliegue(iz, [[0.2, 0.32], [0.55, 0.7]], 0.09, -0.04, 11, hayR, 3) + brillosDePliegue(de, [[0.36, 0.48], [0.7, 0.86]], 0.07, 0.04, 23, hayR * 0.8, 2), 0.3);
  }
  if (v <= 0.01) return r;
  let br = '';
  const N = 30, ys = Array.from({ length: N + 1 }, (_, k) => g.yS + (g.yF2 - g.yS) * (1 - Math.cos((Math.PI * k) / N)) / 2);
  const lomos: Pt[][] = [];
  [-1, 1].forEach((sg) => {
    const b = (y: number) => anchoVestibulo(g, y), gr = (y: number) => grosorMenor(g, y, sg), m = (y: number) => Math.min(1, gr(y) * 1.2);
    const gMax = Math.max(...ys.map(gr)), k = suave01(0.15, 0.9, gMax), sem = sg < 0 ? 3 : 41;
    // el rollito de la orilla: donde más pega la luz
    // (sobre el lomo, hacia la mitad del labio: pegado a la silueta se lee como contorno de luz)
    const lomo = ys.map((y): Pt => [sg * (b(y) + gr(y) * (0.5 + 0.08 * Math.sin(y * 1.3 + sg))), y]);
    const tramos: readonly (readonly [number, number])[] = sg < 0 ? [[0.16, 0.33], [0.42, 0.6], [0.68, 0.8]] : [[0.22, 0.36], [0.44, 0.62], [0.72, 0.84]];
    const corta = 1 - 0.5 * g.den, tr = tramos.map(([a, b2]) => [mezcla(a, b2, 0.5) - (b2 - a) * corta / 2, mezcla(a, b2, 0.5) + (b2 - a) * corta / 2] as const);
    const wL = (0.16 + 0.22 * Math.min(1, gMax)) * m(g.yE - 1.5) * (1 - 0.3 * g.den);
    // (los de abajo rodean el hueco cuando él está: más discretos, para que no se lea un aro de luz)
    br += brillosDePliegue(lomo, tr.slice(0, 1), wL, 0, sem, hay * k, 3) + brillosDePliegue(lomo, tr.slice(1), wL, 0, sem + 7, hay * k * (1 - 0.45 * g.den), 0);
    lomos.push(lomo);
    // la cara de adentro, que se mete al vestíbulo
    const cara = ys.map((y): Pt => [sg * (b(y) + 0.1 + gr(y) * 0.3), y]);
    br += brillosDePliegue(cara, sg < 0 ? [[0.3, 0.4], [0.55, 0.62]] : [[0.33, 0.42], [0.6, 0.68]], 0.08 + 0.05 * Math.min(1, gMax), 0, sem + 100, hay * 0.7 * k, 1);
  });
  // el vestíbulo: película brillante arriba de la entrada (se aparta si él está)
  const yv1 = g.yE - Math.max(1.2, g.R + g.anillo * 0.8 + 0.3), ves: Pt[] = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; ves.push([-0.06 + 0.1 * Math.sin(t * 3), mezcla(g.yS + 1.6, yv1, t)]); }
  br += brillosDePliegue(ves, [[0.2, 0.4], [0.6, 0.8]], 0.09 + 0.07 * Math.min(1, g.O), 0.04, 77, hay * 0.8 * suave01(0.3, 0.9, g.O), 0);
  // alrededor de él (o del hueco que dejó): se junta el brillo sobre la piel estirada
  br += brilloDelAnillo(g, 120, hay * suave01(0, 0.35, g.den));
  // el capuchón: una lengüeta sobre su lomo; el clítoris: una manchita irregular, no de canica
  const yT = g.yArriba + 0.75, lomoC: Pt[] = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; lomoC.push([-g.hw * (0.3 + 0.3 * Math.sin(Math.PI * 0.5 * t)), yT + 0.5 + (g.yC + 1.1 - yT - 0.5) * t]); }
  const vCap = suave01(0, 0.4, g.O);
  br += brillosDePliegue(lomoC, [[0.25, 0.75]], 0.07 + 0.06 * g.hw, 0, 9, (0.2 + 0.6 * g.mo) * vCap, 0);
  // un brillo ancho muy suave a lo largo de cada orilla (la película que la cubre)
  r += `<g opacity="${f2(v)}">` + lomos.map((l) => `<path d="${curvaAbierta(l)}" stroke="#fff" stroke-width="0.4" stroke-opacity="${f2((0.04 + 0.08 * g.mo) * BRILLO_HALO)}" stroke-linecap="round" fill="none" filter="url(#${id}hw)"/>`).join('') +
    capaDeBrillo(id, br, 0.2 + 0.15 * g.mo) + `</g>`;
  // el charquito en la horquilla (o junto al capuchón si cuelga), gotas y el hilo que escurre
  const iwC = (anchoVestibulo(g, g.yF - 0.8) + 0.3) * 1.6;
  r += charcoYGotas(id, iwC, g.yC + 1.2, g.yF2, g.mo, cae, v, c.hondo);
  return r;
}

/** Su parte íntima vista de frente. Devuelve SVG suelto (sin <svg>), listo para meter en un <g>. */
export function vulvaSvg(op: VulvaOp): string {
  const id = op.id, io = op.intimo ?? REPOSO;
  const piel = /^#[0-9a-fA-F]{6}$/.test(op.piel) ? op.piel : '#e8b896', S = /^#[0-9a-fA-F]{6}$/.test(op.sombra) ? op.sombra : piel;
  const g = geometriaForma(op, io);
  const P = paletaIntima(piel, S, g.ex), c = coloresDeLaForma(piel, P, g);
  const cae = clamp(op.cae ?? 1, -1, 1), le = clamp(io.leche ?? 0, 0, 1);
  let r = `<defs>${filtrosPiel(id, P)}${defsForma(id, g, c)}${defsHumedad(id)}</defs>`;
  // la piel: rubor amplio, coral hacia el centro y textura fina
  r += zonaRosa(id, P, g.W, g.H, g.verAdentro, g.ex, contornoMayor(g));
  // el hundido del centro: donde los lomos se meten
  r += hundidoCentro(id, P, g.H, g.yArriba / g.H, g.yB / g.H, 0.3 + anchoVestibulo(g, g.yE), g.verAdentro);
  // la forma, de atrás hacia adelante
  // (con grano fino encima: sus difuminados grandes dejan curvas de nivel si no)
  r += `<g filter="url(#${id}di)">${formaLabiosDeAfuera(id, g, c)}</g>`;
  // el relieve de la piel de alrededor: pliegues largos y suaves
  r += brilloDePielMojada(id, g, piel) + plieguesDePiel(id, g, c);
  // la entrada va encima de las raíces de los labios de adentro: el anillo estirado los jala hacia él
  r += formaVestibulo(id, g, c) + formaHorquilla(id, g, c) + formaLabiosDeAdentro(id, g, c) + formaEntrada(id, g, c) + formaCapuchon(id, g, c) + formaHendidura(id, g, c);
  // lo mojado encima de sus pliegues
  r += humedadSobreForma(id, g, c, cae);
  // la leche, saliendo de la entrada real
  r += lecheSvg({ id, H: g.H, R: g.R, den: g.den, iw: (0.12 + anchoVestibulo(g, g.yE) + 0.3 * g.verAdentro) / 0.42, le, cae, yE: g.yE / g.H, piel, hondo: c.hondo });
  return r;
}
