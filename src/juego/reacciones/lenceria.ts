import { CONJUNTOS, LENCERIA, NOMBRE_SITIO, PRECIO_LENCERIA, SITIOS_PRENDA } from '../datos/textos-lenceria';
import type { Conjunto, SitioLibre } from '../datos/textos-lenceria';
import type { Estado } from './reacciones-del-mundo';
import { avanzar, lugarPorId, personas, tramoEl } from './reacciones-del-mundo';
import { pedirPago } from './dinero';
import type { Cobro } from './dinero';
import { registrar } from './tablero';
import { MENUS } from '../datos/textos-pantalla-sistemas';
import { acumular, ahora, anotar, contar, ponerSituacion } from './sistemas-estado';
import type { Prenda, Rng, SitioPrenda } from './sistemas-estado';

/**
 * La lencería. Se elige como cualquier prenda y la tela guarda lo que pasó:
 * - La puesta: recién bañada está limpia; puesta sin bañarte después del acto, se marca.
 * - La mancha: sube 4 por minuto mientras la traes sin bañarte; al secarse se pone tiesa y cambia
 *   de color; con 80 o más atraviesa y mancha la ropa de encima. La lavadora la baja 20.
 * - El sitio: donde la dejas, ahí se queda, a la vista de quien entre (en el buró, a la altura de
 *   los ojos; en el baño se moja y se mezcla con la toalla).
 * - El hallazgo: si él entra a ese cuarto, la encuentra, la huele y se la guarda. Ese conjunto
 *   ya no vuelve al cajón (reponerlo cuesta 350 y deja boleto) y entra a su tablero con peso 15.
 */

export const PESO_HALLAZGO = 15;
/** Por minuto, qué tan fácil la ve según dónde quedó. */
const CHANCE_HALLAZGO: Record<'piso' | 'cama' | 'buro' | 'bano', number> = { buro: 0.3, piso: 0.15, cama: 0.1, bano: 0.04 };
const A_LA_VISTA = new Set<SitioPrenda>(['piso', 'cama', 'buro', 'bano']);

export const conjuntoDe = (p: Prenda): Conjunto => CONJUNTOS.find((c) => c.id === p.conjunto) ?? CONJUNTOS[0];
export const puesta = (e: Estado): Prenda | undefined => e.prendas.find((p) => p.sitio === 'puesta');
/**
 * Cómo le pega verse la verga blanca, según su etapa (0 Confianza … 5 Quiebre): primero no entiende
 * (`CARA_CONFUSION`) y luego le gana la tristeza o, en Celos y Rabia, el enojo.
 */
export const humorAlVer = (etapa: number): 'tristeza' | 'enojo' => (etapa === 2 || etapa === 3 ? 'enojo' : 'tristeza');
export const CARA_CONFUSION = 'confundido';
/** Su cara después de la confusión, según su etapa. */
export const CARA_VE_RASTRO = ['decepcionado', 'triste', 'ceño', 'furioso', 'vidrioso', 'llanto'] as const;
/** Su cara cuando no te cree, según su etapa. */
export const CARA_NO_CREE = ['triste', 'decepcionado', 'mandibula', 'furioso', 'lloriqueo', 'sollozo'] as const;

/**
 * Si se traga la excusa: lo que vale la excusa de entrada, menos lo blanca que trae la verga
 * (`mancha`, 0 a 1), menos si te está tocando ahí y menos entre más celoso anda (etapa).
 */
export function creeExcusa(base: number, mancha: number, etapa: number, toca: boolean, rng: Rng = Math.random): boolean {
  const p = base - mancha * 0.4 - (toca ? 0.15 : 0) - Math.max(0, etapa - 1) * 0.07;
  return rng() < Math.max(0.05, Math.min(0.95, p));
}

/** Tuviste un encuentro hoy y no te has bañado. */
export const sinBano = (e: Estado): boolean => !!e.residuoOtro && e.residuoOtro.dia === e.dia;
/** Con quién estuviste (el del rastro o el del olor), para los textos del baño. */
export const nombreDelOtro = (e: Estado): string => personas(e.ciclo).find((p) => p.id === (e.residuoOtro?.con ?? e.cuerpo.olorDe))?.nombre ?? 'el otro';
/** Las que tienes en el cajón (la que se guardó él ya no cuenta). */
export const enArmario = (e: Estado): Prenda[] => e.prendas.filter((p) => p.sitio === 'armario');
/** Las que dejaste en el cuarto donde estás. */
export const tiradasAqui = (e: Estado): Prenda[] => e.prendas.filter((p) => A_LA_VISTA.has(p.sitio) && p.lugar === e.lugar);
/** Los conjuntos que ya no tienes (se los quedó él). */
export const perdidas = (e: Estado): Prenda[] => e.prendas.filter((p) => p.sitio === 'guardadaPorEl');

const nombreOtro = (e: Estado, id: string | null | undefined): string => personas(e.ciclo).find((p) => p.id === id)?.nombre ?? 'el otro';
const sitioTexto = (e: Estado, s: SitioPrenda): string => NOMBRE_SITIO[s].replaceAll('{n}', e.nombre);
const f = (e: Estado, t: string, p: Prenda, sitio?: SitioPrenda): string =>
  t.replaceAll('{c}', conjuntoDe(p).nombre).replaceAll('{n}', e.nombre).replaceAll('{p}', nombreOtro(e, e.residuoOtro?.con)).replaceAll('{s}', sitio ? sitioTexto(e, sitio) : '');

const cambiar = (e: Estado, id: string, g: (p: Prenda) => Prenda): Estado => ({ ...e, prendas: e.prendas.map((p) => (p.id === id ? g(p) : p)) });

/** Te pones un conjunto (solo en un lugar privado). Si traías otro, vuelve al cajón. */
export function ponerLenceria(e: Estado, id: string): Estado {
  const p = e.prendas.find((x) => x.id === id);
  if (!p || p.sitio === 'guardadaPorEl' || p.sitio === 'puesta') return e;
  if (!lugarPorId(e.ciclo, e.lugar).privado) return anotar(e, LENCERIA.noPrivado);
  if (p.sitio !== 'armario' && p.lugar !== e.lugar) return e;
  let s: Estado = { ...e, prendas: e.prendas.map((x) => (x.sitio === 'puesta' ? { ...x, sitio: 'armario', lugar: null } : x)) };
  s = cambiar(s, id, (x) => ({ ...x, sitio: 'puesta', lugar: null }));
  s = avanzar(s, 3);
  return anotar(s, f(s, sinBano(s) ? LENCERIA.puestaSucia : LENCERIA.puesta, p));
}

/** Te la quitas: ¿dónde la dejas? */
export function quitarLenceria(e: Estado): Estado {
  const p = puesta(e);
  if (!p) return e;
  const escena = lugarPorId(e.ciclo, e.lugar).escena;
  const enCasa = lugarPorId(e.ciclo, e.lugar).zona === 'casa';
  const sitios: SitioLibre[] = ['piso'];
  if (escena === 'cama' || escena === 'hotel') sitios.push('cama', 'buro');
  if (escena === 'bano') sitios.push('bano');
  if (enCasa) sitios.push('armario');
  return ponerSituacion(e, {
    tipo: 'prenda',
    titulo: `👙 ${LENCERIA.quitar}`,
    texto: conjuntoDe(p).nombre,
    opciones: sitios.map((x) => ({ id: x, texto: SITIOS_PRENDA[x].texto, detalle: SITIOS_PRENDA[x].detalle })),
    datos: { prenda: p.id },
  });
}

/** La dejas donde dijiste: ahí se queda, a la vista de quien entre. */
export function dejarPrenda(e: Estado, id: string, sitio: SitioLibre): Estado {
  const p = e.prendas.find((x) => x.id === id);
  if (!p) return e;
  const t = ahora(e);
  if (sitio === 'armario') return anotar(cambiar(e, id, (x) => ({ ...x, sitio: 'armario', lugar: null })), f(e, LENCERIA.guardada, p));
  const humeda = sitio === 'bano' || (p.mancha > 0 && !p.seca);
  const s = cambiar(e, id, (x) => ({ ...x, sitio, lugar: e.lugar, humeda, dejadaEn: t }));
  return anotar(s, f(s, p.mancha > 0 ? LENCERIA.dejada : LENCERIA.dejadaLimpia, p, sitio));
}

/** Recoges la que dejaste aquí antes de que alguien la vea. */
export function recogerPrenda(e: Estado, id: string): Estado {
  const p = e.prendas.find((x) => x.id === id);
  if (!p || p.lugar !== e.lugar || !A_LA_VISTA.has(p.sitio)) return e;
  return anotar(cambiar(e, id, (x) => ({ ...x, sitio: 'armario', lugar: null })), f(e, LENCERIA.recogida, p, p.sitio));
}

/** La lavadora (en tu casa): baja 20 la mancha de todo lo que está en tu casa. */
export function lavar(e: Estado): Estado {
  const enCasa = (p: Prenda): boolean => p.sitio === 'armario' || (!!p.lugar && lugarPorId(e.ciclo, p.lugar).zona === 'casa' && A_LA_VISTA.has(p.sitio));
  const sucias = e.prendas.filter((p) => enCasa(p) && (p.mancha > 0 || p.sitio !== 'armario'));
  if (!sucias.length) return anotar(e, LENCERIA.nadaQueLavar);
  const ids = new Set(sucias.map((p) => p.id));
  const s: Estado = { ...e, prendas: e.prendas.map((p) => (ids.has(p.id) ? { ...p, mancha: Math.max(0, p.mancha - 20), sitio: 'armario', lugar: null, humeda: false, seca: false, atraveso: false } : p)) };
  return anotar(avanzar(s, 10), LENCERIA.lavada);
}

/** Reponer un conjunto que se quedó él: 350 con boleto. */
export function comprarLenceria(e: Estado, id: string): Estado {
  const p = e.prendas.find((x) => x.id === id && x.sitio === 'guardadaPorEl');
  if (!p) return e;
  return pedirPago(e, cobroLenceria(e, p), `👙 ${f(e, LENCERIA.comprar, p)}`);
}

/** Lo que cuesta reponer un conjunto (deja boleto de lencería). */
export const cobroLenceria = (e: Estado, p: Prenda): Cobro => ({ concepto: `Lencería · ${conjuntoDe(p).nombre}`, monto: PRECIO_LENCERIA, lugar: e.lugar, tras: `lenceria:${p.id}` });

/** Ya pagado: el conjunto nuevo llega limpio al cajón. */
export function reponerLenceria(e: Estado, id: string): Estado {
  const p = e.prendas.find((x) => x.id === id);
  if (!p) return e;
  return anotar(cambiar(e, id, (x) => ({ ...x, sitio: 'armario', lugar: null, mancha: 0, humeda: false, seca: false, atraveso: false })), f(e, LENCERIA.comprada, p));
}

/** Lo que dejó el encuentro: el rastro del otro (hasta que te bañes) y la lencería, en el piso. */
export function marcarResiduo(e: Estado, con: string): Estado {
  let s: Estado = { ...e, residuoOtro: { con, dia: e.dia } };
  const p = puesta(s);
  if (p) {
    s = cambiar(s, p.id, (x) => ({ ...x, mancha: Math.min(100, x.mancha + 25), sitio: 'piso', lugar: s.lugar, humeda: true, seca: false, dejadaEn: ahora(s) }));
    s = anotar(s, f(s, LENCERIA.tirada, p));
  }
  return s;
}

/** Al bañarte, lo del otro se va. */
export const banarseResiduo = (e: Estado): Estado => (e.residuoOtro ? { ...e, residuoOtro: null } : e);

/** Él encuentra una prenda que dejaste en el cuarto donde está. */
function hallazgo(e: Estado, p: Prenda): Estado {
  const t = ahora(e);
  const sitio = p.sitio;
  let s = cambiar(e, p.id, (x) => ({ ...x, sitio: 'guardadaPorEl', lugar: null }));
  s = acumular(s, { sospecha: 10 });
  s = registrar(s, { tipo: 'prenda', lugar: p.lugar ?? e.lugar, hora: t, texto: f(e, LENCERIA.ficha, p, sitio), peso: PESO_HALLAZGO });
  s = contar({ ...s, senal: { ...s.senal, golpe: s.senal.golpe + 1 }, sabe: [...s.sabe, f(e, LENCERIA.ficha, p, sitio)].slice(-12) }, 'vistos');
  return anotar(s, f(e, sitio === 'buro' ? LENCERIA.hallazgoBuro : LENCERIA.hallazgo, p, sitio));
}

/** Paso del tick: la mancha crece, la tela se seca y él encuentra lo que quedó a la vista. */
export function pasoLenceria(e: Estado, rng: Rng = Math.random): Estado {
  let s = e;
  if (s.residuoOtro && s.residuoOtro.dia !== s.dia) s = { ...s, residuoOtro: null };
  const t = ahora(s);
  const sucia = sinBano(s);
  for (const p0 of s.prendas) {
    const p = s.prendas.find((x) => x.id === p0.id) ?? p0;
    if (p.sitio === 'puesta' && sucia) {
      const mancha = Math.min(100, p.mancha + 4);
      s = cambiar(s, p.id, (x) => ({ ...x, mancha, humeda: true, seca: false }));
      if (p.mancha < 40 && mancha >= 40) s = anotar(s, LENCERIA.mancha);
      if (mancha >= 80 && !p.atraveso) {
        s = cambiar(s, p.id, (x) => ({ ...x, atraveso: true }));
        s = { ...s, cuerpo: { ...s.cuerpo, manchas: s.cuerpo.manchas + 1, vistos: s.cuerpo.vistos.filter((v) => v !== 'manchas') } };
        s = anotar(s, f(s, LENCERIA.atraviesa, p));
      }
      continue;
    }
    // Fuera del cuerpo, la mancha húmeda se seca en una hora: tiesa y de otro color.
    if (p.sitio !== 'puesta' && p.humeda && p.sitio !== 'bano' && t - p.dejadaEn >= 60) {
      s = cambiar(s, p.id, (x) => ({ ...x, humeda: false, seca: x.mancha > 0 }));
    }
  }
  // Él entra al cuarto donde quedó: la ve.
  const lugarEl = tramoEl(s).lugar;
  if (s.final) return s;
  for (const p of s.prendas) {
    if (!A_LA_VISTA.has(p.sitio) || p.lugar !== lugarEl) continue;
    const k = CHANCE_HALLAZGO[p.sitio as 'piso' | 'cama' | 'buro' | 'bano'];
    if (rng() < k) {
      s = hallazgo(s, p);
      break;
    }
  }
  return s;
}

/** ¿Cuál te pones? Del cajón solo en tu casa; la que dejaste tirada, donde la dejaste. */
export function situacionLenceria(e: Estado): Estado {
  const enCasa = lugarPorId(e.ciclo, e.lugar).zona === 'casa';
  const lista = [...(enCasa ? enArmario(e) : []), ...tiradasAqui(e)];
  if (!lista.length) return e;
  return ponerSituacion(e, {
    tipo: 'prenda',
    titulo: MENUS.lenceria,
    texto: MENUS.lenceriaTexto,
    opciones: [
      ...lista.map((p) => ({
        id: p.id,
        texto: conjuntoDe(p).nombre,
        detalle: [p.mancha > 0 ? MENUS.manchada.replace('{m}', String(Math.round(p.mancha))) : MENUS.limpia, p.sitio !== 'armario' ? MENUS.tiradaAqui : ''].filter(Boolean).join(' · '),
      })),
      { id: 'nada', texto: MENUS.nada },
    ],
    datos: { accion: 'poner' },
  });
}

/** Recoges todo lo que dejaste en este cuarto. */
export function recogerTodo(e: Estado): Estado {
  return tiradasAqui(e).reduce((s, p) => recogerPrenda(s, p.id), e);
}
