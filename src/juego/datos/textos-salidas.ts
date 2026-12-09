/**
 * Textos de las salidas y del dinero: la noche que él no está, la casa del otro, el gimnasio
 * como fachada, la cartera de él, el otro quiere más, dos a la vez, el calendario, la tarjeta y
 * las deudas. Sin lógica. `{n}` es él, `{p}` el otro, `{c}` un contacto, `{m}` un monto, `{h}` una hora.
 */

export interface TextoOpcion {
  texto: string;
  detalle: string;
}

/* ---------- la noche que él no está ---------- */

export const MOTIVOS_NOCHE: readonly { id: string; texto: string; lugar: string; act: 'turno' | 'viaje' | 'fiesta' }[] = [
  { id: 'turno', texto: 'Le tocó turno doble.', lugar: 'trabajo-oficina', act: 'turno' },
  { id: 'viaje', texto: 'Tiene un viaje corto de trabajo.', lugar: 'fuera-viaje', act: 'viaje' },
  { id: 'despedida', texto: 'Se va a la despedida de un amigo.', lugar: 'hotel-bar', act: 'fiesta' },
];

export const NOCHE = {
  despedida: '{m} Te da un beso en la puerta. «¿A qué hora vuelvo? Como a las {h}.»',
  sola: 'La puerta se cierra. El cerrojo queda echado desde afuera. La casa entera es tuya.',
  pregunta: ['¿Qué haces?', '¿Ya cenaste?', '¿Estás en la casa?', '¿Me extrañas?'],
  yaVoy: '«Ya voy.» Diez minutos. Se oye el cerrojo desde afuera.',
  temprano: 'La llave gira antes de la hora. Entra sin avisar.',
  llega: '{n} entra, deja las llaves y pregunta por la noche. Compara lo que ve con lo que le contaste.',
  dichaRepite: '«Me dijiste que volviera a las {h}.» Lo repite al día siguiente, con calma.',
  rastros: 'Ve lo que quedó: {r}.',
  cruce: '{n} entra y se topa con {p} en la sala. La noche entera se vuelve una sola escena de rabia.',
  limpio: '{n} mira la casa en orden. Se acuesta tranquilo. O casi.',
  dormida: 'Apagas todo y finges que duermes. La cama está tibia y tu pelo dice otra cosa.',
} as const;

export const NOCHE_DESPEDIDA: Record<'horaFalsa' | 'olvido' | 'besar' | 'sinHora', TextoOpcion> = {
  horaFalsa: { texto: '«No te apures, regresa más tarde»', detalle: 'Más margen. La hora queda dicha y comprobable.' },
  olvido: { texto: 'Pedirle que se lleve algo que olvidó', detalle: 'Lo retrasa y lo distrae.' },
  besar: { texto: 'Besarlo más de la cuenta', detalle: 'Sube su confianza, no el margen.' },
  sinHora: { texto: 'No decir hora', detalle: 'Sin compromiso. Él pregunta dos veces.' },
};

export const NOCHE_SOLA: Record<'corto' | 'fotoCasa' | 'musica' | 'invitar', TextoOpcion> = {
  corto: { texto: 'Contestarle rápido y corto', detalle: 'Mantiene el azul y te deja seguir.' },
  fotoCasa: { texto: 'Mandarle una foto de la casa vacía', detalle: 'Le confirma que estás aquí. Luego hay que cuadrar.' },
  musica: { texto: 'Subir la música y no oír el teléfono', detalle: 'Libertad total. Él se queda con la duda.' },
  invitar: { texto: 'Invitar a alguien y limpiar al terminar', detalle: 'La noche completa. El cansancio se nota.' },
};

export const NOCHE_REGRESO: Record<'puerta' | 'recogido' | 'amiga' | 'dormir', TextoOpcion> = {
  puerta: { texto: 'Recibirlo en la puerta y no dejarlo pasar', detalle: 'Controlas el primer vistazo.' },
  recogido: { texto: 'Tener todo recogido antes del «ya voy»', detalle: 'La salida limpia. El cansancio delata.' },
  amiga: { texto: 'Dejar los vasos y decir que vino una amiga', detalle: 'Justifica el desorden y suma un testigo.' },
  dormir: { texto: 'Apagar todo y fingir que dormías', detalle: 'La más frágil: la cama tibia y el pelo te desmienten.' },
};

/* ---------- la casa del otro ---------- */

export const CASA = {
  llegada: 'La puerta no es tuya: esperas a que abra {p}. En la sala están {r}, y te ven entrar.',
  cuarto: 'El cuarto huele a {p} y la cama está sin tender. El espejo del baño está sucio.',
  vecinos: 'Se oye a los vecinos a través de la pared. {p} sube la música.',
  daniel: '{n} te escribe. Aquí no hay nada que justifique dónde estás.',
  salida: '{r} te ven salir y saben a qué hora. Tu ropa se lleva su olor.',
  olor: 'Su cama te deja su olor en la ropa y en el pelo. No se quita con una pasada de perfume.',
  ruido: 'Justo cuando le dices que estás en casa, se oye la música de {p}. «¿Qué es eso?»',
} as const;

export const CASA_LLEGADA: Record<'nombre' | 'directo' | 'baja' | 'cuarto', TextoOpcion> = {
  nombre: { texto: 'Saludar a los roommates con nombre', detalle: 'Deja testigos, y lo comentan.' },
  directo: { texto: 'Entrar directo sin saludar', detalle: 'Rápido. Los roommates se quedan con la duda.' },
  baja: { texto: 'Pedirle que baje él solo', detalle: 'Evitas caras, y él se lo cuenta a todos igual.' },
  cuarto: { texto: 'Irte directo al cuarto', detalle: 'Más privacidad. Los roommates se asoman.' },
};

export const CASA_CUARTO: Record<'enCasa' | 'pared' | 'silencio' | 'irme', TextoOpcion> = {
  enCasa: { texto: 'Decirle a {n} que estás en casa', detalle: 'Sin prueba. Cualquier sonido lo rompe.' },
  pared: { texto: 'Mandarle foto de la pared o del techo', detalle: 'Ambigua. Él puede pedir más.' },
  silencio: { texto: 'No contestar y devolver al salir', detalle: 'Sin mentira, con silencio largo.' },
  irme: { texto: 'Irte antes de que llame', detalle: 'Corto, sin exposición al teléfono.' },
};

export const CASA_SALIDA: Record<'cambiarme' | 'cafe' | 'directo' | 'dejarAlgo', TextoOpcion> = {
  cambiarme: { texto: 'Cambiarte antes de llegar a tu casa', detalle: 'Limpio. Hay que cargar ropa.' },
  cafe: { texto: 'Pasar por un café y sentarte un rato', detalle: 'Justifica el olor y el tiempo.' },
  directo: { texto: 'Volver directo oliendo a él', detalle: 'Más excitación, más delación.' },
  dejarAlgo: { texto: 'Dejarle algo tuyo para tener que volver', detalle: 'Deja excusa y deuda.' },
};

/* ---------- el gimnasio como fachada ---------- */

export const GYM = {
  pedir: 'Le pides a {n} que te lleve al gym. «¿Cuatro horas? Va, yo paso por ti.»',
  entrada: '{n} te deja en la puerta y espera a que entres. El entrenador anota tu hora. La pulsera ya no se quita sin dejar marca.',
  llamada: 'Suena el teléfono: es {n}. Hay que contestar con voz de gimnasio.',
  regreso: 'Entras por atrás, al locker. El sudor se puede fabricar; el olor no.',
  recogida: '{n} llega puntual y te espera afuera con el coche. Al subirte, te huele y te mira el pelo.',
  tarde: '{n} sigue esperando afuera del gym. Pregunta por ti en la recepción.',
  entrenador: 'El entrenador sale a la vez y saluda a {n}. «No la vi en la sala hoy, ¿eh?»',
  coartadaRota: 'El registro dice una hora; el entrenador, otra. La coartada se rompe desde adentro.',
  olorBajo: '{n} te huele el cuello. Hueles a agua, no a esfuerzo. Y debajo, a otro.',
} as const;

export const GYM_ENTRADA: Record<'porAtras' | 'sinCambiar' | 'cuatroHoras' | 'masTarde', TextoOpcion> = {
  porAtras: { texto: 'Entrar, cambiarte y salir por atrás', detalle: 'Coartada completa. Pierdes ropa y tiempo.' },
  sinCambiar: { texto: 'Entrar y salir sin cambiarte', detalle: 'Más rápido. La ropa de calle no cuadra.' },
  cuatroHoras: { texto: 'Decirle que te quedas cuatro horas', detalle: 'Compromiso claro. La hora queda dicha.' },
  masTarde: { texto: 'Pedirle que pase más tarde', detalle: 'Más margen. Pregunta por qué.' },
};

export const GYM_LLAMADA: Record<'caminadora' | 'pulsera' | 'silenciar' | 'irme', TextoOpcion> = {
  caminadora: { texto: 'Contestar jadeando: «ando en la caminadora»', detalle: 'Creíble una vez.' },
  pulsera: { texto: 'Mandarle foto de la pulsera', detalle: 'Prueba directa. No dice dónde estás.' },
  silenciar: { texto: 'Silenciar y devolver al salir', detalle: 'Sin mentira, con silencio largo.' },
  irme: { texto: 'Irte antes y volver caminando rápido', detalle: 'Puntual. Con menos acto.' },
};

export const GYM_REGRESO: Record<'mojarme' | 'pesas' | 'frotar' | 'principal', TextoOpcion> = {
  mojarme: { texto: 'Mojarte la cara y el cuello en el baño', detalle: 'Parece sudor. Se seca rápido.' },
  pesas: { texto: 'Pasar un rato por las pesas de verdad', detalle: 'Creíble. Te cansa.' },
  frotar: { texto: 'Frotar la ropa de entrenar contra el cuerpo', detalle: 'Huele a esfuerzo, y a otro debajo.' },
  principal: { texto: 'Salir por la puerta principal antes de la hora', detalle: 'Te ve el entrenador. Puede comentar.' },
};

export const GYM_RECOGIDA: Record<'rutina' | 'besar' | 'cansada' | 'regano', TextoOpcion> = {
  rutina: { texto: 'Contarle la rutina con detalle', detalle: 'Controlas el relato. Hay que saber de qué hablas.' },
  besar: { texto: 'Subirte y besarlo antes de que hable', detalle: 'Lo desarmas. Te huele más de cerca.' },
  cansada: { texto: 'Quejarte del cansancio y no hablar', detalle: 'Justifica la voz. Deja huecos.' },
  regano: { texto: 'Decir que el entrenador te regañó', detalle: 'Explica cualquier comentario de él.' },
};

/* ---------- la cartera de él ---------- */

export const CARTERA = {
  titulo: '👛 Su cartera',
  texto: 'La dejó en la mesa mientras se cambia. Los billetes van en el orden que él se sabe de memoria.',
  pregunta: '{n} abre su cartera y cuenta. «¿Agarraste dinero de aquí?»',
  orden: '{n} revisa el orden de los billetes antes que nada. Algo no le cuadra.',
  busca: '{n} no encuentra su cartera. Busca por toda la casa y la hora se le va.',
  encuentra: '{n} encontró su cartera en {d}. Llega tarde a donde iba, de mal humor.',
  quien: 'Al volver pregunta quién movió su cartera.',
  nota: '{n} encuentra tu nota en la cartera. Se le llenan los ojos. Pobrecito.',
  salario: '💵 Te cayó el salario de la semana: un fajo de {m}.',
} as const;

export const CARTERA_OPCIONES: Record<'sacar' | 'reponer' | 'cajon' | 'abrigo' | 'coche' | 'nota' | 'tomar', TextoOpcion> = {
  sacar: { texto: 'Sacar efectivo sin decir nada', detalle: 'Alivio inmediato. Él revisa y pregunta.' },
  reponer: { texto: 'Reponer lo que sacaste con billetes tuyos', detalle: 'Nadie nota. Cuesta.' },
  cajon: { texto: 'Esconderla en un cajón de la cocina', detalle: 'La encuentra en minutos y se enoja.' },
  abrigo: { texto: 'Esconderla en un bolsillo de tu abrigo', detalle: 'Tarda mucho. La encuentra al final.' },
  coche: { texto: 'Esconderla en el coche', detalle: 'Retraso máximo. Hay que ir por ella.' },
  nota: { texto: 'Dejarle una nota dentro', detalle: 'Se la encuentra solo. Es un golpe directo.' },
  tomar: { texto: 'Llevártela en la mano', detalle: 'Puedes pagar con su efectivo. Él la va a buscar.' },
};

export const DONDE_CARTERA = { cajon: 'un cajón de la cocina', abrigo: 'el bolsillo de tu abrigo', coche: 'el coche', mano: 'tu bolsa', mesa: 'la mesa', el: 'su bolsillo' } as const;

/* ---------- el otro quiere más ---------- */

export const PETICIONES: readonly { texto: string; costo: string }[] = [
  { texto: '«Pásame tu número, el de verdad.»', costo: 'No cuesta nada.' },
  { texto: '«No me dejes en visto. Me mata.»', costo: 'Hay que contestarle siempre.' },
  { texto: '«Quiero quedarme a dormir contigo.»', costo: 'Deja rastro en la cama.' },
  { texto: '«Salgamos de día. Como gente normal.»', costo: 'Deja testigos en la calle.' },
  { texto: '«Quiero conocer a {n}.»', costo: 'Lo deja todo a la vista.' },
];

export const AMANTE_OPCIONES: Record<'migaja' | 'prometer' | 'cumplir' | 'ignorar' | 'cortar', TextoOpcion> = {
  migaja: { texto: 'Darle la migaja mínima', detalle: 'Sube un poco. La siguiente petición llega más rápido.' },
  prometer: { texto: 'Prometerle algo concreto para después', detalle: 'Se calma. Queda a deber.' },
  cumplir: { texto: 'Cumplir de verdad', detalle: 'Sube mucho. Te acerca al descubrimiento.' },
  ignorar: { texto: 'Ignorarlo unos días', detalle: 'Baja su conformidad y su interés.' },
  cortar: { texto: 'Cortarlo con suavidad', detalle: 'Sin presión. Sin volver a verlo.' },
};

export const AMANTE = {
  cortante: '{p} se pone cortante. «Ok.»',
  ultimatum: '{p}: «O esto va en serio o lo dejamos.» Te pone fecha.',
  seVa: '{p} se cansó de esperar. Se fue, y se fue hablando.',
  manda: '{p} ya es el que manda. {n} nota que ya no estás tan disponible.',
  conoce: '{p} conoce a {n}. Se dan la mano. Ya no hay vuelta atrás.',
  cortado: 'Lo cortas con suavidad. {p} no insiste.',
  promesaRota: '{p} te recuerda lo que le prometiste. No cumpliste.',
  reclamoPlan: '{p}: «Te estuve esperando. ¿Qué pasó?»',
} as const;

/* ---------- dos a la vez ---------- */

export const DOS = {
  conflicto: '⚠️ Dos planes a la misma hora.',
  cruce: '{a} y {b} se ven en el instante en que llegas. Se miden de arriba abajo.',
  reclamo: '{a} y {b} te reclaman a la vez.',
} as const;

export const DOS_OPCIONES: Record<'amigos' | 'sacar' | 'esconder' | 'pelea' | 'elegir', TextoOpcion> = {
  amigos: { texto: 'Presentarlos y decir que son amigos', detalle: 'Fija la versión. Sostenerla cuesta una mentira.' },
  sacar: { texto: 'Sacar a uno antes de que llegue el otro', detalle: 'Limpio. El que sale se ofende.' },
  esconder: { texto: 'Esconder a uno y atender al otro', detalle: 'El escondido escucha todo.' },
  pelea: { texto: 'Dejar que se vean y se peleen', detalle: 'Excitación +20 para lo que sigue.' },
  elegir: { texto: 'Elegir a uno y cortar al otro', detalle: 'El cortado puede hablar con {n}.' },
};

/* ---------- el calendario ---------- */

export const CALENDARIO = {
  compartido: 'Compartido',
  privado: 'Privado',
  ayudaCompartido: 'Lo que pones aquí lo ve {n}: le justifica dónde vas a estar.',
  ayudaPrivado: 'Solo tú lo ves. Si llegas a la hora, la persona ya está ahí.',
  choqueRutina: 'Choca con la rutina de {n}.',
  choqueFranja: 'Choca con otro plan a la misma hora.',
  choqueLugar: 'Otro plan en el mismo lugar a la misma hora: se van a ver.',
  creado: 'Lo apuntas en tu calendario.',
  cumplido: 'Fuiste. {p} se fue contento.',
  fallado: 'No llegaste. {p} te esperó.',
  noLibre: '{p} no está libre a esa hora.',
  sinLugar: 'Ese lugar no existe.',
  suyos: 'Sus salidas',
  justificado: 'Tu plan compartido lo dejó tranquilo.',
  contradicho: '{n} pasó por donde dijiste que estarías. No estabas.',
} as const;

export const TITULOS_COMPARTIDO: readonly string[] = ['Gym', 'Café con Vale', 'Comida con mi mamá', 'Cine', 'Súper', 'Uñas'];

/* ---------- tarjeta y deudas ---------- */

export const TARJETA = {
  umbral: '💳 A {n} le llegó el aviso del banco: la tarjeta va baja.',
  corte: '{n} abre el estado de cuenta y te pregunta por todos los boletos de una vez.',
  corteLimpio: '{n} revisa el estado de cuenta. Todo cuadra.',
  justificar: 'Le cuentas lo del cargo antes de que pregunte. Controlas el relato.',
  transferir: 'Le transfieres el monto como si fuera un préstamo. El cargo se limpia; la transferencia queda.',
  otro: 'Pagas con la tarjeta de {p}. Nada en tu cuenta… mientras él no la vea.',
  otroVista: '{n} ve una tarjeta que no es tuya en tu bolsa. «¿De quién es esta?»',
  partir: 'Lo partes en dos tarjetas. Nadie ve el total, pero hay dos cargos el mismo día.',
  sinSaldo: 'No te alcanza con esa.',
  fuente: { tarjeta: '💳 Tarjeta compartida', efectivo: '💵 Tu efectivo', cartera: '👛 Su efectivo', otro: '🪪 Tarjeta del otro', partir: '✂️ Partir en dos tarjetas', favor: '🤝 Con un favor' },
} as const;

export const CONCEPTOS = {
  motel: 'Motel · 4 h',
  antojo: 'Tienda de la esquina',
  cine: 'Cine',
  outfit: 'Tienda de ropa',
  cafe: 'Café',
  fiesta: 'Antro',
  sicario: 'Servicios R. S.A.',
  testimonio: 'Transferencia',
  nodo: 'Transferencia',
} as const;

export const DEUDA = {
  recordatorio: '{c}: «Oye, ¿y lo que te presté? Sin presión, eh.»',
  interes: 'La deuda con {c} empieza a crecer sola: 1 % diario.',
  cobrador: 'Llega el cobrador de {c}. Ya no pide favores: pide dinero o algo concreto.',
  pagada: 'Le pagas todo a {c}. Te sonríe más que antes.',
  intereses: 'Le pagas solo los intereses a {c}. La deuda sigue viva.',
  refinanciar: 'Le pides a {c} para pagarle a {d}. Ahora le debes a {c}, y a {d} un favor.',
  favor: 'Le pagas a {c} con {k} favores.',
  escena: '{c} viene a cobrar su favor. No quiere dinero.',
} as const;

export const ESCENA_PAGO: Record<'ahora' | 'luego', TextoOpcion> = {
  ahora: { texto: 'Pagárselo ahora, como él quiere', detalle: 'Una hora. Quedas oliendo a él.' },
  luego: { texto: 'Pedirle que espere', detalle: 'Baja su lealtad.' },
};

/** Lo que pasa cuando le pagas el favor con el cuerpo. */
export const ESCENA_PAGO_LINEAS: readonly string[] = [
  '{c} te sienta en la orilla de la cama y se baja el pantalón. «Empieza.» Se la chupas hasta que te jala del pelo.',
  '{c} te voltea contra la pared y te la mete sin quitarte la falda. «Así se paga.» Te muerdes la mano para no gemir.',
  '{c} te sube encima. «Muévete tú.» Lo cabalgas hasta que se viene adentro con un gruñido.',
];

/* ---------- títulos y letreros de las salidas ---------- */

export const TITULO_SALIDA = {
  nocheDespedida: 'La noche sin él · la despedida',
  nocheSola: 'La noche sin él · la casa sola',
  nocheRegreso: 'La noche sin él · el regreso',
  casaLlegada: 'La casa de {p} · la llegada',
  casaCuarto: 'La casa de {p} · su cuarto',
  casaSalida: 'La casa de {p} · la salida',
  gymEntrada: 'El gym · la entrada',
  gymLlamada: 'El gym · te llama',
  gymRegreso: 'El gym · el regreso',
  gymRecogida: 'El gym · la recogida',
  cartera: 'Su cartera',
  ascensor: 'El ascensor',
} as const;

/** Lo que dice su rutina mientras anda fuera esa noche. */
export const HACE_NOCHE: Record<'turno' | 'viaje' | 'despedida', string> = {
  turno: 'está en su turno doble',
  viaje: 'anda de viaje corto de trabajo',
  despedida: 'está en la despedida de un amigo',
};

export const HACE_GYM = { llevar: 'te lleva al gym', recoger: 'pasa por ti al gym', esperar: 'te espera afuera del gym' } as const;

/** Lo que pasa con cada respuesta (va a las notas). */
export const SALIDA_NOTAS = {
  horaFalsa: 'Le dices que no se apure. «Ok, como a las {h} entonces.» La hora queda dicha.',
  olvido: '«¿Y tu cargador?» Regresa por él, revisa la mochila dos veces y sale distraído.',
  besar: 'Lo besas en la puerta hasta que se ríe. Sale tranquilo.',
  sinHora: '«No sé, ya veré.» Se queda con la pregunta en la boca.',
  corto: 'Le contestas rápido: «Aquí, viendo una serie.» Se queda tranquilo.',
  fotoCasa: 'Le mandas la sala vacía con la tele prendida. «Qué aburrido, amor.» Ahora la casa tiene que verse igual.',
  musica: 'Subes la música. El teléfono vibra y vibra sobre la mesa.',
  invitar: 'La casa es tuya. Hay tiempo para traer a alguien y para limpiar después.',
  sinOir: '{n} te escribió y no contestaste. La música tapó todo.',
  puerta: 'Le abres antes de que meta la llave y lo abrazas en el pasillo. Lo primero que ve eres tú.',
  recogido: 'Para cuando suena el cerrojo todo está en su lugar. Tienes ojeras de limpiar.',
  amiga: '«Vino Vale un rato.» Los vasos en la mesa le dan la razón.',
  dormir: 'Apagas todo y te haces la dormida.',
  cansada: '{n} te ve las ojeras. «¿No dormiste?»',
  casaNombre: 'Saludas a {r} por su nombre. Te contestan con una sonrisa que dice que ya saben.',
  casaDirecto: 'Pasas sin saludar. {r} se miran entre ellos.',
  casaBaja: '{p} baja por ti. Arriba, {r} ya están comentando.',
  casaCuartoNota: 'Te vas directo al cuarto. Al rato alguien se asoma por la puerta.',
  enCasaBien: '«Estoy en la casa, amor.» No pregunta más.',
  silencio: 'Dejas el teléfono boca abajo. Él va a esperar.',
  devuelves: 'Al salir le devuelves el mensaje. Pasó mucho rato.',
  cambiarte: 'Te cambias en el coche. La ropa con su olor va en una bolsa.',
  cafe: 'Te sientas en un café media hora. El olor se mezcla con el del café.',
  directo: 'Vuelves directo, oliendo a él. Te late fuerte.',
  dejarAlgo: 'Dejas tu liga en su buró. Vas a tener que volver por ella.',
  roommatesSalida: '{r} te ven salir. Ya saben a qué hora.',
  porAtras: 'Te cambias en el locker y sales por la puerta de atrás.',
  sinCambiar: 'Entras y sales con la ropa de calle. Nadie te vio sudar.',
  cuatroHoras: '«Cuatro horas, amor.» Él lo repite para no olvidarlo.',
  masTarde: '«¿Por qué tan tarde?» Le cuentas de una clase. Se lo cree a medias.',
  caminadora: 'Contestas jadeando. «Ando en la caminadora.» Se ríe.',
  caminadoraOtra: 'Otra vez la caminadora. «¿Tanto?» Ya no se ríe.',
  pulsera: 'Le mandas la foto de la pulsera del gym. «Ánimo, bonita.»',
  silenciar: 'Silencias la llamada. La burbuja se queda esperando.',
  irmeGym: 'Te vas antes y regresas al gym caminando rápido.',
  mojarme: 'Te mojas la cara y el cuello en el lavabo. Parece sudor.',
  pesas: 'Haces media hora de pesas de verdad. Te tiemblan las piernas.',
  frotar: 'Te frotas la ropa de entrenar. Huele a esfuerzo… y debajo, a otro.',
  principal: 'Sales por la puerta principal. El entrenador te ve pasar.',
  rutinaBien: 'Le cuentas la rutina con detalle. Asiente: cuadra.',
  rutinaMal: 'Le cuentas una rutina que no existe. «¿Sentadillas con qué?»',
  besoGym: 'Te subes y lo besas antes de que hable. Te huele de cerca.',
  cansadaGym: 'Te quejas del cansancio y miras por la ventana. Él maneja callado.',
  regano: '«El entrenador me regañó.» Eso explica cualquier cosa que diga.',
  tardeGym: '{n} llegó al gym y tú no estabas. Preguntó en la recepción.',
  enGymLlama: '{n} te llama mientras entrenas de verdad. Contestas jadeando.',
  sacar: 'Sacas {m} sin hacer ruido. El fajo se ve más flaco.',
  reponer: 'Pones {m} tuyos en su lugar. No son los mismos billetes.',
  esconder: 'La escondes en {d}.',
  notaCartera: 'Le dejas una nota doblada entre los billetes.',
  tomar: 'Te llevas su cartera en tu bolsa.',
  cuenta: 'Esa noche {n} cuenta su dinero.',
  ascensorAcercarte: 'Te le pegas en cuanto se cierran las puertas.',
  ascensorParada: 'Aprietas el botón de parada. El ascensor se queda quieto entre pisos.',
  ascensorCabeza: 'Bajas la cabeza y te acomodas la ropa. Nadie sabe nada.',
  ascensorEscalera: 'Se bajan un piso antes y suben por la escalera, cada quien por su lado.',
  ascensorUltimo: 'Aprietas el último piso. El trayecto se alarga.',
  piso: 'Piso {k}.',
} as const;
