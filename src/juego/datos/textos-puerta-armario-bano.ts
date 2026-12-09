/**
 * Los textos de tres pantallas dibujadas: la puerta con mirilla, el armario para vestirte y el
 * baño, con el primer plano para lavarte ahí abajo. `{n}` es él, `{p}` el otro.
 */

/* ---------- la puerta con mirilla ---------- */

export const PUERTA_DIBUJO = {
  mirilla: 'Ver por la mirilla',
  alejarte: 'Alejarte de la puerta',
  paciencia: 'Paciencia',
  mentiras: 'Mentiras',
  /** lo que se oye en cada escalón */
  toque: ['toc, toc', 'TOC, TOC', '¡PUM, PUM!', '¡Contesta!', 'clic… clic…'],
  /** lo que ves por la mirilla en cada escalón */
  quien: [
    '{n}, con los nudillos en la puerta. Todavía tranquilo.',
    '{n} con la mandíbula apretada. Golpea con la palma abierta.',
    '{n} jalando el picaporte con las dos manos.',
    '{n} con el teléfono en la oreja, marcándote otra vez.',
    '{n} y un cerrajero hincado frente a la chapa.',
  ],
  conOtro: '{p} está aquí adentro, sin ropa, mirándote.',
} as const;

/* ---------- el armario ---------- */

export type PiezaRopa = 'calzones' | 'brasier' | 'blusa' | 'falda' | 'zapatos';
export const PIEZAS_ROPA: readonly PiezaRopa[] = ['calzones', 'brasier', 'blusa', 'falda', 'zapatos'];
export const NOMBRE_PIEZA: Record<PiezaRopa, string> = { calzones: 'Calzones', brasier: 'Brasier', blusa: 'Blusa', falda: 'Falda', zapatos: 'Zapatos' };

export const ARMARIO = {
  titulo: 'Vestirte',
  ayuda: 'Arrastra cada prenda a su lugar. Sobre la marca queda bien; suelta donde sea y va a tirones.',
  conEspejo: 'Hay espejo: lo que quede mal lo vas a ver.',
  sinEspejo: 'Aquí no hay espejo.',
  lenceria: 'Debajo',
  diario: 'De diario',
  manchada: 'Mancha {m}%',
  limpia: 'Limpia',
  suyo: 'Lo de {p}',
  playera: 'Su playera',
  playeraDetalle: 'Debajo de tu blusa. Huele a él.',
  sudadera: 'Su sudadera',
  sudaderaDetalle: 'En vez de tu blusa. La talla te delata.',
  abotonar: 'Que {p} te abotone',
  abotonarDetalle: 'Más rápido. Se queda con la imagen.',
  primero: 'Lo primero que encuentre',
  primeroDetalle: 'Todo a tirones',
  listo: 'Listo',
  minutos: '{m} min',
  bien: 'bien',
  mal: 'a tirones',
  espera: '{n} está tocando',
  espejo: 'Frente al espejo',
  todoBien: 'Impecable. No se nota nada.',
  corregir: 'Corregir · {m} min',
  salirAsi: 'Salir así',
  falta: 'Te falta: {f}',
} as const;

/* ---------- el baño ---------- */

export const BANO_DIBUJO = {
  titulo: 'El baño',
  vapor: 'Vapor {v}%',
  salir: 'Salir',
  regadera: 'Regadera',
  pestillo: 'Pestillo',
  espejo: 'Espejo',
  puerta: 'Puerta',
  decir: 'Avisar',
  aviso: '«¡Estoy aquí!»',
  abierta: 'abierta',
  cerrada: 'cerrada',
  puesto: 'puesto',
  sinPoner: 'sin poner',
  entreabierta: 'entreabierta',
  limpio: 'limpio',
  empanado: 'empañado',
  banarte: 'Bañarte toda',
  banarteDetalle: 'Olor, manchas y pelo · 18 min',
  yaLimpia: 'Ya no hueles a nadie.',
  ahiAbajo: 'Lavarte ahí abajo',
  ahiAbajoDetalle: 'Todavía traes lo de {p} adentro.',
  ahiAbajoSolo: 'Solo tú y el jabón.',
  toca: 'Toca el punto rosa',
  elCerca: '{n} anda cerca',
  conVapor: 'El vapor tapa los ruidos',
  sinVapor: 'Sin vapor se oye todo',
} as const;

/* ---------- el lavado de ahí abajo ---------- */

export const LAVADO = {
  titulo: 'Ahí abajo',
  instrucciones: 'Arrastra el jabón. Limpia sin pasarte por el clítoris.',
  instruccionesSolo: 'Arrastra el jabón. Por el clítoris te calientas.',
  restos: 'Lo de {p}',
  calentura: 'Calentura',
  gemidos: ['«Ah…»', '«Uf…»', '«Mmm…»', '«Ay…»'],
  listo: 'Ya',
  inicio: [
    'Abres las piernas bajo el agua. Todavía te escurre lo de {p}, tibio y espeso.',
    'Te recargas en los azulejos y te miras: la leche de {p} te brilla entre los labios.',
    'Separas las rodillas. Al pujar tantito, sale otro hilo blanco de adentro.',
  ],
  /** cuando no traes nada de nadie adentro */
  inicioSolo: [
    'Abres las piernas bajo el agua caliente. Nadie te dejó nada hoy: el jabón es todo tuyo.',
    'Te recargas en los azulejos y te enjabonas los muslos. El agua te escurre entre los labios.',
    'Separas las rodillas y te pasas el jabón despacio. Huele a coco y a ti.',
  ],
  despuesSolo: 'Te quedas temblando, con el jabón en el piso. Sigues palpitando ahí abajo.',
  /** al 25, 50 y 75 % de limpio */
  avance: [
    'El jabón arrastra los primeros grumos. El agua se los lleva a la coladera.',
    'Pasas el jabón por los labios, de arriba abajo. Ya casi no se pega.',
    'Te abres con dos dedos y enjuagas la entrada. Sale menos.',
  ],
  roce: [
    'El jabón te roza el clítoris y das un brinco. «Ay…»',
    'Se te resbala el jabón justo encima. Se te cierran las piernas solas.',
    'Lo pasas por el clítoris sin querer y te tiembla la panza.',
  ],
  calienteMedio: [
    'Ya no estás limpiando: estás frotando. Se te hincha bajo el jabón.',
    'Los labios se te abren solos y la espuma se pone resbalosa. «Uf…»',
    'Aprietas los muslos contra tu mano. Se te acelera la respiración.',
  ],
  calienteAlto: [
    'Frotas en círculos, rápido, con la frente en los azulejos. «Ah… ah…»',
    'Te tiemblan las rodillas. Sientes que algo te sube desde adentro.',
    'Se te escapa un gemido que rebota en todo el baño. Ya casi.',
  ],
  orgasmo: [
    'Te vienes de golpe y sale un chorro que salpica la puerta de la regadera. Se te doblan las piernas.',
    'Aprietas todo y sueltas un chorro caliente entre los dedos. «¡Ay, no… ay!»',
    'Te sale a chorros, a pulsos, contra los azulejos. Te agarras de la llave para no caerte.',
  ],
  despues: [
    'Te quedas temblando, con el jabón en el piso. Sigues palpitando ahí abajo.',
    'Te ríes bajito, sin aire. Con el apretón salió más de lo de {p}.',
  ],
  sensible: ['Está demasiado sensible. Lo rozas y das un respingo.', '«Ay, no, no…» Ni lo toques todavía.'],
  sale: ['Al pujar, sale otro chorrito blanco de adentro.', 'Se te escurre más leche de {p}. Todavía queda.'],
  limpia: 'El agua ya sale clara. De {p} no queda nada.',
  muerdes: 'Te muerdes el labio: {n} está del otro lado.',
  elOye: '«¿Todo bien ahí adentro?», pregunta {n} del otro lado.',
  /* notas al salir */
  notaLimpia: 'Te lavaste ahí abajo hasta que el agua salió clara. De {p} ya no queda nada.',
  notaMedia: 'Te lavaste a medias. Todavía se te escurre algo de {p}.',
  notaSolo: 'Te lavaste ahí abajo con calma, con el agua caliente.',
  notaVenida: 'Te viniste en la regadera, con el jabón entre las piernas. Te tiemblan las rodillas.',
  notaOyo: '{n} oyó algo desde el pasillo. Se queda parado frente a la puerta del baño.',
  notaTapo: 'La regadera tapó el gemido. Nadie oyó nada.',
  /* lo que pasa afuera si no te lavas */
  escurre: 'Sientes que se te escurre lo de {p} por el muslo.',
  sigueAdentro: 'Pero lo de {p} lo sigues trayendo adentro.',
  rastro: 'lo que te escurre por los muslos',
} as const;
