/**
 * LA ESCENA PROPIA DE CADA SITUACIÓN
 * ==================================
 * Cada situación trae su escena: en qué parte del cuarto pasa, con qué empieza, sus posturas
 * (sobre el mueble o el asiento que le toca) y lo que se lee mientras dura. Nada de esto se
 * comparte con otra situación.
 *
 * Todo es dato puro (sin funciones) para poder guardarlo tal cual en la base de datos.
 */
import type { PosturaAjuste } from '../../ajustes/ajustes';
import type { Escena } from '../datos-lugares-personas-y-tiempos';

/** Las posturas propias llevan `x-` al principio para no confundirse con las de siempre. */
export type IdPropia = `x-${string}`;

export interface PosturaPropia extends PosturaAjuste {
  id: IdPropia;
  icono: string;
  /** lo que dice el botón */
  nombre: string;
  /** cuánto la levanta del piso el mueble donde está, en px del cuarto (negativo la baja) */
  alto: number;
  /** qué tanto le sube a él y qué tanto a ti (1 es lo normal) */
  sube: number;
  gusta: number;
  /** lo que se lee mientras están así */
  lineas: readonly string[];
}

export interface GuionEscena {
  /** id de la situación a la que pertenece */
  id: string;
  /** el cuarto donde pasa */
  cuarto: Escena;
  /** en qué parte del cuarto pasa: de 0 (izquierda) a 1 (derecha) */
  x: number;
  /** lo primero que se lee */
  abre: string;
  /** las posturas de esta escena; empieza en la primera */
  posturas: readonly PosturaPropia[];
  /** lo que se lee según qué tan cerca está él de venirse: 0 al empezar, 3 al borde */
  frases: Record<0 | 1 | 2 | 3, readonly string[]>;
  /** cuando él se viene */
  climax: readonly string[];
}
