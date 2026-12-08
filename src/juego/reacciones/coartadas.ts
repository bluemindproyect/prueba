import { AMIGA, COARTADA_NOTA, COARTADAS, COBROS } from '../datos/textos-telefono-contactos-caso';
import type { Coartada } from '../datos/textos-telefono-contactos-caso';
import type { Actividad } from '../datos/datos-lugares-personas-y-tiempos';
import { CONCEPTOS } from '../datos/textos-salidas';
import type { Estado } from './reacciones-del-mundo';
import { personas, tramoActual } from './reacciones-del-mundo';
import { encolar } from './cola-de-eventos';
import { contacto } from './contactos';
import { falsificar } from './tablero';
import { ahora, ajustar, anotar, clamp, ponerSituacion } from './sistemas-estado';
import type { CuentaCoartada } from './sistemas-estado';

/**
 * El menú de coartadas: cada contacto te cubre según quién es.
 * Tu amiga (Vale): foto, cubrir la salida, escribirle primero. Su hermano: distraerlo,
 * llevárselo al partido, engancharlo al teléfono. Su compañero: checar por ti, la junta.
 * Cada uso suma un favor; a los 3 viene a cobrar (prioridad 65). Si dices que no, su lealtad
 * baja 20, el contador se queda en 3 y no te cubre hasta que le pagues. Repetir una coartada
 * antes de su recarga rinde la mitad.
 */

type Rol = 'amiga' | 'hermano' | 'companero';
const COBRO_DURA = 24 * 60;

const vacia = (): CuentaCoartada => ({ usos: 0, recargaHasta: 0, favores: 0 });
export const cuenta = (e: Estado, k: string): CuentaCoartada => e.coartadas[k] ?? vacia();
const poner = (e: Estado, k: string, f: (c: CuentaCoartada) => CuentaCoartada): Estado => ({ ...e, coartadas: { ...e.coartadas, [k]: f(cuenta(e, k)) } });

/** Qué papel tiene un contacto para las coartadas (null: no cubre). */
export function rolCoartada(e: Estado, contactoId: string): Rol | null {
  if (contactoId === AMIGA.id) return 'amiga';
  const c = contacto(e, contactoId);
  if (!c || !c.persona || c.muerto) return null;
  const p = personas(e.ciclo).find((x) => x.id === c.persona);
  return p?.rol === 'hermano' || p?.rol === 'companero' ? p.rol : null;
}

/** Las coartadas de un contacto. Solo salen las de los contactos que ya conoces. */
export function disponibles(e: Estado, contactoId: string): Coartada[] {
  const rol = rolCoartada(e, contactoId);
  if (!rol || !contacto(e, contactoId)) return [];
  return COARTADAS.filter((x) => x.requiere.includes(rol));
}

export const bloqueado = (e: Estado, contactoId: string): boolean => !!cuenta(e, contactoId).bloqueado;
export const enRecarga = (e: Estado, contactoId: string, coartadaId: string): boolean => ahora(e) < cuenta(e, `${contactoId}:${coartadaId}`).recargaHasta;

/** Le alarga a él lo que está haciendo (o se lo lleva fuera). */
function moverlo(e: Estado, min: number, fuera: boolean, hace: string): Estado {
  const tr = tramoActual(e);
  if (!tr || min <= 0) return e;
  const t = ahora(e);
  const mods = { ...e.rutinaMods, alargues: { ...e.rutinaMods.alargues } };
  if (!tr.desvio) mods.alargues[tr.clave] = (mods.alargues[tr.clave] ?? 0) + min;
  const id = `co${e.n + 1}`;
  const act: Actividad = fuera ? 'cerveza' : 'telefono';
  mods.desvios = [...mods.desvios, { id, de: t, a: t + min, lugar: fuera ? 'hotel-bar' : tr.lugar, hace, act, secreto: false }].slice(-30);
  return { ...e, n: e.n + 1, rutinaMods: mods };
}

/** Usar una coartada. */
export function usar(e: Estado, contactoId: string, coartadaId: string): Estado {
  const c = contacto(e, contactoId);
  const co = disponibles(e, contactoId).find((x) => x.id === coartadaId);
  if (!c || !co) return e;
  if (bloqueado(e, contactoId)) return anotar(e, COARTADA_NOTA.bloqueado.replaceAll('{c}', c.nombre));
  const t = ahora(e);
  const k = `${contactoId}:${coartadaId}`;
  const debil = t < cuenta(e, k).recargaHasta;
  const f = debil ? 0.5 : 1;
  const ef = co.efecto;
  let s = ajustar(e, { confianza: Math.round((ef.confianza ?? 0) * f), sospecha: Math.round((ef.sospecha ?? 0) * f) });
  const hermano = personas(e.ciclo).find((p) => p.rol === 'hermano')?.nombre ?? 'su hermano';
  if (ef.tramo) s = moverlo(s, Math.round(ef.tramo * f), !!ef.fuera, ef.fuera ? `ve el partido con ${hermano}` : `platica con ${hermano} y se le va el tiempo`);
  // Las que cubren tu salida dejan una coartada en su tablero.
  if (coartadaId === 'cubreSalida' || coartadaId === 'fotoAmiga') s = falsificar(s, s.lugar, t, `${c.nombre} dice que estabas con ella`);
  if (coartadaId === 'junta' || coartadaId === 'checa') s = falsificar(s, 'trabajo-oficina', t, `${c.nombre} dice que estabas en la oficina`);
  s = poner(s, k, (x) => ({ ...x, usos: x.usos + 1, recargaHasta: t + co.recargaH * 60 }));
  s = poner(s, contactoId, (x) => ({ ...x, usos: x.usos + 1, favores: x.favores + 1 }));
  s = anotar(s, `${COARTADA_NOTA.usada.replaceAll('{c}', c.nombre)}${debil ? ` ${COARTADA_NOTA.debil}` : ''}`);
  if (cuenta(s, contactoId).favores >= 3) s = encolar(s, 'cobro', t + 30, null, { contacto: contactoId });
  return s;
}

/** Viene a cobrar (evento de prioridad 65): aceptas o dices que no. */
export function cobrar(e: Estado, contactoId: string): Estado {
  const rol = rolCoartada(e, contactoId);
  const c = contacto(e, contactoId);
  if (!rol || !c) return e;
  const cobro = COBROS[rol];
  return ponerSituacion(e, {
    tipo: 'cobro',
    titulo: `🧾 ${COARTADA_NOTA.cobro.replaceAll('{c}', c.nombre)}`,
    texto: cobro.texto,
    opciones: [
      { id: 'aceptar', texto: 'Aceptar', detalle: cobro.detalle },
      { id: 'negar', texto: 'Decirle que no', detalle: 'Baja su lealtad y deja de cubrirte.' },
    ],
    datos: { contacto: contactoId },
    urgente: true,
  });
}

/** Aceptas el cobro: queda pendiente hasta que lo cumplas. */
export function aceptarCobro(e: Estado, contactoId: string): Estado {
  const rol = rolCoartada(e, contactoId);
  const c = contacto(e, contactoId);
  if (!rol || !c) return e;
  const t = ahora(e);
  let s: Estado = { ...e, cobroPendiente: { contacto: contactoId, persona: c.persona, tipo: rol, meta: COBROS[rol].meta ?? 0, hasta: t + COBRO_DURA } };
  if (rol === 'hermano' && c.persona) {
    // Te espera en su cuarto.
    s = { ...s, instanciadas: [...s.instanciadas.filter((i) => i.persona !== c.persona), { persona: c.persona, lugar: `${c.persona}-dormitorio`, hasta: t + 6 * 60, plan: 'cobro', oculto: false }] };
    return anotar(s, COARTADA_NOTA.hermanoListo.replaceAll('{c}', c.nombre));
  }
  if (rol === 'companero') return anotar(s, COARTADA_NOTA.companeroListo.replaceAll('{c}', c.nombre));
  return s;
}

/** El cobro de la amiga: la fiesta la pagas tú (se cobra con `dinero.ts`). */
export const COBRO_AMIGA = { concepto: CONCEPTOS.fiesta, monto: 1500, lugar: 'hotel-bar' } as const;

/** Le dices que no: lealtad −20, el contador se queda en 3 y no te cubre hasta que pagues. */
export function negarCobro(e: Estado, contactoId: string): Estado {
  const c = contacto(e, contactoId);
  if (!c) return e;
  let s: Estado = { ...e, contactos: e.contactos.map((x) => (x.id === contactoId ? { ...x, lealtad: clamp(x.lealtad - 20) } : x)) };
  s = poner(s, contactoId, (x) => ({ ...x, bloqueado: true, favores: Math.max(3, x.favores) }));
  if (s.cobroPendiente?.contacto === contactoId) s = { ...s, cobroPendiente: null };
  return anotar(s, COARTADA_NOTA.negado.replaceAll('{c}', c.nombre));
}

/** Pagaste lo que pedía: a mano. */
export function pagarFavor(e: Estado, contactoId: string): Estado {
  const c = contacto(e, contactoId);
  if (!c) return e;
  let s = poner(e, contactoId, (x) => ({ ...x, favores: 0, bloqueado: false }));
  s = { ...s, cobroPendiente: s.cobroPendiente?.contacto === contactoId ? null : s.cobroPendiente, contactos: s.contactos.map((x) => (x.id === contactoId ? { ...x, lealtad: clamp(x.lealtad + 10) } : x)) };
  return anotar(s, COARTADA_NOTA.pagado.replaceAll('{c}', c.nombre));
}

/** Se compara al terminar el momento: ¿se vino las veces que pidió? */
export function metaDelMomento(e: Estado, personaId: string, venidas: number): Estado {
  const cp = e.cobroPendiente;
  if (!cp || cp.persona !== personaId || cp.tipo !== 'hermano') return e;
  const nombre = contacto(e, cp.contacto)?.nombre ?? '';
  if (venidas >= cp.meta) return anotar(pagarFavor(e, cp.contacto), COARTADA_NOTA.metaBien.replaceAll('{k}', String(venidas)).replaceAll('{c}', nombre));
  return anotar(e, COARTADA_NOTA.metaMal.replaceAll('{k}', String(venidas)).replaceAll('{m}', String(cp.meta)));
}

/** Paso de las coartadas: el compañero cobra si te quedas tarde en su casa; los cobros vencen. */
export function pasoCoartadas(e: Estado): Estado {
  const cp = e.cobroPendiente;
  if (!cp) return e;
  if (cp.tipo === 'companero' && cp.persona && e.lugar === `${cp.persona}-dormitorio` && (e.reloj >= 23 * 60 || e.reloj < 3 * 60)) return pagarFavor(e, cp.contacto);
  if (ahora(e) > cp.hasta) return negarCobro(e, cp.contacto);
  return e;
}
