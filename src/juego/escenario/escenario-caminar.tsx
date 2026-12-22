'use client';

import { memo, useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { Cuerpo, POSES, ROPA_BIKINI, ROPA_CASUAL } from '../chica/chica-cuerpo-ropa-y-poses';
import type { Pose } from '../chica/chica-cuerpo-ropa-y-poses';
import { CHICO_PARADO, CuerpoChico } from '../chico/chico-cuerpo-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';
import { Cuarto } from './escenario-cuartos-dibujo';
import { Bolita } from './bolita-menu-acciones';
import type { BolitaDatos } from './bolita-menu-acciones';
import { ELLA_ABRAZA, ELLA_ABRE, EL_ABRAZA, EL_ABRE, SEPARACION, T_ABRAZAR, T_ABRIR, T_DESPUES, T_MANTENER, T_SOLTAR, mezclaChico, mezclaPose, suave } from '../animaciones/animacion-abrazo';
import type { Efecto } from '../animaciones/animacion-abrazo';
import { ALTO, ORILLA, PISO, masCercano } from './escenario-cuartos-medidas';
import type { Destino } from './escenario-cuartos-medidas';
import type { Escena, Look } from '../datos/datos-lugares-personas-y-tiempos';
import type { Gesto } from '../caras/caras-lista-de-gestos';
import styles from '../juego-principal.module.css';

/** Escala de ella y de ellos dentro del escenario. */
export const SE = 0.46;
export const SC = 0.5;
const VEL = 170;
/** La bolita no sube más arriba de esto (para no quedar bajo la barra de arriba). */
const MARGEN_BOLITA = 118;

export interface Figura {
  id: string;
  nombre: string;
  x: number;
  look: Look;
  g: Gesto;
  /** 0 a 5 corazones; null para él */
  corazones: number | null;
  esEl?: boolean;
  /** postura del cuerpo; sin ella, parado */
  pose?: PoseChico;
  /** encerrado: tras las rejas (cárcel) o con la camisa de fuerza (psiquiátrico) */
  encierro?: 'carcel' | 'camisa';
  /** tirado en el piso (herido, dormido o muerto), atado a la tubería, o ya en bolsas */
  tirado?: 'piso' | 'atado' | 'bolsas' | 'ropa';
  /** la cinta en la boca (atado) */
  cinta?: boolean;
  /** un charco de sangre debajo */
  sangre?: boolean;
  /** quieto del todo: no respira */
  quieto?: boolean;
}

export interface Burbuja {
  id: string;
  texto: string;
  n: number;
}

const PASO_A: Pose = { ...POSES[0], id: 'pasoA', di: 18, fi: 8, dd: 3, fd: 0, sep: 13 };
const PASO_B: Pose = { ...POSES[0], id: 'pasoB', di: 3, fi: 0, dd: 18, fd: 8, sep: 3 };

const f1 = (n: number): string => n.toFixed(1);

/** Coloca un dibujo (centro x = 120, pies en y = 437) en el escenario, mirando a la derecha (1) o a la izquierda (-1). */
export function poner(x: number, dir: 1 | -1, s: number, sube = 0): string {
  return `translate(${f1(x - 120 * s * dir)} ${f1(PISO - 437 * s + sube)}) scale(${(s * dir).toFixed(3)} ${s.toFixed(3)})`;
}

const CORAZON = 'M0 3 C-4 -3 -9 1 0 9 C9 1 4 -3 0 3Z';

export function Corazones({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={CORAZON} transform={`translate(${x - 26 + i * 13} ${y}) scale(0.95)`} fill={i < n ? '#e8507f' : 'none'} stroke="#e88fb0" strokeWidth="1.4" />
      ))}
    </g>
  );
}

function lineas(texto: string, max = 24): string[] {
  const out: string[] = [];
  let actual = '';
  for (const palabra of texto.split(/\s+/)) {
    if ((actual + ' ' + palabra).trim().length > max && actual) {
      out.push(actual);
      actual = palabra;
    } else actual = (actual + ' ' + palabra).trim();
  }
  if (actual) out.push(actual);
  return out.slice(0, 5);
}

export function Globo({ x, texto, min, max }: { x: number; texto: string; min: number; max: number }) {
  const ls = lineas(texto);
  const w = 214;
  const h = 14 + ls.length * 16;
  const cx = Math.max(min + w / 2 + 6, Math.min(max - w / 2 - 6, x));
  const y = PISO - 236 - h;
  return (
    <g className={styles.globo}>
      <rect x={cx - w / 2} y={y} width={w} height={h} rx="12" fill="#f4eef8" />
      <path d={`M${x - 8} ${y + h - 1} L${x} ${y + h + 12} L${x + 8} ${y + h - 1} Z`} fill="#f4eef8" />
      {ls.map((l, i) => (
        <text key={i} x={cx} y={y + 21 + i * 16} className={styles.globoTexto}>
          {l}
        </text>
      ))}
    </g>
  );
}

/** La camisa de fuerza encima de su cuerpo: blanca, con las mangas cruzadas y las correas. */
function CamisaDeFuerza({ x }: { x: number }) {
  const y = PISO;
  return (
    <g>
      <path d={`M${x - 17} ${y - 139} Q${x} ${y - 144} ${x + 17} ${y - 139} L${x + 19} ${y - 90} Q${x} ${y - 87} ${x - 19} ${y - 90} Z`} fill="#efeee6" stroke="#c9c5b2" strokeWidth="1.5" />
      <path d={`M${x - 18} ${y - 126} Q${x} ${y - 117} ${x + 18} ${y - 126} L${x + 18} ${y - 118} Q${x} ${y - 109} ${x - 18} ${y - 118} Z`} fill="#e2e0d3" stroke="#c9c5b2" strokeWidth="1" />
      <rect x={x - 19} y={y - 101} width="38" height="4" rx="1.5" fill="#8a8574" />
      <rect x={x - 2} y={y - 142} width="4" height="52" fill="#c9c5b2" />
      <circle cx={x + 15} cy={y - 99} r="2" fill="#bdb8a4" />
    </g>
  );
}

/** Las rejas delante de él (las agarra con las manos). */
function RejasDelante({ x }: { x: number }) {
  return (
    <g pointerEvents="none">
      <rect x={x - 64} y={PISO - 250} width="128" height="9" fill="#55585e" />
      <rect x={x - 64} y={PISO - 64} width="128" height="7" fill="#55585e" />
      {[-56, -30, -4, 22, 48].map((d) => (
        <rect key={d} x={x + d} y={PISO - 250} width="7" height="250" fill="#6d7178" />
      ))}
    </g>
  );
}

/** Alguien tirado, atado o en bolsas: algo del cuarto, no alguien con quien hablar. */
function TiradoFig({ fig, mira, cerca }: { fig: Figura; mira: 1 | -1; cerca: boolean }) {
  const x = fig.x;
  if (fig.tirado === 'bolsas' || fig.tirado === 'ropa') {
    const largo = fig.tirado === 'bolsas';
    return (
      <g>
        {cerca && <ellipse cx={x} cy={PISO + 5} rx={largo ? 96 : 44} ry="9" className={styles.anillo} />}
        {largo ? (
          <>
            <path d={`M${x - 92} ${PISO} Q${x - 96} ${PISO - 34} ${x - 52} ${PISO - 40} Q${x - 10} ${PISO - 44} ${x - 4} ${PISO - 22} L${x - 4} ${PISO} Z`} fill="#141416" />
            <path d={`M${x - 8} ${PISO} Q${x - 10} ${PISO - 30} ${x + 30} ${PISO - 34} Q${x + 84} ${PISO - 36} ${x + 92} ${PISO - 12} L${x + 92} ${PISO} Z`} fill="#1b1b1f" />
            <rect x={x - 12} y={PISO - 34} width="14" height="34" fill="#8a8a8a" opacity="0.8" />
            <path d={`M${x - 60} ${PISO - 36} q8 -6 16 -2 M${x + 40} ${PISO - 31} q10 -4 18 0`} stroke="#3a3a40" strokeWidth="2" fill="none" />
          </>
        ) : (
          <>
            <path d={`M${x - 30} ${PISO} Q${x - 34} ${PISO - 40} ${x} ${PISO - 46} Q${x + 34} ${PISO - 40} ${x + 30} ${PISO} Z`} fill="#17171a" />
            <path d={`M${x - 6} ${PISO - 46} l6 -10 l6 10`} stroke="#17171a" strokeWidth="5" fill="none" />
          </>
        )}
        <text x={x} y={PISO - 226} className={styles.nombre}>
          {fig.nombre}
        </text>
      </g>
    );
  }
  if (fig.tirado === 'atado') {
    // de pie contra la tubería, amarrado del pecho, la cintura y las rodillas; la cinta en la boca
    const cab = fig.pose?.cab ?? 0;
    return (
      <g>
        {cerca && <ellipse cx={x} cy={PISO + 5} rx="40" ry="8" className={styles.anillo} />}
        <rect x={x - 5} y={PISO - 300} width="10" height="300" fill="#6d6a62" />
        <rect x={x - 9} y={PISO - 300} width="18" height="8" fill="#55524b" />
        <g className={fig.quieto ? undefined : styles.respira} style={{ transformOrigin: `${x}px ${PISO}px` }}>
          <g transform={poner(x, mira, SC)}>
            <CuerpoChico look={fig.look} g={fig.g} pose={fig.pose} giro={0} />
          </g>
        </g>
        {[PISO - 132, PISO - 102, PISO - 44].map((y, i) => (
          <g key={i}>
            <rect x={x - 25} y={y} width="50" height="6" rx="3" fill="#b08a55" />
            <path d={`M${x - 25} ${y + 3} h50`} stroke="#7a5c33" strokeWidth="1" strokeDasharray="4 3" />
          </g>
        ))}
        {fig.cinta && <rect x={x - 10 + cab * 0.2} y={PISO - 172 + Math.abs(cab) * 0.15} width="21" height="8" rx="2" fill="#c8c8c2" transform={`rotate(${mira * -6} ${x} ${PISO - 168})`} />}
        <text x={x} y={PISO - 244} className={styles.nombre}>
          {fig.nombre}
        </text>
      </g>
    );
  }
  // en el piso: el cuerpo de lado, la cabeza hacia donde mira
  return (
    <g>
      {cerca && <ellipse cx={x} cy={PISO + 5} rx="96" ry="9" className={styles.anillo} />}
      {fig.sangre && <ellipse cx={x + mira * 40} cy={PISO + 4} rx="64" ry="9" fill="#6e0f16" opacity="0.85" />}
      {/* centrado en x: los pies a un lado, la cabeza al otro */}
      <g transform={`translate(${-mira * 96} ${-18}) rotate(${mira * 90} ${x} ${PISO})`}>
        <g className={fig.quieto ? undefined : styles.respira} style={{ transformOrigin: `${x}px ${PISO}px` }}>
          <g transform={poner(x, mira, SC)}>
            <CuerpoChico look={fig.look} g={fig.g} pose={fig.pose} giro={10} />
          </g>
        </g>
      </g>
      {/* el nombre arriba, a la altura de los demás: abajo ella lo tapa */}
      <text x={x} y={PISO - 226} className={styles.nombre}>
        {fig.nombre}
      </text>
    </g>
  );
}

const PersonaFig = memo(function PersonaFig({ fig, mira, cerca }: { fig: Figura; mira: 1 | -1; cerca: boolean }) {
  const top = PISO - 206;
  // tirado en el piso no se voltea cuando pasas: se queda como cayó
  if (fig.tirado) return <TiradoFig fig={fig} mira={fig.tirado === 'piso' ? 1 : mira} cerca={cerca} />;
  return (
    <g>
      {cerca && <ellipse cx={fig.x} cy={PISO + 5} rx="40" ry="8" className={fig.esEl ? styles.anilloEl : styles.anillo} />}
      <g className={styles.respira} style={{ transformOrigin: `${fig.x}px ${PISO}px` }}>
        <g transform={poner(fig.x, mira, SC)}>
          <CuerpoChico look={fig.look} g={fig.g} pose={fig.pose} giro={22} />
        </g>
        {fig.encierro === 'camisa' && <CamisaDeFuerza x={fig.x} />}
      </g>
      {fig.encierro === 'carcel' && <RejasDelante x={fig.x} />}
      {fig.corazones !== null && <Corazones x={fig.x} y={top - 30} n={fig.corazones} />}
      <text x={fig.x} y={top - 8} className={fig.esEl ? styles.nombreEl : styles.nombre}>
        {fig.esEl ? `♥ ${fig.nombre}` : fig.nombre}
      </text>
    </g>
  );
});

interface Props {
  /** lo que traes encima: se ve sobre ella hasta que se bañe */
  manchasElla?: { donde: 'cara' | 'pecho' | 'espalda'; fuerza: number }[];
  /** cambia al entrar a otro cuarto: reinicia la posición */
  clave: string;
  escena: Escena;
  ancho: number;
  luz: 0 | 1 | 2;
  puertas: { izq: Destino; der: Destino };
  gente: readonly Figura[];
  ropa: 'normal' | 'bikini' | 'lenceria';
  /** la lencería puesta: su color, el encaje y la mancha */
  lenceria?: { color: string; encaje: string; mancha: number; seca: boolean } | null;
  /** lo que dejaste tirado en este cuarto (a la vista de quien entre) */
  tiradas?: readonly { id: string; color: string; mancha: number; humeda: boolean; seca: boolean; sitio: string }[];
  /** sube cada vez que se cambia de ropa, para el destello */
  ropaN: number;
  /** trae el pelo revuelto (hasta que se bañe) */
  despeinada?: boolean;
  gestoElla: Gesto;
  seguidor: { look: Look; g: Gesto; nombre: string } | null;
  /** dónde estaba parado el que te sigue cuando aceptó: de ahí empieza a caminar */
  seguidorDesde?: number | null;
  entrada: 'izq' | 'der' | 'centro';
  bloqueado: boolean;
  /** te tiemblan las piernas: caminas más despacio */
  lenta?: boolean;
  burbuja: Burbuja | null;
  /** la bolita de acciones de quien tienes cerca */
  bolita?: BolitaDatos | null;
  /** una animación que se pide desde afuera (el abrazo); cambia `n` para repetirla */
  efecto?: Efecto | null;
  /** avisa cuando ella ya soltó el abrazo y se puede volver a jugar */
  onEfectoFin?: () => void;
  onCerca: (id: string | null) => void;
  onPuerta: (lado: 'izq' | 'der') => void;
  /** el acto en curso: ella no se dibuja aquí (la dibuja el momento en `onCapa`) y se esconden los que están en él */
  acto?: { ocultar: readonly string[] } | null;
  /** dónde está ella en el cuarto (se escribe en cada fotograma) */
  xElla?: { current: number };
  /** la capa del cuarto donde el momento dibuja a la pareja: mismo cuarto, misma cámara */
  onCapa?: (g: SVGGElement | null) => void;
  /** en el acto: dónde empieza (en px de la ventana) el panel de abajo; la cámara sube para que el piso quede arriba de él */
  tapaDesde?: number | null;
  /** en el acto: a dónde se acerca la cámara (lo escribe el momento en cada cuadro) */
  foco?: { current: Foco | null };
  /** la cámara en cada fotograma, para poner cosas de pantalla (burbujas) sobre un punto del cuarto */
  camara?: { current: Camara | null };
}

/** Dónde está la cámara: de un punto del cuarto (u, v) a la ventana es `izq + (u - x) * escala`, `arriba + (v - y) * escala`. */
export interface Camara {
  x: number;
  y: number;
  escala: number;
  izq: number;
  arriba: number;
}

/** A dónde se acerca la cámara en el acto: el punto del cuarto que queda al centro y cuánto se acerca. */
export interface Foco {
  x: number;
  y: number;
  k: number;
}

type FaseAbrazo = 'ir' | 'abrir' | 'abrazar' | 'mantener' | 'soltar' | 'despues';

interface Abrazando {
  con: string;
  fx: number;
  meta: number;
  lado: 1 | -1;
  fase: FaseAbrazo;
  t: number;
  gestos: Efecto['gestos'];
}

/** Corazones que suben al abrazarse: desplazamiento, demora, tamaño y color. */
const CORAZONES_SUBEN = [
  { x: -26, d: 0, s: 1.3, c: '#e8507f' },
  { x: -8, d: 0.12, s: 1, c: '#f28bb0' },
  { x: 10, d: 0.25, s: 1.5, c: '#e8507f' },
  { x: 26, d: 0.4, s: 1.1, c: '#f28bb0' },
  { x: -18, d: 0.58, s: 1.2, c: '#f06a96' },
  { x: 16, d: 0.75, s: 0.9, c: '#e8507f' },
  { x: 0, d: 0.95, s: 1.6, c: '#f28bb0' },
  { x: 30, d: 1.15, s: 1, c: '#e8507f' },
  { x: -30, d: 1.3, s: 1.1, c: '#f06a96' },
] as const;

/** lo que ocupa la barra de arriba: la cabeza del más alto no se mete debajo */
const TECHO_PX = 84;
/** cuánto mide de alto el más alto, de pie, sobre el piso */
const CABEZA = 232;

/**
 * Cuánto sube la cámara en el acto para que el piso quede justo arriba del panel de abajo,
 * sin que la cabeza de quien está de pie se esconda bajo la barra de arriba.
 */
function subida(tapaDesde: number | null, tam: { w: number; h: number }, vw: number, caja: HTMLDivElement | null): number {
  if (tapaDesde == null) return 0;
  const escala = Math.max(tam.w / vw, tam.h / ALTO);
  const arriba = (tam.h - ALTO * escala) / 2;
  const desde = caja ? caja.getBoundingClientRect().top : 0;
  const pisoPx = tapaDesde - desde - 10;
  const quiere = PISO - (pisoPx - arriba) / escala;
  const tope = PISO - CABEZA - (TECHO_PX - arriba) / escala;
  return Math.max(0, Math.min(quiere, tope));
}

/** El cuarto de lado. Tocas o mantienes el dedo y ella camina hacia allá; la cámara la sigue. */
export function Escenario(props: Props) {
  const { clave, escena, ancho, luz, puertas, gente, ropa, ropaN, gestoElla, seguidor, entrada, bloqueado, burbuja, bolita, efecto } = props;
  const caja = useRef<HTMLDivElement>(null);
  const [tam, setTam] = useState({ w: 390, h: 460 });
  const inicio = (): number => (entrada === 'izq' ? 70 : entrada === 'der' ? ancho - 70 : Math.round(ancho * 0.26));
  const pos = useRef({ x: inicio(), dir: 1 as 1 | -1, fx: inicio() - 56, fdir: 1 as 1 | -1, fase: 0, ffase: 0, camina: false, fcamina: false });
  const objetivo = useRef<number | null>(null);
  const dedo = useRef<{ id: number; cx: number } | null>(null);
  const tecla = useRef<0 | 1 | -1>(0);
  const cercaRef = useRef<string | null>(null);
  const enPuerta = useRef(false);
  const [, setFrame] = useState(0);
  const vivo = useRef(props);
  vivo.current = props;
  const abrazo = useRef<Abrazando | null>(null);
  // cuánto sube la cámara (en unidades del cuarto) y hasta dónde quiere llegar
  const camY = useRef(0);
  const camYMeta = useRef(0);
  // lo cerca que está la cámara: `t` va de 0 (lejos, como al caminar) a 1 (encima de la pareja)
  const zoom = useRef({ x: 0, y: 0, k: 1, t: 0 });
  const [lluvia, setLluvia] = useState<{ n: number; x: number } | null>(null);

  // Al entrar a otro cuarto: aparece junto a la puerta por la que entró.
  useEffect(() => {
    const x = inicio();
    const dir: 1 | -1 = entrada === 'der' ? -1 : 1;
    pos.current = { ...pos.current, x, dir, fx: x - dir * 56, fdir: dir, camina: false, fcamina: false };
    objetivo.current = null;
    dedo.current = null;
    enPuerta.current = false;
    cercaRef.current = null;
    vivo.current.onCerca(null);
    setFrame((n) => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  // Un abrazo: ella camina hasta quedar junto a él, abre los brazos, lo abraza y lo suelta.
  const nEfecto = efecto?.n ?? 0;
  useEffect(() => {
    const ef = vivo.current.efecto;
    if (!ef || ef.tipo !== 'abrazo') return;
    const fig = vivo.current.gente.find((g) => g.id === ef.con);
    if (!fig) {
      vivo.current.onEfectoFin?.();
      return;
    }
    const p = pos.current;
    const lado: 1 | -1 = fig.x >= p.x ? 1 : -1;
    abrazo.current = { con: ef.con, fx: fig.x, meta: Math.max(14, Math.min(vivo.current.ancho - 14, fig.x - lado * SEPARACION)), lado, fase: 'ir', t: 0, gestos: ef.gestos };
    objetivo.current = null;
    dedo.current = null;
    setLluvia(null);
    setFrame((n) => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nEfecto]);

  // Cuando alguien acepta seguirte: sale de donde estaba parado, no de la puerta.
  const sigueNombre = seguidor?.nombre ?? null;
  useEffect(() => {
    if (!sigueNombre) return;
    const x0 = vivo.current.seguidorDesde;
    if (typeof x0 === 'number') {
      const p = pos.current;
      p.fx = x0;
      p.fdir = p.x >= x0 ? 1 : -1;
      setFrame((n) => n + 1);
    }
  }, [sigueNombre]);

  useEffect(() => {
    const el = caja.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      if (r.width > 0 && r.height > 0) setTam({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Flechas del teclado.
  useEffect(() => {
    const abajo = (ev: KeyboardEvent) => {
      if (ev.key === 'ArrowLeft' || ev.key === 'a') tecla.current = -1;
      else if (ev.key === 'ArrowRight' || ev.key === 'd') tecla.current = 1;
    };
    const arriba = (ev: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(ev.key)) {
        tecla.current = 0;
        objetivo.current = null;
      }
    };
    window.addEventListener('keydown', abajo);
    window.addEventListener('keyup', arriba);
    return () => {
      window.removeEventListener('keydown', abajo);
      window.removeEventListener('keyup', arriba);
    };
  }, []);

  const vistaAncho = (w: number, h: number): number => Math.max(240, (ALTO * w) / Math.max(1, h));
  const camara = (x: number, vw: number, an: number): number => (vw >= an ? (an - vw) / 2 : Math.max(0, Math.min(an - vw, x - vw / 2)));

  // El bucle: mover a ella, al que la sigue, revisar puertas y quién está cerca.
  useEffect(() => {
    let raf = 0;
    let antes = performance.now();
    const paso = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - antes) / 1000);
      antes = ahora;
      const v = vivo.current;
      const p = pos.current;
      let cambio = false;
      const h = abrazo.current;
      if (h) {
        cambio = true;
        h.t += dt;
        if (h.fase === 'ir') {
          const d = h.meta - p.x;
          if (Math.abs(d) < 2 || h.t > 4) {
            p.x = h.meta;
            p.camina = false;
            p.dir = h.lado;
            h.fase = 'abrir';
            h.t = 0;
          } else {
            p.x += Math.sign(d) * Math.min(Math.abs(d), VEL * 1.2 * dt);
            p.dir = d > 0 ? 1 : -1;
            p.camina = true;
            p.fase += dt * 9;
          }
        } else if (h.fase === 'abrir' && h.t >= T_ABRIR) {
          h.fase = 'abrazar';
          h.t = 0;
          setLluvia({ n: Math.round(ahora), x: (p.x + h.fx) / 2 });
        } else if (h.fase === 'abrazar' && h.t >= T_ABRAZAR) {
          h.fase = 'mantener';
          h.t = 0;
        } else if (h.fase === 'mantener' && h.t >= T_MANTENER) {
          h.fase = 'soltar';
          h.t = 0;
        } else if (h.fase === 'soltar' && h.t >= T_SOLTAR) {
          h.fase = 'despues';
          h.t = 0;
          v.onEfectoFin?.();
        } else if (h.fase === 'despues' && h.t >= T_DESPUES) {
          abrazo.current = null;
          setLluvia(null);
        }
      }
      if (h) {
        // Mientras abraza, nada más la mueve.
      } else if (v.bloqueado) {
        objetivo.current = null;
        dedo.current = null;
      } else if (dedo.current && caja.current) {
        const r = caja.current.getBoundingClientRect();
        const vw = vistaAncho(r.width, r.height);
        objetivo.current = camara(p.x, vw, v.ancho) + ((dedo.current.cx - r.left) / r.width) * vw;
      } else if (tecla.current !== 0) {
        objetivo.current = p.x + tecla.current * 200;
      }
      const antesCamina = p.camina;
      const obj = h ? null : objetivo.current;
      if (h) {
        /* el abrazo ya la movió */
      } else if (obj !== null) {
        const meta = Math.max(14, Math.min(v.ancho - 14, obj));
        const d = meta - p.x;
        if (Math.abs(d) < 3) {
          if (!dedo.current && tecla.current === 0) objetivo.current = null;
          p.camina = false;
        } else {
          // con las piernas temblando caminas más despacio
          const vel = v.lenta ? VEL * 0.5 : VEL;
          p.x += Math.sign(d) * Math.min(Math.abs(d), vel * dt);
          p.dir = d > 0 ? 1 : -1;
          p.camina = true;
          p.fase += dt * (v.lenta ? 5 : 8);
          cambio = true;
        }
      } else p.camina = false;
      if (antesCamina !== p.camina) cambio = true;

      if (v.seguidor) {
        const meta = p.x - p.dir * 58;
        const d = meta - p.fx;
        if (Math.abs(d) > 5) {
          p.fx += Math.sign(d) * Math.min(Math.abs(d), VEL * 1.1 * dt);
          p.fdir = d > 0 ? 1 : -1;
          p.fcamina = true;
          p.ffase += dt * 8;
          cambio = true;
        } else if (p.fcamina) {
          p.fcamina = false;
          p.fdir = p.x >= p.fx ? 1 : -1;
          cambio = true;
        }
      }

      // Puertas: llegar a la orilla caminando hacia ella.
      if (p.x > ORILLA + 24 && p.x < v.ancho - ORILLA - 24) enPuerta.current = false;
      if (!h && !v.bloqueado && !enPuerta.current && p.camina) {
        if (p.x <= ORILLA && p.dir < 0) {
          enPuerta.current = true;
          objetivo.current = null;
          dedo.current = null;
          v.onPuerta('izq');
        } else if (p.x >= v.ancho - ORILLA && p.dir > 0) {
          enPuerta.current = true;
          objetivo.current = null;
          dedo.current = null;
          v.onPuerta('der');
        }
      }

      if (v.xElla) v.xElla.current = p.x;
      const c = masCercano(p.x, v.gente);
      if (c !== cercaRef.current) {
        cercaRef.current = c;
        v.onCerca(c);
        cambio = true;
      }
      // la cámara sube o baja de a poco cuando aparece o se va el panel del acto
      const dy = camYMeta.current - camY.current;
      if (dy !== 0) {
        camY.current = Math.abs(dy) < 0.3 ? camYMeta.current : camY.current + dy * Math.min(1, dt * 5);
        cambio = true;
      }
      // la cámara se acerca a la pareja (o se aleja) de a poco
      const meta = v.acto && v.foco?.current ? v.foco.current : null;
      const z = zoom.current;
      if (meta && z.t < 0.001) {
        z.x = meta.x;
        z.y = meta.y;
        z.k = meta.k;
      }
      const tMeta = meta ? 1 : 0;
      const az = Math.min(1, dt * 2.6);
      if (z.t !== tMeta || (meta && (Math.abs(meta.x - z.x) > 0.05 || Math.abs(meta.y - z.y) > 0.05 || Math.abs(meta.k - z.k) > 0.001))) {
        z.t = Math.abs(tMeta - z.t) < 0.002 ? tMeta : z.t + (tMeta - z.t) * az;
        if (meta) {
          z.x += (meta.x - z.x) * az;
          z.y += (meta.y - z.y) * az;
          z.k += (meta.k - z.k) * az;
        }
        cambio = true;
      }
      if (cambio) setFrame((n) => (n + 1) % 1000000);
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, []);

  const p = pos.current;
  const vw = vistaAncho(tam.w, tam.h);
  const camX = camara(p.x, vw, ancho);
  camYMeta.current = props.acto ? subida(props.tapaDesde ?? null, tam, vw, caja.current) : 0;
  // Lo que se ve: el cuarto como al caminar o, en el acto, de cerca sobre la pareja (la pareja al
  // centro del hueco entre la barra de arriba y el panel de abajo).
  const escala0 = Math.max(tam.w / vw, tam.h / ALTO);
  const z = zoom.current;
  const kz = 1 + (z.k - 1) * z.t;
  const vbW = vw / kz, vbH = ALTO / kz, escalaZ = escala0 * kz;
  let vbX = camX, vbY = camY.current;
  if (z.t > 0.001) {
    const izq0 = (tam.w - vw * escala0) / 2, arriba0 = (tam.h - ALTO * escala0) / 2;
    const r0 = caja.current?.getBoundingClientRect();
    const piso = props.tapaDesde != null && r0 ? props.tapaDesde - r0.top - 10 : tam.h;
    const yc = (TECHO_PX + piso) / 2;
    let zX = z.x - (tam.w / 2 - izq0) / escalaZ;
    let zY = z.y - (yc - arriba0) / escalaZ;
    if (ancho > vbW) zX = Math.max(0, Math.min(ancho - vbW, zX));
    zY = Math.max(-20, Math.min(ALTO - (piso - arriba0) / escalaZ, zY));
    vbX = camX + (zX - camX) * z.t;
    vbY = camY.current + (zY - camY.current) * z.t;
  }
  if (props.camara) {
    // con `slice` se ve el centro del viewBox: esto es lo que de verdad queda en la ventana
    const r = caja.current?.getBoundingClientRect();
    props.camara.current = {
      x: vbX + (vbW - tam.w / escalaZ) / 2,
      y: vbY + (vbH - tam.h / escalaZ) / 2,
      escala: escalaZ,
      izq: r?.left ?? 0,
      arriba: r?.top ?? 0,
    };
  }

  const tocar = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (bloqueado) return;
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
    dedo.current = { id: ev.pointerId, cx: ev.clientX };
  };
  const mover = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (dedo.current && dedo.current.id === ev.pointerId) dedo.current.cx = ev.clientX;
  };
  const soltar = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (!dedo.current || dedo.current.id !== ev.pointerId || !caja.current) return;
    const r = caja.current.getBoundingClientRect();
    const w = vistaAncho(r.width, r.height);
    objetivo.current = camara(p.x, w, ancho) + ((ev.clientX - r.left) / r.width) * w;
    dedo.current = null;
  };

  let poseElla: Pose = p.camina ? (Math.floor(p.fase) % 2 === 0 ? PASO_A : PASO_B) : POSES[0];
  const sube = p.camina ? -Math.abs(Math.sin(p.fase * Math.PI)) * 3 : 0;
  // Si lo está abrazando: su postura, la de él y su cara según lo que siente.
  let poseAbrazado: PoseChico | undefined;
  let gestoAbrazado: Gesto | undefined;
  const h = abrazo.current;
  if (h) {
    switch (h.fase) {
      case 'ir':
        gestoAbrazado = h.gestos.antes;
        break;
      case 'abrir': {
        const k = suave(h.t / T_ABRIR);
        poseElla = mezclaPose(POSES[0], ELLA_ABRE, k);
        poseAbrazado = mezclaChico(CHICO_PARADO, EL_ABRE, k);
        gestoAbrazado = h.gestos.antes;
        break;
      }
      case 'abrazar': {
        const k = suave(h.t / T_ABRAZAR);
        poseElla = mezclaPose(ELLA_ABRE, ELLA_ABRAZA, k);
        poseAbrazado = mezclaChico(EL_ABRE, EL_ABRAZA, k);
        gestoAbrazado = h.gestos.durante;
        break;
      }
      case 'mantener':
        poseElla = { ...ELLA_ABRAZA, inc: ELLA_ABRAZA.inc + Math.sin(h.t * 4.5) * 1.4 };
        poseAbrazado = { ...EL_ABRAZA, inc: (EL_ABRAZA.inc ?? 0) + Math.sin(h.t * 4.5 + 0.7) * 1.2 };
        gestoAbrazado = h.gestos.durante;
        break;
      case 'soltar': {
        const k = suave(h.t / T_SOLTAR);
        poseElla = mezclaPose(ELLA_ABRAZA, POSES[0], k);
        poseAbrazado = mezclaChico(EL_ABRAZA, CHICO_PARADO, k);
        gestoAbrazado = h.gestos.despues;
        break;
      }
      case 'despues':
        gestoAbrazado = h.gestos.despues;
        break;
    }
  }
  const ocultos = props.acto?.ocultar ?? [];
  const figuras = (h ? gente.map((g) => (g.id === h.con ? { ...g, g: gestoAbrazado ?? g.g, pose: poseAbrazado } : g)) : gente).filter((g) => !ocultos.includes(g.id));
  if (props.xElla) props.xElla.current = p.x;

  // La bolita de acciones va sobre la cabeza de quien está cerca.
  const figCerca = cercaRef.current ? gente.find((g) => g.id === cercaRef.current) : undefined;
  const bolitaPos =
    bolita && figCerca && !bloqueado && !h
      ? {
          x: Math.max(34, Math.min(tam.w - 34, ((figCerca.x - camX) / vw) * tam.w)),
          // atado: la bolita baja un poco para no quedar bajo el medallón
          y: Math.max(MARGEN_BOLITA, ((PISO - (figCerca.tirado === 'atado' ? 150 : 206) - 62 - camY.current) / ALTO) * tam.h),
        }
      : null;
  const quienHabla = burbuja ? (burbuja.id === 'ella' ? p.x : burbuja.id === 'sigue' ? p.fx : gente.find((g) => g.id === burbuja.id)?.x ?? p.x) : 0;

  return (
    <div
      ref={caja}
      className={styles.escena}
      onPointerDown={tocar}
      onPointerMove={mover}
      onPointerUp={soltar}
      onPointerCancel={soltar}
      data-tour="escena"
      aria-label="Escena. Toca o mantén el dedo para caminar."
    >
      <svg className={styles.svg} viewBox={`${f1(vbX)} ${f1(vbY)} ${f1(vbW)} ${f1(vbH)}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label="Tu lugar">
        <Cuarto escena={escena} ancho={ancho} luz={luz} puertas={puertas} />
        {/* La lencería que dejaste: en el piso con la mancha hacia arriba; con brillo si sigue húmeda. */}
        {(props.tiradas ?? []).map((t, i) => {
          const x = Math.round(ancho * (t.sitio === 'buro' ? 0.18 : t.sitio === 'cama' ? 0.62 : t.sitio === 'bano' ? 0.82 : 0.42) + i * 14);
          const y = t.sitio === 'buro' ? PISO - 74 : t.sitio === 'cama' ? PISO - 58 : t.sitio === 'bano' ? PISO - 120 : PISO - 16;
          const m = t.mancha / 100;
          return (
            <g key={t.id} transform={`translate(${x} ${y}) scale(2)`} pointerEvents="none">
              {t.sitio === 'buro' && <rect x="-12" y="4" width="24" height="33" rx="2" fill="#4a3426" stroke="#000" strokeOpacity="0.3" strokeWidth="0.6" />}
              <path d="M-11 0 Q-6 -7 0 -3 Q6 -7 11 0 Q0 4 -11 0Z" fill={t.color} stroke="#000" strokeOpacity="0.25" strokeWidth="0.6" />
              <path d="M-6 3 L6 3 L3 8 L-3 8Z" fill={t.color} stroke="#000" strokeOpacity="0.25" strokeWidth="0.6" />
              {m > 0.02 && <ellipse cx="0" cy="5.5" rx={1.5 + m * 3} ry={1 + m * 1.6} fill={t.seca ? '#8a7a5a' : '#3b2a33'} opacity={0.35 + m * 0.4} />}
              {t.humeda && <circle cx="2.5" cy="4.5" r="1.4" fill="#fff" opacity="0.85" />}
            </g>
          );
        })}
        {figuras.map((g) => (
          <PersonaFig key={g.id} fig={g} mira={p.x < g.x ? -1 : 1} cerca={cercaRef.current === g.id} />
        ))}
        {seguidor && !ocultos.includes('sigue') && (
          <g>
            <g transform={poner(p.fx, p.fdir, SC, p.fcamina ? -Math.abs(Math.sin(p.ffase * Math.PI)) * 2.5 : 0)}>
              <CuerpoChico look={seguidor.look} g={seguidor.g} giro={22} pose={{ ...CHICO_PARADO, paso: p.fcamina ? Math.sin(p.ffase * Math.PI) : 0, izq: [7 + (p.fcamina ? Math.sin(p.ffase * Math.PI) * 12 : 0), 3], der: [7 - (p.fcamina ? Math.sin(p.ffase * Math.PI) * 12 : 0), 3] }} />
            </g>
            <text x={p.fx} y={PISO - 214} className={styles.nombreSigue}>
              ♥ {seguidor.nombre}
            </text>
          </g>
        )}
        {/* En el acto, a ella (y a quien esté con ella) los dibuja el momento aquí mismo. */}
        <g ref={props.onCapa} />
        {!props.acto && (
        <g transform={poner(p.x, p.dir, SE, sube)}>
          <Cuerpo
            g={gestoElla}
            ropa={ropa === 'lenceria' && props.lenceria ? { tipo: 'bikini', vestido: props.lenceria.color, sombra: props.lenceria.encaje, short: props.lenceria.color, zapatos: ROPA_BIKINI.zapatos } : ropa === 'bikini' ? ROPA_BIKINI : ROPA_CASUAL}
            pose={poseElla}
            despeinada={props.despeinada}
            giro={22}
            manchas={props.manchasElla}
            encaje={ropa === 'lenceria' && props.lenceria ? { color: props.lenceria.encaje, mancha: props.lenceria.mancha, seca: props.lenceria.seca } : undefined}
          />
        </g>
        )}
        {ropaN > 0 && (
          <g key={`ropa${ropaN}`} className={styles.destello} style={{ transformOrigin: `${p.x}px ${PISO - 100}px` }}>
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <path key={a} d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z" fill="#ffe7a8" transform={`translate(${f1(p.x + Math.cos((a * Math.PI) / 180) * 62)} ${f1(PISO - 100 + Math.sin((a * Math.PI) / 180) * 80)})`} />
            ))}
          </g>
        )}
        {lluvia && abrazo.current && (
          <g key={`lluvia${lluvia.n}`} transform={`translate(${f1(lluvia.x)} ${PISO - 150})`}>
            {CORAZONES_SUBEN.map((c, i) => (
              <g key={i} transform={`translate(${c.x} 0)`}>
                <path d={CORAZON} className={styles.abrazoSube} fill={c.c} style={{ animationDelay: `${c.d}s`, ['--s' as string]: c.s } as CSSProperties} />
              </g>
            ))}
          </g>
        )}
        {burbuja && <Globo key={`globo${burbuja.n}`} x={quienHabla} texto={burbuja.texto} min={camX} max={camX + vw} />}
      </svg>
      {bolita && bolitaPos && <Bolita key={bolita.id} datos={bolita} x={bolitaPos.x} y={bolitaPos.y} w={tam.w} h={tam.h} />}
    </div>
  );
}
