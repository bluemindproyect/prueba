import { ECONOMIA } from '../ajustes/ajustes';
import { CONCEPTOS } from '../datos/textos-salidas';
import { DISTRACCION_GASTADA, DISTRACCIONES, HUECO } from '../datos/textos-rutina-puerta-cuerpo';
import type { Actividad } from '../datos/datos-lugares-personas-y-tiempos';
import type { Estado } from './reacciones-del-mundo';
import { elFuera, tramoActual, tramosDe, zonaDe } from './reacciones-del-mundo';
import { zonaDeId } from './rutina-efectiva';
import type { Desvio } from './rutina-efectiva';
import { encolar } from './cola-de-eventos';
import { cargoTarjeta } from './dinero';
import { chatAbierto, enSuHueco } from './telefono';
import { acumular, ahora, ajustar, anotar, clamp, nuevoId } from './sistemas-estado';
import type { Rng, TipoDistraccion } from './sistemas-estado';

/**
 * LOS HUECOS DE SU RUTINA Y LAS DISTRACCIONES
 * ===========================================
 * Su rutina es pública: el medallón dice qué hace y cuánto le queda. Mientras andas con alguien
 * y él está en otro lado, estás usando su hueco. Si terminas antes de que acabe su tramo, te
 * queda una satisfacción extra; si su tramo se acaba y viene hacia ti, te pasaste.
 *
 * Para ganar minutos lo distraes: cada distracción alarga su tramo (lo que sigue empieza
 * después) y se ve en su rutina (el medallón cambia de icono). Abusar de una sube la sospecha:
 * el favor se gasta a la segunda, las demás a la tercera. Se recuperan una cada seis horas.
 *
 *   comprar   sale a la tienda 25 min · cuesta y deja boleto
 *   favor     se va a otro cuarto 12 min · se cansa rápido
 *   llamar    no se mueve, 10 min pegado al teléfono · deja de ver la hora
 *   escribir  6 min contestándote · luego pregunta por qué ya no respondes
 *   tarde     15 min sin costo · puede volver en cualquier momento, sin avisar
 */

/** Cuántas veces se puede antes de que se note. */
const LIMITE: Record<TipoDistraccion, number> = { comprar: 3, favor: 2, llamar: 3, escribir: 3, tarde: 3 };

/** Se le puede distraer: está vivo, libre y en algún tramo. */
export function puedeDistraer(e: Estado): boolean {
  if (elFuera(e) || e.encierro?.dentro || e.final === 'coma') return false;
  const t = tramoActual(e);
  return !!t && t.act !== 'dormir' && !t.desvio;
}

/** Por qué no se puede ahora (o null si sí). */
export function porQueNo(e: Estado, tipo: TipoDistraccion): string | null {
  if (!puedeDistraer(e)) return 'ahora';
  if ((tipo === 'llamar' || tipo === 'escribir') && !chatAbierto(e)) return 'bateria';
  return null;
}

const alargar = (e: Estado, clave: string, min: number): Estado => ({ ...e, rutinaMods: { ...e.rutinaMods, alargues: { ...e.rutinaMods.alargues, [clave]: (e.rutinaMods.alargues[clave] ?? 0) + min } } });

function desviar(e: Estado, d: Omit<Desvio, 'id'>): Estado {
  const [s, id] = nuevoId(e, 'dv');
  // Se guardan solo los de los últimos dos días.
  const t = ahora(e);
  return { ...s, rutinaMods: { ...s.rutinaMods, desvios: [...s.rutinaMods.desvios.filter((x) => x.a > t - 2880), { ...d, id }] } };
}

/** Otro cuarto de la misma zona, lejos del tuyo (para el favor). */
function otroCuarto(e: Estado, suyo: string): string {
  const z = zonaDeId(suyo);
  if (z === 'casa') return ['casa-sotano', 'casa-bano', 'casa-habitacion'].find((x) => x !== suyo && x !== e.lugar) ?? 'casa-sotano';
  return 'fuera-calle';
}

/** Lo distraes. Alarga su tramo y cambia lo que hace mientras dura. */
export function distraer(e: Estado, tipo: TipoDistraccion, rng: Rng = Math.random): Estado {
  const no = porQueNo(e, tipo);
  if (no) return e;
  const tr = tramoActual(e);
  if (!tr) return e;
  const d = DISTRACCIONES[tipo];
  const t = ahora(e);
  const usos = e.distracciones[tipo] ?? 0;
  const gastada = usos >= LIMITE[tipo];
  // Gastada rinde la mitad y se nota.
  const min = gastada ? Math.ceil(d.min / 2) : d.min;
  let s: Estado = { ...e, distracciones: { ...e.distracciones, [tipo]: usos + 1 } };
  s = alargar(s, tr.clave, min);
  const hace = (lugar: string, act: Actividad) => desviar(s, { de: t, a: t + min, lugar, hace: d.hace, act, secreto: false });
  switch (tipo) {
    case 'comprar':
      s = hace('fuera-tienda', 'tienda');
      s = cargoTarjeta(s, CONCEPTOS.antojo, ECONOMIA.antojo, 'fuera-tienda');
      break;
    case 'favor':
      s = hace(otroCuarto(s, tr.lugar), 'favor');
      break;
    case 'llamar':
      s = hace(tr.lugar, 'telefono');
      s = { ...s, bateria: clamp(s.bateria - 3) };
      break;
    case 'escribir':
      s = hace(tr.lugar, 'telefono');
      s = { ...s, bateria: clamp(s.bateria - 1) };
      // Después pregunta por qué ya no respondes.
      s = encolar(s, 'mensaje', t + min + 14, null, { texto: HUECO.sinContestar, de: 'el' });
      break;
    case 'tarde': {
      // Sin costo, con riesgo: puede volver sin avisar mientras el medallón dice que no.
      const riesgo = 0.25 + 0.1 * usos;
      if (rng() < riesgo) {
        const de = t + 3 + Math.floor(rng() * 10);
        const lugar = zonaDe(s, s.lugar) === 'casa' || s.lugar === tr.lugar ? s.lugar : 'casa-habitacion';
        s = desviar(s, { de, a: de + 30, lugar, hace: HUECO.volvio.replaceAll('{n}', s.nombre), act: 'casa', secreto: true, finVisible: tr.finVisible + min });
      }
      break;
    }
  }
  s = anotar(s, d.nota.replaceAll('{n}', e.nombre));
  if (gastada) {
    s = ajustar(s, { sospecha: 3 * (usos - LIMITE[tipo] + 1), intriga: 2 });
    s = anotar(s, DISTRACCION_GASTADA.replaceAll('{n}', e.nombre));
  }
  return s;
}

/** El siguiente tramo suyo que no es manejar (a dónde va de verdad). */
function aDondeVa(e: Estado): string | null {
  const t = ahora(e);
  const sig = tramosDe(e).find((x) => x.de >= t && x.act !== 'manejar');
  return sig?.lugar ?? null;
}

/**
 * Paso de los huecos: marca cuándo empiezas a usar su hueco, si terminaste justo a tiempo
 * (satisfacción extra) o si su tramo se acabó y viene hacia ti (sospecha). Y las
 * distracciones se recuperan una cada seis horas.
 */
export function pasoHueco(e: Estado): Estado {
  const t = ahora(e);
  let s = e;
  if (s.reloj % 360 === 0) {
    const d = { ...s.distracciones };
    for (const k of Object.keys(d) as TipoDistraccion[]) d[k] = Math.max(0, d[k] - 1);
    s = { ...s, distracciones: d };
  }
  const tr = tramoActual(s);
  const usando = enSuHueco(s);
  if (usando && !s.hueco && tr) return { ...s, hueco: { desde: t, clave: tr.clave } };
  if (!s.hueco) return s;
  if (usando) {
    // Su tramo se acabó mientras sigues: si viene hacia ti, te pasaste.
    if (!s.hueco.pasado && tr && tr.clave !== s.hueco.clave) {
      const va = aDondeVa(s);
      if (va && zonaDeId(va) === zonaDe(s, s.lugar)) {
        s = acumular({ ...s, hueco: { ...s.hueco, pasado: true } }, { sospecha: 6, intriga: 3 });
        return anotar(s, HUECO.pasaste.replaceAll('{n}', s.nombre));
      }
      return { ...s, hueco: { ...s.hueco, clave: tr.clave } };
    }
    return s;
  }
  // Terminaste: si fue antes de que acabara su tramo, llegaste justo.
  const h = s.hueco;
  s = { ...s, hueco: null };
  if (!h.pasado && tr && tr.clave === h.clave && t - h.desde >= 10) {
    s = ajustar(s, { sat: 5 });
    return anotar(s, HUECO.justo.replaceAll('{n}', s.nombre));
  }
  return s;
}
