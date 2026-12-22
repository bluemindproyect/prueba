/**
 * LAS SITUACIONES · tipos y catálogos
 * ===================================
 * Una situación es una forma concreta de engañarlo: tiene un momento escrito, un trigger (cuándo
 * se puede), un input (qué tocas), un output (qué pasa) y los recursos que usa.
 *
 * Cada situación guarda las dos cosas: el texto para leer (`trigger`, `input`, `output`,
 * `recursos`) y lo que el juego ejecuta (`cuando`, `opciones`). Todo esto es lo mismo que se
 * registra en la base de datos.
 *
 * Aquí solo van los tipos y las listas chicas (grupos, triggers, señales). Las situaciones
 * están en `situaciones-lista.ts` y la lógica en `reacciones/situaciones.ts`.
 */
import type { Actividad, Rasgo, Rol } from './datos-lugares-personas-y-tiempos';

/* ---------- quién es «el otro» ---------- */

/**
 * A quién se refiere la situación:
 *   sigue     el que ya te sigue
 *   si        el que te sigue o, si no hay, alguien que ya dijo que sí
 *   circulo   su hermano, su mejor amigo o su compañero
 *   (un rol)  esa persona en concreto
 *   extrano   un desconocido cualquiera
 *   cita      con quien quedaste · huesped  quien se quedó a dormir
 *   sotano    el que escondiste en el sótano · closet  el que está en el clóset
 *   pasajero  el que va con ustedes en el coche · plan  con quien tienes un plan aquí
 *   nadie     no hay otro (es con él)
 */
export type Quien = 'sigue' | 'si' | 'circulo' | Rol | 'extrano' | 'taxista' | 'vecino' | 'ladron' | 'cita' | 'huesped' | 'sotano' | 'closet' | 'pasajero' | 'plan' | 'nadie';

export type PosturaId = 'perrito' | 'misionero' | 'piernas' | 'encima' | 'reves' | 'agachada' | 'sentada' | 'cargada';

/* ---------- las señales que traes encima ---------- */

export type MarcaId =
  | 'pinguino'
  | 'no-sentarse'
  | 'rodillas'
  | 'voz'
  | 'boca'
  | 'sabor'
  | 'chupeton'
  | 'moretones'
  | 'calzon-bolsa'
  | 'mancha-vestido'
  | 'cigarro'
  | 'jabon'
  | 'pelo-mojado'
  | 'polvo'
  | 'pies'
  | 'mojada'
  | 'te-trajo';

export interface Marca {
  id: MarcaId;
  nombre: string;
  /** cómo lo dice la lista de rastros del menú */
  aviso: string;
  /** minutos que dura (0: hasta que te bañes) */
  dura: number;
  /** bañarte la quita */
  conBano: boolean;
  /** lo que él nota si la ve de cerca fuera de la llegada (0: no la nota solo) */
  nota: number;
}

export const MARCAS: readonly Marca[] = [
  { id: 'pinguino', nombre: 'Caminas adolorida', aviso: 'Caminas con las piernas abiertas. Se te quita durmiendo.', dura: 480, conBano: false, nota: 0 },
  { id: 'no-sentarse', nombre: 'No puedes sentarte bien', aviso: 'Te duele sentarte. Se te quita durmiendo.', dura: 480, conBano: false, nota: 0 },
  { id: 'rodillas', nombre: 'Rodillas rojas', aviso: 'Traes las rodillas rojas y marcadas. Se quitan en unas horas.', dura: 300, conBano: false, nota: 3 },
  { id: 'voz', nombre: 'Voz ronca', aviso: 'Casi no tienes voz. Vuelve en unas horas.', dura: 360, conBano: false, nota: 0 },
  { id: 'boca', nombre: 'Boca hinchada', aviso: 'Traes la boca hinchada y sin labial.', dura: 180, conBano: false, nota: 2 },
  { id: 'sabor', nombre: 'El sabor del otro', aviso: 'Traes el sabor del otro en la boca. Se quita al bañarte.', dura: 120, conBano: true, nota: 0 },
  { id: 'chupeton', nombre: 'Chupetón en el cuello', aviso: 'Traes un chupetón en el cuello. Dura tres días: tápalo cada día.', dura: 4320, conBano: false, nota: 12 },
  { id: 'moretones', nombre: 'Marcas de dedos en la cadera', aviso: 'Traes moretones en la cadera. Duran tres días: que no te vea desnuda con luz.', dura: 4320, conBano: false, nota: 0 },
  { id: 'calzon-bolsa', nombre: 'El calzón en la bolsa', aviso: 'Traes el calzón hecho bola en la bolsa. Póntelo o escóndelo.', dura: 0, conBano: true, nota: 0 },
  { id: 'mancha-vestido', nombre: 'Mancha en el vestido', aviso: 'Traes una mancha seca en la ropa, por atrás. Lávala.', dura: 0, conBano: true, nota: 5 },
  { id: 'cigarro', nombre: 'Olor a cigarro', aviso: 'Hueles a cigarro. Se quita al bañarte.', dura: 0, conBano: true, nota: 2 },
  { id: 'jabon', nombre: 'Otro jabón', aviso: 'Hueles a un jabón que no es el de tu casa. Se va solo en unas horas.', dura: 240, conBano: false, nota: 0 },
  { id: 'pelo-mojado', nombre: 'Pelo mojado', aviso: 'Traes el pelo recién lavado. Se seca en media hora.', dura: 35, conBano: false, nota: 0 },
  { id: 'polvo', nombre: 'Polvo en la espalda', aviso: 'Traes polvo en la espalda y en el pelo. Se quita al bañarte.', dura: 0, conBano: true, nota: 2 },
  { id: 'pies', nombre: 'Pies sucios y fríos', aviso: 'Traes los pies sucios. Se quita al bañarte.', dura: 0, conBano: true, nota: 0 },
  { id: 'mojada', nombre: 'Mojada', aviso: 'Sigues mojada. Se te pasa en un rato.', dura: 40, conBano: true, nota: 0 },
  { id: 'te-trajo', nombre: 'Te trajeron en coche', aviso: 'Un coche que él no conoce te dejó en la puerta.', dura: 20, conBano: false, nota: 0 },
];

/* ---------- lo que deja una situación (output que se ejecuta) ---------- */

/** Cosas que el juego ya sabía hacer: la situación solo las llama. */
export type Existente =
  | 'ascensor'
  | 'gym'
  | 'cobro-hermano'
  | 'cobro-companero'
  | 'coartada-vale'
  | 'coartada-distraelo'
  | 'coartada-partido'
  | 'distraer-comprar'
  | 'distraer-favor'
  | 'seguro'
  | 'con-el'
  | 'foto-sabana'
  | 'foto-con-otro'
  | 'seguir-ya-viene'
  | 'corregir';

export type RastroId = 'sabanas' | 'su-lado' | 'piso-mojado' | 'sillon' | 'vidrio' | 'ventana' | 'ropa-de-el' | 'calzon-bajo-cama' | 'mensaje' | 'vestido';

export type TestigoId = 'vecinos' | 'roommates' | 'taxista' | 'camara' | 'companeros';

/** A dónde te mueve un efecto: un lugar, o uno que depende del otro. */
export type Destino = string | 'casa-del-otro' | 'bano-del-otro' | 'coche-del-otro';

export type Efecto =
  /** suma (o resta) satisfacción, con su motivo */
  | { k: 'sat'; n: number; por: string }
  /** lo que le pasa a él. `siDos`: sospecha de más si hoy fueron dos y no te bañaste */
  | { k: 'el'; sospecha?: number; quiebre?: number; tierno?: number; confianza?: number; rabia?: number; intriga?: number; siDos?: number }
  /** el interés del otro. `siConoce`: lo que cambia además si conoce al primero del día */
  | { k: 'interes'; n: number; siConoce?: number }
  /** te deja una señal encima */
  | { k: 'marca'; id: MarcaId }
  | { k: 'quita'; id: MarcaId }
  /** sales bañada: sin olor, sin manchas, sin lo del otro */
  | { k: 'limpia' }
  /** casi no deja rastro: ni sudor ni cama destendida */
  | { k: 'sin-rastro' }
  | { k: 'cobra'; n: number; concepto: string }
  /** pasan minutos del juego */
  | { k: 'pasa'; min: number }
  | { k: 'cansa'; n: number }
  /** te mueves (con el otro, si te sigue) */
  | { k: 'vas'; a: Destino }
  /** el otro llega y te sigue */
  | { k: 'llega' }
  /** el otro deja de seguirte */
  | { k: 'suelta' }
  /** lo escondes hasta la madrugada */
  | { k: 'esconde'; en: 'casa-sotano' | 'closet' }
  /** quedas con él: `cuando` dice para cuándo */
  | { k: 'cita'; cuando: 'noche' | 'manana' }
  /** se queda a dormir en tu casa */
  | { k: 'huesped' }
  /** él se va a hacer algo: cambia su rutina por unos minutos */
  | { k: 'desvia'; lugar: string; act: Actividad; hace: string; min: number; sorpresa?: number }
  /** queda algo a la vista */
  | { k: 'rastro'; id: RastroId }
  /** llega un mensaje después de unos minutos */
  | { k: 'mensaje'; de: 'el' | 'otro'; texto: string; en: number }
  /** le debes un favor */
  | { k: 'favor'; a: 'hermano' | 'companero' }
  /** alguien lo vio y puede contarlo */
  | { k: 'testigo'; quien: TestigoId }
  /** algo queda cierto por unos minutos (0: hasta que algo lo quite) */
  | { k: 'bandera'; id: string; min: number }
  | { k: 'quita-bandera'; id: string }
  /** la línea que queda escrita abajo. `siConoce`: la que sale si conoce al primero del día */
  | { k: 'nota'; texto: string; siConoce?: string }
  /** al azar. `cree`: es una excusa, y mientras más sospecha él, menos te cree */
  | { k: 'azar'; p: number; cree?: boolean; si: readonly Efecto[]; no: readonly Efecto[] }
  /** llama a algo que el juego ya hace */
  | { k: 'existente'; id: Existente }
  /** te levantas de la cama: una de cada tres veces él se mueve (situación 9.18) */
  | { k: 'levantarte' }
  /** sigue con lo que ibas a hacer antes de que él se moviera */
  | { k: 'retoma' }
  /** abre otra situación */
  | { k: 'abre'; sit: string }
  /** te bañas al llegar: cuenta las noches seguidas */
  | { k: 'bano-noche' }
  /** le das a él el vaso con pastillas: duerme profundo toda la noche */
  | { k: 'pastilla-el' }
  /** salen los tres en el coche: él maneja */
  | { k: 'van-los-tres' }
  /** el viaje en taxi sigue a donde ibas */
  | { k: 'sigue-viaje' }
  /** empieza la escena con el otro */
  | Acto;

/** La escena con el otro y lo que cambia en ella. */
export interface Acto {
  k: 'acto';
  /** satisfacción de base (8 lo normal · 6 con la boca · 4 con la mano o rapidito) */
  base?: number;
  postura?: PosturaId;
  /** ahí mismo, sin cerrar ninguna puerta */
  publico?: boolean;
  /** él entra: 'auto' según dónde ande · 'nunca' · o a qué intensidad (0 a 100) vuelve */
  entra?: 'auto' | 'nunca' | number;
  /** él está cerca aunque su rutina diga otra cosa (va en el coche, duerme al lado) */
  cerca?: boolean;
  /** con él dormido a un lado: cuenta como frente a él */
  frente?: boolean;
  /** empieza de rodillas, con la boca */
  boca?: boolean;
  /** lo que suma esta situación si termina bien */
  bonos?: readonly { n: number; por: string }[];
  /** su sospecha no sube por esto (él no desconfía de esa persona) */
  sinFuga?: boolean;
  /** lo que pasa al terminar */
  despues?: readonly Efecto[];
  /** las opciones que salen al terminar */
  luego?: readonly Opcion[];
}

/** Una opción del panel (el input). */
export interface Opcion {
  id: string;
  texto: string;
  detalle?: string;
  hace: readonly Efecto[];
  /** las opciones que siguen después de esta */
  luego?: readonly Opcion[];
}

/* ---------- grupos ---------- */

export type MomentoId = 'el-trabaja' | 'el-en-casa' | 'el-en-la-calle' | 'el-lejos' | 'el-duerme' | 'el-contigo' | 'el-te-espera' | 'tu-sales' | 'en-el-camino' | 'cuando-sea';
export type LugarGrupoId = 'tu-casa' | 'su-trabajo' | 'gym' | 'hotel' | 'coche' | 'calle' | 'casa-de-otro' | 'celular';

export interface Grupo<T extends string> {
  id: T;
  nombre: string;
  detalle: string;
}

export const MOMENTOS: readonly Grupo<MomentoId>[] = [
  { id: 'el-trabaja', nombre: 'Él está en su trabajo', detalle: 'Tienes su horario completo.' },
  { id: 'el-en-casa', nombre: 'Él está en casa, ocupado', detalle: 'Está a unos pasos: se baña, ve series, duerme la siesta.' },
  { id: 'el-en-la-calle', nombre: 'Él anda en la calle', detalle: 'En el gym, en el bar, caminando o manejando.' },
  { id: 'el-lejos', nombre: 'Él está lejos varios días', detalle: 'De viaje o encerrado.' },
  { id: 'el-duerme', nombre: 'Él duerme', detalle: 'De noche, en tu cama. Te levantas sin despertarlo.' },
  { id: 'el-contigo', nombre: 'Él está contigo', detalle: 'En el mismo cuarto, o entrando.' },
  { id: 'el-te-espera', nombre: 'Él te espera despierto', detalle: 'Llegas de madrugada y te ve de cerca.' },
  { id: 'tu-sales', nombre: 'Tú sales con un pretexto', detalle: 'El gym, tu amiga, un plan apartado.' },
  { id: 'en-el-camino', nombre: 'Van en el coche', detalle: 'Él maneja, se baja o manda a otro por ti.' },
  { id: 'cuando-sea', nombre: 'Cuando sea', detalle: 'No depende de dónde esté él.' },
];

export const LUGARES_GRUPO: readonly Grupo<LugarGrupoId>[] = [
  { id: 'tu-casa', nombre: 'Tu casa', detalle: 'Tu habitación, tu baño, el sótano, el pasillo y la escalera.' },
  { id: 'su-trabajo', nombre: 'Su trabajo', detalle: 'Su oficina y el cuarto de archivo.' },
  { id: 'gym', nombre: 'El gym', detalle: 'La sala de pesas y los vestidores.' },
  { id: 'hotel', nombre: 'El hotel', detalle: 'El bar, un cuarto y el ascensor.' },
  { id: 'coche', nombre: 'El coche', detalle: 'El tuyo, el del otro o un taxi.' },
  { id: 'calle', nombre: 'La calle', detalle: 'El callejón.' },
  { id: 'casa-de-otro', nombre: 'La casa del otro', detalle: 'Su dormitorio o su baño.' },
  { id: 'celular', nombre: 'El celular', detalle: 'Mensajes, llamadas, fotos.' },
];

/* ---------- triggers ---------- */

export type TipoTrigger = 'el' | 'tu' | 'otro' | 'hora' | 'contexto' | 'senal';

/** Una condición suelta. El trigger de una situación es que se cumplan todas las suyas. */
export interface Trigger {
  id: string;
  tipo: TipoTrigger;
  texto: string;
}

export const TRIGGERS: readonly Trigger[] = [
  // Él: dónde está y qué hace
  { id: 'el-trabaja', tipo: 'el', texto: 'Él está en su trabajo.' },
  { id: 'el-no-trabaja', tipo: 'el', texto: 'Él no está en su trabajo.' },
  { id: 'el-en-su-escritorio', tipo: 'el', texto: 'Él está en su escritorio.' },
  { id: 'el-no-esta-en-su-oficina', tipo: 'el', texto: 'Él no está en su oficina.' },
  { id: 'el-acaba-de-salir', tipo: 'el', texto: 'Él acaba de salir al trabajo.' },
  { id: 'el-en-la-regadera', tipo: 'el', texto: 'Él está en la regadera.' },
  { id: 'el-ve-series', tipo: 'el', texto: 'Él está viendo series.' },
  { id: 'el-duerme-la-siesta', tipo: 'el', texto: 'Él duerme la siesta en el sillón, de día.' },
  { id: 'el-al-telefono', tipo: 'el', texto: 'Él está pegado al teléfono.' },
  { id: 'el-en-el-sotano', tipo: 'el', texto: 'Él está en el sótano, despierto.' },
  { id: 'el-se-viste', tipo: 'el', texto: 'Él se está vistiendo.' },
  { id: 'el-entrena', tipo: 'el', texto: 'Él está entrenando.' },
  { id: 'el-no-esta-en-el-gym', tipo: 'el', texto: 'Él no está en el gym.' },
  { id: 'el-en-el-bar', tipo: 'el', texto: 'Él está en el bar del hotel.' },
  { id: 'el-en-la-despedida', tipo: 'el', texto: 'Él está en la despedida.' },
  { id: 'el-camina', tipo: 'el', texto: 'Él salió a caminar.' },
  { id: 'el-maneja-a-casa', tipo: 'el', texto: 'Él viene manejando a casa.' },
  { id: 'el-de-viaje', tipo: 'el', texto: 'Él está de viaje.' },
  { id: 'el-encerrado', tipo: 'el', texto: 'Él está en la cárcel o en el psiquiátrico.' },
  { id: 'el-sale-hoy', tipo: 'el', texto: 'Él sale del encierro en menos de dos horas.' },
  { id: 'el-duerme', tipo: 'el', texto: 'Él duerme en tu cama.' },
  { id: 'el-duerme-pastillas', tipo: 'el', texto: 'Él duerme por las pastillas.' },
  { id: 'el-en-casa', tipo: 'el', texto: 'Él está en casa.' },
  { id: 'el-en-casa-despierto', tipo: 'el', texto: 'Él está en casa, despierto.' },
  { id: 'el-cerca', tipo: 'el', texto: 'Él anda cerca: en la misma casa o el mismo lugar.' },
  { id: 'el-aqui', tipo: 'el', texto: 'Él está en el mismo cuarto que tú.' },
  { id: 'el-no-aqui', tipo: 'el', texto: 'Él no está en el mismo cuarto que tú.' },
  { id: 'el-fue-tierno', tipo: 'el', texto: 'Él fue tierno contigo hoy.' },
  { id: 'el-no-sospecha', tipo: 'el', texto: 'Su sospecha está en cero o casi.' },
  { id: 'el-sospecha', tipo: 'el', texto: 'Él ya sospecha.' },
  { id: 'el-le-quedan-menos-de-10', tipo: 'el', texto: 'A él le quedan menos de 10 minutos para moverse.' },
  { id: 'el-lejos-mas-de-3h', tipo: 'el', texto: 'A él le quedan más de tres horas lejos.' },
  { id: 'el-libre', tipo: 'el', texto: 'Él está libre: despierto y sin otro encargo tuyo.' },
  // Tú: dónde estás y qué traes
  { id: 'tu-en-tu-habitacion', tipo: 'tu', texto: 'Tú estás en tu habitación.' },
  { id: 'tu-en-tu-bano', tipo: 'tu', texto: 'Tú estás en tu baño.' },
  { id: 'tu-en-el-sotano', tipo: 'tu', texto: 'Tú estás en el sótano.' },
  { id: 'tu-en-casa', tipo: 'tu', texto: 'Tú estás en tu casa.' },
  { id: 'tu-fuera-de-casa', tipo: 'tu', texto: 'Tú estás fuera de casa.' },
  { id: 'tu-en-su-oficina', tipo: 'tu', texto: 'Tú estás en su oficina.' },
  { id: 'tu-en-el-archivo', tipo: 'tu', texto: 'Tú estás en el cuarto de archivo.' },
  { id: 'tu-en-su-trabajo', tipo: 'tu', texto: 'Tú estás en su trabajo.' },
  { id: 'tu-en-los-vestidores', tipo: 'tu', texto: 'Tú estás en los vestidores.' },
  { id: 'tu-en-el-bar', tipo: 'tu', texto: 'Tú estás en el bar del hotel.' },
  { id: 'tu-en-tu-coche', tipo: 'tu', texto: 'Tú estás en tu coche.' },
  { id: 'tu-en-coche-del-otro', tipo: 'tu', texto: 'Tú estás en el coche del otro.' },
  { id: 'tu-en-el-taxi', tipo: 'tu', texto: 'Tú vas en un taxi.' },
  { id: 'tu-en-el-callejon', tipo: 'tu', texto: 'Tú estás en el callejón.' },
  { id: 'tu-en-lugar-privado', tipo: 'tu', texto: 'Tú estás en un lugar donde se puede cerrar la puerta.' },
  { id: 'tu-en-casa-del-otro', tipo: 'tu', texto: 'Tú estás en el dormitorio del otro.' },
  { id: 'tu-en-bano-del-otro', tipo: 'tu', texto: 'Tú estás en el baño de la casa del otro.' },
  { id: 'tu-traes-400', tipo: 'tu', texto: 'Traes $400 para el cuarto.' },
  { id: 'tu-no-traes-400', tipo: 'tu', texto: 'No traes dinero para el cuarto.' },
  { id: 'tu-traes-lenceria', tipo: 'tu', texto: 'Traes la lencería puesta.' },
  { id: 'tu-traes-pastillas', tipo: 'tu', texto: 'Traes pastillas en la mochila.' },
  { id: 'tu-tienes-foto', tipo: 'tu', texto: 'Tienes una foto tuya en la galería.' },
  { id: 'tu-sin-banarte', tipo: 'tu', texto: 'Estuviste con otro hoy y no te has bañado.' },
  { id: 'coche-en-casa', tipo: 'tu', texto: 'Tu coche está frente a tu casa.' },
  { id: 'coche-en-gym', tipo: 'tu', texto: 'Tu coche está afuera del gym.' },
  { id: 'coche-en-trabajo', tipo: 'tu', texto: 'Tu coche está afuera de su trabajo.' },
  { id: 'coche-en-callejon', tipo: 'tu', texto: 'Tu coche está en el callejón.' },
  // La hora y el clima
  { id: 'es-de-dia', tipo: 'hora', texto: 'Es de día.' },
  { id: 'es-de-noche', tipo: 'hora', texto: 'Es de noche.' },
  { id: 'es-de-tarde', tipo: 'hora', texto: 'Ya pasó el mediodía.' },
  { id: 'llueve', tipo: 'hora', texto: 'Está lloviendo.' },
  // El otro
  { id: 'otro-te-sigue', tipo: 'otro', texto: 'Alguien ya te sigue.' },
  { id: 'otro-dijo-si', tipo: 'otro', texto: 'Alguien ya dijo que sí.' },
  { id: 'otro-es-su-hermano', tipo: 'otro', texto: 'El otro es su hermano.' },
  { id: 'otro-es-su-mejor-amigo', tipo: 'otro', texto: 'El otro es su mejor amigo.' },
  { id: 'otro-es-su-companero', tipo: 'otro', texto: 'El otro es su compañero.' },
  { id: 'otro-es-de-su-gente', tipo: 'otro', texto: 'El otro es de su gente: su hermano, su mejor amigo o su compañero.' },
  { id: 'otro-es-tu-mejor-amigo', tipo: 'otro', texto: 'El otro es tu mejor amigo.' },
  { id: 'otro-es-tu-ex', tipo: 'otro', texto: 'El otro es tu ex.' },
  { id: 'otro-es-un-desconocido', tipo: 'otro', texto: 'El otro es un desconocido.' },
  { id: 'otro-es-el-taxista', tipo: 'otro', texto: 'El otro es el taxista.' },
  { id: 'otro-es-el-vecino', tipo: 'otro', texto: 'El otro es el vecino de enfrente.' },
  { id: 'otro-es-el-ladron', tipo: 'otro', texto: 'El otro es el ladrón.' },
  { id: 'otro-siente-culpa', tipo: 'otro', texto: 'El otro es de los que sienten culpa.' },
  { id: 'otro-tiene-miedo', tipo: 'otro', texto: 'El otro es de los que tienen miedo.' },
  { id: 'otro-es-timido', tipo: 'otro', texto: 'El otro es tímido.' },
  { id: 'otro-es-ingenuo', tipo: 'otro', texto: 'El otro es ingenuo.' },
  { id: 'otro-primera-vez', tipo: 'otro', texto: 'Es la primera vez con esa persona.' },
  { id: 'otro-esta-aqui', tipo: 'otro', texto: 'El otro está en el mismo cuarto.' },
  // Lo que ya pasó o está pasando
  { id: 'plan-privado-aqui', tipo: 'contexto', texto: 'Tienes un plan privado en el calendario, aquí y a esta hora.' },
  { id: 'puedes-pedirle-el-gym', tipo: 'contexto', texto: 'Él está en casa, de día, y puede llevarte al gym.' },
  { id: 'vale-te-cubre', tipo: 'contexto', texto: 'Tu amiga Vale te puede cubrir.' },
  { id: 'hermano-te-cubrio-3', tipo: 'contexto', texto: 'Su hermano te ha cubierto tres veces.' },
  { id: 'companero-te-cubrio-3', tipo: 'contexto', texto: 'Su compañero te ha cubierto tres veces.' },
  { id: 'conoces-a-su-hermano', tipo: 'contexto', texto: 'Ya tienes el contacto de su hermano.' },
  { id: 'conoces-a-su-companero', tipo: 'contexto', texto: 'Ya tienes el contacto de su compañero.' },
  { id: 'ya-cogiste-hoy-con-otro', tipo: 'contexto', texto: 'Ya cogiste hoy con otra persona.' },
  { id: 'su-hermano-de-visita', tipo: 'contexto', texto: 'Su hermano vino de visita.' },
  { id: 'cita-esta-noche', tipo: 'contexto', texto: 'Quedaste con alguien para esta noche.' },
  { id: 'otro-en-el-sotano', tipo: 'contexto', texto: 'Escondiste a alguien en el sótano.' },
  { id: 'otro-en-el-closet', tipo: 'contexto', texto: 'El otro está escondido en el clóset.' },
  { id: 'alguien-se-quedo-a-dormir', tipo: 'contexto', texto: 'Alguien de su gente se quedó a dormir.' },
  { id: 'quedaste-con-el-vecino', tipo: 'contexto', texto: 'Ya quedaste con el vecino.' },
  { id: 'nadie-apalabrado', tipo: 'contexto', texto: 'No tienes a nadie apalabrado esta noche.' },
  { id: 'tu-ex-escribio', tipo: 'contexto', texto: 'Tu ex te escribió «estoy afuera».' },
  { id: 'ladron-en-la-casa', tipo: 'contexto', texto: 'Entró un ladrón a la casa.' },
  { id: 'ladron-conocido', tipo: 'contexto', texto: 'Ya estuviste una vez con el ladrón.' },
  { id: 'ventana-sin-seguro', tipo: 'contexto', texto: 'Dejaste la ventana sin seguro.' },
  { id: 'el-se-mueve', tipo: 'contexto', texto: 'Él se mueve cuando te levantas.' },
  { id: 'acabas-de-volver', tipo: 'contexto', texto: 'Ya terminaste con el otro y él sigue dormido.' },
  { id: 'el-manda-por-ti', tipo: 'contexto', texto: 'Él no puede pasar por ti y manda a alguien.' },
  { id: 'el-pide-recoger', tipo: 'contexto', texto: 'Él te pide que recojas a su hermano.' },
  { id: 'van-los-tres', tipo: 'contexto', texto: 'Van los tres en el coche: él, tú y otro.' },
  { id: 'parada-tienda', tipo: 'contexto', texto: 'Él se baja a la tienda.' },
  { id: 'parada-gasolina', tipo: 'contexto', texto: 'Paran a cargar gasolina y él se baja a pagar.' },
  { id: 'parada-descompostura', tipo: 'contexto', texto: 'El coche se descompone y él va por ayuda.' },
  { id: 'sin-parada', tipo: 'contexto', texto: 'Él sigue manejando.' },
  { id: 'el-dormido-en-el-coche', tipo: 'contexto', texto: 'Él viene tomado y dormido en el asiento de atrás.' },
  { id: 'ya-viene', tipo: 'contexto', texto: 'Él llega antes de tiempo: empieza «¡Ya viene!».' },
  { id: 'el-ya-salio-del-cuarto', tipo: 'contexto', texto: 'Él entró, no vio a nadie y ya salió del cuarto.' },
  { id: 'con-seguro', tipo: 'contexto', texto: 'Echaste el seguro.' },
  { id: 'en-el-acto', tipo: 'contexto', texto: 'Estás en el acto con otro.' },
  { id: 'el-llama', tipo: 'contexto', texto: 'Él te llama.' },
  { id: 'hablando-con-el', tipo: 'contexto', texto: 'Estás hablando con él por teléfono.' },
  { id: 'el-los-ve', tipo: 'contexto', texto: 'Él entró y los está viendo.' },
  { id: 'el-pregunta', tipo: 'contexto', texto: 'Él te pregunta de frente con quién estuviste.' },
  { id: 'sabanas-revueltas', tipo: 'contexto', texto: 'Las sábanas quedaron revueltas.' },
  { id: 'ya-estuviste-con-alguien', tipo: 'contexto', texto: 'Ya estuviste con alguien.' },
  { id: 'acabas-de-coger', tipo: 'contexto', texto: 'Acabas de estar con otro.' },
  { id: 'llegas-de-madrugada', tipo: 'contexto', texto: 'Llegas a casa de noche, recién cogida, y él te espera despierto.' },
  // Las señales que traes (para las llegadas)
  { id: 'duro-mucho', tipo: 'senal', texto: 'Duró mucho o fueron dos veces seguidas.' },
  { id: 'traes-adentro', tipo: 'senal', texto: 'No te limpiaste ni te bañaste después.' },
  { id: 'muy-cansada', tipo: 'senal', texto: 'Quedaste muy cansada.' },
  { id: 'fue-muy-duro', tipo: 'senal', texto: 'Fue muy duro o por detrás.' },
  { id: 'rodillas-marcadas', tipo: 'senal', texto: 'Estuviste de rodillas o en cuatro sobre el piso.' },
  { id: 'voz-ronca', tipo: 'senal', texto: 'Se la chupaste hasta el fondo.' },
  { id: 'boca-hinchada', tipo: 'senal', texto: 'Hubo mamada o muchos besos.' },
  { id: 'traes-chupeton', tipo: 'senal', texto: 'El otro te dejó un chupetón y no lo tapaste.' },
  { id: 'traes-moretones', tipo: 'senal', texto: 'El otro te agarró fuerte de la cadera.' },
  { id: 'botones-cruzados', tipo: 'senal', texto: 'Te vestiste rápido: botones cruzados.' },
  { id: 'blusa-al-reves', tipo: 'senal', texto: 'Te vestiste rápido y a oscuras: la blusa al revés.' },
  { id: 'falta-una-pieza', tipo: 'senal', texto: 'Dejaste una prenda donde estuviste.' },
  { id: 'prenda-ajena', tipo: 'senal', texto: 'Saliste con ropa del otro.' },
  { id: 'calzon-en-la-bolsa', tipo: 'senal', texto: 'Te vestiste sin ponerte el calzón.' },
  { id: 'vestido-manchado', tipo: 'senal', texto: 'Te vestiste sin limpiarte.' },
  { id: 'hueles-a-otro', tipo: 'senal', texto: 'No te bañaste y pasó menos de una hora.' },
  { id: 'locion-conocida', tipo: 'senal', texto: 'Fue con alguien de su gente y traes su olor.' },
  { id: 'hueles-a-cigarro', tipo: 'senal', texto: 'Fue con un desconocido o en el bar.' },
  { id: 'otro-jabon', tipo: 'senal', texto: 'Te bañaste en el hotel o en casa del otro.' },
  { id: 'pelo-mojado', tipo: 'senal', texto: 'Te bañaste justo antes de volver.' },
  { id: 'algo-en-el-pelo', tipo: 'senal', texto: 'El otro se vino en tu cara o en tu pelo.' },
  { id: 'traes-polvo', tipo: 'senal', texto: 'Fue en el sótano, en el callejón o en el piso.' },
  { id: 'vienes-sudada', tipo: 'senal', texto: 'Acabas de terminar y viniste directo.' },
  { id: 'vienes-sucia', tipo: 'senal', texto: 'Traes olor o manchas y él todavía no te ve de cerca.' },
  { id: 'traes-el-sabor', tipo: 'senal', texto: 'Traes el sabor del otro en la boca.' },
  { id: 'otro-te-escribe', tipo: 'senal', texto: 'El otro es ingenuo o es la primera vez, y no silenciaste el teléfono.' },
  { id: 'el-tiene-ganas', tipo: 'senal', texto: 'Su cariño está alto y no te bañaste.' },
  { id: 'te-trajeron', tipo: 'senal', texto: 'El otro te trajo hasta la puerta.' },
  { id: 'fue-con-su-gente', tipo: 'senal', texto: 'El último fue alguien de su gente.' },
];

/* ---------- la situación ---------- */

/**
 * Cómo se juega:
 *   acto         termina en la escena con el otro
 *   decision     un panel con opciones (lo que le pides a él, un preparativo, un mensaje)
 *   llegada      sale sola cuando llegas de madrugada (acción 10)
 *   reaccion     lo que hace el segundo del día (acción 19): sale sola antes de la escena
 *   en-el-acto   pasa dentro de la escena (la llamada, que él mire): ya lo maneja el momento
 *   evento       sale sola cuando pasa algo en el mundo
 */
export type TipoSit = 'acto' | 'decision' | 'llegada' | 'reaccion' | 'en-el-acto' | 'evento';

export interface SituacionNeg {
  /** `accion.numero`: 1.01, 5.14, 10.30 */
  id: string;
  /** el número en la lista de 80 (0: preparativos) */
  accion: number;
  bloque: string;
  titulo: string;
  /** cómo es el momento (lo que se lee en pantalla) */
  momento: string;
  /** solo las llegadas: la señal que lo hace sospechar */
  senal?: string;
  trigger: string;
  input: string;
  output: string;
  recursos: string;
  tipo: TipoSit;
  otro: Quien;
  rasgo?: Rasgo;
  primera?: boolean;
  /** el trigger que se ejecuta: ids de `TRIGGERS` que tienen que cumplirse todos */
  cuando: readonly string[];
  /** el input que se ejecuta */
  opciones: readonly Opcion[];
  momentoGrupo: MomentoId;
  lugarGrupo: LugarGrupoId;
  /** lo que hubo que crear para que funcione (ids de `FALTANTES`) */
  falta: readonly string[];
}

/** Una acción de la lista de 80 y qué se decidió con ella. */
export interface AccionNeg {
  n: number;
  nombre: string;
  grupo: string;
  estado: 'aprobada' | 'descartada' | 'sin-respuesta' | 'unida';
  nota: string;
}

/* ---------- lo que faltaba ---------- */

export type TipoFaltante = 'opcion' | 'lugar' | 'persona' | 'senal' | 'evento' | 'regla' | 'preparativo' | 'postura' | 'pantalla';

export interface Faltante {
  id: string;
  tipo: TipoFaltante;
  nombre: string;
  /** qué hace, en una línea */
  detalle: string;
  /** dónde quedó en el código */
  archivo: string;
  estado: 'hecho' | 'parcial' | 'pendiente';
  /** si quedó parcial o pendiente: qué le falta */
  nota?: string;
}
