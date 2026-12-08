'use client';

import { useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { Pose } from '../chica/chica-cuerpo-ropa-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';
import { ELLA_3D, articulaciones3D, hombre3D, piernasDe, poseDeEl, poseDeElla } from '../cuerpo3d/cuerpo-3d';
import type { Articulacion } from '../cuerpo3d/cuerpo-3d';
import { LOOK_EL } from '../datos/datos-lugares-personas-y-tiempos';
import styles from './editor-panel.module.css';

/**
 * MANIJAS DE LAS ARTICULACIONES
 * =============================
 * Círculos sobre el cuerpo que se arrastran con el dedo o el ratón. Al moverlos se buscan los
 * valores de la pose (los mismos números de `ajustes.json`) que dejan esa articulación justo
 * donde la sueltas, con la misma cámara con la que se dibuja. Va dentro del mismo `<g>` que el
 * cuerpo, así que sirve igual en la vista suelta, en pareja o en el escenario del acto.
 */

type Quien = 'ella' | 'el';
type Ruta = (string | number)[];

interface Parametro {
  ruta: Ruta;
  nombre: string;
  min: number;
  max: number;
  /** valor cuando la pose todavía no lo trae (por ejemplo, la cadera sale de `flex`) */
  def?: (p: Pose | PoseChico, quien: Quien) => number;
}
interface Manija {
  id: Articulacion;
  nombre: string;
  /** qué números de la pose mueve (1 o 2) */
  params: Parametro[];
}

const P = (ruta: Ruta, nombre: string, min: number, max: number, def?: Parametro['def']): Parametro => ({ ruta, nombre, min, max, def });
const CADERA = P(['cadera'], 'cadera', -60, 130, (p, q) => piernasDe(p, q).cadera);
const RODILLA = P(['rodilla'], 'rodilla', 0, 175, (p, q) => piernasDe(p, q).rodilla);

const MANIJAS: Record<Quien, Manija[]> = {
  ella: [
    { id: 'codoI', nombre: 'Codo izq', params: [P(['di'], 'di', -180, 180), P(['pi'], 'adelante', -90, 150)] },
    { id: 'manoI', nombre: 'Mano izq', params: [P(['fi'], 'fi', -180, 180), P(['pfi'], 'adelante', -120, 150)] },
    { id: 'codoD', nombre: 'Codo der', params: [P(['dd'], 'dd', -180, 180), P(['pd'], 'adelante', -90, 150)] },
    { id: 'manoD', nombre: 'Mano der', params: [P(['fd'], 'fd', -180, 180), P(['pfd'], 'adelante', -120, 150)] },
    { id: 'cabeza', nombre: 'Cabeza', params: [P(['cab'], 'cab', -30, 30), P(['cabF'], 'asiente', -40, 50)] },
    { id: 'pecho', nombre: 'Torso', params: [P(['inc'], 'inc', -40, 40), P(['dobla'], 'dobla', -40, 90)] },
    { id: 'rodillaI', nombre: 'Rodilla', params: [CADERA, P(['sep'], 'sep', 0, 45)] },
    { id: 'rodillaD', nombre: 'Rodilla', params: [CADERA, P(['sep'], 'sep', 0, 45)] },
    { id: 'tobilloI', nombre: 'Pie', params: [RODILLA, P(['rod'], 'rod', -20, 40)] },
    { id: 'tobilloD', nombre: 'Pie', params: [RODILLA, P(['rod'], 'rod', -20, 40)] },
  ],
  el: [
    { id: 'codoI', nombre: 'Codo izq', params: [P(['izq', 0], 'izq[0]', -180, 180), P(['pi'], 'adelante', -90, 150)] },
    { id: 'manoI', nombre: 'Mano izq', params: [P(['izq', 1], 'izq[1]', -180, 180), P(['pfi'], 'adelante', -120, 150)] },
    { id: 'codoD', nombre: 'Codo der', params: [P(['der', 0], 'der[0]', -180, 180), P(['pd'], 'adelante', -90, 150)] },
    { id: 'manoD', nombre: 'Mano der', params: [P(['der', 1], 'der[1]', -180, 180), P(['pfd'], 'adelante', -120, 150)] },
    { id: 'cabeza', nombre: 'Cabeza', params: [P(['cab'], 'cab', -22, 22), P(['cabF'], 'asiente', -40, 50)] },
    { id: 'pecho', nombre: 'Torso', params: [P(['inc'], 'inc', -15, 34), P(['dobla'], 'dobla', -40, 90)] },
    { id: 'rodillaI', nombre: 'Rodilla', params: [CADERA, P(['sep'], 'sep', 0, 45)] },
    { id: 'rodillaD', nombre: 'Rodilla', params: [CADERA, P(['sep'], 'sep', 0, 45)] },
    { id: 'tobilloI', nombre: 'Pie', params: [RODILLA] },
    { id: 'tobilloD', nombre: 'Pie', params: [RODILLA] },
    { id: 'penePunta', nombre: 'Pene', params: [P(['pene'], 'pene', -30, 140), P(['peneLado'], 'lado', -70, 70)] },
  ],
};

/** La perilla ⟳: gira todo el cuerpo (ladear) llevando la cabeza hacia donde arrastras, alrededor de la pelvis. */
const GIRAR: Manija = { id: 'cabeza', nombre: 'Girar todo', params: [P(['ladear'], 'ladear', -180, 180)] };

/** Las articulaciones que solo se dibujan como referencia (no se agarran). */
const FIJAS: Articulacion[] = ['hombroI', 'hombroD', 'caderaI', 'caderaD', 'pelvis'];
const HUESOS: [Articulacion, Articulacion][] = [
  ['hombroI', 'codoI'], ['codoI', 'manoI'], ['hombroD', 'codoD'], ['codoD', 'manoD'],
  ['caderaI', 'rodillaI'], ['rodillaI', 'tobilloI'], ['caderaD', 'rodillaD'], ['rodillaD', 'tobilloD'],
  ['pecho', 'cabeza'], ['pecho', 'pelvis'], ['hombroI', 'hombroD'], ['caderaI', 'caderaD'],
];

const crudo = (o: unknown, r: Ruta): unknown => r.reduce<unknown>((x, k) => (x as Record<string | number, unknown>)?.[k], o);
/** El valor de un parámetro en la pose (o el que sale solo, si la pose no lo trae). */
const valorDe = (o: Pose | PoseChico, pa: Parametro, quien: Quien): number => {
  const v = crudo(o, pa.ruta);
  return typeof v === 'number' ? v : pa.def ? Math.round(pa.def(o, quien)) : 0;
};
function poner<T>(o: T, r: Ruta, v: number): T {
  const copia = JSON.parse(JSON.stringify(o)) as T;
  let x = copia as unknown as Record<string | number, unknown>;
  for (const k of r.slice(0, -1)) x = x[k] as Record<string | number, unknown>;
  x[r[r.length - 1]] = Math.round(v);
  return copia;
}

export function puntosDe(quien: Quien, pose: Pose | PoseChico, giro: number, elev: number, apoyo = 0) {
  return quien === 'ella'
    ? articulaciones3D(ELLA_3D, { ...poseDeElla(pose as Pose), apoyo }, giro, elev)
    : articulaciones3D(hombre3D(LOOK_EL), poseDeEl(pose as PoseChico), giro, elev);
}

/**
 * Busca los valores de `m.params` que dejan la articulación lo más cerca posible de `objetivo`
 * (Gauss-Newton amortiguado con derivadas numéricas; parte de los valores de ahora).
 */
function resolver<T extends Pose | PoseChico>(quien: Quien, pose: T, m: Manija, objetivo: [number, number], giro: number, elev: number, apoyo: number): T {
  const f = (p: T) => puntosDe(quien, p, giro, elev, apoyo)[m.id];
  const err = (p: T) => {
    const [x, y] = f(p);
    return (x - objetivo[0]) ** 2 + (y - objetivo[1]) ** 2;
  };
  const conValores = (vals: number[]): T => {
    let p = pose;
    m.params.forEach((pa, i) => {
      p = poner(p, pa.ruta, Math.max(pa.min, Math.min(pa.max, vals[i])));
    });
    return p;
  };
  let vals = m.params.map((pa) => valorDe(pose, pa, quien));
  let actual = conValores(vals);
  let e = err(actual);
  let lambda = 0.01;
  for (let it = 0; it < 30 && e > 0.25; it++) {
    const [x0, y0] = f(actual);
    const r = [objetivo[0] - x0, objetivo[1] - y0];
    // Jacobiano numérico (puntos por grado)
    const J = m.params.map((_, i) => {
      const h = 0.5;
      const v2 = [...vals];
      v2[i] += h;
      const [x1, y1] = f(conValores(v2));
      return [(x1 - x0) / h, (y1 - y0) / h];
    });
    let paso: number[];
    if (J.length === 1) {
      const [a, b] = J[0];
      paso = [(a * r[0] + b * r[1]) / (a * a + b * b + lambda)];
    } else {
      const [[a, b], [c, d]] = J;
      const m11 = a * a + b * b + lambda, m12 = a * c + b * d, m22 = c * c + d * d + lambda;
      const g1 = a * r[0] + b * r[1], g2 = c * r[0] + d * r[1];
      const det = m11 * m22 - m12 * m12 || 1e-9;
      paso = [(m22 * g1 - m12 * g2) / det, (m11 * g2 - m12 * g1) / det];
    }
    // no más de 25° por iteración, para que no salte al otro lado
    paso = paso.map((s) => Math.max(-25, Math.min(25, s)));
    const nuevos = vals.map((x, i) => x + paso[i]);
    const candidato = conValores(nuevos);
    const e2 = err(candidato);
    if (e2 < e) {
      vals = nuevos;
      actual = candidato;
      e = e2;
      lambda = Math.max(0.001, lambda / 3);
    } else {
      lambda *= 5;
    }
  }
  return actual;
}

export function Manijas<T extends Pose | PoseChico>({
  quien,
  pose,
  giro,
  elev = 5,
  apoyo = 0,
  onCambio,
  onEmpieza,
  desnudo = false,
}: {
  quien: Quien;
  pose: T;
  giro: number;
  elev?: number;
  apoyo?: number;
  onCambio: (p: T) => void;
  /** avisa cuando agarras una (por ejemplo, para pausar la animación) */
  onEmpieza?: () => void;
  /** él sin ropa: se puede mover el pene */
  desnudo?: boolean;
}) {
  const grupo = useRef<SVGGElement>(null);
  const [agarrada, setAgarradaEstado] = useState<{ m: Manija; puntero: number } | null>(null);
  // También en refs: el primer movimiento puede llegar antes de que React vuelva a dibujar.
  const agarradaRef = useRef<{ m: Manija; puntero: number } | null>(null);
  const setAgarrada = (v: { m: Manija; puntero: number } | null) => {
    agarradaRef.current = v;
    setAgarradaEstado(v);
  };
  const ultimo = useRef({ pose, giro, elev, apoyo, onCambio });
  ultimo.current = { pose, giro, elev, apoyo, onCambio };
  const [encima, setEncima] = useState<Articulacion | null>(null);
  const pts = puntosDe(quien, pose, giro, elev, apoyo);

  /** Del puntero (pantalla) al marco del cuerpo, pasando por todas las transformaciones del `<g>`. */
  const aLocal = (e: ReactPointerEvent): [number, number] | null => {
    const g = grupo.current;
    const svg = g?.ownerSVGElement;
    const ctm = g?.getScreenCTM();
    if (!g || !svg || !ctm) return null;
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const q = p.matrixTransform(ctm.inverse());
    return [q.x, q.y];
  };

  const mover = (e: ReactPointerEvent) => {
    const a = agarradaRef.current;
    if (!a || e.pointerId !== a.puntero) return;
    const obj = aLocal(e);
    if (!obj) return;
    const u = ultimo.current;
    let meta = obj;
    if (a.m === GIRAR) {
      // la cabeza va a la misma distancia de la pelvis, en la dirección del puntero
      const q = puntosDe(quien, u.pose, u.giro, u.elev, u.apoyo);
      const [px, py] = q.pelvis;
      const largo = Math.hypot(q.cabeza[0] - px, q.cabeza[1] - py) || 1;
      const dx = obj[0] - px, dy = obj[1] - py, dl = Math.hypot(dx, dy) || 1;
      meta = [px + (dx / dl) * largo, py + (dy / dl) * largo];
    }
    const nueva = resolver(quien, u.pose, a.m, meta, u.giro, u.elev, u.apoyo);
    // la siguiente vuelta parte de aquí aunque React todavía no haya redibujado
    ultimo.current = { ...u, pose: nueva };
    u.onCambio(nueva);
  };
  const soltar = (e: ReactPointerEvent) => {
    mover(e);
    setAgarrada(null);
  };

  const color = quien === 'ella' ? '#ff6fae' : '#6fc3ee';
  const lista = MANIJAS[quien].filter((m) => m.id !== 'penePunta' || desnudo);
  const girando = agarrada?.m === GIRAR;
  const activa = girando ? null : (agarrada?.m.id ?? encima);
  const info = girando ? GIRAR : activa ? lista.find((m) => m.id === activa) : undefined;
  // la perilla ⟳: por encima de la cabeza, sobre la línea pelvis → cabeza
  const [pvx, pvy] = pts.pelvis;
  const vx = pts.cabeza[0] - pvx, vy = pts.cabeza[1] - pvy, vl = Math.hypot(vx, vy) || 1;
  const dist = Math.max(vl * 1.3, 150);
  const perilla: [number, number] = [pvx + (vx / vl) * dist, pvy + (vy / vl) * dist];
  const posInfo = girando ? perilla : info ? pts[info.id] : null;

  return (
    <g ref={grupo} className={styles.manijas} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={() => setAgarrada(null)}>
      {HUESOS.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={color} strokeOpacity="0.35" strokeWidth="1.6" />
      ))}
      {FIJAS.map((id) => (
        <circle key={id} cx={pts[id][0]} cy={pts[id][1]} r="2.6" fill={color} fillOpacity="0.45" />
      ))}
      {quien === 'el' && desnudo && <line x1={pts.peneRaiz[0]} y1={pts.peneRaiz[1]} x2={pts.penePunta[0]} y2={pts.penePunta[1]} stroke={color} strokeOpacity="0.5" strokeWidth="1.6" />}
      {/* perilla para girar todo el cuerpo */}
      <g>
        <line x1={pvx} y1={pvy} x2={perilla[0]} y2={perilla[1]} stroke={color} strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="4 3" pointerEvents="none" />
        <circle
          cx={perilla[0]}
          cy={perilla[1]}
          r="14"
          fill="transparent"
          className={styles.manijaToque}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            grupo.current?.setPointerCapture?.(e.pointerId);
            onEmpieza?.();
            setAgarrada({ m: GIRAR, puntero: e.pointerId });
          }}
        />
        <circle cx={perilla[0]} cy={perilla[1]} r={girando ? 9 : 7.5} fill={girando ? color : '#1a1020'} stroke={color} strokeWidth="2.2" pointerEvents="none" />
        <text x={perilla[0]} y={perilla[1] + 4} textAnchor="middle" fontSize="11" fill={girando ? '#1a1020' : color} pointerEvents="none">
          ⟳
        </text>
      </g>
      {lista.map((m) => {
        const [x, y] = pts[m.id];
        const on = activa === m.id;
        return (
          <g key={m.id}>
            {/* área grande e invisible para agarrarla fácil con el dedo */}
            <circle
              cx={x}
              cy={y}
              r="13"
              fill="transparent"
              className={styles.manijaToque}
              onPointerEnter={() => setEncima(m.id)}
              onPointerLeave={() => setEncima((x2) => (x2 === m.id ? null : x2))}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                grupo.current?.setPointerCapture?.(e.pointerId);
                onEmpieza?.();
                setAgarrada({ m, puntero: e.pointerId });
              }}
            />
            <circle cx={x} cy={y} r={on ? 7 : 5} fill={on ? color : '#fff'} fillOpacity={on ? 0.95 : 0.85} stroke={color} strokeWidth="2.2" pointerEvents="none" />
          </g>
        );
      })}
      {info && posInfo && (
        <g pointerEvents="none">
          <rect x={posInfo[0] + 9} y={posInfo[1] - 22} width={Math.max(58, 8 + 5.6 * (info.nombre.length + info.params.map((p) => `${p.nombre} ${valorDe(pose, p, quien)}°`).join(' · ').length))} height="17" rx="5" fill="#1a1020" fillOpacity="0.88" stroke={color} />
          <text x={posInfo[0] + 15} y={posInfo[1] - 10} fontSize="10" fill="#fff" fontFamily="system-ui, sans-serif">
            {info.nombre}: {info.params.map((p) => `${p.nombre} ${valorDe(pose, p, quien)}°`).join(' · ')}
          </text>
        </g>
      )}
    </g>
  );
}
