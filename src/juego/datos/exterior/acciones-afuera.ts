import type { AccionFuera } from '../../exterior/contrato';

/**
 * LO QUE PUEDES HACER AFUERA
 * ==========================
 * 24 acciones: Positivas, Neutras, Negativas y Dañinas (de sentimientos, nunca de golpes).
 *
 * Datos puros, sin funciones. `{n}` es él y `otro` es la persona con la que lo haces.
 * Cada grupo de `reacciones` se juega solo si esa persona está: `otro` siempre; `el` y los
 * vecinos, si te alcanzan a ver. Por eso el último caso de `el` es «te ve y está tranquilo».
 * Quien solo sale al tocarle o al comprarle (vecina, tendero) entra con `aparece`.
 */
export const ACCIONES_AFUERA: readonly AccionFuera[] = [
  {
    id: 'ac-saludar',
    nombre: 'Saludar',
    detalle: 'Con la mano y una sonrisa. Lo mínimo que hace cualquiera.',
    tipo: 'Positivas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', mov: 'saludar', mira: 'otro', cara: 'feliz', dice: '¡Hola! ¿Cómo has estado?', dura: 2.3 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-saludar-otro-r1',
            cuando: 'Si es tu ex',
            si: { rol: 'ex' },
            texto: 'Te contesta el saludo con un reclamo chiquito.',
            pasos: [
              { quien: 'otro', mov: 'saludar-discreta', cara: 'duda', dice: '¿Hoy sí me saludas?', dura: 2.1 },
            ],
            efectos: { interes: 2 },
          },
          {
            id: 'ac-saludar-otro-r2',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Contesta tres veces la misma pregunta.',
            pasos: [
              { quien: 'otro', mov: 'saludar-discreta', cara: 'pena', dice: 'Bien. Hola. Bien.', dura: 1.9 },
            ],
            efectos: { interes: 3 },
          },
          {
            id: 'ac-saludar-otro-r3',
            cuando: 'Si es miedoso',
            si: { rasgo: 'miedo' },
            texto: 'Te saluda como si le fueran a cobrar.',
            pasos: [
              { quien: 'otro', mov: 'mirar-alrededor', cara: 'miedo', dura: 2 },
              { quien: 'otro', mov: 'saludar-discreta', dice: 'Aquí hay mucha gente, ¿no?', dura: 2.4 },
            ],
            efectos: { interes: 1 },
          },
          {
            id: 'ac-saludar-otro-r4',
            cuando: 'Si te tiene confianza',
            texto: 'Se le ilumina la cara. Se ve desde la otra banqueta.',
            pasos: [
              { quien: 'otro', mov: 'saludar', cara: 'feliz', dice: '¡Qué gusto! ¿Tienes prisa?', dura: 2.4 },
            ],
            efectos: { interes: 3 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-saludar-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Un saludo. {n} lo repasa como si fuera un video.',
            pasos: [
              { quien: 'el', mov: 'cruzar-brazos', mira: 'otro', cara: 'duda', dice: '¿Y a ese de dónde lo conoces?', dura: 2.6 },
            ],
            efectos: { sospecha: 4, rabia: 1 },
          },
          {
            id: 'ac-saludar-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} saluda también, sin saber a quién.',
            pasos: [
              { quien: 'el', mov: 'saludar', mira: 'otro', cara: 'feliz', dice: '¡Buenas! ¿Es amigo tuyo?', dura: 2.3 },
            ],
            efectos: { sospecha: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-platicar',
    nombre: 'Platicar un rato',
    detalle: 'Te paras a conversar. Mientras más dura, más se nota.',
    tipo: 'Positivas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', cara: 'feliz', dice: 'Cuéntame algo que no le hayas contado a nadie.', dura: 3.6 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-platicar-otro-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Lo piensa mucho y escoge el peor.',
            pasos: [
              { quien: 'otro', mov: 'bajar-mirada', cara: 'pena', dice: 'Una vez saludé a un maniquí. Dos veces, en realidad.', dura: 3.9 },
              { quien: 'ella', mov: 'reir', cara: 'feliz', dura: 2 },
            ],
            efectos: { interes: 6 },
          },
          {
            id: 'ac-platicar-otro-r2',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Es incapaz de guardar un secreto. Ni siquiera los suyos.',
            pasos: [
              { quien: 'otro', mov: 'reir', cara: 'feliz', dice: 'Yo cuento todo. Por eso ya nadie me cuenta nada.', dura: 3.7 },
            ],
            efectos: { interes: 4 },
          },
          {
            id: 'ac-platicar-otro-r3',
            cuando: 'Si siente culpa',
            si: { rasgo: 'culpa' },
            texto: 'Empieza riéndose y acaba mirando el piso.',
            pasos: [
              { quien: 'otro', mov: 'suspirar', cara: 'pena', dice: 'Que cada vez que te veo, luego le invito algo a {n}.', dura: 3.9 },
            ],
            efectos: { interes: 3 },
          },
          {
            id: 'ac-platicar-otro-r4',
            cuando: 'Si le gustas',
            texto: 'Lo dice como broma. No es broma.',
            pasos: [
              { quien: 'otro', cara: 'enamorado', dice: 'Que esta calle no me queda de paso.', dura: 2.9 },
            ],
            efectos: { interes: 6 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-platicar-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: '{n} mira el reloj, los mira a ustedes y vuelve a mirar el reloj.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'duda', dice: 'Llevan mucho rato. ¿De qué tanto hablan?', dura: 3.2 },
            ],
            efectos: { sospecha: 6 },
          },
          {
            id: 'ac-platicar-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: 'A {n} le gusta que tengas con quién hablar.',
            pasos: [
              { quien: 'el', mov: 'asentir', cara: 'feliz', dice: 'Tú platica, amor. Yo te espero.', dura: 2.7 },
            ],
            efectos: { tierno: 3 },
          },
        ],
      },
      {
        quien: 'vecina',
        casos: [
          {
            id: 'ac-platicar-vecina-r1',
            cuando: 'Si ya es de noche',
            si: { desde: 1200 },
            texto: 'La vecina sale a tirar la basura. No trae basura.',
            pasos: [
              { quien: 'vecina', mira: 'ella', cara: 'duda', dice: 'Qué plática tan larga, ¿no?', dura: 2.5 },
            ],
            efectos: { sospecha: 4, rumor: true },
          },
          {
            id: 'ac-platicar-vecina-r2',
            cuando: 'Si todavía es de día',
            texto: 'La vecina barre el mismo pedacito hasta que se callan.',
            pasos: [
              { quien: 'vecina', mov: 'barrer', mira: 'ella', cara: 'duda', dura: 3 },
            ],
            efectos: { sospecha: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-caminar-juntos',
    nombre: 'Caminar juntos',
    detalle: 'Una vuelta al parque, sin prisa y a la vista de todos.',
    tipo: 'Positivas',
    con: 'cualquiera',
    lugares: ['parque'],
    pasos: [
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', cara: 'feliz', dice: 'Acompáñame a dar la vuelta.', dura: 2.5 },
      { quien: 'ella', ir: 'parque.banca' },
      { quien: 'otro', ir: 'ella', alMismoTiempo: true },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-caminar-juntos-otro-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Va cuidando sus pasos, los tuyos y las palabras.',
            pasos: [
              { quien: 'otro', cara: 'pena', dice: '¿Voy muy rápido? ¿Muy lento? Tú dime.', dura: 3.1 },
            ],
            efectos: { interes: 5 },
          },
          {
            id: 'ac-caminar-juntos-otro-r2',
            cuando: 'Si es miedoso',
            si: { rasgo: 'miedo' },
            texto: 'Caminan juntos, técnicamente.',
            pasos: [
              { quien: 'otro', mov: 'mirar-alrededor', cara: 'miedo', dice: 'Yo voy dos metros atrás, por si acaso.', dura: 3.1 },
            ],
            efectos: { interes: 3 },
          },
          {
            id: 'ac-caminar-juntos-otro-r3',
            cuando: 'Si va contento',
            texto: 'Encuentra un pretexto para la segunda vuelta.',
            pasos: [
              { quien: 'otro', cara: 'feliz', dice: '¿Otra vuelta? Digo, por salud.', dura: 2.7 },
              { quien: 'ella', mov: 'reir', cara: 'feliz', dura: 2 },
            ],
            efectos: { interes: 7 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-caminar-juntos-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'No le molesta el parque. Le molesta la invitación.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'triste', dice: 'Conmigo siempre estás cansada para caminar.', dura: 3.4 },
            ],
            efectos: { sospecha: 8, quiebre: 2 },
          },
          {
            id: 'ac-caminar-juntos-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} los alcanza y se suma al paseo.',
            pasos: [
              { quien: 'el', ir: 'ella', corre: true },
              { quien: 'el', cara: 'feliz', dice: '¡Espérenme! Yo también voy.', dura: 2.5 },
            ],
            efectos: { tierno: 4, sospecha: 1 },
          },
        ],
      },
      {
        quien: 'vecino',
        casos: [
          {
            id: 'ac-caminar-juntos-vecino-r1',
            cuando: 'Si alguien los ve pasar',
            texto: 'El vecino los ve pasar dos veces y se acuerda de las dos.',
            pasos: [
              { quien: 'vecino', mov: 'saludar-discreta', mira: 'ella', cara: 'duda' },
            ],
            efectos: { sospecha: 3, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-tomar-brazo',
    nombre: 'Tomarlo del brazo',
    detalle: 'Un gesto antiguo que se puede explicar. Hasta cierto punto.',
    tipo: 'Positivas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', mov: 'tomar-del-brazo', mira: 'otro', cara: 'feliz', dice: 'Préstame el brazo, que el piso está horrible.', dura: 3.5 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-tomar-brazo-otro-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Se queda tieso, para que no se te vaya a caer el brazo.',
            pasos: [
              { quien: 'otro', cara: 'pena', dice: 'Claro. Es tuyo. El brazo, digo.', dura: 2.7 },
            ],
            efectos: { interes: 7 },
          },
          {
            id: 'ac-tomar-brazo-otro-r2',
            cuando: 'Si siente culpa',
            si: { rasgo: 'culpa' },
            texto: 'Aguanta seis pasos.',
            pasos: [
              { quien: 'otro', mov: 'suspirar', cara: 'pena', dice: 'Así no. Me acuerdo de {n}.', dura: 2.4 },
              { quien: 'otro', mov: 'apartarse', mira: 'ella' },
            ],
            efectos: { interes: -2 },
          },
          {
            id: 'ac-tomar-brazo-otro-r3',
            cuando: 'Si le gusta',
            texto: 'Se endereza y camina como en desfile.',
            pasos: [
              { quien: 'otro', cara: 'enamorado', dice: 'Ojalá nunca arreglen esta calle.', dura: 2.8 },
            ],
            efectos: { interes: 7 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-tomar-brazo-el-r1',
            cuando: 'Si tu novio te ve y ya está furioso',
            si: { teVe: true, etapaMin: 3 },
            texto: '{n} cruza la calle sin fijarse.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'reclamar', cara: 'enojo', dice: '¿Ahora te lleva del brazo?', dura: 2.4 },
            ],
            efectos: { sospecha: 9, rabia: 9 },
          },
          {
            id: 'ac-tomar-brazo-el-r2',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 1 },
            texto: 'No dice nada del otro. Habla de ustedes.',
            pasos: [
              { quien: 'el', mov: 'bajar-mirada', cara: 'triste', dice: 'Conmigo ya no te agarras así.', dura: 2.6 },
            ],
            efectos: { sospecha: 7, quiebre: 2 },
          },
          {
            id: 'ac-tomar-brazo-el-r3',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: 'A {n} le da risa. Te conoce los tobillos.',
            pasos: [
              { quien: 'el', mov: 'reir', cara: 'feliz', dice: 'Agárrala bien, que se cae hasta en lo plano.', dura: 3.4 },
            ],
            efectos: { sospecha: 2, tierno: 2 },
          },
        ],
      },
      {
        quien: 'vecina',
        casos: [
          {
            id: 'ac-tomar-brazo-vecina-r1',
            cuando: 'Si la vecina se asoma',
            texto: 'La vecina se fija en cuál brazo, para contarlo bien.',
            pasos: [
              { quien: 'vecina', mov: 'taparse-boca', mira: 'ella', cara: 'sorpresa' },
            ],
            efectos: { sospecha: 3, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-abrazar',
    nombre: 'Abrazar',
    detalle: 'Corto es saludo. Largo ya es otra cosa.',
    tipo: 'Positivas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', mov: 'abrazar', mira: 'otro', cara: 'feliz' },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-abrazar-otro-r1',
            cuando: 'Si es tu ex',
            si: { rol: 'ex' },
            texto: 'Los dos se acuerdan de cómo iba. Ninguno lo dice.',
            pasos: [
              { quien: 'otro', mov: 'suspirar', cara: 'triste', dice: 'Todavía abrazas igual.', dura: 2.2 },
            ],
            efectos: { interes: 7 },
          },
          {
            id: 'ac-abrazar-otro-r2',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'No sabe qué hacer con las manos.',
            pasos: [
              { quien: 'otro', mov: 'nerviosa', cara: 'pena', dice: 'Hueles a… jabón. Perdón. No sé por qué lo dije.', dura: 3.6 },
            ],
            efectos: { interes: 8 },
          },
          {
            id: 'ac-abrazar-otro-r3',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Busca un motivo. Solo se le ocurre uno.',
            pasos: [
              { quien: 'otro', mov: 'reir', cara: 'feliz', dice: '¿Y eso? ¿Hoy cumples años?', dura: 2.4 },
            ],
            efectos: { interes: 5 },
          },
          {
            id: 'ac-abrazar-otro-r4',
            cuando: 'Si le gustas',
            texto: 'Es el último en soltar.',
            pasos: [
              { quien: 'otro', cara: 'enamorado', dice: 'Tantito más.', dura: 1.8 },
            ],
            efectos: { interes: 8 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-abrazar-el-r1',
            cuando: 'Si tu novio te ve y ya está furioso',
            si: { teVe: true, etapaMin: 3 },
            texto: 'Medio barrio voltea.',
            pasos: [
              { quien: 'el', mov: 'gritar', cara: 'furia', dice: '¡Oigan! ¡Ya estuvo!', dura: 2.1 },
              { quien: 'otro', mov: 'apartarse', mira: 'ella', cara: 'miedo' },
            ],
            efectos: { sospecha: 11, rabia: 12 },
          },
          {
            id: 'ac-abrazar-el-r2',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 1 },
            texto: '{n} estaba contando.',
            pasos: [
              { quien: 'el', cara: 'triste', dice: 'A mí me sueltas más rápido.', dura: 2.5 },
            ],
            efectos: { sospecha: 9, quiebre: 2 },
          },
          {
            id: 'ac-abrazar-el-r3',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} abre los brazos y corre hacia ustedes.',
            pasos: [
              { quien: 'el', ir: 'ella', corre: true },
              { quien: 'el', mov: 'abrazar', mira: 'ella', cara: 'feliz', dice: '¡Abrazo de grupo!', dura: 1.9 },
              { quien: 'otro', cara: 'pena', dura: 1.2 },
            ],
            efectos: { tierno: 4, sospecha: 2 },
          },
        ],
      },
      {
        quien: 'vecina',
        casos: [
          {
            id: 'ac-abrazar-vecina-r1',
            cuando: 'Si ya es de noche',
            si: { desde: 1200 },
            texto: 'La luz de la vecina se apaga para ver mejor hacia afuera.',
            pasos: [
              { quien: 'vecina', mov: 'llamar', cara: 'sorpresa', dice: 'Asómese a su ventana. Ahorita. Ya.', dura: 2.9 },
            ],
            efectos: { sospecha: 6, rumor: true },
          },
          {
            id: 'ac-abrazar-vecina-r2',
            cuando: 'Si todavía es de día',
            texto: 'La vecina tose bajito, para que sepas que está ahí.',
            pasos: [
              { quien: 'vecina', mov: 'cruzar-brazos', mira: 'ella', cara: 'duda', dura: 2 },
            ],
            efectos: { sospecha: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-beso-mejilla',
    nombre: 'Despedirte con beso en la mejilla',
    detalle: 'Todo el mundo lo hace. Casi nadie se tarda tanto.',
    tipo: 'Positivas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', mov: 'beso-mejilla', mira: 'otro' },
      { quien: 'ella', mov: 'saludar', cara: 'feliz', dice: 'Me voy. Pórtate bien.', dura: 2.2 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-beso-mejilla-otro-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Contesta una cosa por otra.',
            pasos: [
              { quien: 'otro', mov: 'saludar-discreta', cara: 'pena', dice: 'Igualmente. Provecho. Adiós.', dura: 2.6 },
            ],
            efectos: { interes: 5 },
          },
          {
            id: 'ac-beso-mejilla-otro-r2',
            cuando: 'Si es miedoso',
            si: { rasgo: 'miedo' },
            texto: 'Le habla a la calle vacía.',
            pasos: [
              { quien: 'otro', mov: 'mirar-alrededor', cara: 'miedo', dice: 'Fue en la mejilla. Que conste.', dura: 2.7 },
            ],
            efectos: { interes: 3 },
          },
          {
            id: 'ac-beso-mejilla-otro-r3',
            cuando: 'Si le gusta',
            texto: 'Se señala el otro cachete.',
            pasos: [
              { quien: 'otro', mov: 'reir', cara: 'feliz', dice: 'Te faltó este lado.', dura: 2.1 },
            ],
            efectos: { interes: 6 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-beso-mejilla-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: '{n} se queda mirando la mejilla del otro.',
            pasos: [
              { quien: 'el', cara: 'duda', dice: 'Ese beso tardó.', dura: 1.8 },
            ],
            efectos: { sospecha: 7 },
          },
          {
            id: 'ac-beso-mejilla-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} pone la mejilla también.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'feliz', dice: '¿Y el mío?', dura: 1.8 },
            ],
            efectos: { tierno: 4 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-regalar',
    nombre: 'Regalarle algo',
    detalle: 'Un detalle pequeño. Los detalles se guardan, y se encuentran.',
    tipo: 'Positivas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', mov: 'dar-objeto', mira: 'otro', cara: 'feliz', dice: 'Lo vi y me acordé de ti. No es nada.', dura: 3 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-regalar-otro-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Lo agarra con las dos manos.',
            pasos: [
              { quien: 'otro', cara: 'pena', dice: 'Gracias. ¿Lo abro o lo guardo? Lo guardo.', dura: 3.3 },
            ],
            efectos: { interes: 9 },
          },
          {
            id: 'ac-regalar-otro-r2',
            cuando: 'Si siente culpa',
            si: { rasgo: 'culpa' },
            texto: 'Le gustó mucho. Por eso se preocupa.',
            pasos: [
              { quien: 'otro', mov: 'suspirar', cara: 'pena', dice: '¿Y dónde lo escondo? {n} me ayuda a limpiar.', dura: 3.4 },
            ],
            efectos: { interes: 5, sospecha: 2 },
          },
          {
            id: 'ac-regalar-otro-r3',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Se lo va a enseñar a todo el mundo.',
            pasos: [
              { quien: 'otro', mov: 'aplaudir', cara: 'feliz', dice: '¡Un llavero! ¡Lo voy a subir!', dura: 2.6 },
            ],
            efectos: { interes: 7, sospecha: 4 },
          },
          {
            id: 'ac-regalar-otro-r4',
            cuando: 'Si le gustas',
            texto: 'No mira el regalo. Te mira a ti.',
            pasos: [
              { quien: 'otro', cara: 'enamorado', dice: 'O sea que sí te acuerdas de mí.', dura: 2.7 },
            ],
            efectos: { interes: 9 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-regalar-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: '{n} hace memoria de su último regalo.',
            pasos: [
              { quien: 'el', mov: 'bajar-mirada', cara: 'triste', dice: '¿Y a mí cuándo me toca?', dura: 2.3 },
            ],
            efectos: { sospecha: 7, quiebre: 3 },
          },
          {
            id: 'ac-regalar-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: 'A {n} le parece que eres la más buena del mundo.',
            pasos: [
              { quien: 'el', cara: 'feliz', dice: 'Siempre piensas en todos. Por eso te quiero.', dura: 3.4 },
            ],
            efectos: { tierno: 4, sospecha: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-telefono',
    nombre: 'Hablar por teléfono',
    detalle: 'Caminas de un lado a otro y contestas con pocas palabras.',
    tipo: 'Neutras',
    con: 'sola',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', mov: 'llamar', cara: 'feliz', dice: 'No, ahorita no puedo. No, tampoco eso.', dura: 4 },
      { quien: 'ella', mov: 'reir', dura: 2 },
    ],
    reacciones: [
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-telefono-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Llega justo cuando cuelgas. Siempre llega cuando cuelgas.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'cruzar-brazos', cara: 'duda', dice: 'No cuelgues por mí. ¿Quién era?', dura: 2.7 },
            ],
            efectos: { sospecha: 8, rabia: 3 },
          },
          {
            id: 'ac-telefono-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} te hace señas desde lejos.',
            pasos: [
              { quien: 'el', mov: 'saludar', cara: 'feliz', dice: '¡Salúdame a tu mamá!', dura: 2.1 },
              { quien: 'ella', cara: 'pena', dura: 1.2 },
            ],
            efectos: { sospecha: 1 },
          },
        ],
      },
      {
        quien: 'vecina',
        casos: [
          {
            id: 'ac-telefono-vecina-r1',
            cuando: 'Si la vecina está afuera',
            texto: 'La vecina cierra la llave del agua para oír mejor.',
            pasos: [
              { quien: 'vecina', mira: 'ella', cara: 'duda', dura: 2 },
              { quien: 'vecina', mov: 'regar', dura: 2 },
            ],
            efectos: { sospecha: 3, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-mensaje',
    nombre: 'Mandar un mensaje',
    detalle: 'Dos pulgares y una sonrisa que no puedes controlar.',
    tipo: 'Neutras',
    con: 'sola',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', mov: 'escribir', cara: 'normal', dura: 3 },
      { quien: 'ella', mov: 'ver-telefono', cara: 'feliz', dura: 2 },
    ],
    reacciones: [
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-mensaje-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: '{n} saca su teléfono. Ahí no llegó nada.',
            pasos: [
              { quien: 'el', mov: 'ver-telefono', cara: 'triste', dice: 'Estás en línea. A mí no me has contestado.', dura: 3.3 },
            ],
            efectos: { sospecha: 7, quiebre: 1 },
          },
          {
            id: 'ac-mensaje-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} revisa el suyo, por si acaso.',
            pasos: [
              { quien: 'el', mov: 'ver-telefono', cara: 'feliz', dice: '¿Es para mí? Creo que me vibró.', dura: 2.7 },
            ],
            efectos: { sospecha: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-foto',
    nombre: 'Tomarse una foto',
    detalle: 'Un recuerdo bonito y una prueba, todo en uno.',
    tipo: 'Neutras',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', mov: 'tomar-foto', cara: 'feliz', dice: 'Júntate. Más. Que quepa tu frente.', dura: 2.9 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-foto-otro-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Quiere que la borres y quiere verla.',
            pasos: [
              { quien: 'otro', mov: 'bajar-mirada', cara: 'pena', dice: 'No la subas. ¿Salí bien? No la subas.', dura: 3.1 },
            ],
            efectos: { interes: 5 },
          },
          {
            id: 'ac-foto-otro-r2',
            cuando: 'Si es miedoso',
            si: { rasgo: 'miedo' },
            texto: 'Sales tú con una nuca.',
            pasos: [
              { quien: 'otro', mov: 'dar-la-espalda', cara: 'miedo', dice: 'De espaldas también cuenta.', dura: 2.5 },
            ],
            efectos: { interes: 1 },
          },
          {
            id: 'ac-foto-otro-r3',
            cuando: 'Si le gusta',
            texto: 'Hace la misma cara en las cinco fotos.',
            pasos: [
              { quien: 'otro', mov: 'reir', cara: 'feliz', dice: 'Mándamela. La borro y me la mandas otra vez.', dura: 3.4 },
            ],
            efectos: { interes: 6, sospecha: 1 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-foto-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: '{n} se fija en una sola cosa.',
            pasos: [
              { quien: 'el', cara: 'triste', dice: 'Esa sonrisa no te la conocía.', dura: 2.6 },
            ],
            efectos: { sospecha: 9, quiebre: 2 },
          },
          {
            id: 'ac-foto-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} pide el teléfono y se hace para atrás.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'tomar-foto', cara: 'feliz', dice: 'Yo se las tomo, que de cerca salen cabezones.', dura: 3.5 },
            ],
            efectos: { sospecha: 1, tierno: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-banca',
    nombre: 'Sentarte en la banca',
    detalle: 'Un rato sin mentirle a nadie. Se siente raro.',
    tipo: 'Neutras',
    con: 'sola',
    lugares: ['parque'],
    pasos: [
      { quien: 'ella', ir: 'parque.banca' },
      { quien: 'ella', mov: 'sentarse' },
      { quien: 'ella', cara: 'normal', dura: 2 },
    ],
    reacciones: [
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-banca-el-r1',
            cuando: 'Si tu novio te ve y está triste',
            si: { teVe: true, etapaMin: 4 },
            texto: 'Se sienta en la otra orilla. Ninguno habla, y no hace falta.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'sentarse', cara: 'triste', dice: '¿Puedo? No tienes que decir nada.', dura: 2.8 },
            ],
            efectos: { tierno: 7, quiebre: -4 },
          },
          {
            id: 'ac-banca-el-r2',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Mira la banca vacía junto a ti y busca a alguien.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'duda', dice: '¿Esperas a alguien?', dura: 2.1 },
            ],
            efectos: { sospecha: 3 },
          },
          {
            id: 'ac-banca-el-r3',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: 'Se sienta pegadito, aunque sobra banca.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'sentarse', cara: 'feliz', dice: 'Hazme un lado, guapa.', dura: 2.2 },
            ],
            efectos: { tierno: 5, confianza: 3 },
          },
        ],
      },
      {
        quien: 'vecino',
        casos: [
          {
            id: 'ac-banca-vecino-r1',
            cuando: 'Si pasa el vecino',
            texto: 'El vecino te ve sola y se alegra por alguien. No sabes por quién.',
            pasos: [
              { quien: 'vecino', mov: 'saludar', mira: 'ella', cara: 'feliz', dice: 'Bonita tarde para no hacer nada.', dura: 2.8 },
            ],
            efectos: { sospecha: -1 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-favor',
    nombre: 'Pedirle que te cubra',
    detalle: 'Si alguien pregunta, estabas con él. No le dices quién va a preguntar.',
    tipo: 'Neutras',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', mov: 'suplicar', cara: 'pena', dice: 'Si alguien pregunta, ayer estuve contigo. ¿Sí?', dura: 3.6 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-favor-otro-r1',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Revisa su memoria con toda honestidad.',
            pasos: [
              { quien: 'otro', cara: 'duda', dice: '¿Ayer? Pero si yo ayer fui al dentista.', dura: 3.2 },
              { quien: 'ella', mov: 'suspirar', cara: 'pena' },
            ],
            efectos: { sospecha: 2, interes: 1 },
          },
          {
            id: 'ac-favor-otro-r2',
            cuando: 'Si siente culpa',
            si: { rasgo: 'culpa' },
            texto: 'Puede con los demás. Con uno no.',
            pasos: [
              { quien: 'otro', mov: 'negar', cara: 'pena', dice: 'Si pregunta {n}, se me va a notar.', dura: 2.9 },
            ],
            efectos: { sospecha: 3, interes: -1 },
          },
          {
            id: 'ac-favor-otro-r3',
            cuando: 'Si es miedoso',
            si: { rasgo: 'miedo' },
            texto: 'Acepta, pero quiere el informe completo.',
            pasos: [
              { quien: 'otro', mov: 'nerviosa', cara: 'miedo', dice: '¿Quién va a preguntar? ¿Cuántos son?', dura: 3 },
              { quien: 'otro', mov: 'asentir' },
            ],
            efectos: { sospecha: -1, interes: 1 },
          },
          {
            id: 'ac-favor-otro-r4',
            cuando: 'Si sabe mentir',
            texto: 'Se nota que no es su primera vez.',
            pasos: [
              { quien: 'otro', mov: 'asentir', cara: 'normal', dice: 'Fuimos al cine. Tú escogiste y estuvo malísima.', dura: 3.6 },
            ],
            efectos: { sospecha: -4, interes: 3 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-favor-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'No oyó el favor. Vio la cara con que lo pediste.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'duda', dice: '¿Qué le pides a él que a mí no?', dura: 2.7 },
            ],
            efectos: { sospecha: 8, confianza: -3 },
          },
          {
            id: 'ac-favor-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} se ofrece antes de saber para qué.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'feliz', dice: '¿Qué necesitas, amor? Yo voy.', dura: 2.6 },
            ],
            efectos: { tierno: 4, sospecha: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-tocar-vecina',
    nombre: 'Tocar en casa de la vecina',
    detalle: 'Llevas una taza vacía. Vas por azúcar y por información.',
    tipo: 'Neutras',
    con: 'sola',
    lugares: ['vecina'],
    pasos: [
      { quien: 'ella', ir: 'vecina.puerta' },
      { quien: 'ella', mov: 'tocar-puerta' },
      { quien: 'ella', cara: 'feliz', dice: 'Vecina, ¿me regala tantita azúcar?', dura: 2.9 },
    ],
    reacciones: [
      {
        quien: 'vecina',
        casos: [
          {
            id: 'ac-tocar-vecina-vecina-r1',
            cuando: 'Si le regalaste las flores',
            si: { yaPaso: 'ba-flores-vecina' },
            texto: 'Desde el ramo, en esta puerta mandas tú.',
            pasos: [
              { quien: 'vecina', aparece: 'vecina.puerta', mov: 'abrir-puerta', cara: 'feliz' },
              { quien: 'vecina', ir: 'ella' },
              { quien: 'vecina', mov: 'dar-objeto', mira: 'ella', dice: 'Para usted, el kilo entero.', dura: 2.5 },
            ],
            efectos: { sospecha: -4 },
          },
          {
            id: 'ac-tocar-vecina-vecina-r2',
            cuando: 'Si ya es muy noche',
            si: { desde: 1290 },
            texto: 'Abre en bata y con los ojos muy despiertos.',
            pasos: [
              { quien: 'vecina', aparece: 'vecina.puerta', mov: 'abrir-puerta', cara: 'duda' },
              { quien: 'vecina', mov: 'cruzar-brazos', dice: '¿Azúcar? ¿A esta hora?', dura: 2.2 },
            ],
            efectos: { sospecha: 3, rumor: true },
          },
          {
            id: 'ac-tocar-vecina-vecina-r3',
            cuando: 'Si en tu casa ya se oyen pleitos',
            si: { etapaMin: 3 },
            texto: 'No te da azúcar. Te pone una silla.',
            pasos: [
              { quien: 'vecina', aparece: 'vecina.puerta', mov: 'abrir-puerta', cara: 'pena' },
              { quien: 'vecina', ir: 'ella' },
              { quien: 'vecina', mov: 'consolar', mira: 'ella', dice: 'Pase, mija. Le hago un té y no le pregunto nada.', dura: 3.7 },
            ],
            efectos: { sospecha: -2, tierno: 1 },
          },
          {
            id: 'ac-tocar-vecina-vecina-r4',
            cuando: 'Si es un día cualquiera',
            texto: 'En esta puerta nada es gratis.',
            pasos: [
              { quien: 'vecina', aparece: 'vecina.puerta', mov: 'abrir-puerta', cara: 'feliz' },
              { quien: 'vecina', mov: 'reir', dice: 'Se la cambio por una novedad.', dura: 2.6 },
            ],
            efectos: { sospecha: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-comprar',
    nombre: 'Comprar mentas en la tienda',
    detalle: 'Las más fuertes. El tendero ya no pregunta, pero cuenta.',
    tipo: 'Neutras',
    con: 'sola',
    lugares: ['tienda'],
    pasos: [
      { quien: 'ella', ir: 'tienda.banqueta' },
      { quien: 'ella', cara: 'normal', dice: 'Unas mentas, por favor. Las más fuertes.', dura: 3.2 },
    ],
    reacciones: [
      {
        quien: 'tendero',
        casos: [
          {
            id: 'ac-comprar-tendero-r1',
            cuando: 'Si ya le pediste que no hable',
            si: { yaPaso: 'ba-tendero-callar' },
            texto: 'Aprendió la lección. Demasiado bien.',
            pasos: [
              { quien: 'tendero', aparece: 'tienda.puerta', mov: 'mandar-callar', cara: 'pena', dice: 'Yo no la vi. Ni a usted ni a las mentas.', dura: 3.2 },
              { quien: 'tendero', ir: 'ella' },
              { quien: 'tendero', mov: 'dar-objeto', mira: 'ella' },
            ],
            efectos: { sospecha: -1 },
          },
          {
            id: 'ac-comprar-tendero-r2',
            cuando: 'Si ya es tarde',
            si: { desde: 1260 },
            texto: 'Te cobra sin levantar la vista del reloj.',
            pasos: [
              { quien: 'tendero', aparece: 'tienda.puerta', ir: 'ella' },
              { quien: 'tendero', mov: 'dar-objeto', mira: 'ella' },
              { quien: 'tendero', cara: 'duda', dice: '¿Noche larga, vecina?', dura: 2.2 },
            ],
            efectos: { sospecha: 2 },
          },
          {
            id: 'ac-comprar-tendero-r3',
            cuando: 'Si es un día cualquiera',
            texto: 'Lleva la cuenta mejor que tú.',
            pasos: [
              { quien: 'tendero', aparece: 'tienda.puerta', ir: 'ella' },
              { quien: 'tendero', mov: 'dar-objeto', mira: 'ella', cara: 'feliz' },
              { quien: 'tendero', cara: 'feliz', dice: 'Ya van tres cajas esta semana. ¿Es tos?', dura: 3.2 },
            ],
            efectos: { sospecha: 1 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-comprar-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: '{n} mira la cajita y luego tu boca.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'duda', dice: '¿Y para quién tanta menta?', dura: 2.4 },
            ],
            efectos: { sospecha: 6 },
          },
          {
            id: 'ac-comprar-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} aprovecha que traes monedas.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'feliz', dice: '¿Me compras un chocolate? Ándale.', dura: 2.8 },
            ],
            efectos: { tierno: 4 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-beso-escondidas',
    nombre: 'Un beso rápido a escondidas',
    detalle: 'Dos segundos. Primero miras a los lados, y nunca miras bien.',
    tipo: 'Negativas',
    con: 'cualquiera',
    lugares: ['callejon', 'parque', 'hotel', 'gym'],
    pasos: [
      { quien: 'ella', mov: 'mirar-alrededor', dura: 2 },
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', mov: 'beso', mira: 'otro', cara: 'enamorado' },
      { quien: 'ella', mov: 'mandar-callar', mira: 'otro', cara: 'feliz', dice: 'Esto no pasó.', dura: 1.8 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-beso-escondidas-otro-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Se queda parado donde lo dejaste.',
            pasos: [
              { quien: 'otro', cara: 'sorpresa', dice: '¿Y puede volver a no pasar?', dura: 2.5 },
            ],
            efectos: { interes: 12 },
          },
          {
            id: 'ac-beso-escondidas-otro-r2',
            cuando: 'Si siente culpa',
            si: { rasgo: 'culpa' },
            texto: 'Cambia de opinión tres veces en una frase.',
            pasos: [
              { quien: 'otro', mov: 'nerviosa', cara: 'pena', dice: 'No. Sí. No. ¿Con qué cara lo saludo mañana?', dura: 3.4 },
            ],
            efectos: { interes: 8 },
          },
          {
            id: 'ac-beso-escondidas-otro-r3',
            cuando: 'Si es miedoso',
            si: { rasgo: 'miedo' },
            texto: 'Le gustó. Lo sabrá cuando se le pase el susto.',
            pasos: [
              { quien: 'otro', mov: 'mirar-alrededor', cara: 'miedo', dice: 'Alguien tosió. ¿Tú tosiste?', dura: 2.5 },
            ],
            efectos: { interes: 7 },
          },
          {
            id: 'ac-beso-escondidas-otro-r4',
            cuando: 'Si le encanta el juego',
            texto: 'Contesta serio, como quien firma un recibo.',
            pasos: [
              { quien: 'otro', mov: 'asentir', cara: 'enamorado', dice: 'Yo ni estuve aquí. Mañana tampoco voy a estar.', dura: 3.6 },
            ],
            efectos: { interes: 12 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-beso-escondidas-el-r1',
            cuando: 'Si tu novio te ve y está triste',
            si: { teVe: true, etapaMin: 4 },
            texto: 'No grita. Ojalá gritara.',
            pasos: [
              { quien: 'el', mov: 'llorar', cara: 'llanto', dice: 'Yo ya sabía. Nada más no lo había visto.', dura: 3.2 },
              { quien: 'el', mov: 'dar-la-espalda' },
              { quien: 'el', mov: 'irse-enojado', cara: 'llanto', desaparece: true },
            ],
            efectos: { sospecha: 25, quiebre: 18, confianza: -20 },
          },
          {
            id: 'ac-beso-escondidas-el-r2',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Se acabaron las preguntas. Ahora tiene una respuesta.',
            pasos: [
              { quien: 'el', mov: 'gritar', cara: 'furia', dice: '¡Te estoy viendo!', dura: 1.9 },
              { quien: 'otro', mov: 'apartarse', mira: 'ella', cara: 'miedo' },
              { quien: 'el', mov: 'reclamar', cara: 'furia', dice: '¡Meses diciéndome que estoy loco!', dura: 2.8 },
            ],
            efectos: { sospecha: 28, rabia: 22, confianza: -22 },
          },
          {
            id: 'ac-beso-escondidas-el-r3',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: 'Hasta hace un segundo, {n} venía a darte una sorpresa.',
            pasos: [
              { quien: 'el', mov: 'sorpresa', cara: 'sorpresa' },
              { quien: 'el', cara: 'triste', dice: 'Amor… ¿quién es él?', dura: 2.1 },
              { quien: 'ella', mov: 'taparse-boca', cara: 'miedo' },
            ],
            efectos: { sospecha: 30, confianza: -25, quiebre: 8 },
          },
        ],
      },
      {
        quien: 'vecina',
        casos: [
          {
            id: 'ac-beso-escondidas-vecina-r1',
            cuando: 'Si alguien se asoma',
            texto: 'Se oye una regadera caer al piso.',
            pasos: [
              { quien: 'vecina', mov: 'taparse-boca', cara: 'sorpresa' },
              { quien: 'vecina', mov: 'llamar', dice: 'Siéntese, comadre. ¿Ya está sentada?', dura: 3 },
            ],
            efectos: { sospecha: 9, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-esconderse',
    nombre: 'Esconderte',
    detalle: 'Te agachas y no respiras. A tu edad.',
    tipo: 'Negativas',
    con: 'sola',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', mov: 'mirar-alrededor', cara: 'miedo', dura: 2 },
      { quien: 'ella', mov: 'esconderse', cara: 'miedo', dura: 4 },
    ],
    reacciones: [
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-esconderse-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Lo peor no es que te encuentre. Es cómo lo pregunta.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'triste', dice: '¿Te estás escondiendo de mí?', dura: 2.6 },
              { quien: 'ella', cara: 'pena', dura: 1.2 },
            ],
            efectos: { sospecha: 11, confianza: -5 },
          },
          {
            id: 'ac-esconderse-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} cree que es un juego. Lo dejas creerlo.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'reir', cara: 'feliz', dice: '¡Te encontré! Ahora me toca a mí.', dura: 2.8 },
            ],
            efectos: { sospecha: 3, tierno: 3 },
          },
        ],
      },
      {
        quien: 'vecino',
        casos: [
          {
            id: 'ac-esconderse-vecino-r1',
            cuando: 'Si pasa el vecino',
            texto: 'El vecino se agacha junto a ti, muy servicial.',
            pasos: [
              { quien: 'vecino', ir: 'ella' },
              { quien: 'vecino', cara: 'duda', dice: '¿Se le perdió algo? ¿Le ayudo a buscar?', dura: 3.2 },
            ],
            efectos: { sospecha: 3, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-reclamar',
    nombre: 'Reclamarle en plena calle',
    detalle: 'Se te olvida que hay ventanas.',
    tipo: 'Negativas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', mov: 'reclamar', cara: 'enojo', dice: '¡Dos días sin escribirme! ¿Qué soy, un recibo?', dura: 3.6 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-reclamar-otro-r1',
            cuando: 'Si es tu ex',
            si: { rol: 'ex' },
            texto: 'Tiene un punto, y lo sabe.',
            pasos: [
              { quien: 'otro', mov: 'cruzar-brazos', cara: 'duda', dice: 'Oye, a mí ya no me toca que me reclames.', dura: 3.2 },
            ],
            efectos: { interes: -3 },
          },
          {
            id: 'ac-reclamar-otro-r2',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Saca el teléfono y te lo enseña, rojo.',
            pasos: [
              { quien: 'otro', mov: 'ver-telefono', cara: 'pena', dice: 'Sí te escribí. No lo mandé. Son once borradores.', dura: 3.7 },
            ],
            efectos: { interes: 5 },
          },
          {
            id: 'ac-reclamar-otro-r3',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Estaba seguro de haber cumplido.',
            pasos: [
              { quien: 'otro', cara: 'duda', dice: '¿No te llegó mi gatito que dice buenos días?', dura: 3.4 },
            ],
            efectos: { interes: 1 },
          },
          {
            id: 'ac-reclamar-otro-r4',
            cuando: 'Si quiere que bajes la voz',
            texto: 'Te da la razón rapidísimo, para que se acabe.',
            pasos: [
              { quien: 'otro', mov: 'disculparse', cara: 'pena', dice: 'Tienes razón. Perdón. Pero aquí no, que nos oyen.', dura: 3.7 },
            ],
            efectos: { interes: -2 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-reclamar-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Ese tono {n} lo conoce. Es el que usas con él.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'enojo', dice: '¿Y tú por qué le reclamas como si fuera tu novio?', dura: 3.7 },
            ],
            efectos: { sospecha: 14, rabia: 6 },
          },
          {
            id: 'ac-reclamar-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} saca la cartera, dispuesto a ayudar.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'duda', dice: '¿Qué pasó? ¿Te debe dinero?', dura: 2.5 },
            ],
            efectos: { sospecha: 5 },
          },
        ],
      },
      {
        quien: 'vecina',
        casos: [
          {
            id: 'ac-reclamar-vecina-r1',
            cuando: 'Si la vecina oye',
            texto: 'La vecina le baja a su novela. La de afuera está mejor.',
            pasos: [
              { quien: 'vecina', mov: 'recargarse', mira: 'ella', cara: 'feliz', dura: 3 },
            ],
            efectos: { sospecha: 5, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-ignorar',
    nombre: 'Pasar de largo',
    detalle: 'Te saluda y tú miras el teléfono apagado.',
    tipo: 'Negativas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', mov: 'dar-la-espalda' },
      { quien: 'ella', mov: 'ver-telefono', cara: 'normal', dura: 2 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-ignorar-otro-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Ya tenía la mano arriba. Hace como que se peinaba.',
            pasos: [
              { quien: 'otro', mov: 'saludar-discreta', cara: 'pena' },
              { quien: 'otro', mov: 'acomodarse-pelo', cara: 'triste' },
            ],
            efectos: { interes: -5 },
          },
          {
            id: 'ac-ignorar-otro-r2',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Cree que no lo viste. Lo arregla gritando.',
            pasos: [
              { quien: 'otro', ir: 'ella', corre: true },
              { quien: 'otro', mov: 'saludar', cara: 'feliz', dice: '¡Oye! ¡Soy yo! ¡Acá!', dura: 2.1 },
            ],
            efectos: { sospecha: 3 },
          },
          {
            id: 'ac-ignorar-otro-r3',
            cuando: 'Si entiende',
            texto: 'Lo entiende. No es lo mismo que gustarle.',
            pasos: [
              { quien: 'otro', mov: 'suspirar', cara: 'triste', dice: 'Ah. Hoy no me toca.', dura: 2.1 },
            ],
            efectos: { interes: -4 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-ignorar-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Le llama más la atención lo que no hiciste.',
            pasos: [
              { quien: 'el', cara: 'duda', dice: 'Ese te saludó. ¿Por qué no contestas?', dura: 3.1 },
            ],
            efectos: { sospecha: 6 },
          },
          {
            id: 'ac-ignorar-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} contesta el saludo por ti.',
            pasos: [
              { quien: 'el', mov: 'saludar', mira: 'otro', cara: 'feliz', dice: '¡Buenas tardes! Viene distraída.', dura: 2.8 },
            ],
            efectos: { sospecha: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-no-conocer',
    nombre: 'Hacerte la que no lo conoce',
    detalle: 'Le hablas de usted, con cara de trámite.',
    tipo: 'Negativas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', mov: 'encogerse', mira: 'otro', cara: 'normal', dice: 'Disculpe, ¿nos conocemos?', dura: 2.4 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-no-conocer-otro-r1',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Quiere ayudarte a recordar.',
            pasos: [
              { quien: 'otro', mov: 'reir', cara: 'feliz', dice: '¡Claro! Del viernes. Traías una blusa verde.', dura: 3.4 },
              { quien: 'ella', mov: 'mandar-callar', mira: 'otro', cara: 'miedo' },
            ],
            efectos: { sospecha: 8, interes: -1 },
          },
          {
            id: 'ac-no-conocer-otro-r2',
            cuando: 'Si es miedoso',
            si: { rasgo: 'miedo' },
            texto: 'Es el mejor actor que has conocido.',
            pasos: [
              { quien: 'otro', mov: 'disculparse', cara: 'normal', dice: 'Perdone, señorita. La confundí con una prima.', dura: 3.5 },
            ],
            efectos: { sospecha: -3, interes: -1 },
          },
          {
            id: 'ac-no-conocer-otro-r3',
            cuando: 'Si siente culpa',
            si: { rasgo: 'culpa' },
            texto: 'Por un momento le gusta la idea.',
            pasos: [
              { quien: 'otro', mov: 'bajar-mirada', cara: 'triste', dice: 'Ojalá no.', dura: 1.8 },
            ],
            efectos: { interes: -3 },
          },
          {
            id: 'ac-no-conocer-otro-r4',
            cuando: 'Si le duele',
            texto: 'Te sostiene la mirada un segundo de más.',
            pasos: [
              { quien: 'otro', cara: 'triste', dice: 'Eso mismo me pregunto.', dura: 2.2 },
              { quien: 'otro', mov: 'dar-la-espalda' },
            ],
            efectos: { interes: -7 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-no-conocer-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: '{n} escuchó un detalle que no debía.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'duda', dice: 'Si no lo conoces, ¿por qué te pones nerviosa?', dura: 3.5 },
            ],
            efectos: { sospecha: 10 },
          },
          {
            id: 'ac-no-conocer-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} se pone junto a ti, muy derecho.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'manos-cintura', mira: 'otro', cara: 'duda', dice: '¿Se le ofrece algo, amigo?', dura: 2.4 },
            ],
            efectos: { tierno: 4, confianza: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-chisme',
    nombre: 'Inventar un chisme',
    detalle: 'Le das a la vecina una historia ajena para que suelte la tuya.',
    tipo: 'Dañinas',
    con: ['vecina'],
    lugares: ['vecina', 'casa', 'tienda'],
    pasos: [
      { quien: 'ella', ir: 'vecina' },
      { quien: 'ella', mov: 'mirar-alrededor', dura: 2 },
      { quien: 'ella', dice: 'Yo no le dije, pero el mejor amigo de {n} le debe a medio mundo.', dura: 4.6 },
    ],
    reacciones: [
      {
        quien: 'vecina',
        casos: [
          {
            id: 'ac-chisme-vecina-r1',
            cuando: 'Si ya le diste otro chisme antes',
            si: { yaPaso: 'ba-callados-chisme' },
            texto: 'Dos regalos seguidos ya le parecen sospechosos.',
            pasos: [
              { quien: 'vecina', mov: 'cruzar-brazos', cara: 'duda', dice: 'Primero el tendero y ahora él. ¿Y de usted qué?', dura: 3.6 },
            ],
            efectos: { sospecha: 6, rumor: true },
          },
          {
            id: 'ac-chisme-vecina-r2',
            cuando: 'Si tu novio ya está mal',
            si: { etapaMin: 3 },
            texto: 'Esta vez no le cuadra, y te lo dice.',
            pasos: [
              { quien: 'vecina', mov: 'negar', cara: 'enojo', dice: 'Ese muchacho viene diario a ver a {n}. No invente.', dura: 3.8 },
            ],
            efectos: { sospecha: 4, confianza: -5 },
          },
          {
            id: 'ac-chisme-vecina-r3',
            cuando: 'Si le encanta la noticia',
            texto: 'Mañana lo va a saber hasta el del gas.',
            pasos: [
              { quien: 'vecina', mov: 'sorpresa', cara: 'feliz', dice: '¡No! Cuéntemelo despacio, para contarlo bien.', dura: 3.5 },
            ],
            efectos: { sospecha: -5, rumor: true },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-chisme-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Es su mejor amigo. Te equivocaste de blanco.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'discutir', cara: 'enojo', dice: '¿Por qué dices eso de él? ¿Qué te hizo?', dura: 3.2 },
            ],
            efectos: { confianza: -9, rabia: 7, sospecha: 4 },
          },
          {
            id: 'ac-chisme-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: 'Le acabas de quitar el sueño: ya está viendo cuánto prestarle.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'triste', dice: '¿Debe dinero? A mí no me dijo nada.', dura: 2.9 },
            ],
            efectos: { quiebre: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-burlarse',
    nombre: 'Burlarte de él en público',
    detalle: 'Hay risa fácil y hay gente mirando. Él no se lo esperaba.',
    tipo: 'Dañinas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', mov: 'senalar', mira: 'otro', cara: 'feliz', dice: '¡Miren ese peinado! ¿Te lamió una vaca?', dura: 3.2 },
      { quien: 'ella', mov: 'reir', dura: 2 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-burlarse-otro-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Se había peinado para ti.',
            pasos: [
              { quien: 'otro', mov: 'acomodarse-pelo', cara: 'pena' },
              { quien: 'otro', mov: 'bajar-mirada', cara: 'triste' },
              { quien: 'otro', mov: 'dar-la-espalda' },
            ],
            efectos: { interes: -13 },
          },
          {
            id: 'ac-burlarse-otro-r2',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Se ríe contigo. No entendió, y eso te pesa más.',
            pasos: [
              { quien: 'otro', mov: 'reir', cara: 'feliz', dice: '¿Se nota? Hoy le eché ganas.', dura: 2.6 },
            ],
            efectos: { interes: -2 },
          },
          {
            id: 'ac-burlarse-otro-r3',
            cuando: 'Si se ofende',
            texto: 'Te la guarda.',
            pasos: [
              { quien: 'otro', mov: 'cruzar-brazos', cara: 'enojo', dice: 'Qué chistosa. A solas no dices eso.', dura: 2.9 },
            ],
            efectos: { interes: -9 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-burlarse-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: '{n} no se ríe. Se pone en su lugar.',
            pasos: [
              { quien: 'el', cara: 'triste', dice: 'Así te has de reír de mí, ¿no?', dura: 2.7 },
            ],
            efectos: { quiebre: 5, confianza: -5 },
          },
          {
            id: 'ac-burlarse-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} pide perdón por ti.',
            pasos: [
              { quien: 'el', mira: 'otro', cara: 'pena', dice: 'No le hagas caso. Se ve bien, amigo.', dura: 3 },
            ],
            efectos: { confianza: -3 },
          },
        ],
      },
      {
        quien: 'vecina',
        casos: [
          {
            id: 'ac-burlarse-vecina-r1',
            cuando: 'Si la vecina está mirando',
            texto: 'La vecina no se ríe. Toma nota.',
            pasos: [
              { quien: 'vecina', mov: 'negar', mira: 'ella', cara: 'enojo', dice: 'Mucha risa para quien tiene tanto que esconder.', dura: 3.6 },
            ],
            efectos: { sospecha: 3, rumor: true },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-plantar',
    nombre: 'Dejarlo plantado',
    detalle: 'Lo ves esperando, le escribes que ya vas y te das la vuelta.',
    tipo: 'Dañinas',
    con: 'cualquiera',
    lugares: ['parque', 'parada', 'hotel', 'gym'],
    si: { cercania: 'lejos' },
    pasos: [
      { quien: 'ella', mov: 'escribir', cara: 'normal', dice: 'Ya casi llego, no te vayas.', dura: 2.5 },
      { quien: 'ella', mov: 'dar-la-espalda' },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-plantar-otro-r1',
            cuando: 'Si es tu ex',
            si: { rol: 'ex' },
            texto: 'Ya se la sabía. Vino de todos modos.',
            pasos: [
              { quien: 'otro', mov: 'ver-telefono', cara: 'triste', dice: 'Igualita que antes.', dura: 2.1 },
              { quien: 'otro', mov: 'irse-enojado', desaparece: true },
            ],
            efectos: { interes: -10 },
          },
          {
            id: 'ac-plantar-otro-r2',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Traía ensayada la primera frase.',
            pasos: [
              { quien: 'otro', mov: 'esperar', cara: 'feliz', dura: 3 },
              { quien: 'otro', mov: 'ver-telefono', cara: 'triste', dura: 2 },
              { quien: 'otro', mov: 'suspirar' },
            ],
            efectos: { interes: -9 },
          },
          {
            id: 'ac-plantar-otro-r3',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Le aparta un lugar a tu bolsa.',
            pasos: [
              { quien: 'otro', mov: 'esperar', cara: 'feliz', dice: 'Dijo que ya casi. Es un casi largo.', dura: 3 },
            ],
            efectos: { interes: -4 },
          },
          {
            id: 'ac-plantar-otro-r4',
            cuando: 'Si se da cuenta',
            texto: 'Levanta la vista del teléfono y te encuentra.',
            pasos: [
              { quien: 'otro', mov: 'ver-telefono', dura: 2 },
              { quien: 'otro', mira: 'ella', cara: 'enojo', dice: 'Te estoy viendo, ¿eh?', dura: 2.2 },
              { quien: 'otro', mov: 'irse-enojado', desaparece: true },
            ],
            efectos: { interes: -12 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-plantar-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Vio al que espera y te vio irte. Suma.',
            pasos: [
              { quien: 'el', cara: 'duda', dice: '¿A quién dejaste esperando?', dura: 2.5 },
            ],
            efectos: { sospecha: 9 },
          },
          {
            id: 'ac-plantar-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} te encuentra con la tarde libre.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'feliz', dice: '¿Ya te desocupaste? Vamos por unos tacos.', dura: 3.3 },
            ],
            efectos: { tierno: 6 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-dar-celos',
    nombre: 'Darle celos por teléfono',
    detalle: 'Hablas fuerte con alguien que no existe, para que te oiga.',
    tipo: 'Dañinas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', mov: 'llamar', cara: 'feliz', dice: 'Ay, es que tú sí me haces reír. No como otros.', dura: 3 },
      { quien: 'ella', mov: 'reir', mira: 'otro', dura: 2 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-dar-celos-otro-r1',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Quiere competir. No tiene con qué, y lo intenta.',
            pasos: [
              { quien: 'otro', cara: 'triste', dice: 'Yo me sé un chiste. Es de un pingüino.', dura: 3.1 },
            ],
            efectos: { interes: 3 },
          },
          {
            id: 'ac-dar-celos-otro-r2',
            cuando: 'Si es ingenuo',
            si: { rasgo: 'ingenuo' },
            texto: 'Tu plan rebota.',
            pasos: [
              { quien: 'otro', mov: 'saludar', cara: 'feliz', dice: '¿Quién es? ¡Salúdamelo!', dura: 2.3 },
            ],
            efectos: { interes: 0 },
          },
          {
            id: 'ac-dar-celos-otro-r3',
            cuando: 'Si siente culpa',
            si: { rasgo: 'culpa' },
            texto: 'Se preocupa por el que no debe.',
            pasos: [
              { quien: 'otro', cara: 'miedo', dice: '¿Es {n}? Dime que es {n}.', dura: 2.4 },
            ],
            efectos: { interes: -2 },
          },
          {
            id: 'ac-dar-celos-otro-r4',
            cuando: 'Si te descubre',
            texto: 'Se fijó en un detalle.',
            pasos: [
              { quien: 'otro', mov: 'cruzar-brazos', cara: 'enojo', dice: 'Traes el teléfono apagado.', dura: 2.4 },
              { quien: 'ella', mov: 'bajar-mirada', cara: 'pena' },
            ],
            efectos: { interes: -6 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-dar-celos-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Querías darle celos a uno. Te salieron dos.',
            pasos: [
              { quien: 'el', ir: 'ella', corre: true },
              { quien: 'el', mov: 'gritar', cara: 'furia', dice: '¿Quién te hace reír? ¡Pásamelo!', dura: 2.7 },
            ],
            efectos: { rabia: 13, sospecha: 12 },
          },
          {
            id: 'ac-dar-celos-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} se queda pensando en sus chistes.',
            pasos: [
              { quien: 'el', mov: 'bajar-mirada', cara: 'triste', dice: '¿Yo soy uno de los otros?', dura: 2.4 },
            ],
            efectos: { quiebre: 4, confianza: -4 },
          },
        ],
      },
    ],
  },
  {
    id: 'ac-culpar',
    nombre: 'Echarle la culpa de todo',
    detalle: 'Alguien tiene que cargar con esto. Decides que no seas tú.',
    tipo: 'Dañinas',
    con: 'cualquiera',
    lugares: 'todos',
    pasos: [
      { quien: 'ella', ir: 'otro' },
      { quien: 'ella', mov: 'gritar', cara: 'enojo', dice: '¡Todo esto es por ti! ¡Yo estaba muy tranquila!', dura: 3.6 },
    ],
    reacciones: [
      {
        quien: 'otro',
        casos: [
          {
            id: 'ac-culpar-otro-r1',
            cuando: 'Si siente culpa',
            si: { rasgo: 'culpa' },
            texto: 'Se lo cree completo. No te sientes mejor.',
            pasos: [
              { quien: 'otro', mov: 'llorar', cara: 'llanto', dice: 'Ya sé. Perdóname. Ya sé.', dura: 2.3 },
            ],
            efectos: { interes: -3 },
          },
          {
            id: 'ac-culpar-otro-r2',
            cuando: 'Si es tu ex',
            si: { rol: 'ex' },
            texto: 'No sabía que seguía invitado.',
            pasos: [
              { quien: 'otro', mov: 'encogerse', cara: 'sorpresa', dice: '¿Por mí? Si yo ya ni salgo en esta historia.', dura: 3.4 },
            ],
            efectos: { interes: -5 },
          },
          {
            id: 'ac-culpar-otro-r3',
            cuando: 'Si es tímido',
            si: { rasgo: 'timido' },
            texto: 'Pide perdón sin saber de qué.',
            pasos: [
              { quien: 'otro', mov: 'disculparse', cara: 'triste', dice: 'Perdón. ¿Qué hice? Perdón.', dura: 2.4 },
            ],
            efectos: { interes: -6 },
          },
          {
            id: 'ac-culpar-otro-r4',
            cuando: 'Si se defiende',
            texto: 'Tiene buena memoria y conserva los mensajes.',
            pasos: [
              { quien: 'otro', mov: 'discutir', cara: 'enojo', dice: '¿Por mí? Acuérdate de quién escribió primero.', dura: 3.5 },
            ],
            efectos: { interes: -9 },
          },
        ],
      },
      {
        quien: 'el',
        casos: [
          {
            id: 'ac-culpar-el-r1',
            cuando: 'Si tu novio te ve y ya sospecha',
            si: { teVe: true, etapaMin: 2 },
            texto: 'Una pregunta de tres palabras. No tienes respuesta.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', cara: 'enojo', dice: '¿Todo esto qué?', dura: 1.8 },
              { quien: 'ella', cara: 'miedo', dura: 1.2 },
            ],
            efectos: { sospecha: 16, rabia: 6 },
          },
          {
            id: 'ac-culpar-el-r2',
            cuando: 'Si tu novio te ve y está tranquilo',
            texto: '{n} te abraza y mira feo al otro. Tú lo dejas.',
            pasos: [
              { quien: 'el', ir: 'ella' },
              { quien: 'el', mov: 'consolar', mira: 'ella', cara: 'pena', dice: 'Ya, ya. ¿Qué te hizo?', dura: 2.2 },
            ],
            efectos: { sospecha: 5, tierno: 3 },
          },
        ],
      },
      {
        quien: 'vecino',
        casos: [
          {
            id: 'ac-culpar-vecino-r1',
            cuando: 'Si el vecino está afuera',
            texto: 'El vecino apaga la podadora justo en «por ti».',
            pasos: [
              { quien: 'vecino', mira: 'ella', cara: 'sorpresa', dura: 2 },
            ],
            efectos: { sospecha: 5, rumor: true },
          },
        ],
      },
    ],
  },
];
