import type { LugarFueraId } from '../../exterior/contrato';

/** Textos de la calle vista desde arriba. `{n}` es él, `{p}` la otra persona, `{l}` el lugar. */

export const CALLE_UI = {
  calle: 'La calle',
  pasear: 'Pasear por la calle',
  pasearDetalle: 'Caminas afuera y ves todo desde arriba.',
  cargando: 'Saliendo a la calle…',
  canvas: 'La calle vista desde arriba',
  comoCaminar: 'Arrastra el dedo sobre la calle para caminar.',
  sin3d: 'Tu teléfono no pudo abrir la calle. Puedes seguir jugando desde el mapa.',
  entrar: 'Entrar',
  hacerAlgo: 'Hacer algo',
  mapa: 'Mapa',
  lejos: 'Tomar el camión',
  volver: 'Volver a casa',
  con: 'Con {p}',
  sola: 'Tú sola',
  despedirte: 'Despedirte de {p}',
  nada: 'Mejor nada',
  seguir: 'Seguir caminando',
  nadieVio: 'Nadie se fijó.',
} as const;

/** Lo que cambió, en palabras. Sale debajo de lo que pasó. */
export const CAMBIOS = {
  sospechaSube: '{n} sospecha más',
  sospechaBaja: '{n} sospecha menos',
  rabiaSube: '{n} se enoja',
  rabiaBaja: '{n} se calma',
  confianzaSube: '{n} confía más en ti',
  confianzaBaja: '{n} confía menos en ti',
  quiebreSube: 'A {n} le dolió',
  quiebreBaja: '{n} se siente mejor',
  tiernoSube: '{n} se pone tierno',
  interesSube: 'A {p} le gustas más',
  interesBaja: 'A {p} le gustas menos',
  rumor: 'Alguien lo va a contar',
} as const;

/** Lo que dice el chisme cuando alguien lo cuenta. */
export const CHISME = {
  sola: 'Te vieron en la calle y algo no les cuadró',
  con: 'Te vieron muy cerca de {p} en la calle',
} as const;

/** Cómo se llama cada lugar en la barra de arriba. */
export const NOMBRE_LUGAR: Record<LugarFueraId, string> = {
  casa: 'Tu casa',
  vecina: 'La vecina',
  trabajo: 'Su trabajo',
  gym: 'El gimnasio',
  hotel: 'El hotel',
  callejon: 'El callejón',
  tienda: 'La tienda',
  parque: 'El parque',
  parada: 'La parada',
};
