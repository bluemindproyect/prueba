/**
 * AYUDAS DE LA PANTALLA PRINCIPAL
 * Tipos, tablas y funciones chicas que usa `juego-principal.tsx`. Nada de esto guarda estado ni
 * dibuja: solo convierte datos.
 */
import { accion as accionAjuste } from '../ajustes/ajustes';
import { gestoPorId } from '../caras/caras-lista-de-gestos';
import type { Gesto } from '../caras/caras-lista-de-gestos';
import { ZONAS } from '../datos/datos-lugares-personas-y-tiempos';
import type { Persona } from '../datos/datos-lugares-personas-y-tiempos';
import { personas } from '../reacciones/reacciones-del-mundo';
import type { Aviso, Estado } from '../reacciones/reacciones-del-mundo';
import { nivelSufrimiento } from '../reacciones/encierro';
import type { Final, Plan } from '../reacciones/reacciones-momento-a-solas';
import { rastrosArma, resumenMochila } from '../reacciones/arma-y-sotano';
import { rastrosEncuentro } from '../reacciones/encuentro-extra';

/** Dónde se guarda la partida en el navegador. */
export const CLAVE = 'a-sus-espaldas-mundo-v1';

/** Lo que dice Daniel cuando a alguien con quien ella ya estuvo se le para al verla pasar. */
export const FRASES_BULTO: readonly ((n: string) => string)[] = [
  (n) => `¿Y a ${n} qué le pasa contigo?`,
  (n) => `¿Por qué ${n} se pone así cuando pasas?`,
  (n) => `${n} no te quita los ojos de encima…`,
  (n) => `¿Qué hay entre tú y ${n}?`,
];

/** Cara de cada quien según cómo es. */
export const GESTO_OTRO: Record<Persona['rasgo'], string> = { timido: 'timido', ingenuo: 'embobado', culpa: 'dudoso', miedo: 'ansiosootro' };

export const TITULO_AVISO: Record<Aviso['tipo'], string> = {
  mensaje: '📱 Te escribe',
  busca: '👣 Te está buscando',
  sorpresa: '🎁 Una sorpresa',
  descubierto: '💔 Te descubrió',
  nota: '📝 Nota',
};

export const TITULO_FINAL: Record<Final, string> = { completo: 'Nadie se enteró', parado: 'Por poco', visto: 'Te vio' };

export type Acc = 'conversar' | 'indirecta' | 'mostrarte';

/** Un botón de acción: abajo (dock) o en la bolita de la persona que tienes cerca. */
export interface Accion {
  id: string;
  ico: string;
  texto: string;
  /** nombre corto para el botón de abajo */
  corto: string;
  hacer: () => void;
  rosa?: boolean;
  off?: boolean;
  tour?: string;
  /** va en la bolita de la persona que tienes cerca, no abajo */
  bolita?: boolean;
}

/** El momento que está pasando: con quién y lo que se decidió al cerrar la puerta. */
export interface EnCurso {
  /** null: es con él */
  con: Persona | null;
  plan: Plan;
  etapa: number;
  sospecha: number;
  /** con él: el otro con quien estuviste hoy sin bañarte (se le nota) */
  residuo?: { nombre: string; look: Persona['look'] } | null;
}

/** id, icono, texto y nombre corto de una acción, sacados de `ajustes.json` → `acciones`. */
export const txt = (id: string, vars: Record<string, string | number> = {}) => {
  const a = accionAjuste(id, vars);
  return { id, ico: a.ico, texto: a.texto, corto: a.corto };
};

export const gesto = (id: string): Gesto => gestoPorId(id) ?? (gestoPorId('neutra') as Gesto);

/** Ojos cerrados: dormido con pastillas o muerto. */
export const OJOS_CERRADOS = (): Gesto => ({ ...gesto('cansado'), id: 'ojosCerrados', abre: 0.02, open: 0.06 });

/** Su cara encerrado: cada encierro más roto; sedado, con los ojos a media asta. */
const CARA_PRESO: readonly (readonly string[])[] = [
  ['suplica', 'ansioso', 'tenso'],
  ['lloriqueo', 'suplica', 'ojeroso'],
  ['devastado', 'llanto', 'sollozo'],
  ['ausente', 'vacio', 'derrumbado'],
];
export function gestoEncerrado(e: Estado, vuelta: number): Gesto {
  const enc = e.encierro;
  const n = nivelSufrimiento(e);
  if (enc?.dosis === 'sedar') return { ...gesto('cansado'), id: 'sedado', abre: 0.25, forma: 3, k: -0.2, open: 0.12, extras: ['ojeras', 'palido'] };
  if (enc?.dosis === 'alterar') return { ...gesto(n >= 2 ? 'histerico' : 'confundido'), id: 'alterado', abre: 1.45, mx: vuelta % 2 ? 0.6 : -0.6 };
  const l = CARA_PRESO[n];
  return gesto(l[vuelta % l.length]);
}

/** Lo que cabe en un globo: frases completas hasta unas 96 letras. */
export function paraGlobo(t: string, max = 96): string {
  const limpio = t.trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max);
  const fin = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('? '), corte.lastIndexOf('! '), corte.lastIndexOf('» '));
  if (fin > 24) return corte.slice(0, fin + 1).trim();
  return `${corte.slice(0, max - 1).trimEnd()}…`;
}

export function zonaNombre(z: string, ciclo: number): string {
  if (ZONAS[z]) return ZONAS[z];
  if (z.startsWith('casa-')) {
    const p = personas(ciclo).find((x) => `casa-${x.id}` === z);
    return p ? `Casa de ${p.nombre}` : 'Otra casa';
  }
  return z;
}

/** Cada vez de más que terminó él suma a tu satisfacción. */
export function conVeces<R extends { estado: Estado; ganado: number }>(r: R, veces: number): R {
  const extra = Math.max(0, veces - 1) * 4;
  if (!extra) return r;
  return { ...r, ganado: r.ganado + extra, estado: { ...r.estado, sat: Math.min(100, r.estado.sat + extra) } };
}

/** Los rastros que quedan a la vista, para la lista del menú. */
export function listaDeRastros(e: Estado): string[] {
  const rastros: string[] = [];
  if (e.rastros.sabanas) rastros.push('Las sábanas huelen a otro: cámbialas en tu habitación.');
  if (e.rastros.ropa) rastros.push('Quedó ropa tirada: escóndela en tu casa.');
  if (e.rastros.despeinada) rastros.push('Traes el pelo revuelto: si pasas junto a alguien lo va a notar. Arréglatelo en un lugar privado o báñate.');
  if (e.rastros.olor > 5) rastros.push(`Hueles a otro perfume (${Math.round(e.rastros.olor)}%): báñate.`);
  if (e.rastros.escondido) rastros.push('Hay una caja escondida en el sótano. Si él baja, puede encontrarla.');
  rastros.push(...rastrosArma(e));
  rastros.push(...rastrosEncuentro(e));
  const enMochila = resumenMochila(e);
  if (enMochila && (e.mochila.arma || e.mochila.pastillas)) rastros.push(`🎒 ${enMochila}`);
  return rastros;
}
