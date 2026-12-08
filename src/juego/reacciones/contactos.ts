import { ECONOMIA } from '../ajustes/ajustes';
import { circuloDe, TU_GENTE } from '../datos/datos-lugares-personas-y-tiempos';
import type { Persona } from '../datos/datos-lugares-personas-y-tiempos';
import { AMIGA, BIO_CONOCIDO, BIO_ROOMMATE, BIO_TESTIGO, FRASE_DEMANDA, MENTIRAS_CONTACTO, NOMBRES_ROOMMATES, RESPUESTAS_CONTACTO, SICARIO } from '../datos/textos-telefono-contactos-caso';
import type { Estado } from './reacciones-del-mundo';
import { avanzar, elCerca, personas } from './reacciones-del-mundo';
import { encolar } from './cola-de-eventos';
import { matarNodo, sembrarRumor, soltarRumores } from './rumores';
import { guardarFoto } from './telefono';
import { escribirDe } from './chats';
import { CONTESTA } from '../datos/textos-mensajes-hud';
import { morirContacto, morirEl } from './finales';
import { ahora, ajustar, anotar, azar, clamp, contar, nuevoId } from './sistemas-estado';
import type { Contacto, Fuente, Rng, TipoDemanda } from './sistemas-estado';

/**
 * La lista de contactos: tu gente, la de él, los testigos, los roommates del otro y el sicario.
 * Un testigo arranca con lealtad 100 y un temporizador; la lealtad baja con el tiempo y en 0 se
 * abre el candado: habla (evento testigo, prioridad 60) y su chisme sale hacia él.
 * Cumplir lo que pide sube la lealtad y el tiempo, pero la siguiente demanda es más grande.
 */

const PACIENCIA = 240;
const DEMANDAS: readonly TipoDemanda[] = ['foto', 'favor', 'dinero', 'beso', 'noche'];

const LEALTAD_ROL: Record<string, number> = { hermano: 50, amigo: 40, companero: 60, tuamigo: 85, ex: 60 };
const FLECHAS_ROL: Record<string, string[]> = { tuamigo: ['amiga'], ex: ['amigo'] };

const base = (id: string, nombre: string, tipo: Contacto['tipo'], persona: string | null, bio: string, piel: string, pelo: string): Contacto => ({
  id,
  nombre,
  tipo,
  persona,
  bio,
  vio: null,
  lealtad: 50,
  vence: null,
  total: PACIENCIA,
  demanda: null,
  liston: 1,
  historial: [],
  archivado: false,
  candado: false,
  muerto: false,
  congelado: false,
  aporteQuiebre: 0,
  favorDebe: 0,
  flechas: [],
  piel,
  pelo,
});

const meterContacto = (e: Estado, c: Contacto): Estado => ({ ...e, contactos: [...e.contactos, c] });
export const contacto = (e: Estado, id: string): Contacto | undefined => e.contactos.find((x) => x.id === id);
const cambiar = (e: Estado, id: string, f: (c: Contacto) => Contacto): Estado => ({ ...e, contactos: e.contactos.map((c) => (c.id === id ? f(c) : c)) });

/** Persona del mundo detrás de un contacto. */
export const personaDe = (e: Estado, c: Contacto): Persona | undefined => (c.persona ? personas(e.ciclo).find((p) => p.id === c.persona) : undefined);

/** Tu amiga siempre está; los demás entran en cuanto los conoces (ya platicaste o estuviste con ellos). */
export function asegurarConocidos(e: Estado): Estado {
  let s = e;
  if (!contacto(s, AMIGA.id)) s = meterContacto(s, { ...base(AMIGA.id, AMIGA.nombre, 'conocido', null, AMIGA.bio, AMIGA.piel, AMIGA.pelo), lealtad: 80, flechas: ['tuamigo'] });
  for (const p of [...circuloDe(s.ciclo), ...TU_GENTE]) {
    if (contacto(s, p.id)) continue;
    if ((s.interes[p.id] ?? 0) <= 0 && (s.veces[p.id] ?? 0) <= 0) continue;
    const bio = (BIO_CONOCIDO[p.rol] ?? p.pista).replaceAll('{n}', s.nombre);
    s = meterContacto(s, { ...base(p.id, p.nombre, (s.veces[p.id] ?? 0) > 0 ? 'amante' : 'conocido', p.id, bio, p.look.piel, p.look.pelo), lealtad: LEALTAD_ROL[p.rol] ?? 50, flechas: FLECHAS_ROL[p.rol] ?? [] });
  }
  // Quien ya estuvo contigo pasa a amante.
  return { ...s, contactos: s.contactos.map((c) => (c.tipo === 'conocido' && c.persona && (s.veces[c.persona] ?? 0) > 0 ? { ...c, tipo: 'amante' } : c)) };
}

/** Te vieron: el que vio entra (o se actualiza) como testigo y su chisme queda guardado. */
export function verActo(e: Estado, v: { quien: string | null; nombre?: string; acto: string; con: string; lugar: string }, rng: Rng = Math.random): Estado {
  const t = ahora(e);
  const [s0, actoId] = nuevoId(e, 'acto');
  let s = s0;
  const p = v.quien ? personas(s.ciclo).find((x) => x.id === v.quien) : undefined;
  let id = v.quien && contacto(s, v.quien) ? v.quien : null;
  if (!id) {
    const [s1, nid] = v.quien ? [s, v.quien] : nuevoId(s, 'testigo');
    s = s1;
    id = nid;
    const zona = v.lugar.split('-')[0];
    const bio = BIO_TESTIGO[zona] ?? BIO_TESTIGO.otro;
    s = meterContacto(s, base(id, p?.nombre ?? v.nombre ?? 'Alguien', 'testigo', p?.id ?? null, bio, p?.look.piel ?? '#d9b08c', p?.look.pelo ?? '#2a1a12'));
  }
  const cid = id;
  // La escalera empieza siempre por la foto.
  const demanda = DEMANDAS[0];
  s = cambiar(s, cid, (c) =>
    c.tipo === 'roommate'
      ? { ...c, vio: { acto: v.acto, actoId, con: v.con, en: t, lugar: v.lugar } }
      : { ...c, vio: { acto: v.acto, actoId, con: v.con, en: t, lugar: v.lugar }, lealtad: 100, vence: t + PACIENCIA, total: PACIENCIA, demanda, candado: false, archivado: false, historial: [...c.historial, `Te vio: ${v.acto}`].slice(-12) },
  );
  const c = contacto(s, cid);
  // Los roommates no piden nada ni esperan: lo cuentan tal cual.
  return sembrarRumor(s, { actoId, acto: v.acto, con: v.con, lugar: v.lugar, hora: t, nodo: cid, detenido: c?.tipo !== 'roommate' });
}

/** Paso 7 (contactos): la paciencia de cada testigo y el plazo del sicario. */
export function pasoContactos(e: Estado): Estado {
  // Desde el primer minuto: tu amiga y R. ya están en la lista; los demás, en cuanto los conoces.
  let s = e.reloj % 10 === 0 || !contacto(e, AMIGA.id) ? asegurarConocidos(e) : e;
  // R. está desde el inicio: un número que te pasó alguien.
  if (!contacto(s, SICARIO.id)) s = asegurarSicario(s);
  const t = ahora(s);
  for (const c of s.contactos) {
    if (!c.vio || c.vence === null || c.candado || c.muerto) continue;
    const lealtad = clamp(Math.round((100 * (c.vence - t)) / Math.max(1, c.total)));
    if (lealtad > 0) {
      if (lealtad !== c.lealtad) s = cambiar(s, c.id, (x) => ({ ...x, lealtad }));
      continue;
    }
    // Se le acabó: habla.
    s = cambiar(s, c.id, (x) => ({ ...x, lealtad: 0, candado: true }));
    s = encolar(s, 'testigo', t, null, { contacto: c.id });
  }
  if (s.sicario.objetivo && s.sicario.plazo !== null && t >= s.sicario.plazo) s = ejecutar(s);
  return s;
}

/** El testigo habla (evento de prioridad 60): su chisme sale hacia él. */
export function resolverTestigo(e: Estado, id: string): Estado {
  const c = contacto(e, id);
  if (!c || c.muerto) return e;
  let s = soltarRumores(e, id);
  s = cambiar(s, id, (x) => ({ ...x, aporteQuiebre: x.aporteQuiebre + 3, historial: [...x.historial, 'Habló'].slice(-12) }));
  s = ajustar(s, { quiebre: 3 });
  return anotar(s, RESPUESTAS_CONTACTO.candado.replaceAll('{c}', c.nombre).replaceAll('{n}', e.nombre));
}

/** Lo que pide, en una frase. */
export function fraseDemanda(c: Contacto): string {
  if (!c.demanda) return '';
  const f = FRASE_DEMANDA[c.demanda][c.liston % FRASE_DEMANDA[c.demanda].length];
  return f.replaceAll('{m}', `$${(1500 * c.liston).toLocaleString('es-MX')}`);
}

/** Cumplir lo que pide: más lealtad, más tiempo, y la próxima vez pide más. */
export function cumplirDemanda(e: Estado, id: string, rng: Rng = Math.random): Estado {
  const c = contacto(e, id);
  if (!c || !c.demanda || c.candado || c.muerto) return e;
  if (c.congelado) return anotar(e, RESPUESTAS_CONTACTO.congelado);
  let s = e;
  let nota: string = RESPUESTAS_CONTACTO.cumplir;
  switch (c.demanda) {
    case 'foto':
      s = guardarFoto(s, 'demanda', c.persona)[0];
      nota = `${RESPUESTAS_CONTACTO.foto} ${nota}`;
      break;
    case 'dinero': {
      const m = 1500 * c.liston;
      if (s.efectivo < m) return anotar(s, 'No te alcanza el efectivo.');
      s = { ...s, efectivo: s.efectivo - m };
      break;
    }
    case 'favor':
      s = avanzar(s, 30);
      break;
    case 'beso':
      if (elCerca(s)) s = ajustar(s, { sospecha: 5 });
      break;
    case 'noche':
      // Si es alguien del mundo, te sigue ahora; si no, se te va la noche.
      if (c.persona && !s.pendiente) s = { ...s, pendiente: c.persona };
      else s = avanzar(s, 120);
      break;
  }
  const t = ahora(s);
  const total = Math.round(c.total * 1.25);
  // La escalera fija: foto → favor → dinero → beso → noche (y se queda en la noche).
  const sig = DEMANDAS[Math.min(DEMANDAS.length - 1, c.liston)];
  s = cambiar(s, id, (x) => ({ ...x, lealtad: 100, vence: t + total, total, liston: x.liston + 1, demanda: sig, historial: [...x.historial, 'Cumpliste'].slice(-12) }));
  return anotar(s, nota.replaceAll('{c}', c.nombre));
}

/** Mentirle a un testigo. */
export function mentirContacto(e: Estado, id: string, mentira: string, rng: Rng = Math.random): Estado {
  const c = contacto(e, id);
  if (!c || c.candado || c.muerto || c.vence === null) return e;
  e = contar(e, 'mentiras');
  const m = MENTIRAS_CONTACTO.find((x) => x.id === mentira) ?? MENTIRAS_CONTACTO[0];
  const cuadra = (m.cuadra === 'familia' && c.vio?.con === 'hermano') || (m.cuadra === 'trabajo' && !!c.vio?.lugar.startsWith('trabajo'));
  if (rng() < (cuadra ? 0.7 : 0.4)) {
    return anotar(cambiar(e, id, (x) => ({ ...x, vence: (x.vence ?? 0) + 60, historial: [...x.historial, `Le dijiste ${m.texto}`].slice(-12) })), RESPUESTAS_CONTACTO.mentira.replaceAll('{c}', c.nombre));
  }
  return anotar(cambiar(e, id, (x) => ({ ...x, vence: (x.vence ?? 0) - 60 })), RESPUESTAS_CONTACTO.mentiraMal.replaceAll('{c}', c.nombre));
}

/** Cobrarle un favor que te debe. */
export function cobrarleFavor(e: Estado, id: string): Estado {
  const c = contacto(e, id);
  if (!c) return e;
  if (c.favorDebe <= 0 || c.vence === null) return anotar(e, RESPUESTAS_CONTACTO.favorNo.replaceAll('{c}', c.nombre));
  return anotar(cambiar(e, id, (x) => ({ ...x, favorDebe: x.favorDebe - 1, vence: (x.vence ?? 0) + 120 })), RESPUESTAS_CONTACTO.favor.replaceAll('{c}', c.nombre));
}

export const archivar = (e: Estado, id: string): Estado => {
  const c = contacto(e, id);
  if (!c) return e;
  const s = cambiar(e, id, (x) => ({ ...x, archivado: !x.archivado }));
  return c.archivado ? s : anotar(s, RESPUESTAS_CONTACTO.ignorar.replaceAll('{c}', c.nombre));
};

/* ---------- los roommates del otro ---------- */

/** Los roommates de alguien con casa: siempre los mismos dos. */
export function roommatesDe(host: string): string[] {
  const k = [...host].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  return [NOMBRES_ROOMMATES[k % NOMBRES_ROOMMATES.length], NOMBRES_ROOMMATES[(k + 3) % NOMBRES_ROOMMATES.length]];
}

/** Al llegar a su casa: los roommates entran a tu lista (lealtad 50, sin temporizador). */
export function asegurarRoommates(e: Estado, host: Persona): Estado {
  let s = e;
  roommatesDe(host.id).forEach((nombre, i) => {
    const id = `rm-${host.id}-${i}`;
    if (contacto(s, id)) return;
    s = meterContacto(s, { ...base(id, nombre, 'roommate', null, BIO_ROOMMATE.replaceAll('{p}', host.nombre), i ? '#c9956c' : '#efc9a4', i ? '#1a1a1a' : '#7a4a22'), flechas: [host.id === 'amigo' ? 'hermano' : 'amigo'] });
  });
  return s;
}

/* ---------- el sicario ---------- */

export function asegurarSicario(e: Estado): Estado {
  if (contacto(e, SICARIO.id)) return e;
  return meterContacto(e, { ...base(SICARIO.id, SICARIO.nombre, 'sicario', null, SICARIO.bio, '#3a3a3a', '#0a0a0a'), lealtad: 100 });
}

/** El precio y cómo se paga: en efectivo cuesta el doble; con tarjeta deja boleto. */
export const PRECIO_SICARIO = (): number => ECONOMIA.sicario;

/** Le das un nombre a R. (ya pagado por `dinero.ts`). */
export function contratar(e: Estado, objetivo: string, pago: Fuente, pagado: number): Estado {
  const c = contacto(e, objetivo);
  // R. contesta en su chat con un solo «ok».
  const ok = (x: Estado): Estado => escribirDe(x, SICARIO.id, CONTESTA.encargo[0]);
  if (objetivo === OBJETIVO_EL) {
    if (!puedeIrPorEl(e)) return e;
    return anotar(ok({ ...e, sicario: { objetivo, plazo: ahora(e) + 720, precio: ECONOMIA.sicario, pago, pagado } }), pago === 'favor' ? SICARIO.favor : SICARIO.asignado);
  }
  if (!c || c.muerto) return e;
  let s: Estado = ok({ ...e, sicario: { objetivo, plazo: ahora(e) + 720, precio: ECONOMIA.sicario, pago, pagado } });
  // Sus demandas ya no sirven: lo congelas.
  s = cambiar(s, objetivo, (x) => ({ ...x, congelado: true }));
  return anotar(s, pago === 'favor' ? SICARIO.favor : SICARIO.asignado);
}

/** Cancelar antes del plazo: R. regresa la mitad. */
export function cancelarSicario(e: Estado): Estado {
  const { objetivo, pago, pagado } = e.sicario;
  if (!objetivo) return e;
  const mitad = Math.floor(pagado / 2);
  let s: Estado = { ...e, sicario: { objetivo: null, plazo: null, precio: 0, pago: null, pagado: 0 } };
  if (pago === 'efectivo') s = { ...s, efectivo: s.efectivo + mitad };
  else if (pago === 'tarjeta' || pago === 'partir') s = { ...s, tarjeta: { ...s.tarjeta, saldo: Math.min(s.tarjeta.limite, s.tarjeta.saldo + mitad) } };
  s = cambiar(s, objetivo, (x) => ({ ...x, congelado: false }));
  return anotar(s, SICARIO.cancelado);
}

/** Se cumple el plazo: el contacto muere. Lo que sabía se muere con él. */
export function ejecutar(e: Estado): Estado {
  const id = e.sicario.objetivo;
  const c = id ? contacto(e, id) : undefined;
  let s: Estado = { ...e, sicario: { objetivo: null, plazo: null, precio: 0, pago: null, pagado: 0 } };
  if (id === OBJETIVO_EL) return puedeIrPorEl(s) ? morirEl(s) : s;
  if (!c) return s;
  s = morirContacto(s, c);
  s = cambiar(s, c.id, (x) => ({ ...x, muerto: true, vence: null, demanda: null, congelado: false }));
  if (c.persona) s = { ...s, muertos: [...s.muertos, c.persona], pendiente: s.pendiente === c.persona ? null : s.pendiente };
  s = matarNodo(s, c.id);
  if (c.persona) s = matarNodo(s, c.persona);
  // Si ya había hablado: la sospecha se queda, pero su testimonio ya no se puede confirmar.
  if (c.candado) {
    s = ajustar(s, { quiebre: -Math.round(c.aporteQuiebre * 0.3 * 10) / 10 });
    s = anotar(s, SICARIO.sinPrueba.replaceAll('{n}', e.nombre));
  }
  // Si era de su gente, él pregunta al día siguiente.
  if (c.persona && ['hermano', 'amigo', 'companero'].includes(c.persona)) {
    s = encolar(s, 'mensaje', ahora(s) + 1440, null, { texto: SICARIO.ausencia.replaceAll('{p}', c.nombre), de: 'el' });
  }
  return anotar(s, SICARIO.ejecutado.replaceAll('{c}', c.nombre));
}

/** Contactos a los que se les puede mandar al sicario (ni los números fijos ni su mamá). */
const FUERA_DE_LISTA: readonly Contacto['tipo'][] = ['sicario', 'cobrador', 'policia', 'psiquiatrico', 'madre'];
export const objetivosSicario = (e: Estado): Contacto[] => e.contactos.filter((c) => !c.muerto && !FUERA_DE_LISTA.includes(c.tipo) && c.id !== AMIGA.id);

/** Él también puede ser el nombre que le das a R. (si sigue vivo y no está encerrado). */
export const OBJETIVO_EL = 'el';
export const puedeIrPorEl = (e: Estado): boolean => e.final !== 'asesinado' && !e.encierro?.dentro;

/** Cuánto te presta (lealtad × 200). */
export const maximoPrestamo = (c: Contacto): number => (c.persona || c.tipo === 'roommate' ? Math.round(c.lealtad * ECONOMIA.prestamoMaxPorLealtad) : 0);
