import { ECONOMIA } from '../ajustes/ajustes';
import { CARTERA, TARJETA } from '../datos/textos-salidas';
import type { Estado } from './reacciones-del-mundo';
import { elCerca, personas } from './reacciones-del-mundo';
import { encolar } from './cola-de-eventos';
import { registrar, romper } from './tablero';
import { ahora, ajustar, anotar, contar, nuevoId, ponerSituacion } from './sistemas-estado';
import type { Boleto, Fuente, OpcionS, Rng } from './sistemas-estado';

/**
 * El dinero: la tarjeta compartida (cada cargo deja un boleto con lugar y hora), tu efectivo
 * (el salario llega cada 7 días como un fajo), la cartera de él, la tarjeta del otro y partir
 * en dos. Cada gasto elige de dónde sale. Al corte (cada 7 días) él revisa el estado de cuenta:
 * los boletos sin justificar entran a su tablero.
 */

export interface Cobro {
  concepto: string;
  monto: number;
  lugar: string;
  /** cómo sale en el estado de cuenta (si no, el concepto) */
  nombre?: string;
  /** qué hacer después de pagar (lo resuelve el motor) */
  tras?: string;
  /** en efectivo cuesta el doble (el sicario) */
  dobleEnEfectivo?: boolean;
  /** se puede pagar con un favor (queda como deuda) */
  conFavor?: boolean;
}

/** De quién es la tarjeta que puedes usar (alguien con quien ya estuviste 2 veces). */
export function duenoTarjetaOtro(e: Estado): string | null {
  if (e.tarjetaOtro) return e.tarjetaOtro;
  const p = personas(e.ciclo).find((x) => (e.veces[x.id] ?? 0) >= 2 && !e.muertos.includes(x.id));
  return p?.id ?? null;
}

/** Cuánto cuesta con esa fuente. */
export const costoCon = (c: Cobro, f: Fuente): number => (f === 'efectivo' && c.dobleEnEfectivo ? c.monto * 2 : c.monto);

/** Las fuentes con las que se puede pagar ahora. */
export function fuentesPara(e: Estado, c: Cobro): { fuente: Fuente; ok: boolean; monto: number }[] {
  const out: { fuente: Fuente; ok: boolean; monto: number }[] = [
    { fuente: 'tarjeta', ok: e.tarjeta.saldo >= c.monto, monto: c.monto },
    { fuente: 'efectivo', ok: e.efectivo >= costoCon(c, 'efectivo'), monto: costoCon(c, 'efectivo') },
  ];
  if (e.cartera.donde === 'mano') out.push({ fuente: 'cartera', ok: e.cartera.efectivo >= c.monto, monto: c.monto });
  if (duenoTarjetaOtro(e)) out.push({ fuente: 'otro', ok: true, monto: c.monto });
  if (c.monto >= 200) out.push({ fuente: 'partir', ok: e.tarjeta.saldo >= c.monto, monto: c.monto });
  if (c.conFavor) out.push({ fuente: 'favor', ok: true, monto: c.monto });
  return out;
}

function boleto(e: Estado, c: Cobro, monto: number): Estado {
  const [s, id] = nuevoId(e, 'b');
  const b: Boleto = { id, concepto: c.concepto, lugar: c.lugar, en: ahora(e), monto, tipo: 'cargo', justificado: false, registrado: false, nombre: c.nombre };
  return { ...s, boletos: [...s.boletos, b].slice(-40) };
}

/**
 * Un cargo que entra solo a la tarjeta compartida (la multa, el día de psiquiátrico, el antojo):
 * deja su boleto. Si la tarjeta no alcanza, lo que falta sale de tu efectivo; lo que ni así
 * alcanza se queda sin cobrar.
 */
export function cargoTarjeta(e: Estado, concepto: string, monto: number, lugar: string, nombre?: string): Estado {
  const deTarjeta = Math.min(e.tarjeta.saldo, monto);
  const deEfectivo = Math.min(e.efectivo, monto - deTarjeta);
  let s: Estado = { ...e, tarjeta: { ...e.tarjeta, saldo: e.tarjeta.saldo - deTarjeta }, efectivo: e.efectivo - deEfectivo };
  if (deTarjeta > 0) s = boleto(s, { concepto, monto: deTarjeta, lugar, nombre }, deTarjeta);
  return revisarUmbral(contar(s, 'gastado', deTarjeta + deEfectivo));
}

/** Si la tarjeta baja del umbral: aviso a él (prioridad 40) y su burbuja en ámbar. */
function revisarUmbral(e: Estado): Estado {
  if (e.tarjeta.avisado || e.tarjeta.saldo >= e.tarjeta.umbral) return e;
  const t = ahora(e);
  let s: Estado = { ...e, tarjeta: { ...e.tarjeta, avisado: true }, burbujaFija: { color: 'ambar', hasta: t + 90 } };
  s = encolar(s, 'mensaje', t + 1, null, { texto: '¿Qué tanto gastaste? Me llegó el aviso del banco.', de: 'el' });
  return anotar(s, TARJETA.umbral.replaceAll('{n}', e.nombre));
}

/** Paga. Devuelve el estado y si se pudo. */
export function pagar(e: Estado, c: Cobro, f: Fuente, rng: Rng = Math.random): [Estado, boolean] {
  const [s, ok] = pagarCon(e, c, f, rng);
  return [ok ? contar(s, 'gastado', costoCon(c, f)) : s, ok];
}

function pagarCon(e: Estado, c: Cobro, f: Fuente, rng: Rng): [Estado, boolean] {
  const monto = costoCon(c, f);
  switch (f) {
    case 'tarjeta': {
      if (e.tarjeta.saldo < monto) return [anotar(e, TARJETA.sinSaldo), false];
      const s = boleto({ ...e, tarjeta: { ...e.tarjeta, saldo: e.tarjeta.saldo - monto } }, c, monto);
      return [revisarUmbral(s), true];
    }
    case 'efectivo':
      if (e.efectivo < monto) return [anotar(e, TARJETA.sinSaldo), false];
      return [{ ...e, efectivo: e.efectivo - monto }, true];
    case 'cartera':
      if (e.cartera.donde !== 'mano' || e.cartera.efectivo < monto) return [anotar(e, TARJETA.sinSaldo), false];
      return [{ ...e, cartera: { ...e.cartera, efectivo: e.cartera.efectivo - monto, falta: e.cartera.falta + monto, alterada: true } }, true];
    case 'otro': {
      const dueno = duenoTarjetaOtro(e);
      if (!dueno) return [e, false];
      const p = personas(e.ciclo).find((x) => x.id === dueno);
      let s: Estado = anotar({ ...e, tarjetaOtro: dueno }, TARJETA.otro.replaceAll('{p}', p?.nombre ?? ''));
      // Si él anda cerca, puede ver la tarjeta.
      if (elCerca(s) && rng() < 0.15) {
        s = ajustar(s, { sospecha: 10 });
        s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: ahora(s), texto: 'Una tarjeta que no es tuya', persona: dueno });
        s = anotar(s, TARJETA.otroVista.replaceAll('{n}', e.nombre));
      }
      return [s, true];
    }
    case 'partir': {
      if (e.tarjeta.saldo < monto) return [anotar(e, TARJETA.sinSaldo), false];
      const mitad = Math.ceil(monto / 2);
      let s: Estado = { ...e, tarjeta: { ...e.tarjeta, saldo: e.tarjeta.saldo - monto } };
      s = boleto(s, { ...c, concepto: `${c.concepto} (1/2)` }, mitad);
      s = boleto(s, { ...c, concepto: `${c.concepto} (2/2)` }, monto - mitad);
      return [anotar(revisarUmbral(s), TARJETA.partir), true];
    }
    case 'favor':
      // El favor se anota como deuda con quien cobra (lo hace `deudas.ts` desde el motor).
      return [e, true];
    default:
      return [e, false];
  }
}

/** Abre el panel de «¿con qué pagas?». `tras` dice qué hace el motor después. */
export function pedirPago(e: Estado, c: Cobro, titulo = '💳 ¿Con qué pagas?'): Estado {
  const opciones: OpcionS[] = fuentesPara(e, c).map((x) => ({ id: x.fuente, texto: TARJETA.fuente[x.fuente], detalle: `$${x.monto.toLocaleString('es-MX')}`, off: !x.ok }));
  opciones.push({ id: 'cancelar', texto: 'Mejor no' });
  return ponerSituacion(e, {
    tipo: 'pagar',
    titulo,
    texto: `${c.concepto} · $${c.monto.toLocaleString('es-MX')}`,
    opciones,
    datos: { concepto: c.concepto, monto: c.monto, lugar: c.lugar, nombre: c.nombre ?? '', tras: c.tras ?? '', doble: !!c.dobleEnEfectivo, favor: !!c.conFavor },
  });
}

/** Lee el cobro guardado en la situación de pago. */
export const cobroDe = (d: Record<string, string | number | boolean>): Cobro => ({
  concepto: String(d.concepto),
  monto: Number(d.monto),
  lugar: String(d.lugar),
  nombre: d.nombre ? String(d.nombre) : undefined,
  tras: d.tras ? String(d.tras) : undefined,
  dobleEnEfectivo: !!d.doble,
  conFavor: !!d.favor,
});

/** Contárselo antes de que pregunte: el boleto ya no entra al tablero (y si ya entró, se rompe). */
export function justificar(e: Estado, id: string): Estado {
  const b = e.boletos.find((x) => x.id === id);
  if (!b || b.justificado) return e;
  let s: Estado = { ...e, boletos: e.boletos.map((x) => (x.id === id ? { ...x, justificado: true } : x)) };
  if (b.registrado) {
    const f = s.evidencias.find((x) => x.tipo === 'boleto' && !x.rota && x.lugar === b.lugar && x.hora === b.en);
    if (f) s = romper(s, f.id);
  }
  s = ajustar(s, { sospecha: 1, confianza: 1 });
  return anotar(s, TARJETA.justificar);
}

/** Pasar el cargo a una transferencia: limpia el lugar, pero la transferencia queda. */
export function transferir(e: Estado, id: string): Estado {
  const b = e.boletos.find((x) => x.id === id);
  if (!b || b.tipo === 'transferencia') return e;
  if (e.efectivo < b.monto) return anotar(e, TARJETA.sinSaldo);
  const s: Estado = {
    ...e,
    efectivo: e.efectivo - b.monto,
    tarjeta: { ...e.tarjeta, saldo: Math.min(e.tarjeta.limite, e.tarjeta.saldo + b.monto) },
    boletos: e.boletos.map((x) => (x.id === id ? { ...x, tipo: 'transferencia', concepto: 'Transferencia', lugar: 'banco', nombre: 'Transferencia' } : x)),
  };
  return anotar(s, TARJETA.transferir);
}

/** Paso diario del dinero: salario cada 7 días y el corte de la tarjeta cada 7 días. */
export function pasoDinero(e: Estado): Estado {
  if (e.reloj !== 0) return e;
  let s = e;
  if (e.dia - e.ultimoSalario >= 7) {
    s = { ...s, efectivo: s.efectivo + ECONOMIA.salarioSemanal, ultimoSalario: e.dia };
    s = anotar(s, CARTERA.salario.replaceAll('{m}', `$${ECONOMIA.salarioSemanal.toLocaleString('es-MX')}`));
  }
  if (e.dia - e.tarjeta.ultimoCorte >= 7) s = corte(s);
  return s;
}

/** El corte: él abre el estado de cuenta y pregunta por todo de una vez. */
export function corte(e: Estado): Estado {
  const nuevos = e.boletos.filter((b) => !b.registrado);
  let s: Estado = {
    ...e,
    tarjeta: { ...e.tarjeta, saldo: Math.min(e.tarjeta.limite, e.tarjeta.saldo + 6000), avisado: false, ultimoCorte: e.dia },
    boletos: e.boletos.map((b) => ({ ...b, registrado: true })),
  };
  const malos = nuevos.filter((b) => !b.justificado);
  if (!malos.length) return anotar(s, TARJETA.corteLimpio.replaceAll('{n}', e.nombre));
  for (const b of malos) {
    s = registrar(s, { tipo: 'boleto', lugar: b.lugar, hora: b.en, texto: `${b.nombre ?? b.concepto} · $${b.monto.toLocaleString('es-MX')}`, peso: b.tipo === 'transferencia' ? 6 : undefined });
  }
  s = ajustar(s, { sospecha: Math.min(15, malos.length * 3) });
  s = encolar(s, 'mensaje', ahora(s) + 1, null, { texto: '¿Me explicas el estado de cuenta?', de: 'el' });
  return anotar(s, TARJETA.corte.replaceAll('{n}', e.nombre));
}

/** Para la pantalla: el anillo de la tarjeta (0 a 1). */
export const anilloTarjeta = (e: Estado): number => Math.max(0, Math.min(1, e.tarjeta.saldo / e.tarjeta.limite));
