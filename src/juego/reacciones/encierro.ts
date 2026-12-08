import { ECONOMIA } from '../ajustes/ajustes';
import { DELITOS, ENCIERRO, MADRE, MOTIVOS, QUEJAS_DOSIS, VISITA, CALMAR, RISA } from '../datos/textos-encierro-locura-y-luto';
import type { Cargo, Numero } from '../datos/textos-encierro-locura-y-luto';
import type { Estado } from './reacciones-del-mundo';
import { elFuera, etapaDe, personas } from './reacciones-del-mundo';
import { cargoTarjeta } from './dinero';
import { escribirDe } from './chats';
import { ahora, ajustar, anotar, azar, clamp, contar, ponerSituacion, puertaFresca } from './sistemas-estado';
import type { Encierro, OpcionS, Rng } from './sistemas-estado';

/**
 * EL ENCIERRO
 * ===========
 * Con él loco (o en depresión) se puede llamar a la policía o al psiquiátrico y acusarlo, para
 * sacarlo de la casa por horas, días o meses. La llamada tiene tres pasos que no se saltan:
 * a quién, por qué (delito o motivo) y cuánto tiempo.
 *
 * - La barra va de 12 h a 12 meses (1 mes = 30 días de juego), en pasos de 12 h. El mínimo sube
 *   12 h por cada encierro previo (hasta 5 días) y otro poco con los cargos graves.
 * - En el psiquiátrico, más de 30 días necesita la firma de su mamá (se queda con una llave).
 * - Si el cargo no cuadra con lo que él hace, el encierro dura 30 % menos.
 * - La policía llega en 20 min y deja una multa; la ambulancia en 40 min y cobra cada día.
 * - Cárcel: sin visitas; sale más duro (lucidez +30, rabia +15).
 *   Psiquiátrico: visitas con dosis (alterar o sedar), quejas y calmarlo; sale dócil y deprimido.
 * - Cada encierro deja una secuela (máximo 5); bajan una cada 10 días sin encierro.
 *   Con 1+ pesadillas; con 3+ miedo a que lo encierres; con 5 la lucidez ya no pasa de 70.
 */

export const PASO_HORAS = 12;
export const HORAS_MES = 720;
export const HORAS_MAX = 8760;

/** Se puede acusar: él está loco o deprimido, sigue vivo y no está encerrado ya. */
export const puedeAcusar = (e: Estado): boolean => (e.final === 'loco' || e.final === 'depresion') && !elFuera(e) && !e.encierro;

/** Los dos números salen en contactos desde que se puede usarlos (y se quedan). */
export const fijosVisibles = (e: Estado): boolean => e.final === 'loco' || e.final === 'depresion' || e.cuenta.encierros > 0 || !!e.encierro;
/** Con él loco van clavados arriba y laten. */
export const fijosArriba = (e: Estado): boolean => e.final === 'loco';

export const catalogo = (n: Numero): readonly Cargo[] => (n === 'policia' ? DELITOS : MOTIVOS);
export const cargoPorId = (id: string): Cargo | undefined => [...DELITOS, ...MOTIVOS].find((c) => c.id === id);

/** El mínimo de la barra: 12 h + 12 por cada encierro previo (tope 5 días), y los graves suben. */
export function minHoras(e: Estado, cargo?: Cargo | null): number {
  const base = Math.min(120, PASO_HORAS + e.cuenta.encierros * PASO_HORAS);
  const extra = cargo ? (cargo.peso - 1) * PASO_HORAS : 0;
  return base + extra;
}

/** El máximo: un año, o 30 días en el psiquiátrico sin la firma de su familia. */
export const maxHoras = (n: Numero, firma: boolean): number => (n === 'psiquiatrico' && !firma ? HORAS_MES : HORAS_MAX);

/** ¿El cargo cuadra con lo que él hace? (si no, lo sueltan antes) */
export function cuadra(e: Estado, cargoId: string): boolean {
  switch (cargoId) {
    case 'escandalo':
    case 'orden':
      return e.rabia >= 30 || e.cuenta.gritos > 0 || e.final === 'loco';
    case 'agresiones':
    case 'resistencia':
      return e.rabia >= 55;
    case 'vagancia':
      return etapaDe(e) >= 5 || !!e.final;
    case 'brote':
      return e.final === 'loco';
    case 'insomnio':
      return e.carga > 0 || e.final === 'loco';
    case 'crisis':
      return e.quiebre >= 85;
    case 'desorientacion':
      return e.lucidez < 50;
    case 'riesgo':
      return e.final === 'depresion';
    default:
      return true;
  }
}

/** Las horas en palabras: «12 h», «3 días», «2 meses». */
export function enPalabras(horas: number): string {
  if (horas < 24) return `${horas} h`;
  const d = Math.round(horas / 24);
  if (d < 30) return `${d} ${d === 1 ? 'día' : 'días'}`;
  const m = Math.round(d / 30);
  return `${m} ${m === 1 ? 'mes' : 'meses'}`;
}

/** Su mamá firma: queda con llave de la casa. */
export function firmar(e: Estado): Estado {
  if (e.madreLlave) return e;
  return anotar({ ...e, madreLlave: true, familia: clamp(e.familia + 10) }, ENCIERRO.firma);
}

/** Confirmar la llamada: ya vienen por él. */
export function acusar(e: Estado, n: Numero, cargoId: string, horas: number): Estado {
  if (!puedeAcusar(e)) return e;
  const cargo = cargoPorId(cargoId);
  if (!cargo) return e;
  const firma = n === 'psiquiatrico' && e.madreLlave;
  const h = Math.max(minHoras(e, cargo), Math.min(maxHoras(n, firma), horas));
  const incoherente = !cuadra(e, cargoId);
  const t = ahora(e);
  const encierro: Encierro = {
    tipo: n === 'policia' ? 'carcel' : 'psiquiatrico',
    llega: t + (n === 'policia' ? 20 : 40),
    desde: 0,
    hasta: 0,
    dura: Math.round(h * 60 * (incoherente ? 0.7 : 1)),
    dosis: 'ninguna',
    subidas: 0,
    visitas: 0,
    motivo: cargoId,
    incoherente,
    firma,
    proximaQueja: 0,
    dentro: false,
    promesa: false,
    ultimoCobro: 0,
  };
  let s: Estado = { ...e, encierro };
  // La multa entra sola al confirmar.
  if (n === 'policia') s = cargoTarjeta(s, ENCIERRO.multa, ECONOMIA.multaPolicia, s.lugar);
  return anotar(s, ENCIERRO.yaVienen);
}

/** Se lo llevan: la casa queda vacía y su gente se entera. */
function seLoLlevan(e: Estado, rng: Rng): Estado {
  const enc = e.encierro;
  if (!enc) return e;
  const t = ahora(e);
  let s: Estado = { ...e, encierro: { ...enc, dentro: true, desde: t, hasta: t + enc.dura, ultimoCobro: t }, angustia: 30 };
  // Si estaba tocando tu puerta, ya no.
  if (s.puerta.tocando) s = { ...s, puerta: puertaFresca() };
  const n = s.nombre;
  s = anotar(s, (enc.tipo === 'carcel' ? ENCIERRO.llegaPolicia : ENCIERRO.llegaAmbulancia).replaceAll('{n}', n));
  if (enc.incoherente) s = anotar(s, ENCIERRO.incoherente);
  // Su círculo se entera el mismo día: lo comentan, y su mamá lo cuenta con vergüenza.
  const circulo = s.contactos.filter((c) => !c.muerto && c.persona && personas(s.ciclo).some((p) => p.id === c.persona && ['hermano', 'amigo', 'companero'].includes(p.rol)));
  s = { ...s, contactos: s.contactos.map((c) => (circulo.includes(c) && c.vence !== null ? { ...c, vence: c.vence - 30 } : c)) };
  const quien = circulo.length ? azar(circulo, rng) : null;
  if (quien) {
    s = anotar(s, ENCIERRO.circulo.replaceAll('{n}', n).replaceAll('{c}', quien.nombre));
    s = escribirDe(s, quien.id, ENCIERRO.circuloMensaje.replaceAll('{n}', n));
  }
  s = { ...s, carinoMadre: clamp(s.carinoMadre - 5) };
  s = escribirDe(s, MADRE.id, ENCIERRO.madre);
  return s;
}

/** Sale: según dónde estuvo, vuelve más duro o más dócil. Deja una secuela. */
function sale(e: Estado): Estado {
  const enc = e.encierro;
  if (!enc) return e;
  const t = ahora(e);
  let s: Estado = { ...e, encierro: null, angustia: 0, secuelas: Math.min(5, e.secuelas + 1), ultimoEncierro: t };
  s = contar(s, 'encierros');
  if (enc.tipo === 'carcel') {
    s = ajustar({ ...s, lucidez: clamp(s.lucidez + 30) }, { rabia: 15, sospecha: 8 });
    return anotar(s, ENCIERRO.saleCarcel.replaceAll('{n}', s.nombre));
  }
  s = { ...s, miedo: clamp(s.miedo + 10), final: 'depresion' };
  return anotar(s, ENCIERRO.salePsiq.replaceAll('{n}', s.nombre));
}

/** Paso del encierro: llegan por él, cobran el día, se queja con la dosis, sale; y las secuelas. */
export function pasoEncierro(e: Estado, rng: Rng = Math.random): Estado {
  const t = ahora(e);
  let s = e;
  // Las secuelas: pesadillas a las 3 de la mañana, bajan una cada 10 días sin encierro.
  if (!s.encierro && s.secuelas > 0) {
    if (s.reloj === 180 && !elFuera(s)) s = anotar({ ...s, carga: s.carga + 1 }, ENCIERRO.pesadilla.replaceAll('{n}', s.nombre));
    if (t - s.ultimoEncierro >= 10 * 1440) s = anotar({ ...s, secuelas: s.secuelas - 1, ultimoEncierro: t }, ENCIERRO.secuelaBaja.replaceAll('{n}', s.nombre));
  }
  if (s.secuelas >= 5 && s.lucidez > 70) s = { ...s, lucidez: 70 };
  const enc = s.encierro;
  if (!enc) return s;
  if (!enc.dentro) return t >= enc.llega ? seLoLlevan(s, rng) : s;
  if (t >= enc.hasta) return sale(s);
  // El psiquiátrico cobra cada día.
  if (enc.tipo === 'psiquiatrico' && t - enc.ultimoCobro >= 1440) {
    s = cargoTarjeta({ ...s, encierro: { ...enc, ultimoCobro: t } }, ENCIERRO.dia, ECONOMIA.psiquiatricoDia, 'psiquiatrico');
  }
  // Con la dosis alta se queja (solo lo oyes si estás ahí). Si no lo calmas, cada vez más seguido.
  const e2 = s.encierro;
  if (e2 && e2.dosis !== 'ninguna' && s.lugar === 'psiquiatrico' && t >= e2.proximaQueja) {
    const cada = s.angustia >= 60 ? 25 : 40;
    s = {
      ...s,
      encierro: { ...e2, proximaQueja: t + cada },
      angustia: clamp(s.angustia + 8),
      carga: s.carga + 0.5,
      quejaTexto: azar(QUEJAS_DOSIS, rng),
      senal: { ...s.senal, queja: s.senal.queja + 1 },
    };
  }
  return s;
}

/* ---------- la visita ---------- */

const op = (id: keyof typeof VISITA, off = false): OpcionS => {
  const v = VISITA[id];
  return typeof v === 'string' ? { id, texto: v } : { id, texto: v.texto, detalle: v.detalle, off };
};

/** Llegas a donde está: en la cárcel no hay visitas; en el psiquiátrico se abre el panel. */
export function situacionVisita(e: Estado): Estado {
  const enc = e.encierro;
  if (!enc?.dentro || e.lugar !== enc.tipo) return e;
  if (enc.tipo === 'carcel') return anotar(e, ENCIERRO.sinVisitas);
  const s: Estado = { ...e, encierro: { ...enc, visitas: enc.visitas + 1 } };
  return ponerSituacion(s, {
    tipo: 'visita',
    titulo: VISITA.titulo,
    texto: ENCIERRO.visita.replaceAll('{n}', e.nombre),
    opciones: [op('alterar', enc.dosis === 'alterar'), op('sedar', enc.dosis === 'sedar'), op('calmar'), op('llevar'), op('prometer', enc.promesa), op('irme')],
    datos: {},
  });
}

/** La mano en el brazo: baja su angustia; por dentro te ríes (y la crueldad sube). */
export function calmar(e: Estado, rng: Rng = Math.random): Estado {
  let s = ajustar({ ...e, angustia: clamp(e.angustia - 15), crueldad: e.crueldad + 1 }, { sat: 2, tierno: 4 });
  if (s.encierro) s = { ...s, encierro: { ...s.encierro, proximaQueja: ahora(s) + 40 } };
  s = anotar(s, `${azar(CALMAR, rng)} ${azar(RISA, rng)}`);
  if (s.crueldad >= 5 && !s.pobrecito) s = anotar({ ...s, pobrecito: true }, ENCIERRO.pobrecito);
  return s;
}

/** Lo que eliges en la visita. */
export function elegirVisita(e: Estado, opcion: string, rng: Rng = Math.random): Estado {
  const enc = e.encierro;
  if (!enc?.dentro) return e;
  const t = ahora(e);
  const n = e.nombre;
  switch (opcion) {
    case 'alterar':
      return anotar({ ...e, lucidez: clamp(e.lucidez - 15), angustia: clamp(e.angustia + 10), encierro: { ...enc, dosis: 'alterar', subidas: enc.subidas + 1, proximaQueja: t + 2 } }, VISITA.alterado.replaceAll('{n}', n));
    case 'sedar':
      return anotar({ ...e, lucidez: clamp(e.lucidez - 25), angustia: clamp(e.angustia + 5), encierro: { ...enc, dosis: 'sedar', subidas: enc.subidas + 1, proximaQueja: t + 2 } }, VISITA.sedado.replaceAll('{n}', n));
    case 'calmar':
      return calmar(e, rng);
    case 'llevar':
      return anotar(ajustar({ ...e, angustia: clamp(e.angustia - 20) }, { confianza: 10, tierno: 10, sospecha: -5 }), VISITA.llevado.replaceAll('{n}', n));
    case 'prometer':
      return anotar({ ...e, angustia: clamp(e.angustia - 15), encierro: { ...enc, promesa: true } }, VISITA.prometido.replaceAll('{n}', n));
    default:
      return anotar(ajustar({ ...e, angustia: clamp(e.angustia + 10) }, { quiebre: 2 }), VISITA.ido.replaceAll('{n}', n));
  }
}
