/**
 * ¡YA VIENE!
 * ==========
 * Él viene a tu cuarto y hay algo que esconder. Tienes unos segundos reales: cada cosa que haces
 * tarda. Lo que no alcances a esconder, él lo ve. `{n}` él, `{p}` el otro, `{l}` el cuarto,
 * `{r}` lo que ve.
 */

export type AccionYaViene = 'esconder' | 'vestirte' | 'cama' | 'ropa' | 'pelo' | 'ventana' | 'limpiar' | 'seguro';

export const YA_VIENE = {
  titulo: '¡{n} ya viene!',
  sub: 'Viene para {l}. Escucha sus pasos.',
  listo: 'Ya, que entre',
  segundos: 's',
  /** Se acabó el tiempo y el otro sigue contigo: la escena empieza y él abre la puerta. */
  noParan: 'No paran. Del otro lado, la manija empieza a girar.',
  /** No esconder nada: seguir con el otro aunque él venga. */
  seguirCon: {
    corto: 'Seguir con {p}',
    abierto: 'Que entre y los vea.',
    cerrado: 'Con el seguro puesto: que toque.',
  },
  acciones: {
    esconder: { corto: 'Esconderlo', texto: 'Esconder a {p}', detalle: 'En el clóset, sin hacer ruido.', seg: 3 },
    vestirte: { corto: 'Vestirte', texto: 'Vestirte', detalle: 'A prisa. Algo va a quedar mal puesto.', seg: 3 },
    cama: { corto: 'La cama', texto: 'Tender la cama', detalle: 'Las sábanas siguen tibias.', seg: 2.5 },
    ropa: { corto: 'La ropa', texto: 'Recoger la ropa del piso', detalle: 'La suya también.', seg: 2 },
    pelo: { corto: 'El pelo', texto: 'Peinarte', detalle: 'Con los dedos, frente al espejo.', seg: 1.5 },
    ventana: { corto: 'La ventana', texto: 'Abrir la ventana', detalle: 'Para que se vaya el olor.', seg: 1.5 },
    limpiar: { corto: 'Limpiarte', texto: 'Limpiarte', detalle: 'Con lo primero que encuentres.', seg: 2 },
    seguro: { corto: 'El seguro', texto: 'Echar el seguro', detalle: 'Ganas tiempo, pero va a tocar.', seg: 1 },
  } satisfies Record<AccionYaViene, { corto: string; texto: string; detalle: string; seg: number }>,
  hecho: {
    esconder: '{p} se mete al clóset. Le cierras la puerta en la cara.',
    vestirte: 'Te pones lo que alcanzas. Los botones van chuecos.',
    cama: 'Jalas las sábanas y avientas las almohadas encima.',
    ropa: 'Avientas la ropa al cesto. Un calzón suyo se queda abajo de la cama.',
    pelo: 'Te acomodas el pelo con los dedos.',
    ventana: 'Abres la ventana de par en par. Entra aire frío.',
    limpiar: 'Te limpias con la playera que tenías a la mano.',
    seguro: 'Le echas el seguro. Clic. Del otro lado, sus pasos.',
  } satisfies Record<AccionYaViene, string>,
  entra: {
    limpio: '{n} entra. Te ve, sonríe y te da un beso. No notó nada.',
    conOtro: '{n} abre la puerta y los ve: tú y {p}, a medio vestir. Se queda quieto en la puerta, con las llaves en la mano.',
    desnuda: '{n} entra y te encuentra sin ropa. «¿Y eso?» Te mira de arriba abajo.',
    rastros: '{n} entra y se detiene. Ve {r}. No dice nada, pero lo guarda.',
    escondido: '{p} sigue en el clóset, aguantando la respiración.',
    cerrado: '{n} gira la manija y no abre. Toca dos veces. «¿Amor? ¿Por qué le pusiste seguro?»',
  },
  evidencia: 'Te encontró con {p} en {l}',
} as const;
