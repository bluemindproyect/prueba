import { AMANTE, CALENDARIO, DOS, DOS_OPCIONES, PETICIONES, AMANTE_OPCIONES } from '../datos/textos-salidas';
import type { Estado } from './reacciones-del-mundo';
import { lugarPorId, lugares, personas, tramosDe } from './reacciones-del-mundo';
import { zonaDeId } from './rutina-efectiva';
import { encolar } from './cola-de-eventos';
import { verActo } from './contactos';
import { sembrarRumor } from './rumores';
import { falsificar, registrar } from './tablero';
import { acumular, ahora, ajustar, anotar, clamp, nuevoId, ponerSituacion } from './sistemas-estado';
import type { Amante, PlanCal, Rng } from './sistemas-estado';

/**
 * El calendario. Compartido: lo ve él y le justifica dónde vas a estar (si pasa por ahí y no
 * estás, se contradice). Privado: quedas con alguien en un lugar y a una hora; si llegas en la
 * ventana, ya está ahí (y dice que sí más fácil, +25).
 * Validación: el lugar existe, la persona está libre, no choca con otro plan. Si choca con la
 * rutina de él se marca en rojo y, si lo cumples, +6 de sospecha.
 * Dos a la vez: dos planes en la misma franja (−8 de conformidad al que dejas) o en el mismo
 * lugar (se ven: cruce de prioridad 90, −15 a los dos). La conformidad se recupera 3 por día.
 */

export interface NuevoPlan {
  tipo: 'compartido' | 'privado';
  titulo: string;
  con: string | null;
  lugar: string;
  de: number;
  a: number;
}

const vivos = (e: Estado): PlanCal[] => e.planes.filter((p) => p.estado === 'pendiente' || p.estado === 'abierto');
const traslapa = (a: { de: number; a: number }, b: { de: number; a: number }): boolean => a.de < b.a && b.de < a.a;

/** ¿Choca con la rutina de él? (él estará en la misma zona en esa ventana) */
export function chocaConRutina(e: Estado, lugar: string, de: number, a: number): boolean {
  const z = zonaDeId(lugar);
  return tramosDe(e).some((t) => traslapa(t, { de, a }) && zonaDeId(t.lugar) === z);
}

/** Con qué choca un plan. */
export function choqueDe(e: Estado, n: NuevoPlan, sin?: string): PlanCal['choque'] {
  const otros = vivos(e).filter((p) => p.id !== sin && traslapa(p, n));
  if (otros.some((p) => p.lugar === n.lugar && p.con !== n.con)) return 'lugar';
  if (otros.some((p) => p.lugar !== n.lugar)) return 'franja';
  if (chocaConRutina(e, n.lugar, n.de, n.a)) return 'rutina';
  return null;
}

/** ¿Está libre esa persona a esa hora? (su rutina no la tiene en otro lado y no está en otro plan) */
export function libre(e: Estado, persona: string, de: number, a: number): boolean {
  const p = personas(e.ciclo).find((x) => x.id === persona);
  if (!p || e.muertos.includes(persona)) return false;
  if (vivos(e).some((x) => x.con === persona && traslapa(x, { de, a }))) return false;
  // Su rutina: si a esa hora está en un lugar fijo (no su casa), no puede.
  const enMedio = ((de + a) / 2) % 1440;
  const tr = p.rutina.find((t) => enMedio >= t.de && enMedio < t.a);
  return !tr || tr.lugar.endsWith('-dormitorio');
}

/** Apuntar un plan. Devuelve el estado y, si no se pudo, por qué. */
export function crearPlan(e: Estado, n: NuevoPlan): [Estado, string | null] {
  const existe = [...lugares(e.ciclo)].some((l) => l.id === n.lugar);
  if (!existe) return [e, CALENDARIO.sinLugar];
  if (n.a <= n.de) return [e, CALENDARIO.sinLugar];
  if (n.tipo === 'privado' && n.con && !libre(e, n.con, n.de, n.a)) {
    const nombre = personas(e.ciclo).find((p) => p.id === n.con)?.nombre ?? '';
    return [e, CALENDARIO.noLibre.replaceAll('{p}', nombre)];
  }
  const choque = n.tipo === 'privado' ? choqueDe(e, n) : null;
  const [s0, id] = nuevoId(e, 'plan');
  const plan: PlanCal = { id, ...n, estado: 'pendiente', choque, fuiste: false, reclamo: null };
  let s: Estado = { ...s0, planes: [...s0.planes, plan].slice(-40) };
  if (n.tipo === 'compartido') s = { ...s, compromisos: [...s.compromisos, { id: `c${id}`, texto: n.titulo, hora: n.de, lugar: n.lugar, tipo: 'estoy', revisado: false }] };
  let nota: string = CALENDARIO.creado;
  if (choque === 'rutina') nota += ` ${CALENDARIO.choqueRutina.replaceAll('{n}', e.nombre)}`;
  if (choque === 'franja') nota += ` ${CALENDARIO.choqueFranja}`;
  if (choque === 'lugar') nota += ` ${CALENDARIO.choqueLugar}`;
  return [anotar(s, nota), null];
}

export const cancelarPlan = (e: Estado, id: string): Estado => ({
  ...e,
  planes: e.planes.map((p) => (p.id === id && (p.estado === 'pendiente' || p.estado === 'abierto') ? { ...p, estado: 'cancelado' } : p)),
  instanciadas: e.instanciadas.filter((i) => i.plan !== id),
  compromisos: e.compromisos.filter((c) => c.id !== `c${id}`),
});

/* ---------- el otro quiere más ---------- */

const amanteFresco = (e: Estado): Amante => ({ conformidad: 60, nivel: 0, pide: null, proxima: ahora(e) + 2 * 1440, ultimatum: null, cortado: false, promesa: null, dia: e.dia });
export const amante = (e: Estado, id: string): Amante => e.amantes[id] ?? amanteFresco(e);
const ponerAmante = (e: Estado, id: string, f: (a: Amante) => Amante): Estado => ({ ...e, amantes: { ...e.amantes, [id]: f(amante(e, id)) } });
export const conformar = (e: Estado, id: string, k: number): Estado => ponerAmante(e, id, (a) => ({ ...a, conformidad: clamp(a.conformidad + k) }));

/** Estuviste con él: su conformidad sube y se apunta el día. */
export const alEstarCon = (e: Estado, id: string): Estado => ponerAmante(e, id, (a) => ({ ...a, conformidad: clamp(a.conformidad + 6), dia: e.dia }));

/** Paso 2: los planes (abren, instancian, se cumplen o fallan), compromisos y el otro quiere más. */
export function pasoPlanes(e: Estado, rng: Rng = Math.random): Estado {
  const t = ahora(e);
  let s: Estado = { ...e, instanciadas: e.instanciadas.filter((i) => i.hasta > t) };
  for (const p0 of e.planes) {
    const p = s.planes.find((x) => x.id === p0.id);
    if (!p) continue;
    if (p.estado === 'pendiente' && t >= p.de) {
      s = { ...s, planes: s.planes.map((x) => (x.id === p.id ? { ...x, estado: 'abierto' } : x)) };
      if (p.tipo === 'privado' && p.con) {
        // Ya está ahí cuando llegues. Si otro plan lo tiene en el mismo lugar: se ven.
        const otro = s.instanciadas.find((i) => i.lugar === p.lugar && i.plan && i.persona !== p.con);
        s = { ...s, instanciadas: [...s.instanciadas.filter((i) => i.persona !== p.con), { persona: p.con, lugar: p.lugar, hasta: p.a, plan: p.id, oculto: false }] };
        if (otro) s = encolar(s, 'cruce', t, p.lugar, { a: otro.persona, b: p.con });
      }
    }
    const q = s.planes.find((x) => x.id === p.id);
    if (!q || q.estado !== 'abierto') continue;
    if (!q.fuiste && s.lugar === q.lugar) s = { ...s, planes: s.planes.map((x) => (x.id === q.id ? { ...x, fuiste: true } : x)) };
    // Compartido: si él pasa por ahí y no estás, se contradice.
    if (q.tipo === 'compartido' && s.lugar !== q.lugar && zonaDeId(lugarDeEl(s)) === zonaDeId(q.lugar) && !s.compromisos.find((c) => c.id === `c${q.id}`)?.revisado) {
      s = { ...s, compromisos: s.compromisos.map((c) => (c.id === `c${q.id}` ? { ...c, revisado: true } : c)) };
      s = acumular(s, { sospecha: 6 });
      s = registrar(s, { tipo: 'hora', lugar: q.lugar, hora: t, texto: `Dijiste «${q.titulo}» y no estabas` });
      s = anotar(s, CALENDARIO.contradicho.replaceAll('{n}', s.nombre));
    }
    if (t >= q.a) s = cerrarPlan(s, q.id);
  }
  return pasoAmantes(s, rng);
}

const lugarDeEl = (e: Estado): string => {
  const t = ahora(e);
  return tramosDe(e).find((x) => t >= x.de && t < x.a)?.lugar ?? 'casa-habitacion';
};

function cerrarPlan(e: Estado, id: string): Estado {
  const p = e.planes.find((x) => x.id === id);
  if (!p) return e;
  const t = ahora(e);
  let s = e;
  if (p.tipo === 'compartido') {
    const contradicho = s.compromisos.find((c) => c.id === `c${p.id}`)?.revisado;
    s = { ...s, planes: s.planes.map((x) => (x.id === id ? { ...x, estado: 'cumplido' } : x)), compromisos: s.compromisos.filter((c) => c.id !== `c${p.id}`) };
    // Si no se contradijo, le queda como coartada (ficha falsa en su tablero).
    if (!contradicho && !p.fuiste) s = falsificar(s, p.lugar, p.de, `Tu plan «${p.titulo}»`);
    return s;
  }
  const nombre = personas(s.ciclo).find((x) => x.id === p.con)?.nombre ?? '';
  if (p.fuiste) {
    s = { ...s, planes: s.planes.map((x) => (x.id === id ? { ...x, estado: 'cumplido' } : x)) };
    if (p.con) s = conformar({ ...s, interes: { ...s.interes, [p.con]: Math.min(130, (s.interes[p.con] ?? 0) + 8) } }, p.con, 10);
    if (p.choque === 'rutina') s = acumular(s, { sospecha: 6 });
    return anotar(s, CALENDARIO.cumplido.replaceAll('{p}', nombre));
  }
  s = { ...s, planes: s.planes.map((x) => (x.id === id ? { ...x, estado: 'fallado', reclamo: t + 120 } : x)) };
  if (p.con) {
    s = conformar(s, p.con, p.choque === 'franja' ? -20 : -12);
    s = { ...s, contactos: s.contactos.map((c) => (c.persona === p.con ? { ...c, lealtad: clamp(c.lealtad - 5) } : c)) };
    s = encolar(s, 'mensaje', t + 120, null, { texto: AMANTE.reclamoPlan.replaceAll('{p}', nombre), de: p.con });
  }
  return anotar(s, CALENDARIO.fallado.replaceAll('{p}', nombre));
}

/** El cruce (prioridad 90): dos de tus planes en el mismo lugar y a la misma hora. */
export function situacionCruce(e: Estado, a: string, b: string): Estado {
  const na = personas(e.ciclo).find((x) => x.id === a)?.nombre ?? '';
  const nb = personas(e.ciclo).find((x) => x.id === b)?.nombre ?? '';
  let s = conformar(conformar(e, a, -15), b, -15);
  const o = (k: keyof typeof DOS_OPCIONES) => ({ id: k, texto: DOS_OPCIONES[k].texto, detalle: DOS_OPCIONES[k].detalle.replaceAll('{n}', e.nombre) });
  s = ponerSituacion(s, {
    tipo: 'cruceAmantes',
    titulo: DOS.conflicto,
    texto: DOS.cruce.replaceAll('{a}', na).replaceAll('{b}', nb),
    opciones: [o('amigos'), o('sacar'), o('esconder'), o('pelea'), o('elegir')],
    datos: { a, b },
    urgente: true,
  });
  return s;
}

/** Cómo resuelves el cruce. */
export function resolverCruce(e: Estado, op: keyof typeof DOS_OPCIONES, a: string, b: string, rng: Rng = Math.random): Estado {
  const nb = personas(e.ciclo).find((x) => x.id === b)?.nombre ?? '';
  let s = e;
  switch (op) {
    case 'amigos':
      s = { ...s, dicho: [...s.dicho, `Dijiste que ${nb} es tu amigo`].slice(-12) };
      return anotar(conformar(conformar(s, a, -5), b, -5), 'Los presentas como amigos. Los dos sonríen de lado.');
    case 'sacar':
      s = { ...s, instanciadas: s.instanciadas.filter((i) => i.persona !== b) };
      return anotar(conformar(s, b, -10), `${nb} se va ofendido.`);
    case 'esconder':
      s = { ...s, instanciadas: s.instanciadas.map((i) => (i.persona === b ? { ...i, oculto: true } : i)), interes: { ...s.interes, [b]: Math.min(130, (s.interes[b] ?? 0) + 5) } };
      return anotar(conformar(s, b, -8), `${nb} se esconde y escucha todo.`);
    case 'pelea':
      s = { ...s, bonoExcitacion: s.bonoExcitacion + 20 };
      return anotar(conformar(conformar(s, a, -10), b, -10), 'Se miden, se empujan, se dicen de todo. A ti se te calienta la piel.');
    case 'elegir':
    default: {
      s = ponerAmante(s, b, (x) => ({ ...x, cortado: true }));
      s = { ...s, instanciadas: s.instanciadas.filter((i) => i.persona !== b) };
      // El cortado puede ir a contárselo a él.
      if (rng() < 0.6) s = sembrarRumor(s, { actoId: `corte-${b}-${ahora(s)}`, acto: `${nb} dice que andas con otro`, con: a, lugar: s.lugar, hora: ahora(s), nodo: b });
      return anotar(s, `Eliges. ${nb} se va y no mira atrás.`);
    }
  }
}

/** Las peticiones del otro, su ultimátum y su recuperación diaria. */
function pasoAmantes(e: Estado, rng: Rng): Estado {
  const t = ahora(e);
  let s = e;
  for (const p of personas(e.ciclo)) {
    if ((s.veces[p.id] ?? 0) <= 0 || s.muertos.includes(p.id)) continue;
    if (!s.amantes[p.id]) s = { ...s, amantes: { ...s.amantes, [p.id]: amanteFresco(s) } };
    const a = amante(s, p.id);
    if (a.cortado) continue;
    const f = (x: string) => x.replaceAll('{p}', p.nombre).replaceAll('{n}', s.nombre);
    if (s.reloj === 0) {
      s = conformar(s, p.id, 3);
      if (a.nivel >= 4) s = acumular(anotar(s, f(AMANTE.manda)), { intriga: 3 });
    }
    if (a.promesa !== null && t > a.promesa) {
      s = anotar(ponerAmante(s, p.id, (x) => ({ ...x, promesa: null, conformidad: clamp(x.conformidad - 15) })), f(AMANTE.promesaRota));
    }
    const b = amante(s, p.id);
    if (b.ultimatum !== null && t > b.ultimatum) {
      // Se cansó: se va, y se va hablando.
      s = ponerAmante(s, p.id, (x) => ({ ...x, cortado: true, ultimatum: null }));
      s = sembrarRumor(s, { actoId: `seva-${p.id}-${t}`, acto: `${p.nombre} cuenta lo que tuvo contigo`, con: p.id, lugar: `${p.id}-dormitorio`, hora: t, nodo: p.rol === 'hermano' || p.rol === 'amigo' ? p.rol : 'amigo' });
      s = anotar(acumular(s, { quiebre: 2 }), f(AMANTE.seVa));
      continue;
    }
    if (b.conformidad < 15 && b.ultimatum === null) {
      s = anotar(ponerAmante(s, p.id, (x) => ({ ...x, ultimatum: t + 2 * 1440 })), f(AMANTE.ultimatum));
    } else if (b.conformidad < 30 && rng() < 0.002) s = anotar(s, f(AMANTE.cortante));
    if (b.pide === null && t >= b.proxima && b.nivel < PETICIONES.length && !s.situacion) {
      s = ponerAmante(s, p.id, (x) => ({ ...x, pide: x.nivel }));
      const pet = PETICIONES[b.nivel];
      const o = (k: keyof typeof AMANTE_OPCIONES) => ({ id: k, texto: AMANTE_OPCIONES[k].texto, detalle: AMANTE_OPCIONES[k].detalle });
      s = ponerSituacion(s, { tipo: 'amante', titulo: `💬 ${p.nombre} quiere más`, texto: `${f(pet.texto)} (${pet.costo})`, opciones: [o('migaja'), o('prometer'), o('cumplir'), o('ignorar'), o('cortar')], datos: { persona: p.id } });
    }
  }
  return s;
}

/** Contestar a lo que pide el otro. */
export function responderAmante(e: Estado, persona: string, op: keyof typeof AMANTE_OPCIONES, rng: Rng = Math.random): Estado {
  const p = personas(e.ciclo).find((x) => x.id === persona);
  if (!p) return e;
  const t = ahora(e);
  const a = amante(e, persona);
  const f = (x: string) => x.replaceAll('{p}', p.nombre).replaceAll('{n}', e.nombre);
  let s = ponerAmante(e, persona, (x) => ({ ...x, pide: null }));
  switch (op) {
    case 'migaja':
      return ponerAmante(s, persona, (x) => ({ ...x, conformidad: clamp(x.conformidad + 5), proxima: t + 12 * 60 }));
    case 'prometer':
      return ponerAmante(s, persona, (x) => ({ ...x, conformidad: clamp(x.conformidad + 10), promesa: t + 3 * 1440, proxima: t + 2 * 1440 }));
    case 'cumplir': {
      const nivel = a.pide ?? a.nivel;
      s = ponerAmante(s, persona, (x) => ({ ...x, nivel: x.nivel + 1, conformidad: clamp(x.conformidad + 20), ultimatum: null, promesa: null, proxima: t + 2 * 1440 }));
      if (nivel === 2) s = { ...s, rastros: { ...s.rastros, sabanas: true } };
      if (nivel === 3) s = verActo(s, { quien: null, nombre: 'Una vecina', acto: `Te vio de la mano con ${p.nombre} en la calle`, con: persona, lugar: 'fuera-calle' }, rng);
      if (nivel === 4) {
        s = ajustar(s, { sospecha: 20, quiebre: 6 });
        s = registrar(s, { tipo: 'cruce', lugar: s.lugar, hora: t, texto: `Conoció a ${p.nombre}`, persona });
        s = anotar(s, f(AMANTE.conoce));
      }
      return s;
    }
    case 'ignorar':
      return ponerAmante({ ...s, interes: { ...s.interes, [persona]: Math.max(0, (s.interes[persona] ?? 0) - 10) } }, persona, (x) => ({ ...x, conformidad: clamp(x.conformidad - 10), proxima: t + 1440 }));
    case 'cortar':
    default:
      return anotar(ponerAmante(s, persona, (x) => ({ ...x, cortado: true })), f(AMANTE.cortado));
  }
}

/** Para el calendario: sus salidas (lo gris) de hoy y mañana. */
export function salidasDeEl(e: Estado): { de: number; a: number; lugar: string; hace: string }[] {
  return tramosDe(e)
    .filter((t) => zonaDeId(t.lugar) !== 'casa')
    .map((t) => ({ de: t.de, a: t.a, lugar: lugarPorId(e.ciclo, t.lugar).nombre, hace: t.hace }));
}

/** Lugares que se pueden poner en un plan. */
export const lugaresDePlan = (e: Estado): { id: string; nombre: string }[] => lugares(e.ciclo).map((l) => ({ id: l.id, nombre: l.nombre }));

/** Gente con la que se puede quedar (la que conoces y está viva). */
export const genteDePlan = (e: Estado): { id: string; nombre: string; libre: (de: number, a: number) => boolean }[] =>
  personas(e.ciclo)
    .filter((p) => !e.muertos.includes(p.id) && ((e.interes[p.id] ?? 0) > 0 || (e.veces[p.id] ?? 0) > 0))
    .map((p) => ({ id: p.id, nombre: p.nombre, libre: (de: number, a: number) => libre(e, p.id, de, a) }));
