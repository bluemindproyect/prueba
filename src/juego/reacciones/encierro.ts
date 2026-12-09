import { ECONOMIA } from '../ajustes/ajustes';
import {
  DELITOS,
  DOSIS_VISTA,
  ENCIERRO,
  LLEGA_VISITA,
  MADRE,
  MOTIVOS,
  QUEJAS_ALTERADO,
  QUEJAS_CARCEL,
  QUEJAS_DOSIS,
  QUEJAS_PSIQUIATRICO,
  QUEJAS_SEDADO,
  REINCIDE,
  SALIDA_PESADA,
  VISITA,
  VISITA_CARCEL,
  CALMAR,
  LLAMADA_DENTRO,
  RISA,
} from '../datos/textos-encierro-locura-y-luto';
import type { PideDentro } from '../datos/textos-encierro-locura-y-luto';
import { SUPO_MADRE } from '../datos/textos-mensajes-hud';
import type { Cargo, Numero } from '../datos/textos-encierro-locura-y-luto';
import { LUGARES_ESPECIALES } from '../datos/datos-lugares-personas-y-tiempos';
import type { Lugar } from '../datos/datos-lugares-personas-y-tiempos';
import type { Estado } from './reacciones-del-mundo';
import { elFuera, etapaDe, lugares, personas } from './reacciones-del-mundo';
import { velorioAbierto } from './finales';
import { cargoTarjeta } from './dinero';
import { escribirDe } from './chats';
import { cuando } from './fechas';
import { ahora, ajustar, anotar, azar, clamp, contar, ponerSituacion, puertaFresca } from './sistemas-estado';
import type { Encierro, OpcionS, Rng } from './sistemas-estado';

/**
 * EL ENCIERRO
 * ===========
 * Cuando quieras se puede llamar a la policía o al psiquiátrico y acusarlo, para
 * sacarlo de la casa por horas, días o meses. La llamada tiene tres pasos que no se saltan:
 * a quién, por qué (delito o motivo) y cuánto tiempo.
 *
 * - La barra va de 12 h a 12 meses (1 mes = 30 días de juego), en pasos de 12 h. El mínimo sube
 *   12 h por cada encierro previo (hasta 5 días) y otro poco con los cargos graves.
 * - En el psiquiátrico, más de 30 días necesita la firma de su mamá (se queda con una llave).
 * - Si el cargo no cuadra con lo que él hace, el encierro dura 30 % menos.
 * - La policía llega en 20 min y deja una multa; la ambulancia en 40 min y cobra cada día.
 * - Cárcel: visitas a través de las rejas (hablarle, llevarle algo, prometer, reírte por dentro);
 *   la primera vez sale más duro (lucidez +30, rabia +15), y cada vez más roto.
 *   Psiquiátrico: visitas con dosis (alterar o sedar), quejas y calmarlo; sale dócil y deprimido.
 * - Si estás ahí, se queja en voz alta (globo encima de él), y cada vez más seguido.
 * - Cada encierro pesa más que el anterior (`nivelSufrimiento`, sale de `cuenta.encierros`):
 *   llega con más angustia, la angustia le sube más rápido por hora, se queja más seguido y más
 *   desesperado, y al salir trae más miedo, más quiebre, más carga y menos lucidez.
 * - Cada encierro deja una secuela (máximo 5); bajan una cada 10 días sin encierro.
 *   Con 1+ pesadillas; con 3+ miedo a que lo encierres; con 5 la lucidez ya no pasa de 70.
 *   Las secuelas que no han bajado hacen que el siguiente pese más (`pesoEncierro`).
 */

export const PASO_HORAS = 12;
export const HORAS_MES = 720;
export const HORAS_MAX = 8760;

/* ---------- lo que pesa cada encierro ---------- */

/** Veces que lo has encerrado, contando el de ahora. */
export const vecesEncerrado = (e: Pick<Estado, 'cuenta' | 'encierro'>): number => e.cuenta.encierros + (e.encierro?.dentro ? 1 : 0);

/** Qué tan hondo le pega (0 a 3): el primer encierro es 0, del cuarto en adelante es 3. */
export const nivelSufrimiento = (e: Pick<Estado, 'cuenta'>): number => Math.max(0, Math.min(3, e.cuenta.encierros));

/** El peso continuo: cada encierro pasado suma, y las secuelas que no han bajado también (1 a 4). */
export const pesoEncierro = (e: Pick<Estado, 'cuenta' | 'secuelas'>): number => Math.min(4, 1 + e.cuenta.encierros * 0.5 + e.secuelas * 0.25);

/** Minutos de juego entre una queja y otra mientras estás ahí: más seguido con cada encierro. */
const CADA_QUEJA = [20, 14, 10, 7] as const;
export function cadaQueja(e: Estado): number {
  let m: number = CADA_QUEJA[nivelSufrimiento(e)];
  if (e.angustia >= 70) m *= 0.75;
  if (e.encierro?.dosis === 'sedar') m *= 1.4;
  return Math.max(6, Math.round(m));
}

/** La queja que suelta: según dónde está, la dosis y su nivel (con la angustia al tope, un nivel más). */
export function lineaQueja(e: Estado, rng: Rng = Math.random): string {
  const enc = e.encierro;
  const n = Math.min(3, nivelSufrimiento(e) + (e.angustia >= 85 ? 1 : 0));
  const extra = n < 2 ? QUEJAS_DOSIS : [];
  const lista: readonly string[] =
    !enc || enc.tipo === 'carcel'
      ? QUEJAS_CARCEL[n]
      : enc.dosis === 'sedar'
        ? [...QUEJAS_SEDADO[n], ...extra]
        : enc.dosis === 'alterar'
          ? [...QUEJAS_ALTERADO[n], ...extra]
          : QUEJAS_PSIQUIATRICO[n];
  const nuevas = lista.filter((l) => l !== e.quejaTexto);
  return azar(nuevas.length ? nuevas : lista, rng);
}

/** Cuánto le sube la angustia por cada hora adentro. */
function angustiaPorHora(e: Estado): number {
  const d = e.encierro?.dosis;
  return (1 + pesoEncierro(e) * 1.5) * (d === 'sedar' ? 0.5 : d === 'alterar' ? 1.3 : 1);
}

/* ---------- el mapa ---------- */

/**
 * Los lugares a los que puedes ir: los de siempre, la cárcel y el psiquiátrico (siempre), el
 * velorio mientras está abierto y el hospital si él está en coma.
 */
export function lugaresDelMapa(e: Estado): Lugar[] {
  const extra = LUGARES_ESPECIALES.filter((l) => l.id === 'carcel' || l.id === 'psiquiatrico' || (l.id === 'velorio' && velorioAbierto(e)) || (l.id === 'hospital' && e.final === 'coma'));
  return [...lugares(e.ciclo), ...extra];
}

/** Se puede acusar cuando quieras: basta con que siga vivo y no esté encerrado ya. Si el cargo no
 * cuadra con lo que él hace, lo sueltan antes (ver `cuadra`). */
export const puedeAcusar = (e: Estado): boolean => !elFuera(e) && !e.encierro;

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
  const nivel = nivelSufrimiento(e);
  // Cada vez llega con más angustia: ya sabe lo que le espera.
  let s: Estado = { ...e, encierro: { ...enc, dentro: true, desde: t, hasta: t + enc.dura, ultimoCobro: t, proximaQueja: 0 }, angustia: clamp(30 + nivel * 15) };
  // Si estaba tocando tu puerta, ya no.
  if (s.puerta.tocando) s = { ...s, puerta: puertaFresca() };
  const n = s.nombre;
  s = anotar(s, (enc.tipo === 'carcel' ? ENCIERRO.llegaPolicia : ENCIERRO.llegaAmbulancia).replaceAll('{n}', n));
  if (REINCIDE[nivel]) s = anotar(s, REINCIDE[nivel].replaceAll('{n}', n));
  if (enc.incoherente) s = anotar(s, ENCIERRO.incoherente);
  // Su círculo se entera el mismo día: lo comentan, y su mamá lo cuenta con vergüenza.
  const circulo = s.contactos.filter((c) => !c.muerto && c.persona && personas(s.ciclo).some((p) => p.id === c.persona && ['hermano', 'amigo', 'companero'].includes(p.rol)));
  s = { ...s, contactos: s.contactos.map((c) => (circulo.includes(c) && c.vence !== null ? { ...c, vence: c.vence - 30 } : c)) };
  const quien = circulo.length ? azar(circulo, rng) : null;
  if (quien) {
    s = anotar(s, ENCIERRO.circulo.replaceAll('{n}', n).replaceAll('{c}', quien.nombre));
    s = escribirDe(s, quien.id, ENCIERRO.circuloMensaje.replaceAll('{n}', n), 'escierto');
  }
  s = { ...s, carinoMadre: clamp(s.carinoMadre - 5) };
  s = escribirDe(s, MADRE.id, SUPO_MADRE[enc.tipo].texto, SUPO_MADRE[enc.tipo].tema);
  return s;
}

/**
 * Sale: según dónde estuvo, vuelve más duro o más dócil. Deja una secuela. Con cada encierro sale
 * peor: más miedo (y más con la angustia que trae), más quiebre y carga, menos lucidez. De la
 * cárcel, del tercero en adelante y con la angustia alta, ya no sale con rabia: sale apagado.
 */
function sale(e: Estado): Estado {
  const enc = e.encierro;
  if (!enc) return e;
  const t = ahora(e);
  const nivel = nivelSufrimiento(e);
  const peso = pesoEncierro(e);
  const a = e.angustia;
  let s: Estado = { ...e, encierro: null, angustia: 0, secuelas: Math.min(5, e.secuelas + 1), ultimoEncierro: t };
  s = contar(s, 'encierros');
  s = { ...s, miedo: clamp(s.miedo + Math.round(4 + peso * 6 + a / 10)), carga: s.carga + nivel, quiebre: clamp(s.quiebre + nivel * 2) };
  const pesada = SALIDA_PESADA[nivel] ? ` ${SALIDA_PESADA[nivel].replaceAll('{n}', s.nombre)}` : '';
  if (enc.tipo === 'carcel') {
    s = ajustar({ ...s, lucidez: clamp(s.lucidez + 30 - nivel * 14) }, { rabia: Math.max(0, 15 - nivel * 5), sospecha: 8 });
    if (nivel >= 2 && a >= 70) s = { ...s, final: 'depresion' };
    return anotar(s, ENCIERRO.saleCarcel.replaceAll('{n}', s.nombre) + pesada);
  }
  s = { ...s, lucidez: clamp(s.lucidez - nivel * 6), final: 'depresion' };
  return anotar(s, ENCIERRO.salePsiq.replaceAll('{n}', s.nombre) + pesada);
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
  // Adentro la angustia le sube sola cada hora, y más rápido con cada encierro.
  if (t > enc.desde && (t - enc.desde) % 60 === 0) s = { ...s, angustia: clamp(s.angustia + angustiaPorHora(s)) };
  // Si estás ahí, se queja en voz alta: más seguido y más desesperado con cada encierro. Con la
  // dosis alta, cada queja le sube más la angustia y le deja carga.
  const e2 = s.encierro;
  if (e2 && s.lugar === e2.tipo && t >= e2.proximaQueja) {
    const nivel = nivelSufrimiento(s);
    const dosis = e2.dosis !== 'ninguna';
    s = {
      ...s,
      encierro: { ...e2, proximaQueja: t + cadaQueja(s) },
      angustia: clamp(s.angustia + (dosis ? 8 : 2) + nivel),
      carga: s.carga + (dosis ? 0.5 : 0),
      quejaTexto: lineaQueja(s, rng),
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

type OpcionCarcel = 'hablar' | 'llevar' | 'prometer' | 'reirte' | 'mirar' | 'irme';
const opC = (id: OpcionCarcel, off = false): OpcionS => ({ id, texto: VISITA_CARCEL[id].texto, detalle: VISITA_CARCEL[id].detalle, off });

/** El panel de la visita: en la cárcel a través de las rejas; en el psiquiátrico, con la dosis. */
export function abrirVisita(e: Estado): Estado {
  const enc = e.encierro;
  if (!enc?.dentro || e.lugar !== enc.tipo || e.situacion?.tipo === 'visita') return e;
  const llega = LLEGA_VISITA[enc.tipo][nivelSufrimiento(e)].replaceAll('{n}', e.nombre);
  if (enc.tipo === 'carcel') {
    return ponerSituacion(e, {
      tipo: 'visita',
      titulo: VISITA_CARCEL.titulo,
      texto: llega,
      opciones: [opC('hablar'), opC('llevar'), opC('prometer', enc.promesa), opC('reirte'), opC('mirar'), opC('irme')],
      datos: {},
    });
  }
  const dosis = enc.dosis === 'ninguna' ? '' : ` ${DOSIS_VISTA[enc.dosis]}`;
  return ponerSituacion(e, {
    tipo: 'visita',
    titulo: VISITA.titulo,
    texto: llega + dosis,
    opciones: [op('alterar', enc.dosis === 'alterar'), op('sedar', enc.dosis === 'sedar'), op('calmar'), op('llevar'), op('prometer', enc.promesa), op('mirar'), op('irme')],
    datos: {},
  });
}

/** Llegas a donde está: cuenta como visita y se abre el panel. */
export function situacionVisita(e: Estado): Estado {
  const enc = e.encierro;
  if (!enc?.dentro || e.lugar !== enc.tipo) return e;
  return abrirVisita({ ...e, encierro: { ...enc, visitas: enc.visitas + 1 } });
}

/** A las cinco de crueldad, un segundo de lástima. */
function lastima(s: Estado): Estado {
  return s.crueldad >= 5 && !s.pobrecito ? anotar({ ...s, pobrecito: true }, ENCIERRO.pobrecito) : s;
}

/** La mano en el brazo: baja su angustia; por dentro te ríes (y la crueldad sube). */
export function calmar(e: Estado, rng: Rng = Math.random): Estado {
  let s = ajustar({ ...e, angustia: clamp(e.angustia - 15), crueldad: e.crueldad + 1 }, { sat: 2, tierno: 4 });
  // Con cada encierro la calma le dura menos.
  if (s.encierro) s = { ...s, encierro: { ...s.encierro, proximaQueja: ahora(s) + Math.round(40 / (1 + nivelSufrimiento(s) * 0.5)) } };
  s = anotar(s, `${azar(CALMAR, rng)} ${azar(RISA, rng)}`);
  return lastima(s);
}

/** Lo que eliges en la visita de la cárcel. */
function elegirVisitaCarcel(e: Estado, opcion: string, rng: Rng): Estado {
  const enc = e.encierro;
  if (!enc) return e;
  const n = e.nombre;
  const nivel = nivelSufrimiento(e);
  switch (opcion) {
    case 'hablar':
      return anotar(ajustar({ ...e, angustia: clamp(e.angustia - (10 - nivel * 2)) }, { tierno: 4, confianza: 3 }), VISITA_CARCEL.hablado[nivel].replaceAll('{n}', n));
    case 'llevar':
      return anotar(ajustar({ ...e, angustia: clamp(e.angustia - (20 - nivel * 4)) }, { confianza: 10, tierno: 10, sospecha: -5 }), VISITA_CARCEL.llevado.replaceAll('{n}', n));
    case 'prometer':
      return anotar({ ...e, angustia: clamp(e.angustia - 15), encierro: { ...enc, promesa: true } }, VISITA_CARCEL.prometido.replaceAll('{n}', n));
    case 'reirte':
      return lastima(anotar(ajustar({ ...e, crueldad: e.crueldad + 1 }, { sat: 3 }), `${VISITA_CARCEL.reir} ${azar(RISA, rng)}`));
    case 'mirar':
      return anotar(e, VISITA_CARCEL.mirado);
    default:
      return anotar(ajustar({ ...e, angustia: clamp(e.angustia + 10 + nivel * 3) }, { quiebre: 2 }), VISITA_CARCEL.ido.replaceAll('{n}', n));
  }
}

/** Cambiarle la dosis (en la visita o por teléfono). */
function ponerDosis(e: Estado, dosis: 'alterar' | 'sedar'): Estado {
  const enc = e.encierro;
  if (!enc?.dentro) return e;
  const t = ahora(e);
  const efecto = dosis === 'sedar' ? { lucidez: clamp(e.lucidez - 25), angustia: clamp(e.angustia + 5) } : { lucidez: clamp(e.lucidez - 15), angustia: clamp(e.angustia + 10) };
  return { ...e, ...efecto, encierro: { ...enc, dosis, subidas: enc.subidas + 1, proximaQueja: t + 2 } };
}

/* ---------- llamar con él adentro ---------- */

/** ¿Este número es el del lugar donde está? */
export const llamasAlLugar = (e: Estado, n: Numero): boolean => !!e.encierro?.dentro && (n === 'policia' ? e.encierro.tipo === 'carcel' : e.encierro.tipo === 'psiquiatrico');

/** Hasta cuándo lo pueden tener (sin la firma, 30 días en el psiquiátrico). */
const topeDe = (e: Estado, enc: Encierro): number => enc.desde + maxHoras(enc.tipo === 'carcel' ? 'policia' : 'psiquiatrico', enc.firma || e.madreLlave) * 60;

/** Lo que dice la voz al contestar: cuándo sale. */
export const vozDentro = (e: Estado, n: Numero): string =>
  llamasAlLugar(e, n) && e.encierro ? LLAMADA_DENTRO.contesta[n].replaceAll('{n}', e.nombre).replace('{f}', cuando(e.encierro.hasta, ahora(e))) : LLAMADA_DENTRO.otroLado[n];

/** Lo que les puedes pedir por teléfono. */
export function opcionesDentro(e: Estado, n: Numero): OpcionS[] {
  const enc = e.encierro;
  if (!enc || !llamasAlLugar(e, n)) return [];
  const t = ahora(e);
  const o = (id: PideDentro, off = false, detalle?: string): OpcionS => ({ id, texto: LLAMADA_DENTRO.opciones[id].texto, detalle: detalle ?? LLAMADA_DENTRO.opciones[id].detalle, off });
  const enTope = enc.hasta >= topeDe(e, enc);
  const pronto = enc.hasta <= t + 60;
  if (n === 'policia') return [o('cargo', enTope), o('retirar', pronto)];
  return [o('sedar', enc.dosis === 'sedar'), o('alterar', enc.dosis === 'alterar'), o('quitar', enc.dosis === 'ninguna'), o('alargar', enTope, enTope ? LLAMADA_DENTRO.tope : undefined), o('alta', pronto)];
}

/** Pides algo por teléfono. La respuesta de la voz queda en `ultima`. */
export function llamarDentro(e: Estado, n: Numero, id: string): Estado {
  const enc = e.encierro;
  if (!enc || !llamasAlLugar(e, n)) return e;
  const t = ahora(e);
  const dicho = (s: Estado, k: PideDentro): Estado => anotar(s, LLAMADA_DENTRO.hecho[k].replace('{f}', cuando(s.encierro?.hasta ?? t, t)));
  switch (id) {
    case 'sedar':
    case 'alterar':
      return dicho(ponerDosis(e, id), id);
    case 'quitar':
      return dicho({ ...e, lucidez: clamp(e.lucidez + 10), encierro: { ...enc, dosis: 'ninguna' } }, 'quitar');
    case 'alargar':
    case 'cargo':
      return dicho({ ...e, encierro: { ...enc, hasta: Math.min(enc.hasta + 3 * 1440, topeDe(e, enc)) } }, id);
    case 'alta':
    case 'retirar': {
      const s: Estado = { ...e, encierro: { ...enc, hasta: Math.min(enc.hasta, t + 60) } };
      return dicho(id === 'retirar' ? ajustar(s, { sospecha: 5 }) : s, id);
    }
    default:
      return e;
  }
}

/** Lo que eliges en la visita. */
export function elegirVisita(e: Estado, opcion: string, rng: Rng = Math.random): Estado {
  const enc = e.encierro;
  if (!enc?.dentro) return e;
  if (enc.tipo === 'carcel') return elegirVisitaCarcel(e, opcion, rng);
  const t = ahora(e);
  const n = e.nombre;
  const nivel = nivelSufrimiento(e);
  switch (opcion) {
    case 'alterar':
      return anotar(ponerDosis(e, 'alterar'), VISITA.alterado.replaceAll('{n}', n));
    case 'sedar':
      return anotar(ponerDosis(e, 'sedar'), VISITA.sedado.replaceAll('{n}', n));
    case 'calmar':
      return calmar(e, rng);
    case 'llevar':
      return anotar(ajustar({ ...e, angustia: clamp(e.angustia - (20 - nivel * 4)) }, { confianza: 10, tierno: 10, sospecha: -5 }), VISITA.llevado.replaceAll('{n}', n));
    case 'prometer':
      return anotar({ ...e, angustia: clamp(e.angustia - 15), encierro: { ...enc, promesa: true } }, VISITA.prometido.replaceAll('{n}', n));
    case 'mirar':
      return anotar(e, VISITA.mirado);
    default:
      return anotar(ajustar({ ...e, angustia: clamp(e.angustia + 10 + nivel * 3) }, { quiebre: 2 }), VISITA.ido.replaceAll('{n}', n));
  }
}
