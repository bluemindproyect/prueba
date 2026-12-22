import type { Pose3D } from '../cuerpo3d/cuerpo-3d';
import type { Look, Rasgo, Rol } from '../datos/datos-lugares-personas-y-tiempos';

/**
 * CONTRATO DEL MUNDO EXTERIOR
 * ===========================
 * Lo que comparten las partes del mundo de afuera: cuerpos, calle y situaciones.
 *
 * Medidas en metros. x crece al este, z crece al sur (hacia la cámara), y es la altura.
 * El rumbo va en radianes: 0 mira al sur (+z) y crece hacia el este (+x):
 * adelante = (sin rumbo, cos rumbo).
 *
 * Todo lo que es dato (movimientos, situaciones, acciones) es JSON puro: sin funciones, para
 * poder guardarlo tal cual en la base de datos.
 */

export type V3 = [number, number, number];
/** Matriz 4x4 por columnas. */
export type M4 = Float32Array;
export interface P2 { x: number; z: number }

/* ---------- mallas ---------- */

/** Textura que el motor pinta por su cuenta. */
export const MATERIAL = { liso: 0, pasto: 1, teja: 2, asfalto: 3, concreto: 4, ladrillo: 5, madera: 6, vidrio: 7, hojas: 8, luz: 9 } as const;
export type Material = keyof typeof MATERIAL;

/** Triángulos sueltos (sin índices). Cada vértice: posición 3, normal 3, color 3 (0 a 1), material 1. */
export interface Malla { datos: Float32Array; vertices: number }

/* ---------- movimientos ---------- */

/** Articulaciones que se usan afuera. Mismos nombres y grados que `Pose3D`. */
export type PoseFuera = Pick<Pose3D,
  | 'pelvis' | 'cintura' | 'pecho' | 'cuello' | 'cab' | 'inclinar' | 'ladear' | 'cinturaF' | 'pechoF' | 'cuelloF' | 'cabezaGiro' | 'cabezaF' | 'hombros'
  | 'di' | 'fi' | 'mi' | 'pi' | 'pfi' | 'pmi' | 'hi' | 'ci' | 'dd' | 'fd' | 'md' | 'pd' | 'pfd' | 'pmd' | 'hd' | 'cd'
  | 'cadera' | 'rodilla' | 'pie' | 'abre' | 'giro' | 'caderaDif' | 'rodillaDif'> & {
  /** metros que sube (+) o baja (-) el cuerpo entero */
  alto: number;
};

export const MOVIMIENTOS_IDS = [
  // de base
  'parada', 'caminar', 'correr', 'caminar-rapido', 'voltear', 'mirar-alrededor', 'esperar', 'sentarse', 'levantarse', 'esconderse',
  // sola
  'saludar', 'saludar-discreta', 'asentir', 'negar', 'encogerse', 'reir', 'cruzar-brazos', 'manos-cintura', 'senalar', 'llamar', 'ver-telefono', 'escribir',
  'taparse-boca', 'nerviosa', 'suspirar', 'bajar-mirada', 'llorar', 'acomodarse-pelo', 'sorpresa', 'mandar-callar', 'aplaudir', 'tomar-foto',
  // entre dos (quien da y quien recibe)
  'abrazar', 'recibir-abrazo', 'dar-mano', 'beso-mejilla', 'recibir-beso', 'beso', 'tomar-del-brazo', 'dar-objeto', 'recibir-objeto', 'consolar', 'apartarse',
  // pleito
  'reclamar', 'discutir', 'gritar', 'suplicar', 'disculparse', 'dar-la-espalda', 'irse-enojado',
  // cosas de la calle
  'tocar-puerta', 'abrir-puerta', 'bajar-coche', 'subir-coche', 'cargar-bolsa', 'barrer', 'regar', 'recargarse',
] as const;
export type MovId = (typeof MOVIMIENTOS_IDS)[number];

export interface Movimiento {
  id: MovId;
  nombre: string;
  /** milisegundos de una vuelta */
  dura: number;
  /** true: se repite hasta que algo lo cambie; false: se hace una vez y vuelve a `parada` */
  bucle: boolean;
  /** t va de 0 a 1; entre cuadro y cuadro se suaviza. Lo que no se pone queda como en `parada`. */
  cuadros: { t: number; pose: Partial<PoseFuera> }[];
  /** entre dos: a cuántos metros se pone la otra persona y qué movimiento hace ella */
  pareja?: { distancia: number; hace: MovId };
}

/** Gestos de cara que se alcanzan a leer desde arriba. */
export const CARAS_FUERA = ['normal', 'feliz', 'enojo', 'furia', 'triste', 'llanto', 'miedo', 'sorpresa', 'duda', 'pena', 'enamorado'] as const;
export type CaraFuera = (typeof CARAS_FUERA)[number];

export interface Apariencia { sexo: 'ella' | 'el'; look: Look; /** metros */ estatura?: number; falda?: boolean; barba?: boolean; gorra?: string }

/* ---------- lugares ---------- */

export const LUGARES_FUERA = ['casa', 'vecina', 'trabajo', 'gym', 'hotel', 'callejon', 'tienda', 'parque', 'parada'] as const;
export type LugarFueraId = (typeof LUGARES_FUERA)[number];
/** Sitios exactos de cada lugar. `coche` es donde se estaciona; `escondite` es donde no se ve desde la calle. */
export type SitioFuera = 'puerta' | 'banqueta' | 'coche' | 'escondite' | 'banca';
export type PuntoId = `${LugarFueraId}.${SitioFuera}`;

/* ---------- situaciones ---------- */

/** Quién participa. `ella` es la jugadora y `el` es su novio. */
export type Papel = 'ella' | 'el' | 'otro' | 'hermano' | 'amigo' | 'companero' | 'tuamigo' | 'ex' | 'vecina' | 'vecino' | 'tendero' | 'suegra' | 'extrano' | 'amiga' | 'guardia';

/** Todo lo que se ponga tiene que cumplirse. */
export interface Condicion {
  /** etapa de él, 0 a 5: Confianza, Duda, Celos, Rabia, Tristeza, Quiebre */
  etapaMin?: number;
  etapaMax?: number;
  /** minutos del día, 0 a 1440 */
  desde?: number;
  hasta?: number;
  /** con quién vas */
  con?: 'sola' | 'alguien' | Papel;
  /** qué tan cerca estás de esa persona */
  cercania?: 'lejos' | 'platicando' | 'abrazados' | 'de-la-mano';
  /** si él te alcanza a ver */
  teVe?: boolean;
  rasgo?: Rasgo;
  rol?: Rol;
  /** lo que ya pasó, por id de opción o de situación */
  yaPaso?: string;
  noHaPasado?: string;
}

/** Un paso de una escena. Van en orden; con `alMismoTiempo` empieza junto con el anterior. */
export interface Paso {
  quien: Papel;
  /** movimiento del cuerpo */
  mov?: MovId;
  cara?: CaraFuera;
  /** camina (o maneja, con `coche`) hasta un punto o hasta otra persona */
  ir?: PuntoId | Papel;
  /** llega en coche o se va en coche */
  coche?: 'llega' | 'se-va';
  corre?: boolean;
  mira?: PuntoId | Papel;
  /** lo que dice, máximo 90 letras. `{n}` es él, `{p}` la otra persona */
  dice?: string;
  /** segundos que dura el paso (si no, lo que dure el movimiento o el camino) */
  dura?: number;
  alMismoTiempo?: boolean;
  /** entra o sale de la escena */
  aparece?: PuntoId;
  desaparece?: boolean;
}

/** Cambios en los números que el juego ya tiene (de -100 a 100). */
export interface Efectos { sospecha?: number; rabia?: number; confianza?: number; quiebre?: number; tierno?: number; interes?: number; /** alguien lo va a contar */ rumor?: boolean }

/** Cómo reacciona alguien. Se usa la primera cuya condición se cumple; la última va sin `si`. */
export interface Reaccion {
  id: string;
  /** en palabras simples, para la lista: «Con poca sospecha» */
  cuando: string;
  si?: Condicion;
  /** una línea que cuenta lo que pasa, segunda persona, presente */
  texto: string;
  pasos: Paso[];
  efectos: Efectos;
}

export interface OpcionFuera {
  id: string;
  /** lo que ves en el botón, máximo 34 letras */
  texto: string;
  detalle: string;
  si?: Condicion;
  /** lo que tú haces */
  pasos: Paso[];
  reacciones: Reaccion[];
}

export interface SituacionFuera {
  id: string;
  /** máximo 40 letras */
  nombre: string;
  /** una línea para la lista, máximo 110 letras, sin tecnicismos */
  resumen: string;
  tema: 'el' | 'conocidos' | 'barrio' | 'imprevistos';
  lugares: LugarFueraId[];
  si: Condicion;
  /** qué tan seguido sale: 1 rara, 5 frecuente */
  peso: number;
  /** quiénes salen además de ti */
  reparto: Papel[];
  /** cómo empieza */
  texto: string;
  arranque: Paso[];
  opciones: OpcionFuera[];
}

/** Algo que puedes hacer cuando andas afuera, sin que nadie lo provoque. */
export interface AccionFuera {
  id: string;
  /** máximo 34 letras */
  nombre: string;
  detalle: string;
  tipo: 'Positivas' | 'Neutras' | 'Negativas' | 'Dañinas';
  /** con quién se hace; `sola` si no hace falta nadie */
  con: 'sola' | 'cualquiera' | Papel[];
  lugares: LugarFueraId[] | 'todos';
  si?: Condicion;
  pasos: Paso[];
  /** la otra persona, y él o los vecinos si te ven */
  reacciones: { quien: Papel; casos: Reaccion[] }[];
}

/* ---------- mundo ---------- */

export interface SitioResuelto extends P2 { rumbo: number }

export interface LugarFuera {
  id: LugarFueraId;
  nombre: string;
  /** id del lugar de adentro al que se entra, si hay */
  entraA?: string;
  centro: P2;
  sitios: Partial<Record<SitioFuera, SitioResuelto>>;
}

export interface Pieza { malla: Malla; m: M4 }

export interface Mundo {
  /** todo lo que no se mueve */
  fijo: Malla;
  /** pedazos que tapan la vista (techos, copas): el motor los vuelve transparentes si te cubren */
  tapan: { malla: Malla; centro: V3; radio: number }[];
  lugares: Record<LugarFueraId, LugarFuera>;
  limites: { minX: number; maxX: number; minZ: number; maxZ: number };
  /** mueve de `a` a `b` sin atravesar paredes, árboles ni coches: devuelve hasta dónde llegas */
  chocar(a: P2, b: P2, radio: number): P2;
  /** true si nada alto tapa la línea entre los dos puntos */
  seVen(a: P2, b: P2): boolean;
  rutaPie(a: P2, b: P2): P2[];
  /** camino por la calle, por su carril, hasta el lugar donde se estaciona */
  rutaCoche(a: P2, b: P2): P2[];
  /** por dónde entran y salen los coches del barrio */
  entradasCoche: P2[];
}
