import { colorGlande, mezclar } from '../cuerpo3d/verga-2d';

/**
 * La mamada, ilustrada de cerca y de perfil. No usa los muñecos: es un dibujo hecho a mano, trazo
 * por trazo, donde la verga sale del cuerpo de él en una sola silueta y la cara de ella la toma
 * con los labios. Lo único que se mueve es qué tan adentro va (`hondo`), y con eso la cabeza de
 * ella, su cuello, su brazo y la mano de él en su pelo.
 * Archivo puro: devuelve SVG en texto, en un marco de −40 −60 a 300 440 (`VISTA_MAMADA`).
 */

export const VISTA_MAMADA = '-40 -60 340 500';

export interface ColoresDeCerca {
  piel: string;
  contorno: string;
  pelo: string;
  peloLuz: string;
  ojos: string;
  boca: string;
  rubor: string;
}

export interface MamadaDeCerca {
  /** 0: los labios en la punta; 1: hasta la raíz. Negativo: apenas la roza. */
  hondo: number;
  /** segundos, para el parpadeo y la respiración */
  t: number;
  ella: ColoresDeCerca;
  el: ColoresDeCerca;
  /** 0 a 1: sudor, rubor y saliva */
  calor: number;
  /** ojos de ella: abiertos mirándolo, entrecerrados o apretados */
  ojos: 'mira' | 'entre' | 'cerrados';
  /** 0 a 1: leche que le escurre de la boca */
  leche: number;
  uid: string;
}

const f = (n: number): string => n.toFixed(1);
const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));

/** La verga en su propio marco: raíz en (0, 0), punta hacia +x, lomo hacia −y. Curvada hacia arriba. */
const LARGO = 106;
const CURVA = 0.00125;
const ejeY = (x: number): number => -CURVA * x * x;
/** Raíz en la pantalla y cuánto apunta hacia arriba (grados). */
const RAIZ: readonly [number, number] = [222, 196];
const SUBE = 9;

/** Del marco de la verga a la pantalla (apunta a la izquierda y un poco hacia arriba). */
function aPantalla(x: number, y: number): [number, number] {
  const a = (-SUBE * Math.PI) / 180;
  const rx = x * Math.cos(a) - y * Math.sin(a), ry = x * Math.sin(a) + y * Math.cos(a);
  return [RAIZ[0] - rx, RAIZ[1] + ry];
}

function verga(el: ColoresDeCerca, uid: string, mojada: number): string {
  const rosa = colorGlande(el.piel), linea = el.contorno;
  const sombra = mezclar(el.piel, '#8a5248', 0.3);
  // el tronco: sale del pubis sin raya en la raíz; se angosta hacia la corona y se curva hacia arriba
  const tronco = 'M-10 -15 C6 -13.6 20 -13.2 34 -13.6 C52 -14.4 68 -16.6 80 -19.4 L80.5 1.6 C66 6.4 46 9.6 28 10.8 C16 11.6 4 12.6 -8 16 Z';
  const lomo = 'M-2 -14 C10 -13.4 22 -13.2 34 -13.6 C52 -14.4 68 -16.6 80 -19.4';
  const panza = 'M4 12.9 C14 11.8 22 11.2 28 10.8 C46 9.6 66 6.4 80.5 1.6';
  // el glande: más ancho que el tronco, con la corona inclinada y el frenillo por abajo
  const glande =
    'M78.6 -20.6 C81 -24.6 88.4 -27 95.6 -24.6 C102.4 -22.2 106.6 -17 106.4 -12.2 C106.2 -6.4 99.4 0.6 91.6 4.2 ' +
    'C87 6.4 82.4 6.2 80 3.4 C82.6 -3.6 82.4 -13.4 78.6 -20.6 Z';
  const corona = 'M78.6 -20.6 C82.4 -13.4 82.6 -3.6 80 3.4';
  const vena = 'M6 -3 C16 -9.5 24 -1.5 34 -6.4 C44 -11 52 -4.4 62 -9.6 C68 -12.6 73 -11 77 -13.4';
  const rama = 'M30 -5.4 C36 0.4 44 1.4 52 -0.6';
  return (
    `<defs>` +
    `<linearGradient id="vt${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="0" y2="14">` +
    `<stop offset="0" stop-color="${mezclar(el.piel, '#ffffff', 0.18)}"/><stop offset="0.45" stop-color="${el.piel}"/><stop offset="1" stop-color="${sombra}"/></linearGradient>` +
    `<linearGradient id="vg${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="-27" x2="0" y2="6">` +
    `<stop offset="0" stop-color="${mezclar(rosa, '#ffffff', 0.22)}"/><stop offset="0.5" stop-color="${rosa}"/><stop offset="1" stop-color="${mezclar(rosa, '#7a2a3c', 0.35)}"/></linearGradient>` +
    `</defs>` +
    `<path d="${tronco}" fill="url(#vt${uid})"/>` +
    `<path d="${vena}" fill="none" stroke="${mezclar(el.piel, '#5d6aa8', 0.34)}" stroke-width="2.1" stroke-linecap="round" opacity="0.6"/>` +
    `<path d="${rama}" fill="none" stroke="${mezclar(el.piel, '#5d6aa8', 0.34)}" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>` +
    `<path d="${lomo}" fill="none" stroke="${linea}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="${panza}" fill="none" stroke="${linea}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="${glande}" fill="url(#vg${uid})" stroke="${mezclar(linea, '#7a2a3c', 0.5)}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="${corona}" fill="none" stroke="${mezclar(rosa, '#6a2030', 0.55)}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M104.6 -14.6 C102.4 -13.6 101 -12.4 100.4 -10.8" fill="none" stroke="#6a2030" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>` +
    // la luz por el lomo y el brillo de la saliva
    `<path d="M10 -9.6 C28 -10.4 52 -11.6 74 -15.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="${f(0.22 + 0.4 * mojada)}"/>` +
    `<path d="M86 -21.6 C91 -23 96.4 -21.6 99.6 -18.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="${f(0.4 + 0.35 * mojada)}"/>`
  );
}

/** Él: abdomen, pubis, huevos, muslos y nalga, cortado de las costillas a la rodilla. La verga sale de su silueta. */
function cuerpoDeEl(el: ColoresDeCerca, uid: string, mojada: number): string {
  const linea = el.contorno, sombra = mezclar(el.piel, '#8a5248', 0.26);
  const frente = 'M240 -70 C232 -34 222 8 220 48 C218.6 82 220 112 222.6 140 C224 156 225.4 170 225.6 181';
  const musloFrente = 'M228 240 C221 268 214 312 214 356 C214 392 217 420 220 450';
  const espalda = 'M304 -70 C296 -30 290 20 292 64 C294 96 304 126 310 160 C316 200 312 244 304 286 C296 330 290 390 290 450';
  const cuerpo = `${frente} L221 212 L228 240 ${musloFrente.slice(9)} L290 450 C290 390 296 330 304 286 C312 244 316 200 310 160 C304 126 294 96 292 64 C290 20 296 -30 304 -70 Z`;
  // el muslo de allá, un paso adelante y más oscuro
  const musloLejos = 'M222 236 C212 266 204 310 204 356 C204 392 206 420 208 450 L250 450 L250 236 Z';
  const huevos = 'M221 207 C209 208 198 219 197.4 232 C196.8 246 207 256 219 254.6 C229 253.4 234 246 232 236 C230 226 226 214 221 207 Z';
  const a = (SUBE * Math.PI) / 180;
  void a;
  return (
    `<defs>` +
    `<linearGradient id="ce${uid}" gradientUnits="userSpaceOnUse" x1="214" y1="0" x2="312" y2="0">` +
    `<stop offset="0" stop-color="${mezclar(el.piel, '#ffffff', 0.1)}"/><stop offset="0.5" stop-color="${el.piel}"/><stop offset="1" stop-color="${sombra}"/></linearGradient>` +
    `<radialGradient id="ch${uid}" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="${mezclar(el.piel, '#b06a5c', 0.22)}"/><stop offset="1" stop-color="${mezclar(el.piel, '#7a4238', 0.42)}"/></radialGradient>` +
    `</defs>` +
    `<path d="${musloLejos}" fill="${sombra}"/>` +
    `<path d="M222 236 C212 266 204 310 204 356 C204 392 206 420 208 450" fill="none" stroke="${linea}" stroke-width="2.2" stroke-linecap="round"/>` +
    `<path d="${cuerpo}" fill="url(#ce${uid})"/>` +
    // la sombra que hace la verga sobre el muslo
    `<path d="${frente}" fill="none" stroke="${linea}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="${musloFrente}" fill="none" stroke="${linea}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="${espalda}" fill="none" stroke="${linea}" stroke-width="2.4" stroke-linecap="round"/>` +
    // el ombligo, la ingle, el hueso de la cadera y el pliegue de la nalga
    `<path d="M226 62 C229.4 64.4 229.6 69.6 226.6 72.4" fill="none" stroke="${linea}" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>` +
    `<path d="M268 104 C258 132 246 158 231 180" fill="none" stroke="${sombra}" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>` +
    `<path d="M232 20 C238 34 240 50 238 66" fill="none" stroke="${sombra}" stroke-width="2" stroke-linecap="round" opacity="0.55"/>` +
    `<path d="M306 262 C298 276 284 284 268 284" fill="none" stroke="${sombra}" stroke-width="2.4" stroke-linecap="round" opacity="0.75"/>` +
    `<path d="M252 262 C246 300 242 346 244 392" fill="none" stroke="${sombra}" stroke-width="3" stroke-linecap="round" opacity="0.4"/>` +
    // los huevos, colgando delante del muslo
    `<path d="${huevos}" fill="url(#ch${uid})" stroke="${linea}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M214 214 C211 226 211.6 240 216 252" fill="none" stroke="${linea}" stroke-width="1.2" stroke-linecap="round" opacity="0.45"/>` +
    // el vello, corto, encima de la raíz
    `<g fill="none" stroke="${mezclar(el.pelo, '#2a1a14', 0.7)}" stroke-width="1.3" stroke-linecap="round" opacity="0.5">` +
    [[229, 168], [233, 173], [228, 176], [236, 180], [231, 183], [238, 187], [234, 164], [240, 174], [226, 171], [242, 183]]
      .map(([x, y], i) => `<path d="M${x} ${y} q${i % 2 ? 1.6 : -1.4} -1.8 ${i % 3 ? 0.6 : -0.8} -3.6"/>`).join('') +
    `</g>` +
    `<g transform="translate(${RAIZ[0]} ${RAIZ[1]}) scale(-1 1) rotate(${-SUBE})">${verga(el, uid, mojada)}</g>`
  );
}

/** Un brazo de dos tramos, grueso, con su borde: de `a` (hombro) por `b` (codo) a `c` (muñeca). */
function brazo(a: readonly [number, number], b: readonly [number, number], c: readonly [number, number], ancho: number, piel: string, linea: string): string {
  const d = `M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])} L${f(c[0])} ${f(c[1])}`;
  return (
    `<path d="${d}" fill="none" stroke="${linea}" stroke-width="${f(ancho + 4.4)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${piel}" stroke-width="${f(ancho)}" stroke-linecap="round" stroke-linejoin="round"/>`
  );
}

/**
 * La cabeza de ella de perfil, mirando a la derecha, con la boca abierta en (0, 0).
 * Se pinta encima de la verga: la cara tapa lo que ya entró y los labios quedan alrededor.
 */
function cabezaDeElla(o: MamadaDeCerca, abre: number, cachete: number): string {
  const c = o.ella, linea = c.contorno;
  const labio = mezclar(c.boca, '#ff9aa8', 0.5), labioOsc = mezclar(c.boca, '#8a3a48', 0.3);
  // qué tanto baja la quijada (la boca tiene que abrazar el grueso que le toca)
  const q = abre;
  // la cara redonda de ella, sin nariz marcada: apenas un botón
  const cara =
    `M-22 -116 C-4 -112 8 -96 9 -76 C9.4 -62 7 -50 7.4 -42 C9.4 -39.6 12.6 -36.6 12 -33 C11.4 -29.6 8.4 -28.6 6.8 -26 C7.4 -21 8 -16 4.4 -${f(q)} ` +
    `L4.4 ${f(q)} C7.4 ${f(q + 3)} 7 ${f(q + 7)} 4.6 ${f(q + 10)} C2.6 ${f(q + 17)} -4 ${f(q + 24)} -16 ${f(q + 26)} ` +
    `C-40 ${f(q + 28)} -66 ${f(q + 16)} -80 ${f(q - 8)} C-100 -30 -100 -92 -70 -114 C-54 -122 -36 -120 -22 -116 Z`;
  const ojoY = -50, ojoX = -20;
  const parpadea = o.t % 3.7 < 0.13;
  const ojo =
    o.ojos === 'cerrados' || parpadea
      ? `<path d="M${ojoX - 9} ${ojoY - 1} C${ojoX - 4} ${ojoY + 5} ${ojoX + 4} ${ojoY + 5} ${ojoX + 8} ${ojoY - 2}" fill="none" stroke="${c.ojos}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M${ojoX + 8} ${ojoY - 2} l4.4 -2.6 M${ojoX + 5} ${ojoY + 1.6} l3.6 2.2" fill="none" stroke="${c.ojos}" stroke-width="1.8" stroke-linecap="round"/>`
      : (() => {
          const alto = o.ojos === 'entre' ? 7 : 11.4;
          return (
            `<path d="M${ojoX - 8} ${ojoY} C${ojoX - 8} ${ojoY - alto} ${ojoX + 7} ${ojoY - alto} ${ojoX + 7.6} ${ojoY - 1} C${ojoX + 7} ${ojoY + alto * 0.86} ${ojoX - 7} ${ojoY + alto * 0.86} ${ojoX - 8} ${ojoY} Z" fill="${c.ojos}"/>` +
            `<ellipse cx="${ojoX + 2.6}" cy="${f(ojoY - alto * 0.42)}" rx="2.8" ry="${f(Math.min(3.4, alto * 0.3))}" fill="#fff"/>` +
            `<circle cx="${ojoX - 3}" cy="${f(ojoY + alto * 0.36)}" r="1.4" fill="#fff" opacity="0.7"/>` +
            // el párpado y las pestañas
            `<path d="M${ojoX - 10.4} ${f(ojoY - alto * 0.5)} C${ojoX - 4} ${f(ojoY - alto - 2.6)} ${ojoX + 6} ${f(ojoY - alto - 1.6)} ${ojoX + 10.6} ${f(ojoY - alto * 0.3)}" fill="none" stroke="${c.ojos}" stroke-width="2.8" stroke-linecap="round"/>` +
            `<path d="M${ojoX + 10.6} ${f(ojoY - alto * 0.3)} l4.6 -3.4" fill="none" stroke="${c.ojos}" stroke-width="2" stroke-linecap="round"/>`
          );
        })();
  // la ceja: sube del lado de la nariz (cara de esfuerzo)
  const ceja = `<path d="M-34 -75 C-27 -78.6 -15 -79.4 -6 -${o.ojos === 'mira' ? 77.6 : 74}" fill="none" stroke="${mezclar(c.pelo, '#6a5a60', 0.35)}" stroke-width="2.6" stroke-linecap="round"/>`;
  const pelo = c.pelo, luz = c.peloLuz;
  // su pelo: la melena lisa que cae por la espalda y el casco redondo con el fleco parejo
  const melena = `M-150 -60 C-153 6 -152 76 -140 142 C-136 160 -116 160 -104 136 C-88 104 -76 62 -72 28 Z`;
  const fleco =
    `M8 -80 C15 -90 13 -104 4 -116 C-10 -134 -40 -142 -68 -140 C-114 -136 -146 -106 -148 -60 C-150 -20 -150 20 -148 60 L-92 40 ` +
    `C-78 24 -66 4 -60 -16 C-54 -30 -52 -46 -50 -58 C-48 -70 -44 -78 -38 -85 C-22 -83 -6 -81 8 -80 Z`;
  // un mechón suelto que le cae delante de la oreja
  const mechon = `M-46 -84 C-52 -56 -54 -24 -50 4 C-49 12 -52 20 -56 26 C-62 6 -64 -30 -60 -60 C-58 -72 -54 -80 -46 -84 Z`;
  const brilloPelo = `M-96 -112 C-78 -124 -52 -126 -30 -116`;
  const oreja = `M-64 -56 C-76 -56 -82 -44 -80 -32 C-78 -22 -70 -16 -62 -20 C-54 -24 -52 -36 -54 -46 C-55 -52 -59 -56 -64 -56 Z`;
  return (
    `<path d="${melena}" fill="${pelo}"/>` +
    `<path d="${cara}" fill="${c.piel}" stroke="${linea}" stroke-width="1.6" stroke-opacity="0.6" stroke-linejoin="round"/>` +
    // el cachete: rubor y, cuando va honda, el bulto que le hace por dentro
    `<ellipse cx="-36" cy="-22" rx="${f(17 + 3 * o.calor)}" ry="${f(11 + 2 * o.calor)}" fill="${c.rubor}" opacity="${f(0.55 + 0.3 * o.calor)}"/>` +
    (cachete > 0.02 ? `<ellipse cx="-30" cy="${f(-6)}" rx="${f(12 + 5 * cachete)}" ry="${f(5 + 3 * cachete)}" fill="#fff" opacity="${f(0.16 * cachete)}"/>` : '') +
    `<g transform="translate(${ojoX} ${ojoY}) scale(1.32) translate(${-ojoX} ${-ojoY})">${ojo}</g>` + ceja +
    // la nariz, apenas una sombra, y el pliegue junto a la boca
    `<path d="M9 -31 C7 -30 6 -28.4 6.6 -26.4" fill="none" stroke="${linea}" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>` +
    // los labios: el de arriba y el de abajo, estirados alrededor de lo que tiene en la boca
    `<g transform="translate(4 -${f(q)}) scale(0.8) translate(-4 ${f(q)})">` +
    `<path d="M3 -${f(q + 12.6)} C7 -${f(q + 12)} 12.4 -${f(q + 9)} 12.8 -${f(q + 4.6)} C13 -${f(q + 1)} 9 -${f(q - 1.6)} 4.6 -${f(q - 1)} C1.6 -${f(q - 0.4)} 0 -${f(q + 2)} -0.6 -${f(q + 5)} C-0.6 -${f(q + 9)} 0.6 -${f(q + 11.6)} 3 -${f(q + 12.6)} Z" fill="${labio}" stroke="${labioOsc}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M6 -${f(q + 9.4)} C8.6 -${f(q + 8.4)} 10 -${f(q + 6.4)} 10 -${f(q + 4.4)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>` +
    `</g>` +
    `<g transform="translate(4 ${f(q)}) scale(0.8) translate(-4 -${f(q)})">` +
    `<path d="M4.6 ${f(q - 1)} C9 ${f(q - 1.6)} 13.4 ${f(q + 1.6)} 13 ${f(q + 6.4)} C12.6 ${f(q + 11)} 7.6 ${f(q + 13.4)} 3.4 ${f(q + 13.6)} C0.6 ${f(q + 12.6)} -0.6 ${f(q + 9.6)} -0.6 ${f(q + 5.4)} C-0.2 ${f(q + 2)} 1.6 ${f(q - 0.4)} 4.6 ${f(q - 1)} Z" fill="${labio}" stroke="${labioOsc}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M6.4 ${f(q + 3.4)} C9 ${f(q + 4.4)} 10.2 ${f(q + 6.6)} 9.8 ${f(q + 9)}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>` +
    `</g>` +
    `<path d="${fleco}" fill="${pelo}"/>` +
    `<path d="${brilloPelo}" fill="none" stroke="${luz}" stroke-width="4.4" stroke-linecap="round" opacity="0.9"/>` +
    `<path d="${oreja}" fill="${c.piel}" stroke="${linea}" stroke-width="1.4" stroke-opacity="0.6" stroke-linejoin="round"/>` +
    `<path d="M-66 -48 C-72 -44 -72 -34 -67 -28" fill="none" stroke="${mezclar(c.piel, '#a8625a', 0.45)}" stroke-width="2.2" stroke-linecap="round"/>` +
    `<path d="${mechon}" fill="${pelo}"/>` +
    `<path d="M-124 -40 C-128 20 -128 80 -122 134 M-100 16 C-102 56 -106 96 -112 128" fill="none" stroke="${luz}" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>`
  );
}

/** La mano de él en su cabeza: los dedos hundidos en el pelo. En el marco de la cabeza. */
function manoEnElPelo(el: ColoresDeCerca): string {
  const linea = el.contorno;
  const mano =
    'M-14 -160 C-34 -166 -60 -162 -78 -150 C-90 -142 -98 -130 -100 -118 C-101 -110 -93 -107 -90 -114 C-90 -106 -81 -103 -78 -111 ' +
    'C-77 -103 -68 -101 -66 -109 C-64 -102 -56 -101 -54 -109 C-44 -113 -30 -117 -22 -125 C-14 -123 -4 -125 0 -131 C3 -137 -3 -142 -10 -139 C-11 -147 -11 -154 -14 -160 Z';
  return (
    `<path d="${mano}" fill="${el.piel}" stroke="${linea}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M-90 -114 L-83 -132 M-78 -111 L-71 -134 M-66 -109 L-59 -134" fill="none" stroke="${linea}" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>` +
    `<path d="M-74 -144 C-62 -150 -46 -152 -32 -148" fill="none" stroke="${mezclar(el.piel, '#8a5248', 0.3)}" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>`
  );
}

export function mamadaDeCerca(o: MamadaDeCerca): string {
  const hondo = clamp(o.hondo, -0.08, 1) * 0.8;
  // dónde están los labios sobre la verga, en su marco y en la pantalla
  const xm = LARGO * (1 - hondo) + 1.5;
  const [mx, my] = aPantalla(xm, ejeY(Math.min(xm, LARGO)));
  // lo que mide de alto ahí (media boca): el glande es más ancho que el tronco
  const enGlande = xm > 79;
  const abre = xm > LARGO ? 5 : enGlande ? 12.6 : 11.2 + 1.6 * (1 - xm / 80);
  // la pendiente de la verga ahí: la cabeza la sigue para tomarla de frente
  const pend = (Math.atan(2 * CURVA * Math.min(xm, LARGO)) * 180) / Math.PI;
  const giro = SUBE + pend * 0.8 - 8 - 6 * hondo;
  const cachete = clamp((hondo - 0.25) / 0.5, 0, 1);
  // el cuerpo de ella va detrás de la cabeza, con menos recorrido
  const cx = mx * 0.45 + 62, cy = my * 0.3 + 138;
  const ella = o.ella, el = o.el;
  const sombraElla = mezclar(ella.piel, '#8a5248', 0.24);
  const respira = Math.sin(o.t * 2.4) * 1.4;
  // cuello, hombros, espalda y pecho de ella (arrodillada, inclinada hacia él)
  const X = (d: number): string => f(cx + d), Y = (d: number): string => f(cy + d);
  // la espalda: el omóplato sale, la cintura se hunde (va arqueada) y la cadera vuelve a salir
  const espaldaElla = `M${f(mx - 66)} ${f(my + 18)} C${f(mx - 76)} ${f(my + 40)} ${X(-84)} ${Y(62)} ${X(-94)} ${Y(80)} C${X(-114)} ${Y(104)} ${X(-118)} ${Y(142)} ${X(-104)} ${Y(180)} C${X(-92)} ${Y(212)} ${X(-92)} ${Y(238)} ${X(-106)} ${Y(266)} C${X(-116)} ${Y(284)} ${X(-124)} ${Y(300)} ${X(-130)} ${Y(330)}`;
  // el frente: el cuello, la clavícula, la teta, las costillas y la panza
  const frenteElla = `M${f(mx - 30)} ${f(my + 30)} C${f(mx - 32)} ${f(my + 48)} ${X(-28)} ${Y(66)} ${X(-14)} ${Y(84)} C${X(2)} ${Y(96 + respira)} ${X(30)} ${Y(110 + respira)} ${X(36)} ${Y(128 + respira)} C${X(40)} ${Y(146 + respira)} ${X(22)} ${Y(158)} ${X(2)} ${Y(158)} C${X(-8)} ${Y(172)} ${X(-20)} ${Y(194)} ${X(-22)} ${Y(216)} C${X(-23)} ${Y(240)} ${X(-14)} ${Y(262)} ${X(-16)} ${Y(290)} L${X(-18)} ${Y(330)}`;
  const torso =
    `${espaldaElla} L${X(-18)} ${Y(330)} L${X(-16)} ${Y(290)} C${X(-14)} ${Y(262)} ${X(-23)} ${Y(240)} ${X(-22)} ${Y(216)} C${X(-20)} ${Y(194)} ${X(-8)} ${Y(172)} ${X(2)} ${Y(158)} ` +
    `C${X(22)} ${Y(158)} ${X(40)} ${Y(146 + respira)} ${X(36)} ${Y(128 + respira)} C${X(30)} ${Y(110 + respira)} ${X(2)} ${Y(96 + respira)} ${X(-14)} ${Y(84)} C${X(-28)} ${Y(66)} ${f(mx - 32)} ${f(my + 48)} ${f(mx - 30)} ${f(my + 30)} Z`;
  const pezon = `<path d="M${f(cx + 34)} ${f(cy + 128 + respira)} c5 -1.6 8.4 1 8 4.6 c-0.4 3.4 -4.4 5 -8.4 3.6 Z" fill="${mezclar(ella.piel, '#b8606e', 0.5)}" stroke="${ella.contorno}" stroke-width="1.4" stroke-linejoin="round"/>`;
  // su brazo de acá: del hombro al muslo de él
  const hombro: [number, number] = [cx - 62, cy + 96];
  const mano: [number, number] = [224, 334];
  const codo: [number, number] = [hombro[0] + 30, hombro[1] + 118];
  const manoElla =
    `<g transform="translate(${mano[0]} ${mano[1]}) rotate(-58)">` +
    `<path d="M-14 6 C-16 -6 -8 -14 4 -15 C18 -16 34 -15 44 -12 C50 -10 50 -4 44 -3 C50 -1 51 6 44 7 C49 10 48 16 41 16 C44 20 41 24 35 23 C22 22 6 22 -4 18 C-10 16 -13 12 -14 6 Z" fill="${ella.piel}" stroke="${ella.contorno}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M22 -3 L44 -3 M20 7 L44 7 M18 16 L40 16" fill="none" stroke="${ella.contorno}" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>` +
    `</g>`;
  // el brazo de él, de arriba a su cabeza (la muñeca sigue a la cabeza)
  const rad = (giro * Math.PI) / 180;
  const enCabeza = (x: number, y: number): [number, number] => [mx + x * Math.cos(rad) - y * Math.sin(rad), my + x * Math.sin(rad) + y * Math.cos(rad)];
  const muneca = enCabeza(-46.9, -175.8);
  const brazoEl = brazo([286, -70], [302, -8], [muneca[0], muneca[1]], 26, el.piel, el.contorno);
  // la saliva: un hilo de la boca a la barbilla y gotas, más con el calor
  const baba = o.calor > 0.2 || o.leche > 0
    ? (() => {
        const blanca = o.leche > 0.05;
        const col = blanca ? '#fbfaf3' : '#ffffff';
        const op = blanca ? 0.95 : 0.3 + 0.4 * o.calor;
        const largo = blanca ? 20 + 46 * o.leche : 10 + 22 * o.calor;
        const [bx, by] = enCabeza(5, abre + 13);
        return (
          `<path d="M${f(bx)} ${f(by)} C${f(bx - 2)} ${f(by + largo * 0.5)} ${f(bx + 1)} ${f(by + largo * 0.8)} ${f(bx - 1)} ${f(by + largo)}" fill="none" stroke="${col}" stroke-width="${blanca ? 4.4 : 2.4}" stroke-linecap="round" opacity="${f(op)}"/>` +
          `<ellipse cx="${f(bx - 1)}" cy="${f(by + largo + 3)}" rx="${blanca ? 3.6 : 2.2}" ry="${blanca ? 5 : 3.2}" fill="${col}" opacity="${f(op)}"/>` +
          (blanca ? `<path d="M${f(bx + 4)} ${f(by - 6)} C${f(bx + 10)} ${f(by + 4)} ${f(bx + 8)} ${f(by + 18)} ${f(bx + 10)} ${f(by + 30 * o.leche + 6)}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round" opacity="0.9"/>` : '')
        );
      })()
    : '';
  const sudor = o.calor > 0.45
    ? `<g fill="#fff" opacity="${f(0.5 * o.calor)}">` +
      [enCabeza(-52, -96), enCabeza(-4, -70), [258, 30] as [number, number], [244, 120] as [number, number]]
        .map(([x, y], i) => `<path d="M${f(x)} ${f(y)} c-3 5 -3 9 0 11 c3 -2 3 -6 0 -11 Z" transform="translate(0 ${f(((o.t * 9 + i * 7) % 14))})"/>`).join('') +
      `</g>`
    : '';
  return (
    cuerpoDeEl(el, o.uid, clamp(o.calor + hondo * 0.3, 0, 1)) +
    `<defs><linearGradient id="te${o.uid}" gradientUnits="userSpaceOnUse" x1="${f(cx - 120)}" y1="0" x2="${f(cx + 40)}" y2="0"><stop offset="0" stop-color="${sombraElla}"/><stop offset="0.6" stop-color="${ella.piel}"/><stop offset="1" stop-color="${mezclar(ella.piel, '#ffffff', 0.08)}"/></linearGradient></defs>` +
    `<path d="${torso}" fill="url(#te${o.uid})"/>` +
    `<path d="${espaldaElla}" fill="none" stroke="${ella.contorno}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="${frenteElla}" fill="none" stroke="${ella.contorno}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    // el omóplato, la línea de la espalda y las costillas
    `<path d="M${X(-96)} ${Y(112)} C${X(-88)} ${Y(128)} ${X(-86)} ${Y(148)} ${X(-90)} ${Y(164)}" fill="none" stroke="${sombraElla}" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>` +
    `<path d="M${X(-18)} ${Y(176)} C${X(-30)} ${Y(184)} ${X(-40)} ${Y(186)} ${X(-50)} ${Y(184)}" fill="none" stroke="${sombraElla}" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>` +
    `<path d="M${f(cx + 2)} ${f(cy + 158)} C${f(cx - 10)} ${f(cy + 156)} ${f(cx - 20)} ${f(cy + 150)} ${f(cx - 24)} ${f(cy + 142)}" fill="none" stroke="${sombraElla}" stroke-width="2.4" stroke-linecap="round"/>` +
    pezon +
    `<g transform="translate(${f(mx)} ${f(my)}) rotate(${f(giro)})">${cabezaDeElla(o, abre, cachete)}</g>` +
    brazoEl +
    `<g transform="translate(${f(mx)} ${f(my)}) rotate(${f(giro)}) translate(-22 -10) rotate(-22 -60 -130)">${manoEnElPelo(el)}</g>` +
    brazo(hombro, codo, codo, 31, ella.piel, ella.contorno) + brazo(codo, [mano[0] - 8, mano[1] + 8], [mano[0] - 8, mano[1] + 8], 26, ella.piel, ella.contorno) + `<circle cx="${f(codo[0])}" cy="${f(codo[1])}" r="13.4" fill="${ella.piel}"/>` + manoElla +
    baba + sudor
  );
}
