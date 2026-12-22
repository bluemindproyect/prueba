import type { Movimiento, PoseFuera } from './contrato';
import { JUNTAS, POSE_PARADA } from './cuerpo-fuera';
import { entre } from './matematicas';

/**
 * Reproduce un movimiento: dada la hora, dice la pose.
 *
 * Entre cuadro y cuadro usa una curva que pasa por todos sin frenarse a la mitad ni pasarse de lo
 * escrito (cúbica monótona), así un paso se ve continuo y una pose sostenida de verdad se queda quieta.
 */

interface Pista { t: Float64Array; v: Float64Array; m: Float64Array }
type Pistas = { junta: keyof PoseFuera; pista: Pista | null; fijo: number }[];

const guardadas = new WeakMap<Movimiento, Pistas>();

function pistaDe(ts: number[], vs: number[], bucle: boolean): Pista {
  const n = ts.length, d: number[] = [], m = new Float64Array(n);
  for (let i = 0; i < n - 1; i++) d.push((vs[i + 1] - vs[i]) / Math.max(1e-6, ts[i + 1] - ts[i]));
  const pendiente = (a: number, b: number, ha: number, hb: number): number => {
    if (a * b <= 0) return 0;
    const p = (a * hb + b * ha) / (ha + hb), tope = 3 * Math.min(Math.abs(a), Math.abs(b));
    return Math.sign(p) * Math.min(Math.abs(p), tope);
  };
  for (let i = 1; i < n - 1; i++) m[i] = pendiente(d[i - 1], d[i], ts[i] - ts[i - 1], ts[i + 1] - ts[i]);
  // al dar la vuelta, el final empata con el principio; lo que se hace una vez arranca y termina quieto
  if (bucle && n > 1) m[0] = m[n - 1] = pendiente(d[n - 2], d[0], ts[n - 1] - ts[n - 2], ts[1] - ts[0]);
  return { t: Float64Array.from(ts), v: Float64Array.from(vs), m };
}

function pistasDe(mov: Movimiento): Pistas {
  const ya = guardadas.get(mov);
  if (ya) return ya;
  const cuadros = [...mov.cuadros].sort((a, b) => a.t - b.t);
  const lista = JUNTAS.map((junta) => {
    const ts = cuadros.map((c) => c.t), vs = cuadros.map((c) => c.pose[junta] ?? POSE_PARADA[junta]);
    if (!ts.length) return { junta, pista: null, fijo: POSE_PARADA[junta] };
    if (mov.bucle) {
      // se cierra la vuelta: el cuadro 0 se repite en 1 (y al revés)
      if (ts[0] > 0) { const k = ts[ts.length - 1] < 1 ? vs[vs.length - 1] + ((vs[0] - vs[vs.length - 1]) * (1 - ts[ts.length - 1])) / (1 - ts[ts.length - 1] + ts[0]) : vs[vs.length - 1]; ts.unshift(0); vs.unshift(k); }
      if (ts[ts.length - 1] < 1) { ts.push(1); vs.push(vs[0]); } else vs[vs.length - 1] = vs[0];
    } else {
      if (ts[0] > 0) { ts.unshift(0); vs.unshift(vs[0]); }
      if (ts[ts.length - 1] < 1) { ts.push(1); vs.push(vs[vs.length - 1]); }
    }
    return { junta, pista: vs.some((v) => v !== vs[0]) ? pistaDe(ts, vs, mov.bucle) : null, fijo: vs[0] };
  });
  guardadas.set(mov, lista);
  return lista;
}

/** Pose del movimiento a los `ms` de haber empezado. `termino` solo es true en los que se hacen una vez. */
export function poseEn(mov: Movimiento, ms: number): { pose: PoseFuera; termino: boolean } {
  const vuelta = ms / Math.max(1, mov.dura), t = mov.bucle ? ((vuelta % 1) + 1) % 1 : entre(vuelta, 0, 1);
  const pose: PoseFuera = { ...POSE_PARADA };
  for (const { junta, pista, fijo } of pistasDe(mov)) {
    if (!pista) { pose[junta] = fijo; continue; }
    let i = 0;
    while (i < pista.t.length - 2 && t >= pista.t[i + 1]) i++;
    const h = Math.max(1e-6, pista.t[i + 1] - pista.t[i]), u = entre((t - pista.t[i]) / h, 0, 1), u2 = u * u, u3 = u2 * u;
    pose[junta] = (2 * u3 - 3 * u2 + 1) * pista.v[i] + (u3 - 2 * u2 + u) * h * pista.m[i] + (3 * u2 - 2 * u3) * pista.v[i + 1] + (u3 - u2) * h * pista.m[i + 1];
  }
  return { pose, termino: !mov.bucle && vuelta >= 1 };
}

/** Pasa de una pose a otra: t = 0 da `a`, t = 1 da `b`. */
export function mezclarPoses(a: PoseFuera, b: PoseFuera, t: number): PoseFuera {
  const k = entre(t, 0, 1), s = k * k * (3 - 2 * k), r: PoseFuera = { ...a };
  for (const j of JUNTAS) r[j] = a[j] + (b[j] - a[j]) * s;
  return r;
}

/**
 * Cuando dos se abrazan o se besan y uno es más alto, el alto dobla un poco las rodillas y el bajo se
 * para de puntas. `mov` es el de quien da y `ms` lo que lleva; en los movimientos de lejos no cambia nada.
 */
export function emparejarAlturas(mov: Movimiento, ms: number, da: { pose: PoseFuera; estatura: number }, recibe: { pose: PoseFuera; estatura: number }): [PoseFuera, PoseFuera] {
  const dif = entre(da.estatura - recibe.estatura, -0.2, 0.2);
  if (!mov.pareja || mov.pareja.distancia > 0.6 || Math.abs(dif) < 0.02) return [da.pose, recibe.pose];
  const t = entre(ms / Math.max(1, mov.dura), 0, 1), sube = entre((t - 0.1) / 0.2, 0, 1), baja = entre((0.96 - t) / 0.2, 0, 1);
  const k = (mov.bucle ? 1 : Math.min(sube * sube * (3 - 2 * sube), baja * baja * (3 - 2 * baja))) * (Math.abs(dif) / 0.12);
  const alto = (p: PoseFuera): PoseFuera => ({ ...p, cadera: p.cadera + 14 * k, rodilla: p.rodilla + 28 * k, pie: p.pie - 14 * k });
  const bajo = (p: PoseFuera): PoseFuera => ({ ...p, pie: p.pie + 28 * k });
  return dif > 0 ? [alto(da.pose), bajo(recibe.pose)] : [bajo(da.pose), alto(recibe.pose)];
}
