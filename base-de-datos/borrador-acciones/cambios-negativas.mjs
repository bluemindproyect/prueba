// Lo que cambió en la lista de 80 acciones negativas después de la primera revisión,
// y las tres acciones que se ajustaron: la 3, la 19 y la 36.

/** Cómo quedó cada número de la lista de 80. */
export const ESTADO = {
  seQuedan: [
    { n: '1', nota: 'Ahora puede ser en cualquier situación. Va con su lista.' },
    { n: '3', nota: 'Ahora es «hacer que él tenga que hacer algo». La 8 queda como una de sus opciones.' },
    { n: '5', nota: 'Ahora es «en el coche», a secas. Va con su lista.' },
    { n: '9', nota: 'Va con su lista.' },
    { n: '10', nota: 'Va con su lista: cada llegada es distinta.' },
    { n: '19', nota: 'Con quien sea. Cambia cómo reacciona el segundo.' },
    { n: '31 y 32', nota: 'Igual que estaban.' },
    { n: '36', nota: 'Solo cuando él llega antes y hay que esconderse.' },
    { n: '37 y 38', nota: 'Igual que estaban.' },
    { n: '41 a 50', nota: 'Todas las del celular.' },
    { n: '59 y 60', nota: 'Las únicas dos de rastros.' },
    { n: '71, 72 y 79', nota: 'Igual que estaban.' },
  ],
  seVan: [
    { n: '51 a 58', nota: 'Las demás de rastros.' },
    { n: '61 a 70', nota: 'Todas las de que él lo descubra. Prefieres que no sepa nada.' },
  ],
  sinRespuesta: '2, 4, 6, 7, 11 a 18, 20, 21 a 30, 33, 34, 35, 39, 40, 73 a 78 y 80',
};

export const ACCION_3 = {
  id: 3,
  nombre: 'Hacer que él tenga que hacer algo, para que deje la habitación libre',
  detalle: 'Antes era solo «mandarlo a la tienda». Ahora tiene 12 opciones. La 8, ver a su mamá, es una de ellas.',
  ficha: {
    t: 'Cómo funciona',
    m: '«Amor, se me antojó un helado… ¿me traes uno?» Agarra las llaves sin pensarlo. En cuanto se cierra la puerta, le escribes al otro: «Ya.»',
    tr: 'Él está contigo, o está por llegar, y tú quieres la habitación sola.',
    in: 'Abres «Ganar tiempo» en el teléfono, o le escribes a su hermano o a su compañero, y eliges qué pedir.',
    out: 'Él se va los minutos que dura lo que le pediste, y su rutina lo muestra. Si le pides lo mismo demasiadas veces, se queda viéndote raro y su sospecha sube.',
    rec: '4 de estas opciones ya existen en el juego. Las otras 8 son nuevas.',
  },
  opciones: [
    { t: 'Mandarlo a comprar un antojo', min: 25, existe: true, dice: '«Amor, se me antojó un helado… ¿me traes uno?»', nota: 'Cuesta dinero y deja un cargo.' },
    { t: 'Pedirle un favor en otro cuarto', min: 12, existe: true, dice: '«¿Me buscas la caja de las fotos? Creo que está hasta abajo.»', nota: 'No sale de la casa. A la segunda vez ya se nota.' },
    { t: 'Que su hermano lo distraiga', min: 40, existe: true, dice: 'Tú a su hermano: «Distráelo.»', nota: 'Baja su sospecha 6. Le debes un favor a su hermano.' },
    { t: 'Que su hermano se lo lleve a ver el partido', min: 90, existe: true, dice: 'Tú a su hermano: «Invítalo a ver el partido.»', nota: 'Lo saca de la casa. No sirve si el otro es su hermano.' },
    { t: 'Mandarlo a ver a su mamá', min: 120, existe: false, dice: '«Tu mamá dice que ya no vas. Ve hoy, yo aquí te espero.»', nota: 'Es la que da más tiempo. Era la número 8. Si su mamá pregunta por ti, él te llama desde allá.' },
    { t: 'Mandarlo a la farmacia', min: 30, existe: false, dice: '«Me duele horrible el vientre. ¿Me traes algo de la farmacia?»', nota: 'Vuelve preocupado y no te deja sola el resto del día.' },
    { t: 'Mandarlo a bañarse', min: 15, existe: false, dice: '«Hueles a sudor, amor. Métete a bañar.»', nota: 'No sale de la casa: todo se oye.' },
    { t: 'Que baje al sótano a revisar una fuga', min: 15, existe: false, dice: '«Se oye que gotea algo abajo. ¿Vas a ver?»', nota: 'Si no encuentra nada, sube extrañado.' },
    { t: 'Que lleve tu coche a cargar gasolina', min: 40, existe: false, dice: '«Mi coche está en reserva y mañana salgo temprano.»', nota: 'Te quedas sin coche ese rato.' },
    { t: 'Que vaya por un paquete tuyo', min: 45, existe: false, dice: '«Llegó mi paquete y cierran a las seis. ¿Vas tú?»', nota: 'Si no hay paquete, tienes que inventar por qué.' },
    { t: 'Mandarlo a caminar', min: 20, existe: false, dice: '«Andas muy tenso. Ve a dar una vuelta.»', nota: 'Puede volver antes, sin avisar.' },
    { t: 'Que su compañero lo llame a la oficina', min: 90, existe: false, dice: 'Tú a su compañero: «Dile que lo necesitan.»', nota: 'Le debes un favor a su compañero.' },
  ],
};

export const ACCION_19 = {
  id: 19,
  nombre: 'Coger con dos distintos el mismo día',
  detalle: 'Se puede con quien sea. Lo que cambia es cómo reacciona el segundo: según quién es, con quién fue el primero y si te bañaste.',
  ficha: {
    t: 'Cómo funciona',
    m: 'En la mañana fue uno. En la tarde le abres a otro, todavía con las piernas flojas. Te desviste y él se queda viendo la marca roja que traes en la cadera.',
    tr: 'Ya cogiste con alguien hoy y estás con otra persona en un lugar privado.',
    in: 'Tocas «Cerrar la puerta». Antes puedes tocar «Bañarte», o no.',
    out: 'Satisfacción +8, y +6 por ser el segundo del día. Si no te bañaste, +4 más, y el segundo lo nota.',
    rec: 'El baño, el olor y las manchas ya existen. Nuevo: las reacciones del segundo y el bono del día.',
  },
  reglas: [
    'Si te bañaste antes, nadie nota nada. Todos reaccionan como siempre.',
    'Si no te bañaste, el segundo huele y ve lo del primero. Reacciona según quién es él.',
    'Si además conoce al primero, su reacción es más fuerte.',
    'Para tu novio: si llegas a casa sin bañarte, traes el olor de dos y se nota el doble.',
  ],
  reacciones: [
    { quien: 'Su hermano', rasgo: 'siente culpa',
      sin: 'Se detiene al sentirte mojada de otro. «¿De quién es esto?» Le gana la culpa: «Somos una mierda los dos.» Sigue, sin mirarte.',
      conoce: 'Si fue con su mejor amigo: «¿Con ese cabrón?» Te da más duro, enojado. Su interés sube y deja de hablarle al otro.' },
    { quien: 'Su mejor amigo', rasgo: 'tiene miedo',
      sin: 'Se echa para atrás. «Si él te huele así, nos mata a los dos.» Te manda a bañarte antes de tocarte.',
      conoce: 'Si fue con su hermano: «¿Con su hermano? Estás enferma.» Se le para más. Lo hace rápido, viendo el reloj.' },
    { quien: 'Su compañero', rasgo: 'es tímido',
      sin: 'No dice nada. Se pone rojo y baja la vista a tus muslos. Se viene antes de tiempo.',
      conoce: 'Si fue con alguien de la oficina: «Yo no vi nada.» Al otro día no puede mirar a tu novio a la cara.' },
    { quien: 'Tu mejor amigo', rasgo: 'es ingenuo',
      sin: '«Hueles diferente… ¿cambiaste de perfume?» No entiende. Te besa justo donde te besó el otro.',
      conoce: 'Si se entera de quién fue, se le borra la sonrisa. «Pensé que yo era el único.» Su interés baja, pero no se va.' },
    { quien: 'Tu ex', rasgo: 'tiene miedo',
      sin: 'Te huele el cuello y sonríe de lado. «Sigues igual.» Te voltea boca abajo y te coge «para borrarlo».',
      conoce: 'Si fue con el hermano de tu novio: «Conmigo nunca fuiste tan cabrona.» Su interés sube.' },
    { quien: 'Un desconocido', rasgo: 'no conoce a nadie',
      sin: 'Le da igual. «Vienes usada. Mejor.» Te la mete de un empujón, sin preguntar.',
      conoce: 'No conoce a nadie: no cambia.' },
  ],
};

export const ACCION_36 = {
  id: 36,
  nombre: 'Cuando él llega antes: meterte al baño con el otro y abrir la regadera',
  detalle: 'Ya no se puede hacer cuando quieras. Solo aparece si él llega antes y tienes que esconderte.',
  ficha: {
    t: 'Cómo funciona',
    m: 'Oyes su llave dos horas antes de tiempo. Jalas al otro al baño, pones el pestillo y abres la regadera. Te la mete bajo el agua, con la mano en tu boca. «¿Amor? Llegué temprano.»',
    tr: 'Estás con otro en casa y él llega antes de tiempo. Empieza «¡Ya viene!».',
    in: 'En «¡Ya viene!» eliges «Meternos al baño». Adentro tocas «Abrir la regadera para el ruido».',
    out: 'Él oye el agua y cree que te bañas. Si siguen: satisfacción +8, y +10 porque él está cerca. Después hay que sacar al otro: se une con la acción 37.',
    rec: '«¡Ya viene!», el pestillo y la regadera ya existen. Nuevo: la opción «Meternos al baño».',
  },
};
