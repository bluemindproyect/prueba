import type { SituacionFuera } from '../../exterior/contrato';

/**
 * SITUACIONES DEL BARRIO
 * ======================
 * Lo que te pasa afuera con todos los demás: su familia, sus amigos, los tuyos, los vecinos,
 * los desconocidos y los imprevistos. Las que giran alrededor de él viven en otro archivo.
 *
 * Datos puros, sin funciones. En los textos, `{n}` es él y `{p}` es quien va contigo (papel `otro`).
 * - Con `si.con: 'alguien'`, el papel `otro` ya está a tu lado cuando empieza.
 * - `mira` en un movimiento de dos (abrazar, dar-objeto…) dice a quién se le hace.
 * - `yaPaso` usa ids de opción, así una situación se acuerda de lo que hiciste en otra.
 */
export const SITUACIONES_DEL_BARRIO: readonly SituacionFuera[] = [
  {
    id: 'ba-hermano-hotel',
    nombre: 'Su hermano, afuera del hotel',
    resumen: 'Sales del hotel y su hermano va llegando. Los dos traen cara de no deber estar ahí.',
    tema: 'conocidos',
    lugares: ['hotel'],
    si: { con: 'sola', desde: 1200, hasta: 1430 },
    peso: 2,
    reparto: ['hermano'],
    texto: 'Sales del hotel acomodándote el pelo. En la banqueta está su hermano, tan pálido como tú.',
    arranque: [
      { quien: 'ella', mov: 'acomodarse-pelo' },
      { quien: 'hermano', aparece: 'hotel.banqueta', mov: 'sorpresa', mira: 'ella', cara: 'sorpresa' },
      { quien: 'hermano', ir: 'ella', cara: 'duda', dice: '¿Cuñada? ¿Qué haces aquí a esta hora?' },
      { quien: 'ella', mov: 'nerviosa', cara: 'pena', dura: 2 },
    ],
    opciones: [
      {
        id: 'ba-hermano-hotel-fiesta',
        texto: 'Decir que fue un cumpleaños',
        detalle: 'Suena normal. Te va a preguntar de quién.',
        pasos: [
          { quien: 'ella', mov: 'beso-mejilla', mira: 'hermano' },
          { quien: 'ella', mov: 'reir', cara: 'feliz', dice: 'Cumpleaños de una amiga. Ya sabes: pastel, mariachi, todo.', dura: 4.2 },
        ],
        reacciones: [
          {
            id: 'ba-hermano-hotel-fiesta-r1',
            cuando: 'Si tu novio ya anda celoso',
            si: { etapaMin: 2 },
            texto: 'Su hermano ya oyó las quejas de {n}. Tu pastel no le cuadra.',
            pasos: [
              { quien: 'hermano', mov: 'cruzar-brazos', cara: 'duda', dice: 'Qué raro. {n} me dijo que estabas en la casa.', dura: 3.5 },
              { quien: 'ella', mov: 'encogerse', cara: 'pena' },
              { quien: 'hermano', mov: 'ver-telefono', dura: 2 },
            ],
            efectos: { sospecha: 9, rumor: true },
          },
          {
            id: 'ba-hermano-hotel-fiesta-r2',
            cuando: 'Con poca sospecha',
            texto: 'Te cree porque le conviene: tampoco quiere explicar qué hace él aquí.',
            pasos: [
              { quien: 'hermano', mov: 'asentir', dice: 'Ah, pues felicítala de mi parte.', dura: 2.8 },
              { quien: 'hermano', mov: 'mirar-alrededor', cara: 'pena', dura: 2 },
              { quien: 'hermano', ir: 'hotel.puerta', desaparece: true },
            ],
            efectos: { sospecha: 1 },
          },
        ],
      },
      {
        id: 'ba-hermano-hotel-voltear',
        texto: '«¿Y tú a quién vienes a ver?»',
        detalle: 'Le regresas la pregunta. Él también trae cara de culpa.',
        pasos: [
          { quien: 'ella', mov: 'manos-cintura', cara: 'duda', dice: '¿Y tú? ¿A quién vienes a ver tan perfumado?', dura: 3.4 },
        ],
        reacciones: [
          {
            id: 'ba-hermano-hotel-voltear-r1',
            cuando: 'Si tu novio ya está muy mal',
            si: { etapaMin: 3 },
            texto: 'No venía a ver a nadie. Venía a buscarte a ti.',
            pasos: [
              { quien: 'hermano', mov: 'bajar-mirada', cara: 'triste', dice: 'A ti. {n} me pidió ver si estabas aquí.', dura: 3.2 },
              { quien: 'ella', mov: 'sorpresa', cara: 'miedo' },
              { quien: 'hermano', mov: 'suspirar' },
            ],
            efectos: { sospecha: 14, quiebre: 4, rumor: true },
          },
          {
            id: 'ba-hermano-hotel-voltear-r2',
            cuando: 'Si ya es muy noche',
            si: { desde: 1320 },
            texto: 'Se le va el color. Acaban de firmar un trato sin papeles.',
            pasos: [
              { quien: 'hermano', mov: 'mandar-callar', cara: 'miedo', dice: 'Shh. Tú no me viste y yo no te vi.', dura: 2.9 },
              { quien: 'hermano', mov: 'dar-mano', mira: 'ella' },
              { quien: 'hermano', ir: 'hotel.banqueta', desaparece: true },
            ],
            efectos: { interes: 4 },
          },
          {
            id: 'ba-hermano-hotel-voltear-r3',
            cuando: 'Si todavía es temprano',
            texto: 'Se enreda solo. Por una vez, la que se divierte con la mentira ajena eres tú.',
            pasos: [
              { quien: 'hermano', mov: 'nerviosa', cara: 'pena', dice: 'A… un compadre. De negocios.', dura: 2.6 },
              { quien: 'ella', mov: 'reir', cara: 'feliz', dura: 2 },
              { quien: 'hermano', ir: 'hotel.puerta', desaparece: true },
            ],
            efectos: { sospecha: 2, interes: 3 },
          },
        ],
      },
      {
        id: 'ba-hermano-hotel-callar',
        texto: 'Pedirle que no diga nada',
        detalle: 'Lo metes en tu secreto. Es su hermano: le va a pesar.',
        pasos: [
          { quien: 'ella', mov: 'suplicar', cara: 'pena', dice: 'Por favor, no le digas que me viste.', dura: 3 },
        ],
        reacciones: [
          {
            id: 'ba-hermano-hotel-callar-r1',
            cuando: 'Si tu novio está triste o deshecho',
            si: { etapaMin: 4 },
            texto: 'Le pides silencio al único que lo ha visto llorar.',
            pasos: [
              { quien: 'hermano', mov: 'negar', cara: 'triste', dice: 'Mi hermano no duerme, y tú me pides que me calle.', dura: 3.7 },
              { quien: 'hermano', mov: 'dar-la-espalda' },
              { quien: 'hermano', ir: 'hotel.banqueta', desaparece: true },
            ],
            efectos: { sospecha: 12, confianza: -8, rumor: true },
          },
          {
            id: 'ba-hermano-hotel-callar-r2',
            cuando: 'Si tu novio todavía aguanta',
            texto: 'Acepta sin mirarte. Se va cargando algo que no es suyo.',
            pasos: [
              { quien: 'hermano', mov: 'suspirar', cara: 'pena' },
              { quien: 'hermano', mov: 'bajar-mirada', dice: 'Una vez. No me vuelvas a poner en esto.', dura: 3.2 },
              { quien: 'hermano', ir: 'hotel.banqueta', desaparece: true },
            ],
            efectos: { sospecha: 3, interes: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-ex-parada',
    nombre: 'Tu ex en la parada del camión',
    resumen: 'El camión no llega. Tu ex también lo espera, con la misma chamarra de siempre.',
    tema: 'conocidos',
    lugares: ['parada'],
    si: { con: 'sola', desde: 1020, hasta: 1230 },
    peso: 3,
    reparto: ['ex'],
    texto: 'Tu ex está recargado en el poste de la parada, con la misma chamarra de hace años. El camión no viene.',
    arranque: [
      { quien: 'ex', aparece: 'parada.banqueta', mov: 'recargarse', dura: 2 },
      { quien: 'ex', mov: 'saludar-discreta', mira: 'ella', cara: 'sorpresa' },
      { quien: 'ex', cara: 'feliz', dice: 'Sigues llegando tarde al camión.', dura: 2.8 },
    ],
    opciones: [
      {
        id: 'ba-ex-parada-sentarte',
        texto: 'Sentarte a esperar con él',
        detalle: 'Diez minutos de paz. Cualquiera que pase los ve juntos.',
        pasos: [
          { quien: 'ella', ir: 'parada.banca' },
          { quien: 'ella', mov: 'sentarse' },
          { quien: 'ex', ir: 'ella' },
          { quien: 'ella', cara: 'feliz', dice: '¿Y tú sigues perdiendo las llaves?', dura: 2.9 },
        ],
        reacciones: [
          {
            id: 'ba-ex-parada-sentarte-r1',
            cuando: 'Si tu novio los ve',
            si: { teVe: true },
            texto: '{n} aparece en la esquina. Tu ex se acuerda de que tenía prisa.',
            pasos: [
              { quien: 'el', aparece: 'parada.banqueta', mira: 'ella', cara: 'duda', dura: 1.2 },
              { quien: 'ex', cara: 'miedo', dice: 'Mejor me voy caminando. Cuídate.', dura: 2.8 },
              { quien: 'ex', ir: 'parada.banqueta', corre: true, desaparece: true },
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'cruzar-brazos', cara: 'duda', dice: '¿Ese no era tu ex?', dura: 2 },
            ],
            efectos: { sospecha: 11, rabia: 5 },
          },
          {
            id: 'ba-ex-parada-sentarte-r2',
            cuando: 'Si todavía es de tarde',
            si: { hasta: 1140 },
            texto: 'Se ríen como antes. Dura lo que tarda el camión.',
            pasos: [
              { quien: 'ex', mov: 'reir', cara: 'feliz', dice: 'Las perdí ayer. Me abrió el portero, como siempre.', dura: 3.8 },
              { quien: 'ella', cara: 'feliz', dura: 1.2 },
              { quien: 'ex', cara: 'normal', dice: 'Te ves bien. Cansada, pero bien.', dura: 2.8 },
            ],
            efectos: { interes: 5 },
          },
          {
            id: 'ba-ex-parada-sentarte-r3',
            cuando: 'Si ya anocheció',
            texto: 'De noche se le sale lo que de día se guarda.',
            pasos: [
              { quien: 'ex', mov: 'suspirar', cara: 'triste', dice: 'Con él sí llegas a tiempo, ¿verdad?', dura: 2.9 },
              { quien: 'ella', cara: 'pena', dura: 1.2 },
              { quien: 'ex', ir: 'parada.banqueta', desaparece: true },
            ],
            efectos: { interes: 6 },
          },
        ],
      },
      {
        id: 'ba-ex-parada-horario',
        texto: 'Fingir que lees el horario',
        detalle: 'Lo evitas sin ser grosera. Él ya te conoce ese truco.',
        pasos: [
          { quien: 'ella', mov: 'dar-la-espalda' },
          { quien: 'ella', mov: 'ver-telefono', dice: 'A ver… el que sigue pasa a las…', dura: 2.7 },
        ],
        reacciones: [
          {
            id: 'ba-ex-parada-horario-r1',
            cuando: 'Si el otro día sí platicaste con él',
            si: { yaPaso: 'ba-ex-parada-sentarte' },
            texto: 'Se burla tantito. Te lo ganaste.',
            pasos: [
              { quien: 'ex', mov: 'reir', dice: 'El otro día sí me hablabas. ¿Hoy hay público?', dura: 3.5 },
              { quien: 'ella', mov: 'mandar-callar', mira: 'ex', cara: 'pena' },
            ],
            efectos: { interes: 2, sospecha: 1 },
          },
          {
            id: 'ba-ex-parada-horario-r2',
            cuando: 'Si no han vuelto a hablar',
            texto: 'Se cambia de lugar para dejarte en paz. Eso te duele más que un reclamo.',
            pasos: [
              { quien: 'ex', cara: 'triste', dice: 'Aquí nunca ha habido horario.', dura: 2.6 },
              { quien: 'ella', mov: 'nerviosa', cara: 'pena', dura: 2 },
              { quien: 'ex', ir: 'parada.banqueta', desaparece: true },
            ],
            efectos: { interes: -4 },
          },
        ],
      },
      {
        id: 'ba-ex-parada-extranas',
        texto: 'Decirle que a veces lo extrañas',
        detalle: 'Es verdad a medias. A él le va a durar toda la noche.',
        pasos: [
          { quien: 'ella', ir: 'ex' },
          { quien: 'ella', mov: 'tomar-del-brazo', mira: 'ex', cara: 'pena', dice: 'A veces te extraño. A veces, no te emociones.', dura: 3.5 },
        ],
        reacciones: [
          {
            id: 'ba-ex-parada-extranas-r1',
            cuando: 'Si tu novio los ve',
            si: { teVe: true },
            texto: '{n} no oyó la frase. Le bastó con el brazo.',
            pasos: [
              { quien: 'el', aparece: 'parada.banca', mov: 'cruzar-brazos', mira: 'ella', cara: 'enojo', dura: 2 },
              { quien: 'ex', mov: 'apartarse', mira: 'ella', cara: 'miedo', dice: 'No. Yo ya sé cómo acaba esto.', dura: 2.6 },
              { quien: 'ex', ir: 'parada.banqueta', corre: true, desaparece: true },
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'reclamar', cara: 'enojo', dice: '¿Se te perdió algo en su brazo?', dura: 2.7 },
            ],
            efectos: { sospecha: 15, rabia: 10, confianza: -6 },
          },
          {
            id: 'ba-ex-parada-extranas-r2',
            cuando: 'Si todos saben que tu novio anda mal',
            si: { etapaMin: 3 },
            texto: 'Te dice que no. Y además tiene razón.',
            pasos: [
              { quien: 'ex', mov: 'negar', cara: 'pena', dice: 'Me contaron cómo está {n}. Arregla eso primero.', dura: 3.6 },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'triste' },
            ],
            efectos: { interes: -3 },
          },
          {
            id: 'ba-ex-parada-extranas-r3',
            cuando: 'Si nadie los molesta',
            texto: 'Te abraza como si ya oyera venir el camión.',
            pasos: [
              { quien: 'ex', mov: 'abrazar', mira: 'ella', cara: 'enamorado' },
              { quien: 'ex', mov: 'suspirar', dice: 'No me digas eso si te vas a subir al camión.', dura: 3.4 },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'pena' },
            ],
            efectos: { interes: 10, sospecha: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-suegra',
    nombre: 'Tu suegra llega sin avisar',
    resumen: 'Despides a alguien en tu puerta y llega tu suegra con una olla de caldo.',
    tema: 'conocidos',
    lugares: ['casa'],
    si: { con: 'alguien', desde: 540, hasta: 780 },
    peso: 2,
    reparto: ['otro', 'suegra'],
    texto: 'Despides a {p} en la puerta cuando llega tu suegra con una olla de caldo. Lo mira de arriba abajo.',
    arranque: [
      { quien: 'suegra', aparece: 'casa.banqueta', mov: 'cargar-bolsa', dura: 2 },
      { quien: 'suegra', ir: 'ella', cara: 'normal' },
      { quien: 'suegra', mov: 'manos-cintura', mira: 'otro', cara: 'duda', dice: 'Traje caldo para mi hijo. ¿Y el joven quién es?', dura: 3.6 },
      { quien: 'otro', mov: 'nerviosa', cara: 'miedo', dura: 2 },
    ],
    opciones: [
      {
        id: 'ba-suegra-internet',
        texto: '«Vino a arreglar el internet»',
        detalle: 'Un oficio explica cualquier visita. Ojalá {p} sepa de cables.',
        pasos: [
          { quien: 'ella', mov: 'senalar', mira: 'otro', dice: 'Vino a arreglar el internet. Ya se iba.', dura: 3.2 },
        ],
        reacciones: [
          {
            id: 'ba-suegra-internet-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: '{p} no ha tocado un cable en su vida y se le nota desde la banqueta.',
            pasos: [
              { quien: 'otro', mov: 'asentir', cara: 'pena', dice: 'Sí, es el módem. Estaba muy… módem.', dura: 2.9 },
              { quien: 'suegra', mov: 'cruzar-brazos', mira: 'otro', cara: 'duda', dice: '¿Y la herramienta, joven?', dura: 2.4 },
              { quien: 'otro', ir: 'casa.banqueta', corre: true, desaparece: true },
            ],
            efectos: { sospecha: 7, rumor: true },
          },
          {
            id: 'ba-suegra-internet-r2',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: '{p} tarda tres segundos en entender. Tu suegra, ninguno.',
            pasos: [
              { quien: 'otro', mov: 'reir', cara: 'feliz', dice: '¿Cuál internet? Si yo… ah. Sí. El internet.', dura: 3.4 },
              { quien: 'suegra', mov: 'taparse-boca', cara: 'sorpresa' },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'pena' },
            ],
            efectos: { sospecha: 11, rumor: true },
          },
          {
            id: 'ba-suegra-internet-r3',
            cuando: 'Si sabe mentir',
            texto: 'Se lo cree tanto que hasta le encarga trabajo.',
            pasos: [
              { quien: 'otro', mov: 'asentir', cara: 'normal', dice: 'Listo, señora. Si falla, lo apaga y lo prende.', dura: 3.6 },
              { quien: 'suegra', mov: 'asentir', cara: 'feliz', dice: 'Pase luego a mi casa, que el mío tampoco sirve.', dura: 3.6 },
              { quien: 'otro', ir: 'casa.banqueta', desaparece: true },
            ],
            efectos: { sospecha: 2, confianza: 2 },
          },
        ],
      },
      {
        id: 'ba-suegra-caldo',
        texto: 'Recibirla y servir el caldo',
        detalle: 'La atiendes como reina para que se olvide. {p} se las arregla solo.',
        pasos: [
          { quien: 'ella', mov: 'abrazar', mira: 'suegra', cara: 'feliz' },
          { quien: 'ella', ir: 'casa.puerta' },
          { quien: 'ella', mov: 'abrir-puerta', cara: 'feliz', dice: 'Pásele, suegra. Huele riquísimo.', dura: 2.8 },
        ],
        reacciones: [
          {
            id: 'ba-suegra-caldo-r1',
            cuando: 'Si tu novio ya está mal',
            si: { etapaMin: 3 },
            texto: 'No vino por el caldo. Vino a ver tu cara.',
            pasos: [
              { quien: 'suegra', mov: 'bajar-mirada', cara: 'triste', dice: 'Mi hijo ya no come. Algo tiene y tú lo sabes.', dura: 3.5 },
              { quien: 'ella', mov: 'nerviosa', cara: 'pena', dura: 2 },
              { quien: 'otro', ir: 'casa.banqueta', desaparece: true },
              { quien: 'suegra', ir: 'casa.puerta', desaparece: true },
            ],
            efectos: { sospecha: 4, quiebre: 3 },
          },
          {
            id: 'ba-suegra-caldo-r2',
            cuando: 'Si tu novio anda contento',
            texto: 'Gana el caldo. Hasta quiere sentar a {p} a la mesa.',
            pasos: [
              { quien: 'suegra', mov: 'asentir', cara: 'feliz', dice: 'Que coma también el muchacho, que está bien flaco.', dura: 3.8 },
              { quien: 'otro', mov: 'negar', cara: 'pena', dice: 'Gracias, señora. Vengo desayunado.', dura: 2.9 },
              { quien: 'otro', ir: 'casa.banqueta', desaparece: true },
              { quien: 'suegra', ir: 'casa.puerta', desaparece: true },
            ],
            efectos: { confianza: 4, tierno: 3 },
          },
        ],
      },
      {
        id: 'ba-suegra-alto',
        texto: 'Pedirle que avise antes de venir',
        detalle: 'Le pones un alto. Se va a quejar con su hijo hoy mismo.',
        pasos: [
          { quien: 'ella', mov: 'cruzar-brazos', cara: 'enojo', dice: 'Suegra, antes de venir se avisa. También es mi casa.', dura: 3.9 },
        ],
        reacciones: [
          {
            id: 'ba-suegra-alto-r1',
            cuando: 'Si tu novio está en casa y oye',
            si: { teVe: true },
            texto: '{n} sale justo a tiempo para la peor parte.',
            pasos: [
              { quien: 'el', aparece: 'casa.puerta', cara: 'sorpresa', dura: 1.2 },
              { quien: 'suegra', mov: 'llorar', cara: 'llanto', dice: 'Mira cómo me habla. Y con un hombre en la puerta.', dura: 3.7 },
              { quien: 'el', ir: 'suegra' },
              { quien: 'el', mov: 'consolar', mira: 'suegra', cara: 'pena' },
              { quien: 'el', mira: 'ella', cara: 'enojo', dice: '¿Qué está pasando aquí?', dura: 2.3 },
            ],
            efectos: { sospecha: 9, rabia: 8, confianza: -4 },
          },
          {
            id: 'ba-suegra-alto-r2',
            cuando: 'Si tu novio todavía confía',
            si: { etapaMax: 1 },
            texto: 'Esperabas un drama. Te encuentras con una señora cansada de cargar ollas.',
            pasos: [
              { quien: 'suegra', mov: 'suspirar', cara: 'pena', dice: 'Tienes razón. Mi suegra me hacía lo mismo.', dura: 3.3 },
              { quien: 'suegra', mov: 'dar-objeto', mira: 'ella', dice: 'Caliéntalo a fuego bajito.', dura: 2.4 },
              { quien: 'suegra', ir: 'casa.banqueta', desaparece: true },
            ],
            efectos: { confianza: 3 },
          },
          {
            id: 'ba-suegra-alto-r3',
            cuando: 'Si tu novio ya sospecha',
            texto: 'Marca el número antes de llegar a la esquina.',
            pasos: [
              { quien: 'suegra', mov: 'llamar', cara: 'enojo', dice: 'Hijo, tu novia me corrió. Y no está sola.', dura: 3.3 },
              { quien: 'otro', mov: 'sorpresa', cara: 'miedo' },
              { quien: 'suegra', mov: 'irse-enojado', desaparece: true },
            ],
            efectos: { sospecha: 13, rabia: 5, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-dos-citas',
    nombre: 'Dos citas a la misma hora',
    resumen: 'Mandaste el mismo mensaje a dos. Los dos dijeron que sí, y los dos llegaron.',
    tema: 'conocidos',
    lugares: ['parque'],
    si: { con: 'sola', desde: 1020, hasta: 1200 },
    peso: 1,
    reparto: ['tuamigo', 'ex'],
    texto: 'Por un lado llega tu mejor amigo. Por el otro, tu ex, con camisa planchada. Los dos creen que la cita es suya.',
    arranque: [
      { quien: 'tuamigo', aparece: 'parque.banqueta', ir: 'ella', cara: 'feliz', dice: '¡Te traje un helado! Bueno, me lo comí. Te traje la servilleta.' },
      { quien: 'ex', aparece: 'parque.banca', mov: 'saludar-discreta', mira: 'ella', cara: 'feliz' },
      { quien: 'ex', ir: 'ella' },
      { quien: 'ex', mira: 'tuamigo', cara: 'duda', dice: '¿Interrumpo?', dura: 1.8 },
    ],
    opciones: [
      {
        id: 'ba-dos-citas-presentar',
        texto: 'Presentarlos como si nada',
        detalle: 'Una salida de amigos. Nadie dijo la palabra cita.',
        pasos: [
          { quien: 'ella', mov: 'aplaudir', cara: 'feliz', dice: '¡Qué bueno que vinieron los dos! Así se conocen.', dura: 3.7 },
        ],
        reacciones: [
          {
            id: 'ba-dos-citas-presentar-r1',
            cuando: 'Si ya le dijiste a tu ex que lo extrañas',
            si: { yaPaso: 'ba-ex-parada-extranas' },
            texto: 'Tu ex traía la frase guardada. Se la lleva puesta.',
            pasos: [
              { quien: 'ex', mov: 'suspirar', cara: 'triste', dice: 'Dijiste que me extrañabas. No que iba a haber fila.', dura: 3.8 },
              { quien: 'ex', mov: 'irse-enojado', desaparece: true },
              { quien: 'tuamigo', mov: 'encogerse', cara: 'duda', dice: '¿Fila de qué?', dura: 1.8 },
            ],
            efectos: { interes: -7 },
          },
          {
            id: 'ba-dos-citas-presentar-r2',
            cuando: 'Si no le has dicho nada especial',
            texto: 'Acaban los tres viendo patos. Es la cita más rara de tu vida.',
            pasos: [
              { quien: 'tuamigo', mov: 'dar-mano', mira: 'ex', cara: 'feliz', dice: '¡Mucho gusto! ¿Tú también vienes a ver los patos?', dura: 3.7 },
              { quien: 'ex', mov: 'asentir', cara: 'pena', dice: 'Sí. A los patos.', dura: 1.9 },
              { quien: 'ella', mov: 'taparse-boca', cara: 'pena' },
            ],
            efectos: { interes: 2 },
          },
        ],
      },
      {
        id: 'ba-dos-citas-agua',
        texto: 'Mandar a uno por un agua',
        detalle: 'Ganas unos minutos con el otro. Unos minutos, contados.',
        pasos: [
          { quien: 'ella', mira: 'tuamigo', cara: 'feliz', dice: '¿Me traes un agua? De la tienda que está lejos.', dura: 3.6 },
        ],
        reacciones: [
          {
            id: 'ba-dos-citas-agua-r1',
            cuando: 'Si tu novio pasa por ahí',
            si: { teVe: true },
            texto: 'Tu mejor amigo es la única persona feliz en esta escena.',
            pasos: [
              { quien: 'el', aparece: 'parque.banqueta', mira: 'ella', cara: 'duda', dura: 1.2 },
              { quien: 'tuamigo', mov: 'saludar', mira: 'el', cara: 'feliz', dice: '¡{n}! ¡Ven, estamos todos!', dura: 2.4 },
              { quien: 'ex', mov: 'dar-la-espalda', cara: 'miedo' },
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'duda', dice: '¿Todos quiénes?', dura: 1.8 },
            ],
            efectos: { sospecha: 13, confianza: -3 },
          },
          {
            id: 'ba-dos-citas-agua-r2',
            cuando: 'Si todavía es de día',
            si: { hasta: 1120 },
            texto: 'Sale corriendo, encantado de ayudar. Te da un poquito de vergüenza.',
            pasos: [
              { quien: 'tuamigo', mov: 'asentir', cara: 'feliz', dice: '¿La que está lejísimos? ¡Va!', dura: 2.6 },
              { quien: 'tuamigo', ir: 'parque.banqueta', corre: true, desaparece: true },
              { quien: 'ex', mov: 'reir', dice: 'Pobre. Va a volver con tres aguas, ya verás.', dura: 3.4 },
            ],
            efectos: { interes: 5 },
          },
          {
            id: 'ba-dos-citas-agua-r3',
            cuando: 'Si ya está oscureciendo',
            texto: 'El plan se cae por culpa de un horario.',
            pasos: [
              { quien: 'tuamigo', mov: 'negar', cara: 'normal', dice: 'Ya cerraron. Mejor nos quedamos los tres.', dura: 3.3 },
              { quien: 'ex', mov: 'cruzar-brazos', cara: 'enojo', dice: 'Los tres. Qué bonito.', dura: 2.2 },
            ],
            efectos: { interes: -3 },
          },
        ],
      },
      {
        id: 'ba-dos-citas-confesar',
        texto: 'Confesar que copiaste el mensaje',
        detalle: 'Te ríes de ti antes que ellos. Alguno se va a sentir menos.',
        pasos: [
          { quien: 'ella', mov: 'taparse-boca', cara: 'pena', dice: 'Les mandé lo mismo a los dos. Qué vergüenza.', dura: 3.4 },
          { quien: 'ella', mov: 'disculparse', cara: 'pena' },
        ],
        reacciones: [
          {
            id: 'ba-dos-citas-confesar-r1',
            cuando: 'Si tu novio anda mal',
            si: { etapaMin: 3 },
            texto: 'Tu mejor amigo casi nunca se pone serio. Hoy sí.',
            pasos: [
              { quien: 'tuamigo', cara: 'triste', dice: '¿Y {n} sabe que andas repartiendo mensajes?', dura: 3.4 },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'pena' },
              { quien: 'ex', ir: 'parque.banqueta', desaparece: true },
            ],
            efectos: { interes: -5, sospecha: 3 },
          },
          {
            id: 'ba-dos-citas-confesar-r2',
            cuando: 'Si tu novio está tranquilo',
            texto: 'Comparan teléfonos enfrente de ti. Hasta el corazón era el mismo.',
            pasos: [
              { quien: 'tuamigo', mov: 'reir', cara: 'feliz', dice: '¿Copiar y pegar? Qué floja eres.', dura: 2.8 },
              { quien: 'ex', mov: 'suspirar', cara: 'pena', dice: 'Por lo menos el mío traía corazón.', dura: 2.9 },
              { quien: 'tuamigo', mov: 'ver-telefono', cara: 'duda', dice: 'El mío también…', dura: 1.8 },
            ],
            efectos: { interes: -2 },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-companero-parque',
    nombre: 'Su compañero, con una torta',
    resumen: 'Vas acompañada por el parque y el compañero de tu novio come en la banca.',
    tema: 'conocidos',
    lugares: ['parque'],
    si: { con: 'alguien', desde: 780, hasta: 930 },
    peso: 2,
    reparto: ['otro', 'companero'],
    texto: 'Vas con {p} por el parque. En la banca, con una torta a medias, está el compañero de trabajo de {n}. Ya te vio.',
    arranque: [
      { quien: 'companero', aparece: 'parque.banca', mov: 'sorpresa', mira: 'ella', cara: 'sorpresa' },
      { quien: 'companero', mov: 'saludar-discreta', cara: 'pena', dice: 'Ah… hola. Provecho. Digo, buenas tardes.', dura: 3.2 },
      { quien: 'otro', mov: 'nerviosa', cara: 'miedo', dura: 2 },
    ],
    opciones: [
      {
        id: 'ba-companero-parque-primo',
        texto: 'Decir que es tu primo',
        detalle: 'Familia. El compañero es tímido y no va a preguntar de qué lado.',
        pasos: [
          { quien: 'ella', mov: 'senalar', mira: 'otro', cara: 'feliz', dice: 'Él es mi primo. Vino unos días.', dura: 2.7 },
        ],
        reacciones: [
          {
            id: 'ba-companero-parque-primo-r1',
            cuando: 'Si iban de la mano',
            si: { cercania: 'de-la-mano' },
            texto: 'Se te olvidó soltarle la mano. A él no se le olvidó mirarla.',
            pasos: [
              { quien: 'companero', mov: 'bajar-mirada', cara: 'pena', dice: 'Qué… unidos son en tu familia.', dura: 2.7 },
              { quien: 'ella', mov: 'apartarse', mira: 'otro', cara: 'miedo' },
              { quien: 'companero', ir: 'parque.banqueta', desaparece: true },
            ],
            efectos: { sospecha: 13, rumor: true },
          },
          {
            id: 'ba-companero-parque-primo-r2',
            cuando: 'Si el que va contigo es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: '{p} se mete tanto en el papel que hasta inventa parientes.',
            pasos: [
              { quien: 'otro', cara: 'feliz', dice: '¿Primo? ¡Sí, prima! ¿Cómo sigue mi tía de la rodilla?', dura: 3.9 },
              { quien: 'ella', mov: 'reir', cara: 'pena', dura: 2 },
              { quien: 'companero', mov: 'asentir', cara: 'duda' },
            ],
            efectos: { sospecha: 4 },
          },
          {
            id: 'ba-companero-parque-primo-r3',
            cuando: 'Si el que va contigo se queda callado',
            texto: 'No te cree, pero le da más pena a él que a ti.',
            pasos: [
              { quien: 'companero', mov: 'asentir', cara: 'pena', dice: 'Mucho gusto. Yo no digo nada. Digo, no hay nada que decir.', dura: 4.2 },
              { quien: 'companero', ir: 'parque.banqueta', desaparece: true },
            ],
            efectos: { sospecha: 6 },
          },
        ],
      },
      {
        id: 'ba-companero-parque-torta',
        texto: 'Preguntarle por su torta',
        detalle: 'Lo tratas bien. Cuesta más acusar a quien fue amable.',
        pasos: [
          { quien: 'ella', ir: 'companero' },
          { quien: 'ella', cara: 'feliz', dice: '¿De qué es? Se ve buenísima.', dura: 2.6 },
        ],
        reacciones: [
          {
            id: 'ba-companero-parque-torta-r1',
            cuando: 'Si tu novio ya anda celoso',
            si: { etapaMin: 2 },
            texto: 'Aprecia el gesto y aun así te pone el límite.',
            pasos: [
              { quien: 'companero', mov: 'bajar-mirada', cara: 'triste', dice: '{n} habla de ti todo el día. No me pongas en medio.', dura: 3.8 },
              { quien: 'ella', mov: 'asentir', cara: 'pena' },
              { quien: 'companero', ir: 'parque.banqueta', desaparece: true },
            ],
            efectos: { sospecha: 4 },
          },
          {
            id: 'ba-companero-parque-torta-r2',
            cuando: 'Si tu novio todavía confía',
            texto: 'Nadie le pregunta nunca por su comida. Acabas de ganar un aliado por una milanesa.',
            pasos: [
              { quien: 'companero', mov: 'reir', cara: 'feliz', dice: 'De milanesa. Nadie me pregunta nunca.', dura: 3.1 },
              { quien: 'otro', mov: 'suspirar' },
              { quien: 'companero', cara: 'normal', dice: 'Si sale el tema, yo te vi solita.', dura: 2.8 },
            ],
            efectos: { sospecha: -2, confianza: 2 },
          },
        ],
      },
      {
        id: 'ba-companero-parque-hora',
        texto: 'Hacer como que {p} es un extraño',
        detalle: 'Cada quien por su lado. Todo depende de que {p} entienda.',
        pasos: [
          { quien: 'ella', mov: 'apartarse', mira: 'otro' },
          { quien: 'ella', mira: 'otro', cara: 'normal', dice: 'Gracias por la hora, señor. Que le vaya bien.', dura: 3.5 },
        ],
        reacciones: [
          {
            id: 'ba-companero-parque-hora-r1',
            cuando: 'Si el que va contigo es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'No entendió nada.',
            pasos: [
              { quien: 'otro', cara: 'duda', dice: '¿Señor? Oye, traes mi chamarra puesta.', dura: 3.1 },
              { quien: 'companero', mov: 'taparse-boca', cara: 'sorpresa' },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'pena' },
            ],
            efectos: { sospecha: 11, interes: -2, rumor: true },
          },
          {
            id: 'ba-companero-parque-hora-r2',
            cuando: 'Si el que va contigo es miedoso',
            si: { rasgo: 'miedo' },
            texto: 'Lleva semanas esperando esa señal. Desaparece en cuatro segundos.',
            pasos: [
              { quien: 'otro', mov: 'asentir', cara: 'miedo', dice: 'De nada, señorita. Bonito parque.', dura: 2.8 },
              { quien: 'otro', ir: 'parque.banqueta', corre: true, desaparece: true },
              { quien: 'companero', mov: 'encogerse', cara: 'duda' },
            ],
            efectos: { sospecha: 4, interes: -1 },
          },
          {
            id: 'ba-companero-parque-hora-r3',
            cuando: 'Si entiende y le duele',
            texto: 'Te sigue el juego perfecto. Demasiado perfecto.',
            pasos: [
              { quien: 'otro', cara: 'triste', dice: 'Para eso estamos, señora.', dura: 2.4 },
              { quien: 'otro', ir: 'parque.banqueta', desaparece: true },
              { quien: 'companero', mov: 'ver-telefono', cara: 'pena', dura: 2 },
            ],
            efectos: { sospecha: 5, interes: -7 },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-amiga-tamales',
    nombre: 'Tu amiga te cubrió… con tamales',
    resumen: 'Tu amiga le inventó a tu novio dónde estabas. Falta que la historia aguante.',
    tema: 'conocidos',
    lugares: ['gym'],
    si: { con: 'sola', desde: 450, hasta: 660 },
    peso: 3,
    reparto: ['amiga'],
    texto: 'Tu amiga te espera afuera del gym, orgullosa: ya habló con {n} por ti. El problema es lo que le dijo.',
    arranque: [
      { quien: 'amiga', aparece: 'gym.puerta', mov: 'saludar', cara: 'feliz' },
      { quien: 'amiga', ir: 'ella' },
      { quien: 'amiga', mov: 'aplaudir', cara: 'feliz', dice: '¡Te salvé! Le dije que anoche hicimos doscientos tamales.', dura: 4.2 },
      { quien: 'ella', mov: 'sorpresa', cara: 'sorpresa' },
    ],
    opciones: [
      {
        id: 'ba-amiga-tamales-ensayar',
        texto: 'Ensayar la historia juntas',
        detalle: 'De qué eran y dónde quedaron. Que las dos digan lo mismo.',
        pasos: [
          { quien: 'ella', mov: 'manos-cintura', cara: 'duda', dice: 'A ver. ¿De qué eran y dónde están?', dura: 2.9 },
        ],
        reacciones: [
          {
            id: 'ba-amiga-tamales-ensayar-r1',
            cuando: 'Si tu novio ya anda celoso',
            si: { etapaMin: 2 },
            texto: 'La historia ya tiene un hoyo, y {n} ya metió el dedo.',
            pasos: [
              { quien: 'amiga', mov: 'nerviosa', cara: 'miedo', dice: 'Es que me pidió foto. Y le dije que al rato.', dura: 3.4 },
              { quien: 'ella', mov: 'suspirar', cara: 'pena' },
            ],
            efectos: { sospecha: 7 },
          },
          {
            id: 'ba-amiga-tamales-ensayar-r2',
            cuando: 'Si tu novio todavía confía',
            texto: 'Queda una historia tan triste y tan tonta que nadie la inventaría.',
            pasos: [
              { quien: 'amiga', cara: 'triste', dice: 'De rajas. Se quemaron todos. Lloramos.', dura: 3.1 },
              { quien: 'ella', mov: 'reir', cara: 'feliz', dura: 2 },
              { quien: 'ella', mov: 'abrazar', mira: 'amiga', cara: 'feliz' },
            ],
            efectos: { sospecha: -4, confianza: 2 },
          },
        ],
      },
      {
        id: 'ba-amiga-tamales-comprar',
        texto: 'Salir a comprar tamales',
        detalle: 'Llegas a casa con la prueba en una bolsa. Alguien tuvo que venderlos.',
        pasos: [
          { quien: 'ella', mov: 'ver-telefono', cara: 'miedo', dura: 2 },
          { quien: 'ella', cara: 'miedo', dice: '¿Quién vende tamales a esta hora? Necesito muchos.', dura: 3.8 },
        ],
        reacciones: [
          {
            id: 'ba-amiga-tamales-comprar-r1',
            cuando: 'Si es temprano',
            si: { hasta: 570 },
            texto: 'Llegas con la bolsa todavía humeando. {n} se come tres y no pregunta.',
            pasos: [
              { quien: 'amiga', mov: 'senalar', cara: 'feliz', dice: '¡La señora de la esquina! Corre, que se le acaban.', dura: 3.8 },
              { quien: 'ella', ir: 'gym.banqueta', corre: true },
            ],
            efectos: { sospecha: -6, tierno: 5 },
          },
          {
            id: 'ba-amiga-tamales-comprar-r2',
            cuando: 'Si ya se acabaron los buenos',
            texto: 'Vas a tener que defender doscientos tamales color de rosa.',
            pasos: [
              { quien: 'amiga', mov: 'negar', cara: 'pena', dice: 'Ya nada más quedan de dulce.', dura: 2.6 },
              { quien: 'ella', mov: 'suspirar', dice: 'Pues entonces hicimos de dulce.', dura: 2.7 },
            ],
            efectos: { sospecha: 2, tierno: 2 },
          },
        ],
      },
      {
        id: 'ba-amiga-tamales-basta',
        texto: 'Pedirle que ya no mienta por ti',
        detalle: 'Tú te quedas sin quien te cubra. Ella se quita un peso.',
        pasos: [
          { quien: 'ella', mov: 'tomar-del-brazo', mira: 'amiga', cara: 'pena', dice: 'Ya no mientas por mí. No quiero meterte en esto.', dura: 3.7 },
        ],
        reacciones: [
          {
            id: 'ba-amiga-tamales-basta-r1',
            cuando: 'Si tu novio está mal',
            si: { etapaMin: 3 },
            texto: 'Llevaba días queriendo que se lo dijeras.',
            pasos: [
              { quien: 'amiga', mov: 'llorar', cara: 'llanto', dice: '{n} me dio las gracias por cuidarte. Me sentí horrible.', dura: 4.1 },
              { quien: 'ella', mov: 'consolar', mira: 'amiga', cara: 'triste' },
            ],
            efectos: { sospecha: 3, quiebre: 1 },
          },
          {
            id: 'ba-amiga-tamales-basta-r2',
            cuando: 'Si tu novio está tranquilo',
            texto: 'Se le nota el alivio, y también la decepción: ya tenía otras listas.',
            pasos: [
              { quien: 'amiga', cara: 'sorpresa', dice: '¿Segura? Ya tenía lista la de la boda de mi prima.', dura: 3.8 },
              { quien: 'ella', mov: 'reir', cara: 'feliz', dura: 2 },
              { quien: 'amiga', mov: 'abrazar', mira: 'ella', cara: 'feliz' },
            ],
            efectos: { sospecha: 1, confianza: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-amigo-gym',
    nombre: 'Su mejor amigo trae un secreto',
    resumen: 'Te vio con alguien y no sabe si contarlo. Te alcanza a la salida del gym.',
    tema: 'conocidos',
    lugares: ['gym'],
    si: { con: 'sola', desde: 1140, hasta: 1260 },
    peso: 2,
    reparto: ['amigo'],
    texto: 'El mejor amigo de {n} te alcanza afuera del gym. Habla bajito y voltea a cada rato hacia la puerta.',
    arranque: [
      { quien: 'amigo', aparece: 'gym.puerta', mov: 'mirar-alrededor', cara: 'miedo', dura: 2 },
      { quien: 'amigo', ir: 'ella' },
      { quien: 'amigo', mov: 'nerviosa', cara: 'miedo', dice: 'Te vi el otro día. Con alguien. Y no he podido dormir.', dura: 4 },
    ],
    opciones: [
      {
        id: 'ba-amigo-gym-tramite',
        texto: 'Decirle que era un trámite',
        detalle: 'Con calma y pocos detalles. Él tiene ganas de creerte.',
        pasos: [
          { quien: 'ella', mov: 'encogerse', cara: 'normal', dice: 'Un compañero. Me ayudaba con un trámite.', dura: 3.2 },
        ],
        reacciones: [
          {
            id: 'ba-amigo-gym-tramite-r1',
            cuando: 'Si tu novio sale en ese momento',
            si: { teVe: true },
            texto: '{n} sale con la toalla al hombro. Su amigo improvisa y le sale carísimo.',
            pasos: [
              { quien: 'el', aparece: 'gym.puerta', cara: 'feliz', dice: '¿Qué tanto se secretean ustedes dos?', dura: 3 },
              { quien: 'amigo', mov: 'sorpresa', cara: 'miedo', dice: '¡Nada! Es… tu fiesta. Tu fiesta sorpresa.', dura: 3.3 },
              { quien: 'el', mov: 'reir', cara: 'feliz', dura: 2 },
              { quien: 'ella', cara: 'pena', dura: 1.2 },
            ],
            efectos: { sospecha: 3, tierno: 4 },
          },
          {
            id: 'ba-amigo-gym-tramite-r2',
            cuando: 'Si tu novio ya anda celoso',
            si: { etapaMin: 2 },
            texto: 'Ya se lo había imaginado. Y ya lo había descartado.',
            pasos: [
              { quien: 'amigo', mov: 'negar', cara: 'duda', dice: '¿Un trámite, abrazados?', dura: 2.3 },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'pena' },
              { quien: 'amigo', ir: 'gym.puerta', desaparece: true },
            ],
            efectos: { sospecha: 8, rumor: true },
          },
          {
            id: 'ba-amigo-gym-tramite-r3',
            cuando: 'Si tu novio todavía confía',
            texto: 'Se desinfla de puro alivio. Casi te da pena.',
            pasos: [
              { quien: 'amigo', mov: 'suspirar', cara: 'feliz', dice: 'Ay, qué bueno. Yo odio saber cosas.', dura: 2.9 },
              { quien: 'amigo', mov: 'dar-mano', mira: 'ella' },
              { quien: 'amigo', ir: 'gym.puerta', desaparece: true },
            ],
            efectos: { confianza: 2 },
          },
        ],
      },
      {
        id: 'ba-amigo-gym-mirabas',
        texto: '«¿Y tú por qué me mirabas?»',
        detalle: 'Volteas el asunto. ¿Cuida a su amigo o te cuida a ti?',
        pasos: [
          { quien: 'ella', mov: 'manos-cintura', cara: 'duda', dice: '¿Y tú por qué me andabas mirando?', dura: 2.8 },
        ],
        reacciones: [
          {
            id: 'ba-amigo-gym-mirabas-r1',
            cuando: 'Si tu novio ya está muy mal',
            si: { etapaMin: 3 },
            texto: 'Se le quita el miedo de golpe. Eso no lo esperabas.',
            pasos: [
              { quien: 'amigo', mov: 'discutir', cara: 'enojo', dice: 'Porque {n} llora en el vestidor. Por eso.', dura: 3.3 },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'triste' },
              { quien: 'amigo', ir: 'gym.puerta', desaparece: true },
            ],
            efectos: { interes: -8, confianza: -4, quiebre: 2 },
          },
          {
            id: 'ba-amigo-gym-mirabas-r2',
            cuando: 'Si tu novio todavía aguanta',
            texto: 'Diste en algo. Se va más rápido de lo que llegó.',
            pasos: [
              { quien: 'amigo', mov: 'nerviosa', cara: 'pena', dice: 'No te estaba… o sea, pasé tres veces, pero de casualidad.', dura: 4.2 },
              { quien: 'ella', mov: 'reir', cara: 'feliz', dura: 2 },
              { quien: 'amigo', ir: 'gym.banqueta', corre: true, desaparece: true },
            ],
            efectos: { interes: 8 },
          },
        ],
      },
      {
        id: 'ba-amigo-gym-semana',
        texto: 'Pedirle una semana',
        detalle: 'Prometes hablar tú con {n}. Una promesa con fecha.',
        pasos: [
          { quien: 'ella', mov: 'suplicar', cara: 'triste', dice: 'Dame una semana. Yo hablo con él.', dura: 2.8 },
        ],
        reacciones: [
          {
            id: 'ba-amigo-gym-semana-r1',
            cuando: 'Si antes le dijiste que era un trámite',
            si: { yaPaso: 'ba-amigo-gym-tramite' },
            texto: 'Acaba de sumar dos y dos enfrente de ti.',
            pasos: [
              { quien: 'amigo', mov: 'sorpresa', cara: 'sorpresa', dice: '¿Una semana? ¿Entonces no era un trámite?', dura: 3.3 },
              { quien: 'amigo', mov: 'negar', cara: 'enojo' },
              { quien: 'amigo', ir: 'gym.puerta', desaparece: true },
            ],
            efectos: { sospecha: 13, confianza: -5, rumor: true },
          },
          {
            id: 'ba-amigo-gym-semana-r2',
            cuando: 'Si no le habías mentido',
            texto: 'Acepta con cara de quien ya se arrepintió.',
            pasos: [
              { quien: 'amigo', mov: 'asentir', cara: 'miedo', dice: 'Una. Pero si {n} me pregunta, me desmayo.', dura: 3.3 },
              { quien: 'amigo', mov: 'dar-mano', mira: 'ella' },
              { quien: 'amigo', ir: 'gym.puerta', desaparece: true },
            ],
            efectos: { sospecha: 2, interes: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-escoba',
    nombre: 'La vecina barre de madrugada',
    resumen: 'Vuelves de madrugada con los zapatos en la mano. La vecina ya está barriendo.',
    tema: 'barrio',
    lugares: ['casa'],
    si: { con: 'sola', desde: 300, hasta: 450 },
    peso: 4,
    reparto: ['vecina'],
    texto: 'Vuelves con los tacones en la mano. La vecina barre una banqueta que ya está limpia.',
    arranque: [
      { quien: 'vecina', aparece: 'vecina.banqueta', mov: 'barrer', dura: 3 },
      { quien: 'ella', mov: 'sorpresa', cara: 'miedo' },
      { quien: 'vecina', ir: 'ella' },
      { quien: 'vecina', cara: 'duda', dice: 'Buenos días. ¿O todavía son buenas noches?', dura: 3.3 },
    ],
    opciones: [
      {
        id: 'ba-escoba-correr',
        texto: 'Decir que saliste a correr',
        detalle: 'Con tacones, pero a correr.',
        pasos: [
          { quien: 'ella', mov: 'asentir', cara: 'feliz', dice: 'Salí a correr. Es la mejor hora.', dura: 2.8 },
        ],
        reacciones: [
          {
            id: 'ba-escoba-correr-r1',
            cuando: 'Si ya amaneció',
            si: { desde: 390 },
            texto: 'Se lo cree. Ahora tienes que madrugar de verdad.',
            pasos: [
              { quien: 'vecina', mov: 'asentir', cara: 'feliz', dice: '¡Qué disciplina! Mañana la acompaño, paso a las cinco.', dura: 4 },
              { quien: 'ella', cara: 'miedo', dura: 1.2 },
            ],
            efectos: { sospecha: 1 },
          },
          {
            id: 'ba-escoba-correr-r2',
            cuando: 'Si todavía está oscuro',
            texto: 'La vecina baja la mirada, muy despacio, hasta tus zapatos.',
            pasos: [
              { quien: 'vecina', mov: 'senalar', mira: 'ella', cara: 'duda', dice: '¿Con tacones, mija?', dura: 2.1 },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'pena' },
              { quien: 'vecina', mov: 'barrer', dura: 2 },
            ],
            efectos: { sospecha: 6, rumor: true },
          },
        ],
      },
      {
        id: 'ba-escoba-ayudar',
        texto: 'Ayudarla a barrer',
        detalle: 'Una vecina ayudada habla menos. O por lo menos habla mejor.',
        pasos: [
          { quien: 'ella', cara: 'feliz', dice: 'Présteme la escoba. Usted descanse, que hace frío.', dura: 3.8 },
          { quien: 'vecina', mov: 'dar-objeto', mira: 'ella' },
          { quien: 'ella', mov: 'barrer', dura: 3 },
        ],
        reacciones: [
          {
            id: 'ba-escoba-ayudar-r1',
            cuando: 'Si en tu casa ya se oyen pleitos',
            si: { etapaMin: 3 },
            texto: 'No quería un chisme. Quería saber si estabas bien.',
            pasos: [
              { quien: 'vecina', mov: 'consolar', mira: 'ella', cara: 'pena', dice: 'Se oye todo, mija. ¿Tú cómo estás?', dura: 2.9 },
              { quien: 'ella', mov: 'llorar', cara: 'llanto', dura: 2 },
              { quien: 'vecina', cara: 'normal', dice: 'Váyase a dormir. Yo hoy no vi nada.', dura: 2.9 },
            ],
            efectos: { sospecha: -3, tierno: 1 },
          },
          {
            id: 'ba-escoba-ayudar-r2',
            cuando: 'Si en tu casa todo está tranquilo',
            texto: 'Barren juntas en silencio. Ella también tiene su historia con esta banqueta.',
            pasos: [
              { quien: 'vecina', mov: 'recargarse', cara: 'normal', dice: 'Mi marido también llegaba a estas horas.', dura: 3.2 },
              { quien: 'ella', cara: 'sorpresa', dura: 1.2 },
              { quien: 'vecina', mov: 'reir', dice: 'Yo barría para verle la cara. No servía de nada.', dura: 3.7 },
            ],
            efectos: { sospecha: -3 },
          },
        ],
      },
      {
        id: 'ba-escoba-noches',
        texto: 'Darle las buenas noches y entrar',
        detalle: 'Ni una explicación. El resto lo va a poner ella.',
        pasos: [
          { quien: 'ella', mov: 'saludar', cara: 'feliz', dice: 'Buenas noches, vecina.', dura: 2.2 },
          { quien: 'ella', mov: 'dar-la-espalda' },
        ],
        reacciones: [
          {
            id: 'ba-escoba-noches-r1',
            cuando: 'Si tu novio está despierto',
            si: { teVe: true },
            texto: 'La puerta se abre desde adentro.',
            pasos: [
              { quien: 'el', aparece: 'casa.puerta', cara: 'triste', dice: '¿Buenas noches? ¿De dónde vienes?', dura: 2.8 },
              { quien: 'ella', mov: 'nerviosa', cara: 'miedo', dura: 2 },
              { quien: 'vecina', mov: 'barrer', dura: 2 },
            ],
            efectos: { sospecha: 15, confianza: -5 },
          },
          {
            id: 'ba-escoba-noches-r2',
            cuando: 'Si tu novio está dormido',
            texto: 'Entras sin ruido. Afuera, el teléfono de la vecina no puede decir lo mismo.',
            pasos: [
              { quien: 'ella', ir: 'casa.puerta' },
              { quien: 'ella', mov: 'abrir-puerta' },
              { quien: 'vecina', mov: 'taparse-boca', cara: 'sorpresa' },
              { quien: 'vecina', mov: 'llamar', cara: 'feliz', dice: '¿La desperté, comadre? No importa. Acaba de llegar.', dura: 3.8 },
            ],
            efectos: { sospecha: 4, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-tendero',
    nombre: 'El tendero tiene buena memoria',
    resumen: 'El tendero repite tu pedido de siempre, para dos, enfrente de la vecina.',
    tema: 'barrio',
    lugares: ['tienda'],
    si: { con: 'sola', desde: 900, hasta: 1230 },
    peso: 3,
    reparto: ['tendero', 'vecina'],
    texto: 'Vas por pan. El tendero te saluda con demasiada confianza, y la vecina está escogiendo jitomates.',
    arranque: [
      { quien: 'vecina', aparece: 'tienda.banqueta', mov: 'cargar-bolsa', dura: 2 },
      { quien: 'tendero', aparece: 'tienda.puerta', mov: 'saludar', mira: 'ella', cara: 'feliz' },
      { quien: 'tendero', cara: 'feliz', dice: '¿Dos cafés, como siempre? Uno con leche, para el güero.', dura: 4.1 },
      { quien: 'vecina', mira: 'ella', cara: 'duda', dice: '¿Cuál güero?', dura: 1.8 },
    ],
    opciones: [
      {
        id: 'ba-tendero-confundio',
        texto: 'Decir que te confundió con otra',
        detalle: 'Dudas de su memoria en voz alta. Él está muy orgulloso de ella.',
        pasos: [
          { quien: 'ella', mov: 'negar', cara: 'normal', dice: 'Ha de ser otra clienta. Yo ni tomo café.', dura: 3.2 },
        ],
        reacciones: [
          {
            id: 'ba-tendero-confundio-r1',
            cuando: 'Si ya ayudaste a barrer a la vecina',
            si: { yaPaso: 'ba-escoba-ayudar' },
            texto: 'La vecina te debía una banqueta. Te la paga aquí.',
            pasos: [
              { quien: 'vecina', mira: 'tendero', cara: 'normal', dice: 'Se confunde. Esa es la del edificio de atrás.', dura: 3.5 },
              { quien: 'tendero', mov: 'encogerse', cara: 'duda' },
              { quien: 'vecina', mov: 'asentir', mira: 'ella', cara: 'feliz' },
            ],
            efectos: { sospecha: -2 },
          },
          {
            id: 'ba-tendero-confundio-r2',
            cuando: 'Si la vecina no te debe nada',
            texto: 'Le tocaste el orgullo. Ahora da hasta los días.',
            pasos: [
              { quien: 'tendero', mov: 'negar', cara: 'pena', dice: 'Yo nunca olvido un café. Martes y jueves, a las cinco.', dura: 4 },
              { quien: 'vecina', mov: 'taparse-boca', cara: 'sorpresa' },
            ],
            efectos: { sospecha: 9, rumor: true },
          },
        ],
      },
      {
        id: 'ba-tendero-invitar',
        texto: '«El otro café es para la vecina»',
        detalle: 'La pones de tu lado antes de que saque cuentas.',
        pasos: [
          { quien: 'ella', ir: 'vecina' },
          { quien: 'ella', mov: 'tomar-del-brazo', mira: 'vecina', cara: 'feliz', dice: 'El otro es para ella. Hoy invito yo.', dura: 3 },
        ],
        reacciones: [
          {
            id: 'ba-tendero-invitar-r1',
            cuando: 'Si tu novio ya anda celoso',
            si: { etapaMin: 2 },
            texto: 'Acepta el café. Y te da a cambio algo que no pediste.',
            pasos: [
              { quien: 'vecina', mov: 'asentir', cara: 'pena', dice: 'Gracias. Ayer vi a {n}. Traía una cara…', dura: 3.2 },
              { quien: 'ella', mov: 'suspirar', cara: 'pena' },
            ],
            efectos: { sospecha: 3 },
          },
          {
            id: 'ba-tendero-invitar-r2',
            cuando: 'Si tu novio todavía confía',
            texto: 'Un pan dulce compra más silencio que cien explicaciones.',
            pasos: [
              { quien: 'vecina', cara: 'feliz', dice: 'Ay, pues con dos de azúcar. Y una concha.', dura: 3.3 },
              { quien: 'tendero', ir: 'vecina' },
              { quien: 'tendero', mov: 'dar-objeto', mira: 'vecina', cara: 'feliz' },
            ],
            efectos: { sospecha: -2 },
          },
        ],
      },
      {
        id: 'ba-tendero-callar',
        texto: 'Pedirle que baje la voz',
        detalle: 'Directo y en confianza. La vecina tiene muy buen oído.',
        pasos: [
          { quien: 'ella', ir: 'tendero' },
          { quien: 'ella', mov: 'mandar-callar', mira: 'tendero', cara: 'pena', dice: 'Don, eso no se anda diciendo.', dura: 2.6 },
        ],
        reacciones: [
          {
            id: 'ba-tendero-callar-r1',
            cuando: 'Si tu novio va llegando',
            si: { teVe: true },
            texto: 'El tendero te salva con lo primero que encuentra.',
            pasos: [
              { quien: 'el', aparece: 'tienda.banqueta', ir: 'ella', cara: 'duda' },
              { quien: 'el', dice: '¿Qué no se anda diciendo?', dura: 2.4 },
              { quien: 'tendero', mov: 'nerviosa', cara: 'miedo', dice: 'Los precios, joven. Mañana suben.', dura: 2.8 },
              { quien: 'vecina', mov: 'reir', dura: 2 },
            ],
            efectos: { sospecha: 8 },
          },
          {
            id: 'ba-tendero-callar-r2',
            cuando: 'Si solo está la vecina',
            texto: 'Baja la voz. Ya para qué.',
            pasos: [
              { quien: 'tendero', mov: 'disculparse', cara: 'pena', dice: 'Perdón. ¿Entonces el güero no es su novio?', dura: 3.3 },
              { quien: 'vecina', mov: 'sorpresa', cara: 'sorpresa' },
              { quien: 'vecina', ir: 'tienda.banqueta', corre: true, desaparece: true },
            ],
            efectos: { sospecha: 10, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-foto-bache',
    nombre: 'Sales en la foto del bache',
    resumen: 'El vecino le tomó foto a un bache para el grupo. Atrás sales tú, acompañada.',
    tema: 'barrio',
    lugares: ['vecina'],
    si: { con: 'alguien', desde: 600, hasta: 1080 },
    peso: 2,
    reparto: ['otro', 'vecino'],
    texto: 'El vecino le toma fotos al bache para el grupo de la colonia. Atrás, clarito, salen tú y {p}.',
    arranque: [
      { quien: 'vecino', aparece: 'vecina.banqueta', mov: 'tomar-foto' },
      { quien: 'ella', mov: 'sorpresa', cara: 'miedo' },
      { quien: 'vecino', cara: 'feliz', dice: 'Listo. La mando al grupo, a ver si así lo tapan.', dura: 3.7 },
    ],
    opciones: [
      {
        id: 'ba-foto-bache-mejor',
        texto: 'Ofrecerte a tomarla de nuevo',
        detalle: 'Borras la otra con mucho cariño. Y esta vez no sales tú.',
        pasos: [
          { quien: 'ella', ir: 'vecino' },
          { quien: 'ella', cara: 'feliz', dice: 'Le salió movida. Présteme, tengo buen pulso.', dura: 3.4 },
          { quien: 'ella', mov: 'tomar-foto' },
        ],
        reacciones: [
          {
            id: 'ba-foto-bache-mejor-r1',
            cuando: 'Si ya se habla de ustedes',
            si: { etapaMin: 2 },
            texto: 'El vecino es lento para los baches, no para esto.',
            pasos: [
              { quien: 'vecino', mov: 'negar', cara: 'duda', dice: 'No salió movida. ¿Hay algo que no quiera que salga?', dura: 3.8 },
              { quien: 'ella', mov: 'encogerse', cara: 'pena' },
            ],
            efectos: { sospecha: 7, rumor: true },
          },
          {
            id: 'ba-foto-bache-mejor-r2',
            cuando: 'Si nadie habla de ustedes',
            texto: 'Queda una foto preciosa de un bache y nada más.',
            pasos: [
              { quien: 'vecino', mov: 'asentir', cara: 'feliz', dice: '¡Mire nomás! Hasta se ve más hondo.', dura: 2.9 },
              { quien: 'otro', mov: 'suspirar', cara: 'feliz' },
            ],
            efectos: { sospecha: -2 },
          },
        ],
      },
      {
        id: 'ba-foto-bache-posar',
        texto: 'Posar con {p}, muy sonriente',
        detalle: 'Quien posa no esconde nada. Eso sí, queda en el grupo para siempre.',
        pasos: [
          { quien: 'ella', ir: 'otro' },
          { quien: 'ella', mov: 'tomar-del-brazo', mira: 'otro', cara: 'feliz', dice: '¡Una donde salgamos guapos, vecino!', dura: 2.9 },
        ],
        reacciones: [
          {
            id: 'ba-foto-bache-posar-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'En la foto sales tú, radiante, junto a un hombre color jitomate.',
            pasos: [
              { quien: 'otro', mov: 'bajar-mirada', cara: 'pena', dice: 'Yo no salgo bien. Nunca he salido bien.', dura: 3.2 },
              { quien: 'vecino', mov: 'tomar-foto', cara: 'feliz' },
            ],
            efectos: { sospecha: 7, interes: 4 },
          },
          {
            id: 'ba-foto-bache-posar-r2',
            cuando: 'Si es miedoso',
            si: { rasgo: 'miedo' },
            texto: 'Se suelta tan rápido que en la foto sale borroso.',
            pasos: [
              { quien: 'otro', mov: 'apartarse', mira: 'ella', cara: 'miedo', dice: 'Yo nada más vine a ver el bache.', dura: 2.8 },
              { quien: 'otro', ir: 'vecina.banqueta', corre: true, desaparece: true },
              { quien: 'vecino', mov: 'encogerse', cara: 'duda' },
            ],
            efectos: { sospecha: 9, interes: -4 },
          },
          {
            id: 'ba-foto-bache-posar-r3',
            cuando: 'Si se anima',
            texto: 'Salen tan contentos que el grupo se olvida del bache.',
            pasos: [
              { quien: 'otro', mov: 'reir', cara: 'feliz', dura: 2 },
              { quien: 'vecino', mov: 'tomar-foto', cara: 'feliz', dice: 'Digan «presidente municipal».', dura: 2.6 },
            ],
            efectos: { sospecha: 8, interes: 6, rumor: true },
          },
        ],
      },
      {
        id: 'ba-foto-bache-recortar',
        texto: 'Pedirle que recorte la foto',
        detalle: 'Le das media razón. Él es de los que comentan.',
        pasos: [
          { quien: 'ella', mov: 'disculparse', cara: 'pena', dice: '¿La puede recortar? Es que salgo en fachas.', dura: 3.4 },
        ],
        reacciones: [
          {
            id: 'ba-foto-bache-recortar-r1',
            cuando: 'Si tu novio ya está mal',
            si: { etapaMin: 3 },
            texto: 'Te hace el favor con cara de pésame.',
            pasos: [
              { quien: 'vecino', mov: 'ver-telefono', dura: 2 },
              { quien: 'vecino', mov: 'asentir', cara: 'pena', dice: 'Ya está. Usted tranquila, no se preocupe.', dura: 3.3 },
            ],
            efectos: { sospecha: 2, quiebre: 1 },
          },
          {
            id: 'ba-foto-bache-recortar-r2',
            cuando: 'Si ya la había mandado',
            texto: 'La foto ya anda en ochenta teléfonos.',
            pasos: [
              { quien: 'vecino', mov: 'ver-telefono', cara: 'pena', dice: 'Híjole. Ya la mandé. Pero ya le pusieron un corazón.', dura: 3.9 },
              { quien: 'otro', mov: 'taparse-boca', cara: 'miedo' },
            ],
            efectos: { sospecha: 8, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-callados',
    nombre: 'Se callan cuando llegas',
    resumen: 'La vecina y el vecino platicaban muy a gusto. De ti.',
    tema: 'barrio',
    lugares: ['vecina'],
    si: { con: 'sola', desde: 1020, hasta: 1230 },
    peso: 3,
    reparto: ['vecina', 'vecino'],
    texto: 'La vecina y el vecino se ríen bajito. Te ven llegar y la plática se muere de golpe.',
    arranque: [
      { quien: 'vecina', aparece: 'vecina.puerta', mov: 'taparse-boca' },
      { quien: 'vecino', aparece: 'vecina.banqueta', mov: 'reir', dura: 2 },
      { quien: 'vecino', mov: 'mandar-callar', mira: 'vecina', cara: 'pena' },
      { quien: 'vecina', mov: 'saludar', mira: 'ella', cara: 'pena', dice: '¡Vecina! Hablábamos de… las plantas.', dura: 3 },
    ],
    opciones: [
      {
        id: 'ba-callados-plantas',
        texto: 'Preguntarles por las plantas',
        detalle: 'Les sostienes la mentira con una sonrisa, a ver quién se cansa.',
        pasos: [
          { quien: 'ella', ir: 'vecina' },
          { quien: 'ella', cara: 'feliz', dice: '¿Y cómo van? ¿Ya se dieron los jitomates?', dura: 3.3 },
        ],
        reacciones: [
          {
            id: 'ba-callados-plantas-r1',
            cuando: 'Si tu novio ya no sale de casa',
            si: { etapaMin: 4 },
            texto: 'De pronto nadie tiene ganas de reírse.',
            pasos: [
              { quien: 'vecino', mov: 'bajar-mirada', cara: 'pena', dice: '¿Y {n}? Hace mucho que no lo vemos.', dura: 2.9 },
              { quien: 'ella', mov: 'suspirar', cara: 'triste' },
              { quien: 'vecina', mov: 'regar', cara: 'pena', dura: 2 },
            ],
            efectos: { quiebre: 1, sospecha: 1 },
          },
          {
            id: 'ba-callados-plantas-r2',
            cuando: 'Si todo parece normal',
            texto: 'Los dejas inventando hortalizas. Se lo merecen.',
            pasos: [
              { quien: 'vecina', mov: 'regar', cara: 'pena', dice: 'Sí… rojos, rojos. Como… los jitomates.', dura: 3.1 },
              { quien: 'vecino', mov: 'reir', cara: 'pena', dura: 2 },
            ],
            efectos: { sospecha: -1 },
          },
        ],
      },
      {
        id: 'ba-callados-chisme',
        texto: 'Darles un chisme de otro',
        detalle: 'Cambias al protagonista. A ese no le va a gustar.',
        pasos: [
          { quien: 'ella', ir: 'vecina' },
          { quien: 'ella', mov: 'mirar-alrededor', dura: 2 },
          { quien: 'ella', cara: 'feliz', dice: 'Yo no dije nada, pero el de la tienda se pinta el pelo.', dura: 4.1 },
        ],
        reacciones: [
          {
            id: 'ba-callados-chisme-r1',
            cuando: 'Si ya es de noche',
            si: { desde: 1140 },
            texto: 'El vecino no suelta el tema tan fácil.',
            pasos: [
              { quien: 'vecina', cara: 'feliz', dice: '¡Eso ya se sabía!', dura: 1.9 },
              { quien: 'vecino', mov: 'cruzar-brazos', mira: 'ella', cara: 'duda', dice: 'De usted cuentan algo mejor.', dura: 2.6 },
              { quien: 'ella', mov: 'nerviosa', cara: 'miedo', dura: 2 },
            ],
            efectos: { sospecha: 6, rumor: true },
          },
          {
            id: 'ba-callados-chisme-r2',
            cuando: 'Si todavía es de tarde',
            texto: 'Se van directo a la tienda, a comprobarlo. Tú ya no existes.',
            pasos: [
              { quien: 'vecina', mov: 'sorpresa', cara: 'feliz', dice: '¡Yo sabía! A esa edad nadie tiene ese color.', dura: 3.4 },
              { quien: 'vecino', mov: 'reir', cara: 'feliz', dura: 2 },
              { quien: 'vecina', ir: 'vecina.banqueta', corre: true, desaparece: true },
              { quien: 'vecino', ir: 'vecina.banqueta', corre: true, desaparece: true },
            ],
            efectos: { sospecha: -4 },
          },
        ],
      },
      {
        id: 'ba-callados-frente',
        texto: 'Preguntarles qué dicen de ti',
        detalle: 'De frente. A lo mejor no quieres oír la respuesta.',
        pasos: [
          { quien: 'ella', mov: 'manos-cintura', cara: 'enojo', dice: 'A ver, de frente. ¿Qué andan diciendo de mí?', dura: 3.4 },
        ],
        reacciones: [
          {
            id: 'ba-callados-frente-r1',
            cuando: 'Si tu novio te alcanza',
            si: { teVe: true },
            texto: '{n} te defiende sin saber de qué. Es lo peor que te ha pasado hoy.',
            pasos: [
              { quien: 'el', aparece: 'vecina.banqueta', ir: 'ella' },
              { quien: 'el', mov: 'tomar-del-brazo', mira: 'ella', cara: 'enojo', dice: 'De ella no se habla mal enfrente de mí.', dura: 3.2 },
              { quien: 'vecina', mov: 'bajar-mirada', cara: 'pena' },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'triste' },
            ],
            efectos: { tierno: 8, confianza: 5, quiebre: 1 },
          },
          {
            id: 'ba-callados-frente-r2',
            cuando: 'Si tu novio ya anda celoso',
            si: { etapaMin: 2 },
            texto: 'La vecina te contesta. Era eso lo que pediste.',
            pasos: [
              { quien: 'vecina', cara: 'pena', dice: 'Que a {n} se le acabó la sonrisa. Y que usted estrenó una.', dura: 4.2 },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'triste' },
            ],
            efectos: { sospecha: 3 },
          },
          {
            id: 'ba-callados-frente-r3',
            cuando: 'Si no hay mucho que contar',
            texto: 'Era menos de lo que te imaginabas. Casi te ofende.',
            pasos: [
              { quien: 'vecino', mov: 'bajar-mirada', cara: 'pena', dice: 'Que llega tarde. Nada más. Perdón.', dura: 2.9 },
              { quien: 'vecina', mov: 'encogerse', cara: 'pena', dice: 'Es que la tele está muy aburrida.', dura: 2.8 },
            ],
            efectos: { sospecha: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-lluvia',
    nombre: 'Un aventón bajo la lluvia',
    resumen: 'Se suelta el aguacero afuera del trabajo de tu novio y alguien te abre su coche.',
    tema: 'imprevistos',
    lugares: ['trabajo'],
    si: { con: 'sola', desde: 960, hasta: 1140 },
    peso: 3,
    reparto: ['otro'],
    texto: 'Se suelta el aguacero afuera del trabajo de {n}. {p} se detiene y te abre la puerta de su coche. Justo ahí.',
    arranque: [
      { quien: 'ella', mov: 'sorpresa', cara: 'sorpresa' },
      { quien: 'otro', coche: 'llega', ir: 'trabajo.coche' },
      { quien: 'otro', mov: 'bajar-coche' },
      { quien: 'otro', mov: 'senalar', mira: 'ella', cara: 'feliz', dice: '¡Súbete, te vas a empapar!', dura: 2.4 },
    ],
    opciones: [
      {
        id: 'ba-lluvia-subir',
        texto: 'Subirte rápido y agacharte',
        detalle: 'Seca y escondida. Si alguien mira, se ve peor.',
        pasos: [
          { quien: 'ella', ir: 'trabajo.coche', corre: true },
          { quien: 'ella', mov: 'subir-coche', cara: 'miedo', dice: 'Arranca. Arranca, arranca.', dura: 2.4 },
        ],
        reacciones: [
          {
            id: 'ba-lluvia-subir-r1',
            cuando: 'Si tu novio va saliendo',
            si: { teVe: true },
            texto: 'Vio un coche irse. Todavía no sabe por qué le molesta.',
            pasos: [
              { quien: 'otro', mov: 'subir-coche', cara: 'miedo' },
              { quien: 'ella', desaparece: true },
              { quien: 'otro', coche: 'se-va' },
              { quien: 'el', aparece: 'trabajo.puerta', cara: 'duda', dura: 1.2 },
              { quien: 'el', mov: 'llamar', cara: 'triste', dice: 'Amor, está lloviendo bien fuerte. ¿Dónde andas?', dura: 3.6 },
            ],
            efectos: { sospecha: 10, tierno: 2 },
          },
          {
            id: 'ba-lluvia-subir-r2',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Maneja a veinte por hora, y no es por la lluvia.',
            pasos: [
              { quien: 'otro', mov: 'subir-coche', cara: 'pena', dice: 'Traigo toalla. No es raro, es del gym.', dura: 3.1 },
              { quien: 'ella', desaparece: true },
              { quien: 'otro', coche: 'se-va' },
            ],
            efectos: { interes: 8, sospecha: 2 },
          },
          {
            id: 'ba-lluvia-subir-r3',
            cuando: 'Si le divierte el juego',
            texto: 'Va media ciudad hablándote de usted.',
            pasos: [
              { quien: 'otro', mov: 'subir-coche', cara: 'feliz', dice: '¿A dónde la llevo, señorita? Soy su taxi.', dura: 3.3 },
              { quien: 'ella', desaparece: true },
              { quien: 'otro', coche: 'se-va' },
            ],
            efectos: { interes: 6, sospecha: 2 },
          },
        ],
      },
      {
        id: 'ba-lluvia-paraguas',
        texto: 'Pedirle solo el paraguas',
        detalle: 'Te mojas poquito y no le debes nada. O casi nada.',
        pasos: [
          { quien: 'ella', mov: 'negar', cara: 'feliz', dice: 'Mejor préstame el paraguas. Luego te lo regreso.', dura: 3.7 },
        ],
        reacciones: [
          {
            id: 'ba-lluvia-paraguas-r1',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Es un detalle precioso. Tiene su nombre en letras de este tamaño.',
            pasos: [
              { quien: 'otro', ir: 'ella' },
              { quien: 'otro', mov: 'dar-objeto', mira: 'ella', cara: 'feliz', dice: 'Quédatelo. Trae mi nombre, por si se pierde.', dura: 3.4 },
              { quien: 'ella', cara: 'miedo', dura: 1.2 },
            ],
            efectos: { sospecha: 6, interes: 4 },
          },
          {
            id: 'ba-lluvia-paraguas-r2',
            cuando: 'Si es miedoso',
            si: { rasgo: 'miedo' },
            texto: 'Te lo da por la ventana, casi sin frenar.',
            pasos: [
              { quien: 'otro', mov: 'mirar-alrededor', cara: 'miedo', dura: 2 },
              { quien: 'otro', ir: 'ella' },
              { quien: 'otro', mov: 'dar-objeto', mira: 'ella', dice: 'Ten. Y yo no pasé por aquí.', dura: 2.5 },
              { quien: 'otro', coche: 'se-va' },
            ],
            efectos: { interes: 2 },
          },
          {
            id: 'ba-lluvia-paraguas-r3',
            cuando: 'Si le gustas',
            texto: 'Te acabas de llevar un paraguas y una próxima vez.',
            pasos: [
              { quien: 'otro', ir: 'ella' },
              { quien: 'otro', mov: 'dar-objeto', mira: 'ella', cara: 'enamorado', dice: 'Mejor. Así me lo tienes que devolver.', dura: 3.1 },
            ],
            efectos: { interes: 7 },
          },
        ],
      },
      {
        id: 'ba-lluvia-esperen',
        texto: 'Pedirle que espere a {n} también',
        detalle: 'Un aventón para los dos. O es valiente o es una locura.',
        pasos: [
          { quien: 'ella', cara: 'feliz', dice: 'Espérate tantito. {n} ya sale, y nos llevas a los dos.', dura: 4 },
        ],
        reacciones: [
          {
            id: 'ba-lluvia-esperen-r1',
            cuando: 'Si tu novio va saliendo',
            si: { teVe: true },
            texto: '{n} le da las gracias tres veces. {p} las cuenta todas.',
            pasos: [
              { quien: 'el', aparece: 'trabajo.puerta', ir: 'otro', corre: true },
              { quien: 'el', mov: 'dar-mano', mira: 'otro', cara: 'feliz', dice: '¡Qué buena onda! Te debo una.', dura: 2.6 },
              { quien: 'otro', mov: 'asentir', cara: 'pena' },
            ],
            efectos: { sospecha: -4, tierno: 5, interes: -3 },
          },
          {
            id: 'ba-lluvia-esperen-r2',
            cuando: 'Si es de los que sienten culpa',
            si: { rasgo: 'culpa' },
            texto: 'Todo menos eso.',
            pasos: [
              { quien: 'otro', mov: 'negar', cara: 'pena', dice: 'Verlo contento, no. Eso sí no lo aguanto.', dura: 3.3 },
              { quien: 'otro', mov: 'subir-coche' },
              { quien: 'otro', coche: 'se-va' },
            ],
            efectos: { interes: -6 },
          },
          {
            id: 'ba-lluvia-esperen-r3',
            cuando: 'Si le gusta el riesgo',
            texto: 'Se recarga en el coche, empapado, a esperar a tu novio.',
            pasos: [
              { quien: 'otro', mov: 'reir', cara: 'sorpresa', dice: '¿A los dos? Estás loquísima.', dura: 2.6 },
              { quien: 'otro', mov: 'recargarse', cara: 'feliz', dura: 2 },
              { quien: 'ella', mov: 'reir', cara: 'feliz', dura: 2 },
            ],
            efectos: { interes: 5, sospecha: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-celular',
    nombre: 'Un desconocido trae tu celular',
    resumen: 'Se te cayó en el callejón. Quien lo recogió ya leyó la pantalla.',
    tema: 'imprevistos',
    lugares: ['callejon'],
    si: { con: 'sola', desde: 1140, hasta: 1410 },
    peso: 2,
    reparto: ['extrano'],
    texto: 'Alguien te llama en el callejón. Trae tu celular en la mano, con la pantalla encendida y dos mensajes nuevos.',
    arranque: [
      { quien: 'extrano', aparece: 'callejon.banqueta', mov: 'ver-telefono', cara: 'sorpresa', dura: 2 },
      { quien: 'extrano', ir: 'ella' },
      { quien: 'extrano', cara: 'pena', dice: 'Se le cayó. No quise leer. Pero dos personas le dicen «mi amor».', dura: 4.6 },
      { quien: 'ella', mov: 'sorpresa', cara: 'miedo' },
    ],
    opciones: [
      {
        id: 'ba-celular-gracias',
        texto: 'Darle las gracias y ya',
        detalle: 'Corto y con sonrisa. Que no lo piense más.',
        pasos: [
          { quien: 'ella', mov: 'asentir', cara: 'pena', dice: 'Muchas gracias. Qué susto me dio.', dura: 2.8 },
        ],
        reacciones: [
          {
            id: 'ba-celular-gracias-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Le da más vergüenza a él que a ti.',
            pasos: [
              { quien: 'extrano', mov: 'dar-objeto', mira: 'ella', cara: 'pena', dice: 'Yo ya lo olvidé. Lo estoy olvidando ahorita.', dura: 3.4 },
              { quien: 'extrano', ir: 'callejon.banqueta', corre: true, desaparece: true },
            ],
            efectos: { interes: 1 },
          },
          {
            id: 'ba-celular-gracias-r2',
            cuando: 'Si es platicador',
            texto: 'Te lo devuelve con un consejo que nadie le pidió.',
            pasos: [
              { quien: 'extrano', mov: 'dar-objeto', mira: 'ella', cara: 'normal' },
              { quien: 'extrano', cara: 'feliz', dice: 'El que escribe con faltas la quiere más. Se nota.', dura: 3.7 },
              { quien: 'ella', mov: 'reir', cara: 'pena', dura: 2 },
            ],
            efectos: { interes: 3 },
          },
        ],
      },
      {
        id: 'ba-celular-hermana',
        texto: 'Decir que es de tu hermana',
        detalle: 'Un celular ajeno no dice nada de ti. Mientras no lo desmienta la foto.',
        pasos: [
          { quien: 'ella', mov: 'encogerse', cara: 'normal', dice: 'Es de mi hermana. Ella es la del relajo.', dura: 3.2 },
        ],
        reacciones: [
          {
            id: 'ba-celular-hermana-r1',
            cuando: 'Si ya es muy noche',
            si: { desde: 1290 },
            texto: 'Entra otro mensaje, en ese momento, en su mano.',
            pasos: [
              { quien: 'extrano', mov: 'ver-telefono', cara: 'duda', dice: 'Pues le preguntan si ya va para su casa.', dura: 3.2 },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'pena' },
              { quien: 'extrano', mov: 'dar-objeto', mira: 'ella', dice: 'Dígale a su hermana que ya es tarde.', dura: 3 },
            ],
            efectos: { sospecha: 3 },
          },
          {
            id: 'ba-celular-hermana-r2',
            cuando: 'Si todavía es temprano',
            texto: 'La foto de la pantalla eres tú, en traje de baño, saludando.',
            pasos: [
              { quien: 'extrano', mov: 'reir', cara: 'feliz', dice: 'Pues son igualitas. Hasta en el lunar.', dura: 3.1 },
              { quien: 'extrano', mov: 'dar-objeto', mira: 'ella' },
              { quien: 'ella', cara: 'pena', dura: 1.2 },
            ],
            efectos: { interes: 5 },
          },
        ],
      },
      {
        id: 'ba-celular-verdad',
        texto: 'Contarle la verdad',
        detalle: 'No sabe quién eres. Hace mucho que no la dices en voz alta.',
        pasos: [
          { quien: 'ella', mov: 'suspirar', cara: 'triste', dice: 'Uno es mi novio. El otro no.', dura: 2.6 },
        ],
        reacciones: [
          {
            id: 'ba-celular-verdad-r1',
            cuando: 'Si es de los que sienten culpa',
            si: { rasgo: 'culpa' },
            texto: 'No te juzga. Es peor: te entiende.',
            pasos: [
              { quien: 'extrano', mov: 'bajar-mirada', cara: 'triste', dice: 'A mí me tocó ser el novio. Uno se da cuenta, ¿eh?', dura: 3.7 },
              { quien: 'extrano', mov: 'dar-objeto', mira: 'ella' },
              { quien: 'ella', cara: 'llanto', dura: 1.2 },
            ],
            efectos: { confianza: 2, tierno: 3 },
          },
          {
            id: 'ba-celular-verdad-r2',
            cuando: 'Si no sabe qué decir',
            texto: 'La dijiste y no se cayó el cielo. Caminas más ligera media cuadra.',
            pasos: [
              { quien: 'extrano', mov: 'asentir', cara: 'sorpresa', dice: 'Uf. Y yo que venía enojado por una multa.', dura: 3.3 },
              { quien: 'ella', mov: 'reir', cara: 'feliz', dura: 2 },
              { quien: 'extrano', mov: 'dar-objeto', mira: 'ella', cara: 'feliz' },
            ],
            efectos: { interes: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'ba-flores',
    nombre: 'Flores sin remitente',
    resumen: 'Llega un ramo enorme a tu casa. La tarjeta dice «por el jueves» y nada más.',
    tema: 'imprevistos',
    lugares: ['casa'],
    si: { con: 'sola', desde: 660, hasta: 1020 },
    peso: 2,
    reparto: ['extrano', 'vecina'],
    texto: 'Un repartidor llega con un ramo enorme. La tarjeta dice «por el jueves», sin nombre. La vecina ya salió a regar.',
    arranque: [
      { quien: 'extrano', coche: 'llega', ir: 'casa.coche' },
      { quien: 'extrano', mov: 'bajar-coche' },
      { quien: 'vecina', aparece: 'vecina.puerta', mov: 'regar', cara: 'duda', dura: 2 },
      { quien: 'extrano', ir: 'ella' },
      { quien: 'extrano', mov: 'dar-objeto', mira: 'ella', dice: 'Para usted. Dice «por el jueves», pero no dice quién.', dura: 3.9 },
    ],
    opciones: [
      {
        id: 'ba-flores-novio',
        texto: 'Decir fuerte que son de {n}',
        detalle: 'Queda precioso. Solo falta que {n} se entere de que fue él.',
        pasos: [
          { quien: 'ella', mira: 'vecina', cara: 'feliz', dice: '¡Ay, este {n}! Siempre tan detallista.', dura: 3.1 },
        ],
        reacciones: [
          {
            id: 'ba-flores-novio-r1',
            cuando: 'Si tu novio está en casa',
            si: { teVe: true },
            texto: '{n} sale, ve las flores y se queda buscando en su memoria.',
            pasos: [
              { quien: 'el', aparece: 'casa.puerta', cara: 'duda', dice: 'Qué bonitas. ¿Quién las mandó?', dura: 2.7 },
              { quien: 'vecina', mov: 'taparse-boca', cara: 'sorpresa' },
              { quien: 'ella', mov: 'nerviosa', cara: 'miedo', dura: 2 },
            ],
            efectos: { sospecha: 16, confianza: -4 },
          },
          {
            id: 'ba-flores-novio-r2',
            cuando: 'Si tu novio ya anda celoso',
            si: { etapaMin: 2 },
            texto: 'La vecina hace cuentas mientras se le ahoga la maceta.',
            pasos: [
              { quien: 'vecina', cara: 'duda', dice: 'Qué raro. En la mañana iba bien serio.', dura: 3.1 },
              { quien: 'ella', mov: 'encogerse', cara: 'pena' },
            ],
            efectos: { sospecha: 6, rumor: true },
          },
          {
            id: 'ba-flores-novio-r3',
            cuando: 'Si tu novio todavía confía',
            texto: 'Funcionó demasiado bien.',
            pasos: [
              { quien: 'vecina', mov: 'suspirar', cara: 'enamorado', dice: 'Ya no hay hombres así. Ahorita que llegue lo felicito.', dura: 4 },
              { quien: 'ella', cara: 'miedo', dura: 1.2 },
            ],
            efectos: { sospecha: 8, rumor: true },
          },
        ],
      },
      {
        id: 'ba-flores-vecina',
        texto: 'Regalárselas a la vecina',
        detalle: 'El ramo cambia de casa y de historia. A ella nadie le manda flores.',
        pasos: [
          { quien: 'ella', ir: 'vecina' },
          { quien: 'ella', mov: 'dar-objeto', mira: 'vecina', cara: 'feliz', dice: 'Se equivocaron de puerta. Son para usted.', dura: 3.3 },
        ],
        reacciones: [
          {
            id: 'ba-flores-vecina-r1',
            cuando: 'Si ya la cachaste hablando de ti',
            si: { yaPaso: 'ba-callados-frente' },
            texto: 'Se le junta la alegría con la vergüenza.',
            pasos: [
              { quien: 'vecina', mov: 'llorar', cara: 'llanto', dice: 'Y yo hablando de usted. Qué pena me da.', dura: 3.2 },
              { quien: 'vecina', mov: 'abrazar', mira: 'ella' },
            ],
            efectos: { sospecha: -6 },
          },
          {
            id: 'ba-flores-vecina-r2',
            cuando: 'Si no ha habido problemas con ella',
            texto: 'No sabe quién fue y no le importa. Va a presumir ese ramo un mes.',
            pasos: [
              { quien: 'vecina', cara: 'sorpresa', dice: '¿Para mí? ¿Por cuál jueves?', dura: 2.5 },
              { quien: 'vecina', mov: 'reir', cara: 'enamorado', dura: 2 },
              { quien: 'vecina', ir: 'vecina.puerta', desaparece: true },
            ],
            efectos: { sospecha: -3 },
          },
        ],
      },
      {
        id: 'ba-flores-devolver',
        texto: 'Mandarlas de regreso',
        detalle: 'Nada entra a tu casa. A quien las mandó le va a doler.',
        pasos: [
          { quien: 'ella', mov: 'negar', cara: 'normal', dice: 'Aquí no es. Lléveselas, por favor.', dura: 2.9 },
          { quien: 'ella', mov: 'dar-objeto', mira: 'extrano' },
        ],
        reacciones: [
          {
            id: 'ba-flores-devolver-r1',
            cuando: 'Si el repartidor es tímido',
            si: { rasgo: 'timido' },
            texto: 'Es muy cumplido. Lástima.',
            pasos: [
              { quien: 'extrano', mov: 'nerviosa', cara: 'pena', dice: 'Es que aquí viene su nombre. Bien grandote.', dura: 3.4 },
              { quien: 'vecina', mira: 'ella', cara: 'sorpresa', dura: 1.2 },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'pena' },
            ],
            efectos: { sospecha: 7, rumor: true },
          },
          {
            id: 'ba-flores-devolver-r2',
            cuando: 'Si no quiere problemas',
            texto: 'Se va feliz. Alguien va a tener una noche muy bonita gracias a tu lío.',
            pasos: [
              { quien: 'extrano', mov: 'encogerse', cara: 'feliz', dice: 'Se las llevo a mi esposa. Algo le debo del jueves.', dura: 3.8 },
              { quien: 'extrano', ir: 'casa.coche' },
              { quien: 'extrano', mov: 'subir-coche' },
              { quien: 'extrano', coche: 'se-va' },
            ],
            efectos: { interes: -5 },
          },
        ],
      },
    ],
  },
];
