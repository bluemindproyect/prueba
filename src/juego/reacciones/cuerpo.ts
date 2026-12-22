import { BANO, BANO_NOTA, MIRADA_EL, MODOS_VESTIR, NOMBRE_ERROR, VESTIR_NOTA } from '../datos/textos-rutina-puerta-cuerpo';
import type { Estado } from './reacciones-del-mundo';
import { avanzar, elAqui, elCerca, lugarPorId, personas, tramoEl, zonaDe } from './reacciones-del-mundo';
import { LAVADO } from '../datos/textos-puerta-armario-bano';
import { nombreDelOtro } from './lenceria';
import { registrar } from './tablero';
import { MENUS } from '../datos/textos-pantalla-sistemas';
import { acumular, ahora, anotar, azar, ponerSituacion } from './sistemas-estado';
import type { ErrorVestir, Rng } from './sistemas-estado';
import { miradaEncuentro } from './encuentro-extra';

/**
 * El cuerpo: el olor baja 1 por minuto y se reinicia en cada encuentro; el baño lo deja en 0 y
 * quita las manchas. Con la luz y él a un paso, el olor se nota el doble. Vestirte rápido deja
 * errores; con espejo los ves en rojo antes de abrir (y se corrigen), sin espejo los ves afuera.
 * Lo que él nota entra a su tablero como rastro.
 */

const ESPEJO = new Set(['bano', 'vestidor', 'hotel', 'cama']);
export const tieneEspejo = (e: Estado): boolean => ESPEJO.has(lugarPorId(e.ciclo, e.lugar).escena);

/** Hay luz (de día, o de noche con la luz prendida en casa). */
const hayLuz = (e: Estado): boolean => e.reloj >= 7 * 60 && e.reloj < 21 * 60;

/** Lo que dejó el encuentro en el cuerpo. */
export function marcarEncuentro(e: Estado, con: string, rng: Rng = Math.random): Estado {
  return {
    ...e,
    cuerpo: {
      ...e.cuerpo,
      manchas: e.cuerpo.manchas + (rng() < 0.6 ? 1 : 2),
      desnuda: true,
      olorDe: con,
      sudorReal: 60,
      cansancio: Math.min(100, e.cuerpo.cansancio + 20),
      vistos: [],
      marcados: false,
    },
    ultimoActo: ahora(e),
  };
}

/** Paso 6 del tick: rastros, olor, vapor y lo que él nota. */
export function pasoRastros(e: Estado, rng: Rng = Math.random): Estado {
  const c = e.cuerpo;
  let s: Estado = {
    ...e,
    // El mundo ya le quita 0.12; con esto baja 1 por minuto.
    rastros: { ...e.rastros, olor: Math.max(0, e.rastros.olor - 0.88) },
    cuerpo: { ...c, sudorReal: Math.max(0, c.sudorReal - 1), sudorFalso: Math.max(0, c.sudorFalso - 1.5), cansancio: Math.max(0, c.cansancio - 0.05), olorDe: e.rastros.olor <= 1 ? null : c.olorDe },
    bano: { ...e.bano, vapor: e.bano.ducha ? Math.min(100, e.bano.vapor + 5) : Math.max(0, e.bano.vapor - 3) },
  };
  const el = tramoEl(s);
  const t = ahora(s);
  // Lo que encuentra en la casa.
  if (el.lugar === 'casa-habitacion' && s.rastros.sabanas && rng() < 0.01) {
    s = acumular({ ...s, rastros: { ...s.rastros, sabanas: false }, sabe: [...s.sabe, 'Las sábanas olían raro'].slice(-12) }, { sospecha: 10 });
    s = registrar(s, { tipo: 'rastro', lugar: 'casa-habitacion', hora: t, texto: 'Las sábanas olían a otro' });
    s = anotar(s, `${s.nombre} frunció la nariz al acostarse. Las sábanas olían a otro. No dijo nada.`);
  }
  if (el.lugar === 'casa-sotano' && s.rastros.escondido && rng() < 0.02) {
    s = acumular({ ...s, rastros: { ...s.rastros, escondido: false }, sabe: [...s.sabe, 'Encontró algo escondido en el sótano'].slice(-12) }, { sospecha: 18, quiebre: 3 });
    s = registrar(s, { tipo: 'rastro', lugar: 'casa-sotano', hora: t, texto: 'Una caja escondida en el sótano' });
    s = anotar(s, `${s.nombre} encontró algo que escondiste en el sótano. Se quedó mirándolo un buen rato.`);
  }
  // Afuera, sin espejo, los errores se te ven (y ya no hay cómo corregirlos).
  if (s.cuerpo.errores.length && !s.cuerpo.marcados && !lugarPorId(s.ciclo, s.lugar).privado) {
    s = anotar({ ...s, cuerpo: { ...s.cuerpo, marcados: true } }, VESTIR_NOTA.calle.replaceAll('{e}', s.cuerpo.errores.map((x) => NOMBRE_ERROR[x].toLowerCase()).join(', ')));
  }
  // Lo del otro se te va escurriendo poco a poco, y a ratos lo sientes bajar por el muslo.
  if (s.cuerpo.adentro > 0) {
    s = { ...s, cuerpo: { ...s.cuerpo, adentro: Math.max(0, s.cuerpo.adentro - 0.2) } };
    if (!s.enActo && rng() < 0.012) s = anotar(s, LAVADO.escurre.replaceAll('{p}', nombreDelOtro(s)));
  }
  // Él a un paso: te mira.
  if (elAqui(s) && !s.enActo && rng() < 0.25) s = mirada(s, rng);
  return s;
}

/** Él te mira de cerca. Cada cosa la nota una vez hasta que te limpies. */
export function mirada(e: Estado, rng: Rng = Math.random): Estado {
  const n = e.nombre;
  const f = (x: string) => x.replaceAll('{n}', n);
  const t = ahora(e);
  const vistos = e.cuerpo.vistos;
  const olor = e.rastros.olor * (hayLuz(e) ? 2 : 1);
  let s = e;
  if (olor > 40 && !vistos.includes('olor')) {
    s = acumular({ ...s, cuerpo: { ...s.cuerpo, vistos: [...s.cuerpo.vistos, 'olor'] } }, { sospecha: 6 });
    s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: 'Olías a otro', persona: s.cuerpo.olorDe ?? undefined });
    return anotar(s, f(MIRADA_EL.olor));
  }
  // Lo que te dejó en la cara, o cómo caminas.
  const enc = miradaEncuentro(s);
  if (enc) return enc;
  if (s.cuerpo.manchas > 0 && !vistos.includes('manchas') && hayLuz(s)) {
    s = acumular({ ...s, cuerpo: { ...s.cuerpo, vistos: [...s.cuerpo.vistos, 'manchas'] } }, { sospecha: 8 });
    s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: 'Una mancha en tu piel' });
    return anotar(s, f(MIRADA_EL.manchas));
  }
  // Los errores de vestir: de un solo uso.
  const err = s.cuerpo.errores[0];
  if (err) {
    s = { ...s, cuerpo: { ...s.cuerpo, errores: s.cuerpo.errores.slice(1) } };
    s = acumular(s, { sospecha: 4, quiebre: err === 'botones' ? 2 : 0 });
    if (err === 'ajena' || rng() < 0.5) s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: NOMBRE_ERROR[err] });
    return anotar(s, f(MIRADA_EL[err]));
  }
  if (s.cuerpo.sudorFalso > 20 && s.cuerpo.sudorReal < 10 && !vistos.includes('sudor')) {
    s = acumular({ ...s, cuerpo: { ...s.cuerpo, vistos: [...s.cuerpo.vistos, 'sudor'] } }, { intriga: 2 });
    return anotar(s, f(MIRADA_EL.sudor));
  }
  return s;
}

export type ModoVestir = keyof typeof MODOS_VESTIR;

/** Vestirte. Rápido deja errores; con espejo los ves en rojo antes de salir. */
export function vestir(e: Estado, modo: ModoVestir, rng: Rng = Math.random): Estado {
  const m = MODOS_VESTIR[modo];
  const errores: ErrorVestir[] = [];
  if (modo === 'rapido') {
    errores.push(azar(['botones', 'costura', 'falta'] as const, rng));
    if (rng() < 0.5) errores.push(azar(['botones', 'costura', 'falta'] as const, rng));
  } else if (modo === 'ayuda' && rng() < 0.3) errores.push('botones');
  else if (modo === 'prendaSuya' || modo === 'ropaOtro') errores.push('ajena');
  const espejo = tieneEspejo(e);
  const p = e.pendiente ? personas(e.ciclo).find((x) => x.id === e.pendiente) : undefined;
  let s: Estado = { ...e, cuerpo: { ...e.cuerpo, desnuda: false, errores: [...new Set([...e.cuerpo.errores, ...errores])], marcados: espejo } };
  s = avanzar(s, m.min);
  const nota = (VESTIR_NOTA[modo] as string).replaceAll('{p}', p?.nombre ?? 'Él');
  return anotar(s, espejo || !errores.length ? nota : `${nota} ${VESTIR_NOTA.sinEspejo}`);
}

/** Con espejo y los errores en rojo: te corriges (2 min por error). */
export function corregir(e: Estado): Estado {
  if (!tieneEspejo(e) || !e.cuerpo.errores.length) return e;
  const n = e.cuerpo.errores.filter((x) => x !== 'ajena').length;
  const s = avanzar({ ...e, cuerpo: { ...e.cuerpo, errores: e.cuerpo.errores.filter((x) => x === 'ajena') } }, Math.max(1, n * 2));
  return anotar(s, VESTIR_NOTA.corregido);
}

/** Las manchas que se ven sobre ti: dónde cayeron; en partidas viejas, se deducen de cuántas traes. */
export function manchasVisibles(e: Estado): { donde: 'cara' | 'pecho' | 'espalda'; fuerza: number }[] {
  const c = e.cuerpo;
  if (c.dondeManchas && c.dondeManchas.length > 0) return c.dondeManchas;
  const r: { donde: 'cara' | 'pecho' | 'espalda'; fuerza: number }[] = [];
  if (c.cara) r.push({ donde: 'cara', fuerza: 1 });
  if (c.manchas > 0) r.push({ donde: 'pecho', fuerza: Math.min(1.6, 0.6 + 0.25 * c.manchas) });
  return r;
}

/** Bañarte: el olor a 0, sin manchas, sin errores (te cambias). */
export function limpiarCuerpo(e: Estado): Estado {
  return { ...e, cuerpo: { ...e.cuerpo, manchas: 0, errores: [], marcados: false, sudorReal: 0, sudorFalso: 0, olorDe: null, vistos: [], cara: false, dondeManchas: [] } };
}

/* ---------- el baño ---------- */

export type AccionBano = keyof typeof BANO;

export function accionBano(e: Estado, a: AccionBano): Estado {
  const n = e.nombre;
  const cerca = zonaDe(e, tramoEl(e).lugar) === zonaDe(e, e.lugar);
  switch (a) {
    case 'pestillo': {
      const puesto = e.puerta.estado === 'seguro' && e.puerta.lugar === e.lugar;
      if (puesto) return anotar({ ...e, puerta: { ...e.puerta, estado: 'abierta', lugar: null } }, BANO_NOTA.quitar);
      let s = anotar({ ...e, puerta: { ...e.puerta, estado: 'seguro', lugar: e.lugar } }, BANO_NOTA.pestillo);
      if (cerca) s = anotar(acumular(s, { intriga: 3 }), BANO_NOTA.preguntaPestillo.replaceAll('{n}', n));
      return s;
    }
    case 'ducha':
      return anotar({ ...e, bano: { ...e.bano, ducha: !e.bano.ducha } }, e.bano.ducha ? BANO_NOTA.cerrarDucha : BANO_NOTA.ducha);
    case 'hueco':
      return anotar({ ...e, bano: { ...e.bano, hueco: true } }, BANO_NOTA.hueco);
    case 'entreabierta':
      return anotar({ ...e, bano: { ...e.bano, entreabierta: !e.bano.entreabierta } }, e.bano.entreabierta ? BANO_NOTA.cerrar : BANO_NOTA.entreabierta);
    case 'decir':
    default: {
      // Compra minutos si toca; si no, solo sube la intriga.
      const s = e.puerta.tocando ? { ...e, puerta: { ...e.puerta, proximoToque: e.puerta.proximoToque + 4 } } : e;
      return anotar(acumular(s, { intriga: 4 }), BANO_NOTA.decir);
    }
  }
}

/** Lo que dejó el primer plano de lavarte ahí abajo: qué tanto limpiaste y cuántas veces te viniste. */
export interface Lavado {
  limpio: number;
  orgasmos: number;
}

/**
 * Te lavaste ahí abajo: se va lo que limpiaste (todo, si el agua salió clara). Si te viniste y él
 * anda cerca, la regadera con vapor y la puerta cerrada tapan el gemido; si no, lo oye.
 */
export function lavarseAdentro(e: Estado, r: Lavado): Estado {
  const f = (t: string) => t.replaceAll('{n}', e.nombre).replaceAll('{p}', nombreDelOtro(e));
  // Sin nada adentro solo te lavas (y quizá te vienes): no hay restos de nadie que quitar.
  const traiaAlgo = e.cuerpo.adentro > 0;
  const limpia = r.limpio >= 0.98;
  let s: Estado = traiaAlgo
    ? {
        ...e,
        residuoOtro: limpia ? null : e.residuoOtro,
        cuerpo: { ...e.cuerpo, adentro: limpia ? 0 : Math.round(e.cuerpo.adentro * (1 - r.limpio)) },
      }
    : e;
  const lineas = traiaAlgo ? [f(limpia ? LAVADO.notaLimpia : LAVADO.notaMedia)] : r.orgasmos > 0 ? [] : [LAVADO.notaSolo];
  if (r.orgasmos > 0) {
    s = { ...s, cuerpo: { ...s.cuerpo, temblorHasta: Math.max(s.cuerpo.temblorHasta, ahora(s) + 10) } };
    lineas.push(f(LAVADO.notaVenida));
    if (elCerca(s)) {
      const tapado = s.bano.ducha && tapaRuido(s) >= 0.5 && !s.bano.entreabierta;
      if (tapado) lineas.push(f(LAVADO.notaTapo));
      else {
        s = acumular(s, { sospecha: 6, intriga: 6 });
        lineas.push(f(LAVADO.notaOyo));
      }
    }
  }
  return anotar(avanzar(s, 6), lineas.join(' '));
}

/** El vapor tapa los ruidos: de 0 a 1, cuánto ayuda a que no se oiga el momento. */
export const tapaRuido = (e: Estado): number => (lugarPorId(e.ciclo, e.lugar).escena === 'bano' ? Math.min(1, e.bano.vapor / 100) : 0);

/** Al entrar él al baño con el espejo limpio: ve el hueco. */
export function entraAlBano(e: Estado): Estado {
  if (!e.bano.hueco) return e;
  return anotar(acumular({ ...e, bano: { ...e.bano, hueco: false } }, { sospecha: 4 }), BANO_NOTA.espejo.replaceAll('{n}', e.nombre));
}

/* ---------- los menús ---------- */

/** ¿Cómo te vistes? Las opciones con el otro solo salen si él sigue ahí. */
export function situacionVestir(e: Estado, conOtro: boolean): Estado {
  const modos = (Object.keys(MODOS_VESTIR) as ModoVestir[]).filter((m) => conOtro || (m !== 'ayuda' && m !== 'prendaSuya' && m !== 'ropaOtro'));
  return ponerSituacion(e, {
    tipo: 'vestir',
    titulo: MENUS.vestir,
    texto: tieneEspejo(e) ? MENUS.conEspejo : MENUS.sinEspejo,
    opciones: modos.map((m) => ({ id: m, texto: `${MODOS_VESTIR[m].ico} ${MODOS_VESTIR[m].texto}`, detalle: `${MODOS_VESTIR[m].detalle} · ${MODOS_VESTIR[m].min} min` })),
    datos: {},
  });
}

/** El menú del baño: pestillo, regadera, espejo, puerta entreabierta, decir que estás ahí. */
export function situacionBano(e: Estado): Estado {
  const puesto = e.puerta.estado === 'seguro' && e.puerta.lugar === e.lugar;
  return ponerSituacion(e, {
    tipo: 'bano',
    titulo: MENUS.bano,
    texto: `${MENUS.vapor.replace('{v}', String(Math.round(e.bano.vapor)))}${e.bano.ducha ? MENUS.duchaAbierta : ''}${e.bano.entreabierta ? MENUS.puertaEntreabierta : ''}`,
    opciones: [
      ...(Object.keys(BANO) as AccionBano[]).map((k) => ({
        id: k,
        texto: k === 'pestillo' && puesto ? MENUS.quitarPestillo : k === 'ducha' && e.bano.ducha ? MENUS.cerrarDucha : k === 'entreabierta' && e.bano.entreabierta ? MENUS.cerrarPuerta : BANO[k].texto,
        detalle: BANO[k].detalle,
      })),
      { id: 'nada', texto: MENUS.nada },
    ],
    datos: {},
  });
}
