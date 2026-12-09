'use client';

import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { LAVADO } from '../datos/textos-puerta-armario-bano';
import type { Lavado } from '../reacciones/cuerpo';
import type { Rng } from '../reacciones/sistemas-estado';
import { cn } from '@/lib/cn';
import styles from './casa.module.css';

/**
 * AHÍ ABAJO: el primer plano para lavarte lo que te dejó.
 * Arrastras el jabón por la vulva. Lo que pasa por encima se mueve (los labios se corren y
 * regresan como resorte). Los restos se van si tallas sobre ellos sin pasar por el clítoris; si
 * le pasas el jabón por encima, sube la calentura, y si la llenas te vienes: un chorro a pulsos,
 * temblor, y con el apretón sale lo que quedaba adentro. Justo después queda hipersensible.
 */

/** Las partes que se mueven: centro, radio de alcance del jabón y cuánto pueden correrse. */
const PARTES = {
  capuchon: { x: 150, y: 106, r: 26, max: 6, suave: 0.6 },
  menorI: { x: 139, y: 182, r: 34, max: 13, suave: 1.1 },
  menorD: { x: 161, y: 182, r: 34, max: 13, suave: 1.1 },
  mayorI: { x: 114, y: 196, r: 44, max: 8, suave: 0.7 },
  mayorD: { x: 186, y: 196, r: 44, max: 8, suave: 0.7 },
  entrada: { x: 150, y: 236, r: 26, max: 7, suave: 0.8 },
} as const;
type Parte = keyof typeof PARTES;
const NOMBRES_PARTES = Object.keys(PARTES) as Parte[];

const CLITORIS = { x: 150, y: 114 };
/** Radio en que el jabón cuenta como «encima del clítoris». */
const R_CLITORIS = 19;
const URETRA = { x: 150, y: 168 };
const ENTRADA = { x: 150, y: 238 };

/** Dónde quedan los restos, de los más obvios a los escondidos. */
const SITIOS_RESTO: readonly { x: number; y: number; r: number; gota?: boolean }[] = [
  { x: 150, y: 244, r: 10 },
  { x: 146, y: 262, r: 7, gota: true },
  { x: 139, y: 204, r: 6.5 },
  { x: 162, y: 214, r: 6.5 },
  { x: 152, y: 292, r: 8, gota: true },
  { x: 128, y: 238, r: 5.5 },
  { x: 173, y: 250, r: 5.5 },
  { x: 156, y: 226, r: 5 },
  { x: 134, y: 280, r: 5, gota: true },
  { x: 168, y: 276, r: 5 },
];

interface Resto {
  x: number;
  y: number;
  r: number;
  k: number;
  gota: boolean;
}
interface Gota {
  id: number;
  dx: number;
  dy: number;
  r: number;
  retraso: number;
}
interface Burbuja {
  id: number;
  x: number;
  y: number;
  r: number;
  t: number;
}

const azar = <T,>(l: readonly T[], rng: Rng): T => l[Math.floor(rng() * l.length) % l.length];
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Ganancia de calentura por unidad de jabón encima del clítoris (el doble justo después de venirte). */
const GANA = 0.055;
const GANA_CERCA = 0.008;
const BAJA_POR_SEG = 6;

export function LavadoIntimo({
  adentro,
  otro,
  nombreEl,
  elCerca,
  tapado,
  ducha,
  onSalir,
  rng = Math.random,
}: {
  adentro: number;
  otro: string;
  nombreEl: string;
  elCerca: boolean;
  /** la regadera con vapor tapa el gemido */
  tapado: boolean;
  ducha: boolean;
  onSalir: (r: Lavado) => void;
  rng?: Rng;
}) {
  const f = (t: string) => t.replaceAll('{p}', otro).replaceAll('{n}', nombreEl);
  const svgRef = useRef<SVGSVGElement>(null);
  const [, setCuadro] = useState(0);
  // Sin nada adentro no hay restos que limpiar: queda el agua, el jabón y la calentura.
  const traeAlgo = adentro > 0;
  const [linea, setLinea] = useState(() => f(azar(traeAlgo ? LAVADO.inicio : LAVADO.inicioSolo, rng)));
  const [gemido, setGemido] = useState<{ id: number; x: number; t: string } | null>(null);

  // Todo lo que se mueve vive en refs y se dibuja en cada cuadro.
  const desp = useRef(Object.fromEntries(NOMBRES_PARTES.map((k) => [k, { x: 0, y: 0, vx: 0, vy: 0 }])) as Record<Parte, { x: number; y: number; vx: number; vy: number }>);
  const restos = useRef<Resto[]>(traeAlgo ? SITIOS_RESTO.slice(0, Math.max(4, Math.min(SITIOS_RESTO.length, 4 + Math.round(adentro / 12)))).map((s) => ({ ...s, k: 1, gota: !!s.gota })) : []);
  const total = useRef(restos.current.length);
  const reserva = useRef(Math.round(adentro / 25));
  const exc = useRef(0);
  const ultimoRoce = useRef(0);
  const yaRozo = useRef(false);
  const marca = useRef({ medio: false, alto: false, muerde: false, avance: 0 });
  const sensibleHasta = useRef(0);
  const orgasmos = useRef(0);
  const orgasmoEn = useRef(0);
  const gotas = useRef<Gota[]>([]);
  const burbujas = useRef<Burbuja[]>([]);
  const jabon = useRef<{ x: number; y: number; ang: number; activo: boolean }>({ x: 238, y: 318, ang: -12, activo: false });
  const ultimaSalida = useRef(0);
  const ultimoGemido = useRef(0);
  const nId = useRef(0);

  const limpio = (): number => {
    const quedan = restos.current.reduce((a, r) => a + r.k, 0) + reserva.current;
    const base = total.current + reserva.current;
    return base > 0 ? Math.max(0, 1 - quedan / base) : 1;
  };

  const venirse = (t: number) => {
    orgasmos.current += 1;
    orgasmoEn.current = t;
    exc.current = 0;
    sensibleHasta.current = t + 2600 + 6000;
    // El chorro: tres pulsos de gotas que salen de la uretra hacia ti.
    gotas.current = Array.from({ length: 34 }, (_, i) => {
      const ang = -Math.PI / 2 + (rng() - 0.5) * 2.6;
      const v = 60 + rng() * 120;
      return { id: nId.current++, dx: Math.cos(ang) * v, dy: Math.sin(ang) * v * 0.5 + 40 + rng() * 80, r: 1.6 + rng() * 3, retraso: (i % 3) * 0.55 + rng() * 0.2 };
    });
    // Con el apretón sale lo que quedaba adentro.
    while (reserva.current > 0) {
      reserva.current -= 1;
      restos.current.push({ x: ENTRADA.x + (rng() - 0.5) * 12, y: ENTRADA.y + 10 + rng() * 30, r: 6 + rng() * 3, k: 1, gota: true });
    }
    setLinea(f(azar(LAVADO.orgasmo, rng)));
    window.setTimeout(() => setLinea(elCerca && !tapado ? f(LAVADO.elOye) : traeAlgo ? f(azar(LAVADO.despues, rng)) : LAVADO.despuesSolo), 2700);
  };

  // El cuadro: resortes, la calentura que baja sola y lo que se sigue escurriendo.
  useEffect(() => {
    let id = 0;
    let antes = performance.now();
    const paso = (t: number) => {
      const dt = Math.min(0.05, (t - antes) / 1000);
      antes = t;
      for (const k of NOMBRES_PARTES) {
        const d = desp.current[k];
        const ax = -220 * d.x - 14 * d.vx;
        const ay = -220 * d.y - 14 * d.vy;
        d.vx += ax * dt;
        d.vy += ay * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const m = PARTES[k].max;
        d.x = Math.max(-m, Math.min(m, d.x));
        d.y = Math.max(-m, Math.min(m, d.y));
      }
      if (t - ultimoRoce.current > 400) exc.current = Math.max(0, exc.current - BAJA_POR_SEG * dt);
      // Lo que queda adentro va saliendo mientras limpias.
      if (reserva.current > 0 && limpio() > 0.3 && t - ultimaSalida.current > 3800) {
        ultimaSalida.current = t;
        reserva.current -= 1;
        restos.current.push({ x: ENTRADA.x + (rng() - 0.5) * 8, y: ENTRADA.y + 8, r: 7, k: 1, gota: true });
        setLinea(f(azar(LAVADO.sale, rng)));
      }
      burbujas.current = burbujas.current.filter((b) => t - b.t < 1400);
      if (orgasmoEn.current && t - orgasmoEn.current > 2600) gotas.current = [];
      setCuadro((c) => c + 1);
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const aSvg = (x: number, y: number) => {
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(x, y).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const tallar = (p: { x: number; y: number }) => {
    const j = jabon.current;
    const dx = p.x - j.x;
    const dy = p.y - j.y;
    const mov = Math.hypot(dx, dy);
    jabon.current = { x: p.x, y: p.y, ang: Math.max(-30, Math.min(30, j.ang * 0.8 + dx * 0.6)), activo: true };
    if (mov < 0.5 || mov > 80) return;
    const t = performance.now();
    const enOrgasmo = orgasmoEn.current && t - orgasmoEn.current < 2600;
    // Lo que el jabón empuja se corre.
    for (const k of NOMBRES_PARTES) {
      const pa = PARTES[k];
      const w = Math.max(0, 1 - dist(p, pa) / pa.r);
      if (!w) continue;
      const d = desp.current[k];
      d.vx += dx * w * 9 * pa.suave;
      d.vy += dy * w * 9 * pa.suave;
    }
    // Espuma por donde pasa.
    if (rng() < Math.min(1, mov / 10)) burbujas.current.push({ id: nId.current++, x: p.x + (rng() - 0.5) * 22, y: p.y + (rng() - 0.5) * 14, r: 2 + rng() * 4.5, t });
    if (burbujas.current.length > 70) burbujas.current.shift();
    if (enOrgasmo) return;
    const dC = dist(p, CLITORIS);
    if (dC < R_CLITORIS) {
      // Encima del clítoris: no limpia, calienta.
      const sensible = t < sensibleHasta.current;
      exc.current += mov * GANA * (sensible ? 2 : 1);
      ultimoRoce.current = t;
      desp.current.capuchon.vy += dy * 4;
      if (!yaRozo.current) {
        yaRozo.current = true;
        setLinea(f(azar(LAVADO.roce, rng)));
      } else if (sensible && exc.current < 30 && rng() < 0.02) setLinea(f(azar(LAVADO.sensible, rng)));
      const m = marca.current;
      if (exc.current > 40 && !m.medio) {
        m.medio = true;
        setLinea(f(azar(LAVADO.calienteMedio, rng)));
      }
      if (exc.current > 60 && elCerca && !m.muerde) {
        m.muerde = true;
        setLinea(f(LAVADO.muerdes));
      } else if (exc.current > 75 && !m.alto) {
        m.alto = true;
        setLinea(f(azar(LAVADO.calienteAlto, rng)));
      }
      if (exc.current > 50 && t - ultimoGemido.current > 1500) {
        ultimoGemido.current = t;
        setGemido({ id: nId.current++, x: 20 + rng() * 60, t: azar(LAVADO.gemidos, rng) });
      }
      if (exc.current >= 100) venirse(t);
      return;
    }
    if (dC < R_CLITORIS * 2.2) {
      exc.current += mov * GANA_CERCA;
      ultimoRoce.current = t;
    }
    // Lejos del clítoris: talla los restos que toca.
    for (const r of restos.current) {
      if (r.k > 0 && dist(p, r) < r.r + 15) r.k = Math.max(0, r.k - mov * 0.012);
    }
    restos.current = restos.current.filter((r) => r.k > 0.02);
    const l = limpio();
    const tramo = l >= 0.75 ? 3 : l >= 0.5 ? 2 : l >= 0.25 ? 1 : 0;
    if (tramo > marca.current.avance) {
      marca.current.avance = tramo;
      setLinea(f(LAVADO.avance[tramo - 1]));
    }
    if (traeAlgo && l >= 0.999 && reserva.current === 0) setLinea(f(LAVADO.limpia));
  };

  const empezar = (ev: ReactPointerEvent<SVGSVGElement>) => {
    ev.preventDefault();
    ev.currentTarget.setPointerCapture(ev.pointerId);
    const p = aSvg(ev.clientX, ev.clientY);
    if (p) jabon.current = { ...jabon.current, x: p.x, y: p.y, activo: true };
  };
  const mover = (ev: ReactPointerEvent<SVGSVGElement>) => {
    if (!jabon.current.activo) return;
    const p = aSvg(ev.clientX, ev.clientY);
    if (p) tallar(p);
  };
  const soltar = () => {
    jabon.current = { ...jabon.current, activo: false };
  };

  const t = typeof performance !== 'undefined' ? performance.now() : 0;
  const enOrgasmo = orgasmoEn.current > 0 && t - orgasmoEn.current < 2600;
  const fase = enOrgasmo ? (t - orgasmoEn.current) / 550 : 0;
  const latido = enOrgasmo ? 1 + 0.035 * Math.sin(fase * Math.PI * 2) : 1;
  const e100 = Math.min(100, exc.current);
  const hinchado = e100 / 100;
  const tr = (k: Parte) => `translate(${desp.current[k].x.toFixed(2)} ${desp.current[k].y.toFixed(2)})`;
  const l = limpio();
  const j = jabon.current;
  // Más rojo y más hinchado conforme se calienta.
  const mucosa = hinchado > 0.5 ? '#cf5f74' : '#d4707f';

  return (
    <div className={styles.lavado} role="dialog" aria-label={LAVADO.titulo}>
      <div className={styles.banoCab}>
        <h2>{LAVADO.titulo}</h2>
        <button type="button" className={styles.salir} onClick={() => onSalir({ limpio: l, orgasmos: orgasmos.current })}>
          {LAVADO.listo}
        </button>
      </div>
      <div className={styles.barras}>
        {traeAlgo && <span className={styles.barra}>
          {f(LAVADO.restos)}
          <b>
            <i style={{ width: `${Math.round((1 - l) * 100)}%`, background: '#f2ede0' }} />
          </b>
        </span>}
        <span className={styles.barra}>
          {LAVADO.calentura}
          <b>
            <i style={{ width: `${e100}%`, background: e100 > 75 ? '#ff2d55' : '#ff7aa2' }} />
          </b>
        </span>
      </div>
      <p className={styles.lavadoLinea}>{linea}</p>
      <div className={styles.lienzo}>
        {gemido && (
          <span key={gemido.id} className={styles.gemido} style={{ left: `${gemido.x}%` }}>
            {gemido.t}
          </span>
        )}
        <svg
          ref={svgRef}
          viewBox="0 0 300 360"
          className={cn(enOrgasmo && styles.temblor)}
          onPointerDown={empezar}
          onPointerMove={mover}
          onPointerUp={soltar}
          onPointerCancel={soltar}
          role="img"
          aria-label={traeAlgo ? LAVADO.instrucciones : LAVADO.instruccionesSolo}
        >
          <defs>
            <radialGradient id="lvPiel" cx="50%" cy="40%" r="75%">
              <stop offset="0" stopColor="#f6d3b6" />
              <stop offset="0.7" stopColor="#ecbd9b" />
              <stop offset="1" stopColor="#c9906f" />
            </radialGradient>
            <linearGradient id="lvMayorI" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#efc4a3" />
              <stop offset="0.75" stopColor="#e3a98a" />
              <stop offset="1" stopColor="#c98673" />
            </linearGradient>
            <linearGradient id="lvMayorD" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0" stopColor="#efc4a3" />
              <stop offset="0.75" stopColor="#e3a98a" />
              <stop offset="1" stopColor="#c98673" />
            </linearGradient>
            <radialGradient id="lvEntrada" cx="50%" cy="45%" r="60%">
              <stop offset="0" stopColor="#4a1420" />
              <stop offset="0.6" stopColor="#7e2a3d" />
              <stop offset="1" stopColor="#a8475b" />
            </radialGradient>
            <radialGradient id="lvResto" cx="40%" cy="35%" r="70%">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.6" stopColor="#f4f0e4" />
              <stop offset="1" stopColor="#e2dccb" />
            </radialGradient>
          </defs>

          {/* piel, muslos abiertos y el pubis */}
          <rect width="300" height="360" fill="url(#lvPiel)" />
          <path d="M0 40Q60 150 70 360H0z" fill="#d9a382" opacity="0.55" />
          <path d="M300 40Q240 150 230 360H300z" fill="#d9a382" opacity="0.55" />
          <path d="M66 0Q90 120 92 360" stroke="#c48a69" strokeWidth="3" fill="none" opacity="0.5" />
          <path d="M234 0Q210 120 208 360" stroke="#c48a69" strokeWidth="3" fill="none" opacity="0.5" />
          <ellipse cx="150" cy="38" rx="70" ry="30" fill="#f9dcc3" opacity="0.6" />

          <g transform={`translate(150 200) scale(${latido}) translate(-150 -200)`}>
            {/* el fondo de adentro (la mucosa) */}
            <path d="M150 82C132 98 124 168 128 228C132 270 142 300 150 310C158 300 168 270 172 228C176 168 168 98 150 82Z" fill={mucosa} />
            {/* la entrada */}
            <g transform={tr('entrada')}>
              <ellipse cx={ENTRADA.x} cy={ENTRADA.y} rx={10 + hinchado * 2} ry={16 + hinchado * 2} fill="url(#lvEntrada)" />
              <path d={`M${ENTRADA.x - 9} ${ENTRADA.y + 8}Q${ENTRADA.x} ${ENTRADA.y + 20} ${ENTRADA.x + 9} ${ENTRADA.y + 8}`} stroke="#b9566a" strokeWidth="2" fill="none" />
            </g>
            {/* la uretra */}
            <path d={`M${URETRA.x} ${URETRA.y - 3}v6`} stroke="#9e3b50" strokeWidth="2" strokeLinecap="round" />
            {/* labios menores */}
            <g transform={tr('menorI')}>
              <path
                d={`M150 94C${138 - hinchado * 4} 108 ${128 - hinchado * 5} 150 ${131 - hinchado * 4} 196C133 232 141 256 150 266C147 244 141 218 143 184C144 146 146 114 150 94Z`}
                fill="#d97d8c"
                stroke="#b3586a"
                strokeWidth="1.6"
              />
              <path d="M139 140q-4 20-2 44" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            </g>
            <g transform={tr('menorD')}>
              <path
                d={`M150 94C${162 + hinchado * 4} 108 ${172 + hinchado * 5} 150 ${169 + hinchado * 4} 196C167 232 159 256 150 266C153 244 159 218 157 184C156 146 154 114 150 94Z`}
                fill="#d97d8c"
                stroke="#b3586a"
                strokeWidth="1.6"
              />
              <path d="M162 150q3 18 1 36" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </g>
            {/* labios mayores */}
            <g transform={tr('mayorI')}>
              <path d="M150 66C118 70 96 140 98 210C100 272 126 316 150 330C136 302 124 262 124 214C124 150 132 100 150 66Z" fill="url(#lvMayorI)" />
              <path d="M128 120q-6 50-2 100" stroke="#fff" strokeOpacity="0.22" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            </g>
            <g transform={tr('mayorD')}>
              <path d="M150 66C182 70 204 140 202 210C200 272 174 316 150 330C164 302 176 262 176 214C176 150 168 100 150 66Z" fill="url(#lvMayorD)" />
              <path d="M174 130q5 44 1 90" stroke="#fff" strokeOpacity="0.18" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            </g>
            {/* el capuchón y el clítoris */}
            <g transform={tr('capuchon')}>
              <path d="M150 84C139 88 134 102 139 118C143 112 157 112 161 118C166 102 161 88 150 84Z" fill="#dc8f92" stroke="#bd6a73" strokeWidth="1.2" />
              <ellipse cx={CLITORIS.x} cy={CLITORIS.y + 2} rx={4.4 + hinchado * 2} ry={5 + hinchado * 2} fill={hinchado > 0.4 ? '#f0506e' : '#e46a80'} />
              <ellipse cx={CLITORIS.x - 1.4} cy={CLITORIS.y} rx="1.4" ry="1.8" fill="#fff" opacity="0.7" />
            </g>
            {/* el brillo de lo mojado */}
            <ellipse cx="141" cy="170" rx="2" ry="7" fill="#fff" opacity="0.4" />
            <ellipse cx="160" cy="214" rx="1.6" ry="5" fill="#fff" opacity="0.35" />
          </g>

          {/* lo de él: grumos blancos y lo que escurre */}
          {restos.current.map((r, i) => (
            <g key={i} opacity={0.25 + r.k * 0.75}>
              {r.gota && <path d={`M${r.x - r.r * 0.45} ${r.y}Q${r.x} ${r.y + r.r * 5 * r.k} ${r.x + r.r * 0.45} ${r.y}`} fill="#f2eee2" opacity="0.85" />}
              <ellipse cx={r.x} cy={r.y} rx={r.r * (0.5 + r.k * 0.5)} ry={r.r * (0.42 + r.k * 0.4)} fill="url(#lvResto)" stroke="#d8d1bd" strokeWidth="0.6" />
            </g>
          ))}

          {/* el agua de la regadera */}
          {ducha &&
            [40, 95, 205, 262].map((x, i) => (
              <path key={x} d={`M${x} 0q${i % 2 ? 6 : -6} 180 0 360`} stroke="#ffffff" strokeOpacity="0.18" strokeWidth="2" strokeDasharray="10 14" className={styles.chorro} fill="none" />
            ))}

          {/* el chorro cuando te vienes */}
          {enOrgasmo && (
            <g>
              {[-1, 0, 1].map((s, i) => (
                <path
                  key={s}
                  d={`M${URETRA.x} ${URETRA.y}Q${URETRA.x + s * 50} ${URETRA.y + 40} ${URETRA.x + s * 110} ${URETRA.y + 190}`}
                  stroke="#e9f6ff"
                  strokeOpacity="0.85"
                  strokeWidth={4 - Math.abs(s)}
                  fill="none"
                  strokeLinecap="round"
                  className={styles.chorroSquirt}
                  style={{ animationDelay: `${i * 0.12}s` }}
                />
              ))}
              {gotas.current.map((g) => (
                <circle
                  key={g.id}
                  cx={URETRA.x}
                  cy={URETRA.y}
                  r={g.r}
                  fill="#eef8ff"
                  opacity="0.9"
                  className={styles.gota}
                  style={{ ['--dx' as string]: `${g.dx}px`, ['--dy' as string]: `${g.dy}px`, animationDelay: `${g.retraso}s` }}
                />
              ))}
            </g>
          )}

          {/* la espuma */}
          {burbujas.current.map((b) => (
            <circle key={b.id} cx={b.x} cy={b.y} r={b.r} fill="#fff" fillOpacity="0.55" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="0.7" className={styles.espuma} />
          ))}

          {/* el jabón */}
          <g transform={`translate(${j.x.toFixed(1)} ${j.y.toFixed(1)}) rotate(${j.ang.toFixed(1)})`} style={{ pointerEvents: 'none' }}>
            <rect x="-24" y="-14" width="48" height="28" rx="12" fill="#ece6ff" stroke="#b9aee0" strokeWidth="1.5" />
            <rect x="-16" y="-9" width="22" height="6" rx="3" fill="#fff" opacity="0.7" />
            <circle cx="14" cy="-12" r="4" fill="#fff" fillOpacity="0.6" stroke="#fff" />
          </g>
        </svg>
      </div>
      <p className={styles.cajonH} style={{ textAlign: 'center' }}>
        {traeAlgo ? LAVADO.instrucciones : LAVADO.instruccionesSolo}
      </p>
    </div>
  );
}
