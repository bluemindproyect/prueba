/**
 * Textos del arma, las bolsas, las pastillas y el sótano. `{p}` es a quien le pasa, `{n}` es él,
 * `{l}` el lugar, `{b}` las balas que quedan, `{r}` el rol de {p} con él.
 * La lógica vive en `reacciones/arma-y-sotano.ts`.
 */

/** Lo que dice la mochila (la situación que abres con 🎒). */
export const MOCHILA = {
  titulo: '🎒 Tu mochila',
  vacia: 'Traes el teléfono, las llaves y nada más.',
  arma: 'Una pistola envuelta en un trapo, {b} balas.',
  armaUna: 'Una pistola envuelta en un trapo, una sola bala.',
  sinBalas: 'La pistola, vacía.',
  bolsas: '{b} bolsas negras dobladas.',
  bolsaUna: 'Una bolsa negra doblada.',
  pastillas: '{b} pastillas para dormir en un frasco sin etiqueta.',
  pastillaUna: 'Una pastilla para dormir en un frasco sin etiqueta.',
  comprarArma: { texto: 'Pedirle una pistola a R.', detalle: 'Trae seis balas. Te la deja en un locker.' },
  otraCaja: { texto: 'Pedirle otra caja de balas a R.', detalle: 'Seis más.' },
  comprarBolsas: { texto: 'Comprar bolsas negras', detalle: 'Diez, de las gruesas.' },
  comprarPastillas: { texto: 'Comprar pastillas para dormir', detalle: 'Cuatro. Se deshacen en agua.' },
  embolsarRopa: { texto: 'Meter la ropa manchada en una bolsa', detalle: 'Deja de contar como rastro.' },
  cerrar: 'Cerrar',
  conceptoArma: 'Un encargo de R.',
  nombreArma: 'Transferencia R.',
  conceptoBolsas: 'Bolsas negras (10)',
  nombreBolsas: 'Abarrotes La Esquina',
  conceptoPastillas: 'Pastillas para dormir (4)',
  nombrePastillas: 'Farmacia del Ahorro',
  llegaArma: 'R. te manda una foto de un locker y un número. Adentro hay una pistola y una caja con seis balas.',
  llegaCaja: 'Otra caja de seis en el mismo locker.',
  llegaBolsas: 'Un rollo de diez bolsas negras, de las gruesas.',
  llegaPastillas: 'Cuatro pastillas blancas. Se deshacen en agua y no saben a nada.',
  ropaEnBolsa: 'Metes la ropa manchada en una bolsa negra y le haces nudo. Ya no huele a nada.',
  sinBolsas: 'No te quedan bolsas.',
} as const;

/** El disparo y lo que deja. */
export const DISPARO = {
  limpio: 'Le disparas a {p} en el pecho. Cae de lado y ya no se mueve.',
  limpioEl: 'Le disparas a {n}. Te mira un segundo, como si no entendiera, y cae.',
  herido: 'La bala le entra a {p} en el hombro. Cae, se arrastra, grita. Sigue vivo.',
  heridoEl: 'La bala le da a {n} en el costado. Se dobla, se agarra la herida y te mira. Sigue vivo.',
  rematar: 'Te acercas y le disparas otra vez. Se acabó.',
  casquillo: 'El casquillo rebota y se queda en el piso.',
  sangre: 'Lo de atrás quedó salpicado de sangre.',
  oyeEdificio: 'El disparo retumba en todo el edificio. Se oye una puerta, luego nada.',
  oyeCalle: 'El disparo rebota en las paredes del callejón. Un perro ladra a lo lejos.',
  oyeCoche: 'Adentro del coche el disparo te zumba en los oídos. Afuera alguien voltea.',
  patrulla: 'Una patrulla estaba a dos cuadras. Se oyen las sirenas acercarse y luego pasar de largo.',
  elOye: '{n}: «¿Qué fue eso? ¿Estás bien? ¿Dónde estás?»',
  elVe: '{n} lo vio todo. Se queda pálido, retrocede hasta la pared y sale corriendo sin decir nada.',
  sinBalas: 'Clic. Ya no hay balas.',
  noAqui: 'Aquí no. Solo en la casa, en el coche o en el callejón.',
  escapa: '{p} se arrastró hasta la calle dejando un rastro. Alguien llamó a una ambulancia.',
  escapaEl: '{n} alcanzó a marcarle a una ambulancia. Se lo llevan inconsciente: no despierta.',
  hospital: 'Ingresaron a {p} al hospital con una herida de bala. Va a hablar.',
} as const;

/** Las pastillas: el vaso que le das y cómo despierta si no lo atas. */
export const PASTILLAS = {
  vaso: 'Le das a {p} un vaso de agua con las pastillas deshechas. Se lo toma de un trago.',
  cae: 'A los diez minutos se le cierran los ojos. Se queda dormido en el piso, respirando hondo.',
  despierta: '{p} despierta tirado, con la boca seca y sin acordarse de nada. Se va sin despedirse.',
  sospecha: '{p} no sabe qué pasó, pero sabe que fue después de tu vaso de agua.',
  sinPastillas: 'No te quedan pastillas.',
} as const;

/** Las bolsas: el cuerpo, la ropa y lo que él pregunta si las ve. */
export const BOLSAS = {
  primera: 'Le metes la cabeza y el torso en una bolsa negra. Las piernas se quedan afuera.',
  segunda: 'Con la segunda bolsa por los pies, ya no se ve qué es. Cinta alrededor de la cintura.',
  bajar: 'Lo bajas al sótano por los escalones, un golpe en cada uno.',
  sacarNoche: 'Sacas las bolsas a la calle. A esta hora nadie se asoma.',
  sacarDia: 'Sacas las bolsas a la calle a plena luz.',
  vecinoVe: 'La vecina de enfrente se te queda viendo mientras arrastras la bolsa. Pesa demasiado para ser basura.',
  contenedor: 'Las echas en el contenedor del callejón. Caen con un golpe sordo.',
  pregunta: '{n}: «¿Y esa bolsa en la entrada? ¿Qué es?»',
  preguntaSotano: '{n}: «¿Qué son esas bolsas en el sótano? Huelen raro.»',
  opciones: {
    basura: { texto: '«Basura, ahorita la saco.»', detalle: 'Si pesa mucho, la quiere cargar él.' },
    regalar: { texto: '«Ropa vieja para regalar.»', detalle: 'Creíble si es ropa.' },
    noToques: { texto: '«No le muevas, es mío.»', detalle: 'Se le queda la duda.' },
  },
  cree: '{n} se encoge de hombros y se va. «Sácala ya, ¿no?»',
  levanta: '{n} la levanta para ayudarte. Se le resbala y se abre. Se queda viendo lo que hay adentro.',
  duda: '{n} no dice nada, pero voltea a ver la bolsa dos veces antes de salir.',
} as const;

/** El sótano: arrastrarlo, atarlo, lo que dice, comer, beber, soltarlo. */
export const SOTANO = {
  arrastrar: 'Lo agarras de los tobillos y lo jalas por el pasillo. La cabeza rebota en cada escalón.',
  ruidoEscalones: '{n}: «¿Qué fue ese golpe en la escalera?»',
  atar: 'Le amarras las muñecas a la tubería y los tobillos juntos. Le pasas cinta por la boca, dos vueltas.',
  despierta: '{p} despierta con la cinta puesta. Jala las cuerdas, patea, grita contra la cinta.',
  forcejeoCansa: '{p} ya no forcejea. Respira por la nariz y te sigue con los ojos.',
  ruidoAbajo: '{n}: «¿Oíste eso? Viene del sótano.»',
  agua: 'Le acercas el vaso y le levantas la cinta lo justo. Se lo toma ahogándose.',
  comida: 'Le das de comer en la boca, a cucharadas. Mastica sin dejar de verte.',
  aguaPastillas: 'Agua con pastillas. Se la toma porque tiene sed. A los diez minutos cabecea.',
  todas: 'Le deshaces todo el frasco en el agua. Se la toma entera. Ya no se despierta.',
  hambre: '{p} lleva rato sin comer. Tiene los labios partidos y ya casi no se mueve.',
  sed: '{p} tiene la boca blanca de sed. Si no le das agua pronto, no aguanta.',
  muere: '{p} se murió en el sótano. Lo encuentras colgado de las cuerdas, frío.',
  quitarCinta: 'Le arrancas la cinta de un jalón. Le queda la marca roja alrededor de la boca.',
  taparBoca: 'Le vuelves a pasar la cinta. Dos vueltas.',
  gritaSinCinta: '{p} grita con todo lo que tiene.',
  ausencia: '{n}: «¿Has sabido algo de {p}? No contesta desde ayer.»',
  ausenciaDias: '{n}: «Ya van {d} días sin saber de {p}. Su familia está levantando un reporte.»',
  reporte: 'Pegaron la foto de {p} en los postes de la colonia: «Se busca».',
  soltar: 'Le cortas las cuerdas y lo subes. Sale a la calle descalzo, sin voltear.',
  soltarDias: 'Lleva {d} días fuera. Alguien va a preguntar dónde estuvo.',
  calla: '{p} no dice nada. Cuando lo cruzas, baja la mirada.',
  habla: '{p} fue directo a la policía. Contó lo del sótano.',
  conEl: 'No con {n} en el cuarto.',
  noEsAqui: 'Eso solo se puede en tu casa.',
} as const;

/** Lo que dice el que está atado cuando le quitas la cinta. */
export const HABLA = {
  ruega: ['«Por favor… suéltame. No le digo a nadie, te lo juro.»', '«¿Qué quieres? Te doy lo que quieras, pero déjame ir.»', '«Tengo sed… por favor.»'],
  amenaza: ['«Cuando salga de aquí te vas a acordar de mí.»', '«Ya me deben estar buscando, pendeja.»'],
  circulo: '«{n} me va a buscar. Soy su {r}. Va a preguntar por mí.»',
  nadie: '«Nadie sabe que estoy aquí… pero mi familia sí me va a buscar.»',
  opciones: {
    tapar: { texto: 'Taparle la boca otra vez', detalle: 'Dos vueltas de cinta.' },
    escuchar: { texto: 'Dejarlo hablar', detalle: 'Sin cinta, si {n} está en la casa lo oye.' },
    soltar: { texto: 'Soltarlo', detalle: 'Hay que decidir qué va a contar.' },
  },
} as const;

/** Soltarlo: qué hacer para que no cuente. */
export const SOLTAR = {
  titulo: '🔓 Soltarlo',
  texto: '¿Qué le dices a {p} antes de abrir la puerta?',
  opciones: {
    amenazar: { texto: 'Amenazarlo', detalle: 'Sabes dónde vive. Puede que hable igual.' },
    pagar: { texto: 'Pagarle $5,000', detalle: 'En efectivo. Casi nunca habla.' },
    nada: { texto: 'Nada', detalle: 'Se va directo a la policía.' },
    quedarse: { texto: 'Mejor no', detalle: 'Se queda atado.' },
  },
} as const;

/** Explicarle a él dónde estuvo el que soltaste. */
export const EXPLICAR = {
  titulo: '🗯 ¿Dónde estuvo?',
  texto: '{n}: «¿Supiste dónde andaba {p}? Dice que no se acuerda de nada.»',
  opciones: {
    fiesta: { texto: '«Se fue de peda y perdió el teléfono.»', detalle: 'Creíble si es de los que salen.' },
    hospital: { texto: '«Estuvo en el hospital, no quería preocupar a nadie.»', detalle: 'Él puede ir a preguntar.' },
    vieja: { texto: '«Se fue con una vieja. Nomás no le digas que te dije.»', detalle: 'Cambia el tema.' },
  },
  cree: '{n}: «Qué pendejo. Bueno, ya apareció.» Se le olvida.',
  noCree: '{n} se queda callado. «Eso no suena a {p}.»',
} as const;

/** La sospecha del barrio y la policía. */
export const BARRIO = {
  vecinos: 'Los vecinos hablan de los disparos. Alguien dice que sonó en tu edificio.',
  policiaEscribe: 'Buenas tardes. Vecinos reportaron detonaciones por su calle. ¿Usted vio u oyó algo?',
  patrulla: 'Hay una patrulla dando vueltas por la colonia.',
  olor: 'El olor del sótano ya llega a la escalera. Un vecino tocó a preguntar si se murió una rata.',
  cateoTitulo: '🚓 Tocan la puerta',
  cateoTexto: 'Dos policías en la puerta. «Recibimos varios reportes. ¿Nos permite pasar a revisar?»',
  opciones: {
    pasar: { texto: 'Dejarlos pasar', detalle: 'Si hay algo, lo encuentran.' },
    culpa: { texto: 'Echarle la culpa a {n}', detalle: 'Se lo llevan a él.' },
    pagar: { texto: 'Arreglarte con ellos: $25,000', detalle: 'En efectivo.' },
  },
  limpio: 'Revisan todo y no encuentran nada. Se van pidiendo disculpas.',
  detenida: 'Encuentran lo que dejaste. Te esposan en la sala. Se acaba este ciclo.',
  culpaEl: 'Señalas a {n}. Lo esposan frente a ti mientras te mira sin entender.',
  pagado: 'Cuentan el dinero en la entrada y se van. «Aquí no pasó nada.»',
} as const;

/** Él descubre lo que dejaste. */
export const HALLAZGO = {
  casquillo: '{n} se agacha y recoge algo del piso de {l}. Un casquillo. Se lo guarda sin decir nada.',
  sangre: '{n} ve las manchas en {l}. Pasa el dedo. Está seca, pero es sangre.',
  cuerpo: '{n} encontró el cuerpo de {p} en {l}. Grita, se tapa la boca, sale corriendo y marca a la policía.',
  preso: '{n} encontró a {p} atado en el sótano. Le arranca la cinta, lo desata y lo saca de la casa.',
  sedado: '{n} encontró a {p} tirado en {l}, dormido y babeando. Lo despierta a cachetadas y se lo lleva. No te quita los ojos de encima.',
  evidenciaCasquillo: 'Un casquillo en el piso',
  evidenciaSangre: 'Manchas de sangre',
} as const;

/** Lo que ves en pantalla junto a los rastros. */
export const RASTROS_ARMA = {
  sangreAqui: 'Hay sangre salpicada aquí: límpiala antes de que la vea alguien.',
  casquilloAqui: 'Hay un casquillo en el piso.',
  cuerpoAqui: 'Hay un cuerpo aquí. Mételo en bolsas y sácalo.',
  bolsasEntrada: 'Hay bolsas negras en la casa: si él las ve, pregunta.',
  preso: '{p} está atado en el sótano · hambre {h}% · sed {s}%.',
  barrio: 'El barrio sospecha ({b}%).',
  patrulla: '🚓 Hay una patrulla cerca: un disparo ahora la trae.',
  mochila: '🎒 {cosas}',
  limpiar: 'Tallas la sangre con cloro hasta que ya no se ve.',
  recoger: 'Recoges el casquillo. Todavía está tibio.',
} as const;

/** Cómo se llama lo que ves tirado (el nombre arriba de la figura). */
export const ETIQUETA = {
  herido: '{p} · herido',
  sedado: '{p} · dormido',
  muerto: '{p}',
  bolsas: 'Bolsas negras',
  atado: '{p} · atado',
  ropa: 'Bolsa de ropa',
} as const;

/** La llamada a R. desde el teléfono: qué le pides, con qué le pagas y dónde lo recoges. */
export const LLAMADA_R = {
  numero: 'número privado',
  llamando: 'llamando…',
  contesta: '«¿Qué ocupas?»',
  quePides: 'Lo que le pides',
  conQue: '¿Con qué le pagas?',
  vozPago: '«{c}. Son {m}. ¿Cómo le hacemos?»',
  vozLocker: '«Ya quedó. Locker catorce de la central; la clave te llega en un rato.»',
  vozTienda: '«Te lo deja el chavo de la tienda de la esquina. Ya va pagado, tú ni preguntes.»',
  vozYaTienes: '«Ya traes una, ¿para qué quieres dos?»',
  vozSinPistola: '«¿Balas para qué, si no tienes con qué?»',
  yaTienes: 'ya la traes',
  sinPistola: 'primero la pistola',
  otraCosa: 'Pedir otra cosa',
  tienes: 'tienes {m}',
  verMochila: 'Ver mochila',
  atras: 'Atrás',
  colgar: 'Colgar',
  /** lo que trae cada pedido */
  trae: { arma: '6 balas incluidas', balas: 'caja de 6', bolsas: 'rollo de 10', pastillas: 'frasco de 4' },
} as const;

/** La app «Mochila» del teléfono: lo que traes, en dibujos. */
export const MOCHILA_UI = {
  titulo: 'Mochila',
  nombre: { arma: 'Pistola', balas: 'Balas', bolsas: 'Bolsas', pastillas: 'Pastillas' },
  siempre: 'Siempre contigo',
  telefono: 'Teléfono',
  llaves: 'Llaves',
  vacio: 'Pedir a R.',
  mas: 'Pedir más',
  vacia: 'vacía',
  embolsar: 'Meter la ropa manchada en una bolsa',
  embolsarDetalle: 'Deja de contar como rastro',
  llamarR: 'Llamar a R.',
} as const;
