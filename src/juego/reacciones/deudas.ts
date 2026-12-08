import { ECONOMIA } from '../ajustes/ajustes';
import { RESPUESTAS_CONTACTO } from '../datos/textos-telefono-contactos-caso';
import { DEUDA, ESCENA_PAGO, ESCENA_PAGO_LINEAS } from '../datos/textos-salidas';
import type { Estado } from './reacciones-del-mundo';
import { avanzar, personas } from './reacciones-del-mundo';
import { encolar } from './cola-de-eventos';
import { contacto, maximoPrestamo } from './contactos';
import { ahora, ajustar, anotar, azar, clamp, nuevoId, ponerSituacion } from './sistemas-estado';
import type { Deuda, Rng } from './sistemas-estado';

/**
 * Deudas con favores. Un contacto te presta hasta lealtad × 200.
 * Gracia de 7 días; el día 8 te lo recuerda; desde el día 10 crece 1 % diario (tope 30 % del
 * capital); el día 15 llega el cobrador. Pagar en efectivo la cierra y sube la lealtad 10.
 * Con favores: ceil(total / 10 000) favores, cada uno baja 10 000 y es una escena de pago
 * (evento de prioridad 70). Mientras haya un favor pendiente, su interés en ti sube 6.
 */

export const totalDeuda = (d: Deuda): number => Math.max(0, d.monto + d.intereses);
export const deudasAbiertas = (e: Estado): Deuda[] => e.deudas.filter((d) => !d.cerrada);
const cambiarDeuda = (e: Estado, id: string, f: (d: Deuda) => Deuda): Estado => ({ ...e, deudas: e.deudas.map((d) => (d.id === id ? f(d) : d)) });
const subirLealtad = (e: Estado, c: string, k: number): Estado => ({ ...e, contactos: e.contactos.map((x) => (x.id === c ? { ...x, lealtad: clamp(x.lealtad + k) } : x)) });

function nuevaDeuda(e: Estado, acreedor: string, monto: number): Estado {
  const [s, id] = nuevoId(e, 'deuda');
  const d: Deuda = { id, acreedor, monto, desde: ahora(e), dias: 0, intereses: 0, favorPendiente: 0, recordado: false, cobrador: false, cerrada: false };
  return { ...s, deudas: [...s.deudas, d] };
}

/** Pedirle prestado a un contacto. */
export function pedirPrestado(e: Estado, acreedor: string, monto: number): Estado {
  const c = contacto(e, acreedor);
  if (!c || c.muerto || monto <= 0) return e;
  if (monto > maximoPrestamo(c)) return anotar(e, RESPUESTAS_CONTACTO.noPresta.replaceAll('{c}', c.nombre));
  const s = nuevaDeuda({ ...e, efectivo: e.efectivo + monto }, acreedor, monto);
  return anotar(s, RESPUESTAS_CONTACTO.prestar.replaceAll('{c}', c.nombre).replaceAll('{m}', `$${monto.toLocaleString('es-MX')}`));
}

/** Deuda que se paga con favores (el sicario, por ejemplo). */
export const deberFavor = (e: Estado, acreedor: string, monto: number): Estado => nuevaDeuda(e, acreedor, monto);

/** Paso diario: días, recordatorio, intereses con tope y cobrador. */
export function pasoDeudas(e: Estado): Estado {
  if (e.reloj !== 0) return e;
  let s = e;
  for (const d of deudasAbiertas(e)) {
    const c = contacto(s, d.acreedor);
    const nombre = c?.nombre ?? 'Alguien';
    const dias = d.dias + 1;
    s = cambiarDeuda(s, d.id, (x) => ({ ...x, dias }));
    if (dias === ECONOMIA.graciaDias + 1 && !d.recordado) {
      s = cambiarDeuda(s, d.id, (x) => ({ ...x, recordado: true }));
      s = anotar(s, DEUDA.recordatorio.replaceAll('{c}', nombre));
    }
    // Intereses: solo si no hay favores pactados en curso, y nunca más del tope.
    if (dias >= ECONOMIA.interesDesdeDia && d.favorPendiente === 0 && d.monto > 0) {
      const tope = d.monto * ECONOMIA.interesTope;
      const nuevo = Math.min(tope, d.intereses + d.monto * ECONOMIA.interesDiario);
      if (d.intereses === 0) s = anotar(s, DEUDA.interes.replaceAll('{c}', nombre));
      s = cambiarDeuda(s, d.id, (x) => ({ ...x, intereses: Math.round(nuevo * 100) / 100 }));
    }
    if (dias >= ECONOMIA.cobradorDia && !d.cobrador && d.favorPendiente === 0) {
      s = cambiarDeuda(s, d.id, (x) => ({ ...x, cobrador: true }));
      s = situacionCobrador(s, d.id);
    }
  }
  return s;
}

function situacionCobrador(e: Estado, id: string): Estado {
  const d = e.deudas.find((x) => x.id === id);
  if (!d) return e;
  const nombre = contacto(e, d.acreedor)?.nombre ?? 'Alguien';
  const total = totalDeuda(d);
  return ponerSituacion(e, {
    tipo: 'cobrador',
    titulo: '🚪 El cobrador',
    texto: DEUDA.cobrador.replaceAll('{c}', nombre),
    opciones: [
      { id: 'todo', texto: `Pagar todo ($${Math.round(total).toLocaleString('es-MX')})`, off: e.efectivo < total },
      { id: 'intereses', texto: `Pagar solo los intereses ($${Math.round(d.intereses).toLocaleString('es-MX')})`, off: d.intereses <= 0 || e.efectivo < d.intereses },
      { id: 'algo', texto: 'Darle algo concreto', detalle: 'Una escena de pago ahora mismo.' },
      { id: 'esperar', texto: 'Que espere', detalle: 'Vuelve mañana, con menos paciencia.' },
    ],
    datos: { deuda: id },
    urgente: true,
  });
}

/** Pagar todo en efectivo: se cierra y su lealtad sube 10. */
export function pagarTodo(e: Estado, id: string): Estado {
  const d = e.deudas.find((x) => x.id === id);
  if (!d || d.cerrada) return e;
  const total = Math.ceil(totalDeuda(d));
  if (e.efectivo < total) return anotar(e, 'No te alcanza el efectivo.');
  let s = cambiarDeuda({ ...e, efectivo: e.efectivo - total }, id, (x) => ({ ...x, monto: 0, intereses: 0, cerrada: x.favorPendiente === 0, cobrador: false }));
  s = subirLealtad(s, d.acreedor, 10);
  return anotar(s, DEUDA.pagada.replaceAll('{c}', contacto(e, d.acreedor)?.nombre ?? ''));
}

/** Pagar solo los intereses: la deuda sigue viva y vuelve a correr desde la gracia. */
export function pagarIntereses(e: Estado, id: string): Estado {
  const d = e.deudas.find((x) => x.id === id);
  if (!d || d.cerrada || d.intereses <= 0) return e;
  const k = Math.ceil(d.intereses);
  if (e.efectivo < k) return anotar(e, 'No te alcanza el efectivo.');
  const s = cambiarDeuda({ ...e, efectivo: e.efectivo - k }, id, (x) => ({ ...x, intereses: 0, dias: ECONOMIA.graciaDias, cobrador: false }));
  return anotar(s, DEUDA.intereses.replaceAll('{c}', contacto(e, d.acreedor)?.nombre ?? ''));
}

/** Cuántos favores cuesta una deuda. */
export const favoresPara = (d: Deuda): number => Math.ceil(totalDeuda(d) / ECONOMIA.favorVale);

/** Pagar con favores: uno por cada 10 000, cada uno una escena de pago (prioridad 70). */
export function pagarConFavores(e: Estado, id: string): Estado {
  const d = e.deudas.find((x) => x.id === id);
  if (!d || d.cerrada) return e;
  const n = favoresPara(d);
  if (n <= 0) return e;
  let s = cambiarDeuda(e, id, (x) => ({ ...x, favorPendiente: x.favorPendiente + n, cobrador: false }));
  const t = ahora(e);
  for (let i = 0; i < n; i++) s = encolar(s, 'escenaPago', t + 30 + i * 240, null, { deuda: id, acreedor: d.acreedor });
  // Un favor pendiente le sube el interés en ti.
  const p = contacto(s, d.acreedor)?.persona;
  if (p) s = { ...s, interes: { ...s.interes, [p]: Math.min(130, (s.interes[p] ?? 0) + 6 * n) } };
  return anotar(s, DEUDA.favor.replaceAll('{c}', contacto(e, d.acreedor)?.nombre ?? '').replaceAll('{k}', String(n)));
}

/** Refinanciar: le pides a otro para pagarle a este. Al primero le quedas debiendo un favor. */
export function refinanciar(e: Estado, id: string, nuevoAcreedor: string): Estado {
  const d = e.deudas.find((x) => x.id === id);
  const c = contacto(e, nuevoAcreedor);
  if (!d || d.cerrada || !c || nuevoAcreedor === d.acreedor) return e;
  const total = Math.ceil(totalDeuda(d));
  if (total > maximoPrestamo(c)) return anotar(e, RESPUESTAS_CONTACTO.noPresta.replaceAll('{c}', c.nombre));
  let s = nuevaDeuda(e, nuevoAcreedor, total);
  s = cambiarDeuda(s, id, (x) => ({ ...x, monto: 0, intereses: 0, favorPendiente: x.favorPendiente + 1, cobrador: false }));
  s = encolar(s, 'escenaPago', ahora(s) + 120, null, { deuda: id, acreedor: d.acreedor });
  return anotar(s, DEUDA.refinanciar.replaceAll('{c}', c.nombre).replaceAll('{d}', contacto(e, d.acreedor)?.nombre ?? ''));
}

/** El evento de pago (prioridad 70): viene a cobrar su favor. */
export function situacionPago(e: Estado, deuda: string, acreedor: string): Estado {
  const nombre = contacto(e, acreedor)?.nombre ?? 'Alguien';
  return ponerSituacion(e, {
    tipo: 'escenaPago',
    titulo: '🤝 Te viene a cobrar',
    texto: DEUDA.escena.replaceAll('{c}', nombre),
    opciones: [
      { id: 'ahora', texto: ESCENA_PAGO.ahora.texto, detalle: ESCENA_PAGO.ahora.detalle },
      { id: 'luego', texto: ESCENA_PAGO.luego.texto, detalle: ESCENA_PAGO.luego.detalle },
    ],
    datos: { deuda, acreedor },
    urgente: true,
  });
}

/** Pagas el favor: una hora, una escena, y la deuda baja 10 000. */
export function pagarFavorDeuda(e: Estado, deuda: string, acreedor: string, rng: Rng = Math.random): Estado {
  const c = contacto(e, acreedor);
  const nombre = c?.nombre ?? 'Alguien';
  const linea = azar(ESCENA_PAGO_LINEAS, rng).replaceAll('{c}', nombre);
  let s = cambiarDeuda(e, deuda, (x) => {
    const restante = Math.max(0, x.monto + x.intereses - ECONOMIA.favorVale);
    const pend = Math.max(0, x.favorPendiente - 1);
    return { ...x, monto: restante, intereses: 0, favorPendiente: pend, cerrada: pend === 0 && restante <= 0 };
  });
  const p = c?.persona ? personas(s.ciclo).find((x) => x.id === c.persona) : undefined;
  s = {
    ...s,
    rastros: { ...s.rastros, olor: 70, despeinada: true },
    cuerpo: { ...s.cuerpo, manchas: s.cuerpo.manchas + 1, olorDe: p?.id ?? acreedor, vistos: [] },
  };
  s = ajustar(s, { sat: 6 });
  s = avanzar(s, 60);
  return anotar(s, linea);
}

/** Le pides que espere: baja su lealtad y vuelve en unas horas. */
export function aplazarFavor(e: Estado, deuda: string, acreedor: string): Estado {
  const s = subirLealtad(e, acreedor, -10);
  return encolar(s, 'escenaPago', ahora(s) + 180, null, { deuda, acreedor });
}

/** El cobrador espera un día más. */
export const cobradorEspera = (e: Estado, id: string): Estado => {
  const d = e.deudas.find((x) => x.id === id);
  if (!d) return e;
  return subirLealtad(cambiarDeuda(e, id, (x) => ({ ...x, cobrador: false, dias: ECONOMIA.cobradorDia - 1 })), d.acreedor, -10);
};
