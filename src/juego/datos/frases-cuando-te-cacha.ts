import type { Regla } from '../reacciones/reacciones-del-mundo';

/**
 * Textos de cuando Daniel te cacha. La lógica está en `reacciones/reacciones-cuando-te-cacha.ts`.
 * {n} es él, {p} el otro, {amigo} su mejor amigo, {donde} el escondite, {a} y {b} los que están en el cuarto.
 */

export const CACHADA = {
  texto: '{n} está en la puerta y no termina de entrar. Mira a {p}, luego a ti.',
  unMiron: ' {a} se queda viendo el piso.',
  dosMirones: ' {a} se queda viendo el piso y {b} se aguanta la risa.',
  hace: 'parado en la puerta, sin saber qué hacer',
  /** acabaste justo antes de que entrara */
  alSalir: '{n} llegó justo cuando {p} se iba. Nadie tuvo que explicarle nada.',
  yaEstaba: '{n} estaba ahí. Los vio desde el principio.',
};

export type Respuesta = 'perdon' | 'burla' | 'comparar' | 'puerta';
export const RESPUESTAS: Record<Respuesta, { opcion: string; pasa: string }> = {
  perdon: { opcion: 'Pedirle perdón', pasa: 'Le pides perdón. {n} acaba pidiéndotelo a ti, por haber llegado sin avisar.' },
  burla: { opcion: 'Reírte de él', pasa: 'Te ríes. {n} también se ríe, por reflejo, hasta que entiende de qué.' },
  comparar: { opcion: 'Compararlo con {p}', pasa: '«{p} no me hace sentir sola.» {n} voltea a verlo, como buscando en qué le gana.' },
  puerta: { opcion: '«Cierra la puerta, amor»', pasa: '{n} se queda con la mano en la perilla. Y la cierra, despacito, para no hacer ruido.' },
};

export const CONFESION = {
  texto: '{n} se sienta y lo suelta: «Tengo miedo de que un día llegue y ya no estés». {p} lo oye todo, escondido en {donde}.',
  hace: 'sentado, con los ojos rojos',
  falla: '{p} tira algo al salir. {n} voltea.',
  conCulpa: ' {p} sale sin verte a los ojos: «Pobre güey».',
  conBurla: ' {p} se aguanta la risa hasta la puerta.',
};

export type Salida = 'agua' | 'abrazar' | 'frio';
export const SALIDAS: Record<Salida, { opcion: string; pasa: string }> = {
  agua: { opcion: 'Pedirle agua, para que {p} salga', pasa: '{n} va por el agua y hasta te pregunta si la quieres con hielo.' },
  abrazar: { opcion: 'Abrazarlo y hacerle señas a {p}', pasa: '{n} llora en tu hombro y te da las gracias por escucharlo.' },
  frio: { opcion: 'Decirle que ahorita no, y que se vaya', pasa: '{n} dice «perdón, qué pesado soy» y se sale.' },
};

export const RUEGO = {
  texto: '{n} te agarra la mano: «No me dejes. Dime qué tengo que hacer».',
  alRato: ' Al rato te busca: «No me dejes. Dime qué tengo que hacer».',
  nada: 'No contestarle',
  pasaNada: 'No le contestas. {n} se queda esperando, con la mano estirada.',
  truena: '{n} truena: «Esto ya no». Mete ropa en una mochila y se va a casa de {amigo}. Se acabaron las reglas.',
  haceTruena: 'en casa de {amigo}, sin contestar el celular',
  /** con la regla de saludar, al ver a alguien con quien ya estuviste */
  saludo: 'Hola, {p}.',
};

/** `menu` es cómo se lee la regla ya puesta, en el menú. */
export const REGLAS: Record<Regla, { opcion: string; pasa: string; menu: string }> = {
  sillon: { opcion: 'Que duerma en el sillón', pasa: '{n} baja su almohada al sillón del sótano. «Está cómodo», dice.', menu: 'duerme en el sillón' },
  tocar: { opcion: 'Que toque antes de entrar', pasa: '{n} dice que sí, que claro. Esa noche toca la puerta de su propio cuarto.', menu: 'toca antes de entrar' },
  saludar: { opcion: 'Que los salude por su nombre', pasa: '{n} repite los nombres en voz baja, para no equivocarse.', menu: 'los saluda por su nombre' },
};
