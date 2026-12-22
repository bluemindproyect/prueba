// Acciones 3 (mandarlo a hacer algo), 5 (en el coche) y 9 (a medianoche).
import { AQUI, CERRAR, NO, NOCHE, acto, azar, bandera, cansa, cita, cobra, cree, desvia, el, existente, favor, interes, levantarte, limpia, llega, marca, mensaje, nota, op, pasa, quitaB, rastro, retoma, sat, suelta, testigo, vas } from './spec-ayudas.mjs';

const LIBRE = ['el-libre', 'el-cerca'];
const d3 = (cuando, lug, falta, hace, x = {}) => ({ tipo: 'decision', otro: 'nadie', cuando, mom: 'el-contigo', lug, falta, ops: [op('pedir', x.texto ?? 'Pedírselo', hace, x.detalle ? { detalle: x.detalle } : {})] });

export const SPEC_3 = {
  '3.01': d3(LIBRE, 'tu-casa', [], [existente('distraer-comprar')]),
  '3.02': d3(LIBRE, 'tu-casa', [], [existente('distraer-favor')]),
  '3.03': d3([...LIBRE, 'conoces-a-su-hermano'], 'celular', [], [existente('coartada-distraelo')], { texto: 'Escribirle a su hermano' }),
  '3.04': d3([...LIBRE, 'conoces-a-su-hermano'], 'celular', [], [existente('coartada-partido')], { texto: 'Escribirle a su hermano' }),
  '3.05': d3(LIBRE, 'tu-casa', ['op-mandarlo'], [desvia('fuera-madre', 'madre', 'está en casa de su mamá', 120), mensaje('el', 'Mi mamá pregunta por ti. ¿Te marco para que la saludes?', 60)]),
  '3.06': d3(LIBRE, 'tu-casa', ['op-mandarlo'], [desvia('fuera-tienda', 'tienda', 'fue a la farmacia', 30), bandera('preocupado', 300), el({ tierno: 4 })]),
  '3.07': d3(LIBRE, 'tu-casa', ['op-mandarlo'], [desvia('casa-bano', 'banarse', 'se está bañando', 15)]),
  '3.08': d3(LIBRE, 'tu-casa', ['op-mandarlo'], [desvia('casa-sotano', 'sotano', 'busca la fuga en el sótano', 15), azar(0.4, [el({ sospecha: 2 }), nota('Sube con la linterna en la mano. «Abajo no gotea nada.»')])]),
  '3.09': d3(LIBRE, 'tu-casa', ['op-mandarlo'], [desvia('fuera-camino', 'manejar', 'llevó tu coche a cargar gasolina', 40), bandera('sin-coche', 40)]),
  '3.10': d3(LIBRE, 'tu-casa', ['op-mandarlo'], [desvia('fuera-calle', 'tienda', 'fue por tu paquete', 45), azar(0.3, [el({ sospecha: 3 }), nota('Vuelve con las manos vacías. «No había nada a tu nombre.»')])]),
  '3.11': d3(LIBRE, 'tu-casa', ['op-mandarlo'], [desvia('fuera-calle', 'caminar', 'salió a dar una vuelta', 20, 0.3)]),
  '3.12': d3([...LIBRE, 'conoces-a-su-companero'], 'celular', ['op-mandarlo'], [desvia('trabajo-oficina', 'trabajar', 'lo llamaron de la oficina', 90), favor('companero')], { texto: 'Escribirle a su compañero' }),
};

const COCHE = 'coche';
const CAM = 'en-el-camino';

export const SPEC_5 = {
  // Él manda a otro por ti
  '5.01': {
    otro: 'hermano',
    cuando: ['tu-fuera-de-casa', 'el-manda-por-ti', 'otro-es-su-hermano', 'otro-dijo-si'],
    mom: CAM,
    lug: COCHE,
    falta: ['ev-manda-por-ti', 'lug-coche-otro', 'op-orillarse'],
    ops: [op('que-venga', 'Que venga su hermano', [quitaB('manda-por-ti'), llega, vas('coche-del-otro')], { luego: [op('orillarse', 'Pedirle que se orille', [acto({ entra: 'nunca', postura: 'sentada', despues: [pasa(15), azar(0.3, [mensaje('el', '¿Ya vienen? Salieron hace rato.', 3), el({ sospecha: 4 })])] })]), op('derecho', 'Ir derecho a casa', [vas('casa-habitacion')])] }), NO('Me voy sola')],
  },
  '5.02': {
    otro: 'amigo',
    cuando: ['tu-fuera-de-casa', 'el-manda-por-ti', 'otro-es-su-mejor-amigo', 'otro-dijo-si'],
    mom: CAM,
    lug: COCHE,
    falta: ['ev-manda-por-ti', 'lug-coche-otro', 'op-pasarte-atras'],
    ops: [op('que-venga', 'Que venga su mejor amigo', [quitaB('manda-por-ti'), llega, vas('coche-del-otro')], { luego: [op('atras', 'Pasarte atrás', [acto({ entra: 'nunca', postura: 'encima', despues: [pasa(15)] })]), op('derecho', 'Ir derecho a casa', [vas('casa-habitacion')])] }), NO('Me voy sola')],
  },
  '5.03': {
    otro: 'companero',
    cuando: ['tu-en-su-trabajo', 'el-trabaja', 'otro-es-su-companero', 'otro-dijo-si'],
    mom: CAM,
    lug: COCHE,
    falta: ['op-aventon', 'lug-coche-otro'],
    ops: [op('aventon', 'Pedirle un aventón a su compañero', [llega, vas('coche-del-otro'), nota('Él se queda en su escritorio. «Váyanse con cuidado.»')], { luego: [op('orillarse', 'Decirle que se orille', [acto({ entra: 'nunca', postura: 'sentada', despues: [pasa(15)] })]), op('derecho', 'Ir derecho a casa', [vas('casa-habitacion')])] })],
  },
  '5.04': {
    otro: 'hermano',
    cuando: ['el-pide-recoger', 'otro-es-su-hermano', 'otro-dijo-si'],
    mom: CAM,
    lug: COCHE,
    falta: ['ev-pide-recoger', 'op-no-arrancar'],
    ops: [op('aceptar', 'Aceptar el favor', [quitaB('pide-recoger'), vas('coche'), llega, el({ tierno: 6 })], { luego: [op('no-arrancar', 'No arrancar todavía', [acto({ entra: 'nunca', postura: 'sentada', despues: [pasa(10)] })]), op('arrancar', 'Arrancar', [vas('casa-habitacion')])] }), NO('Decirle que no puedes')],
  },
  // Él se baja del coche
  '5.05': {
    otro: 'pasajero',
    cuando: ['van-los-tres', 'parada-tienda'],
    mom: CAM,
    lug: COCHE,
    falta: ['ev-van-los-tres', 'op-aprovechar'],
    ops: [op('aprovechar', 'Aprovechar', [desvia('fuera-tienda', 'tienda', 'está en la fila de la tienda', 6), quitaB('parada'), acto({ cerca: true, entra: 88, postura: 'sentada' })], { detalle: 'Dura lo que dura la fila.' })],
  },
  '5.06': {
    tipo: 'decision',
    otro: 'pasajero',
    cuando: ['van-los-tres', 'parada-gasolina'],
    mom: CAM,
    lug: COCHE,
    falta: ['ev-van-los-tres', 'op-abrir-piernas'],
    ops: [op('abrir', 'Abrir las piernas', [desvia('fuera-tienda', 'tienda', 'paga la gasolina', 3), quitaB('parada'), sat(14, 'Con la mano, y él a diez pasos'), interes(6), marca('mojada'), pasa(2)], { detalle: 'Dos minutos. Vuelves con la falda arrugada.' })],
  },
  '5.07': {
    otro: 'pasajero',
    cuando: ['van-los-tres', 'parada-descompostura'],
    mom: CAM,
    lug: COCHE,
    falta: ['ev-van-los-tres', 'op-quedarte-coche'],
    ops: [op('quedarte', 'Quedarte en el coche', [desvia('fuera-calle', 'caminar', 'fue a buscar un mecánico', 40), quitaB('parada'), acto({ entra: 'nunca', postura: 'encima', despues: [bandera('llega-tomado', 60)] })], { detalle: 'Él tarda 40 minutos.' })],
  },
  '5.08': {
    otro: 'pasajero',
    cuando: ['el-dormido-en-el-coche'],
    mom: CAM,
    lug: COCHE,
    falta: ['ev-dormido-coche', 'op-agacharte'],
    ops: [op('agacharte', 'Agacharte', [acto({ base: 6, boca: true, cerca: true, entra: 'nunca', despues: [marca('boca'), marca('sabor'), azar(0.2, [el({ sospecha: 5 }), nota('El coche frena en seco. Atrás, él abre un ojo y lo vuelve a cerrar.')])] })])],
  },
  '5.09': {
    tipo: 'decision',
    otro: 'pasajero',
    cuando: ['van-los-tres', 'sin-parada'],
    mom: CAM,
    lug: COCHE,
    falta: ['ev-van-los-tres', 'op-chamarra'],
    ops: [op('chamarra', 'Taparte con la chamarra', [sat(14, 'Con la mano, y él al volante'), interes(6), marca('mojada'), pasa(8), azar(0.25, [el({ sospecha: 6 }), nota('Él acomoda el espejo. Sacas la mano de golpe.')])])],
  },
  // Tú vas manejando
  '5.10': {
    tipo: 'decision',
    otro: 'sigue',
    cuando: ['tu-en-tu-coche', 'otro-te-sigue'],
    mom: 'tu-sales',
    lug: COCHE,
    falta: ['op-dejarlo'],
    ops: [op('dejarlo', 'Dejarlo', [sat(4, 'Te metió la mano mientras manejabas'), interes(5), marca('mojada'), pasa(6), azar(0.15, [cobra(300, 'Multa por pasarte el alto'), nota('Te pasas el alto. La cámara dispara el flash.')])])],
  },
  '5.11': {
    otro: 'sigue',
    cuando: ['tu-en-tu-coche', 'es-de-noche', 'otro-te-sigue'],
    mom: 'tu-sales',
    lug: COCHE,
    falta: ['op-orillarte'],
    ops: [op('orillarte', 'Orillarte', [acto({ entra: 'nunca', postura: 'sentada', despues: [pasa(20)] })], { detalle: 'Nadie pasa a esa hora. Llegas tarde.' })],
  },
  '5.12': {
    otro: 'sigue',
    cuando: ['tu-en-coche-del-otro', 'otro-te-sigue'],
    mom: 'tu-sales',
    lug: COCHE,
    falta: ['op-agacharte', 'lug-coche-otro'],
    ops: [op('agacharte', 'Agacharte', [acto({ base: 6, boca: true, entra: 'nunca', despues: [marca('voz'), marca('boca'), marca('sabor')] })])],
  },
  // Estacionados
  '5.13': { otro: 'sigue', cuando: ['coche-en-casa', 'el-ve-series', 'otro-te-sigue'], mom: 'el-en-casa', lug: COCHE, ops: [CERRAR({ cerca: true, entra: 'nunca', despues: [azar(0.2, [el({ sospecha: 6 }), nota('Se mueve la cortina de tu cuarto. Alguien se asomó.')])] })] },
  '5.14': { otro: 'sigue', cuando: ['coche-en-gym', 'el-entrena', 'otro-te-sigue'], mom: 'el-en-la-calle', lug: COCHE, ops: [CERRAR({ cerca: true })] },
  '5.15': { otro: 'sigue', cuando: ['coche-en-trabajo', 'el-en-su-escritorio', 'otro-te-sigue'], mom: 'el-trabaja', lug: COCHE, ops: [CERRAR({ cerca: true, entra: 'nunca', despues: [azar(0.3, [testigo('companeros')])] })] },
  '5.16': {
    otro: 'sigue',
    cuando: ['tu-en-el-bar', 'tu-no-traes-400', 'otro-te-sigue'],
    mom: 'tu-sales',
    lug: COCHE,
    falta: ['op-mejor-coche'],
    ops: [op('coche', 'Mejor en el coche', [vas('coche'), acto({ entra: 'nunca', postura: 'sentada', despues: [cansa(15)] })], { detalle: 'No cuesta nada. Es más incómodo.' })],
  },
  '5.17': {
    otro: 'sigue',
    cuando: ['coche-en-callejon', 'es-de-noche', 'otro-te-sigue'],
    mom: 'tu-sales',
    lug: COCHE,
    falta: ['op-apagar-luces'],
    ops: [op('luces', 'Apagar las luces y cerrar la puerta', [acto({ entra: 'nunca' })], { detalle: 'A oscuras nadie te reconoce.' })],
  },
  '5.18': { otro: 'sigue', cuando: ['llueve', 'tu-en-tu-coche', 'otro-te-sigue'], mom: 'cuando-sea', lug: COCHE, falta: ['ev-lluvia', 'ras-vidrio'], ops: [CERRAR({ entra: 'nunca', despues: [rastro('vidrio')] })] },
  '5.19': {
    otro: 'sigue',
    cuando: ['tu-en-coche-del-otro', 'el-en-casa', 'es-de-noche', 'otro-te-sigue'],
    mom: 'el-te-espera',
    lug: COCHE,
    falta: ['op-una-mas', 'lug-coche-otro', 'sen-te-trajo'],
    ops: [op('una-mas', 'Una más', [acto({ cerca: true, entra: 'nunca', postura: 'encima', despues: [marca('te-trajo')] })], { detalle: 'Entras a casa recién cogida, sin tiempo de limpiarte.' })],
  },
  // En taxi
  '5.20': {
    otro: 'sigue',
    cuando: ['tu-en-el-taxi', 'otro-te-sigue'],
    mom: 'tu-sales',
    lug: COCHE,
    falta: ['lug-taxi', 'op-aqui-mismo-taxi', 'pre-taxi'],
    ops: [op('aqui', 'Aquí mismo', [acto({ publico: true, entra: 'nunca', postura: 'encima', despues: [azar(0.5, [testigo('taxista')], [cobra(200, 'Propina del taxi'), nota('El taxista estira la mano sin voltear. «Con doscientos se me olvida.»')])] })]), op('seguir', 'Seguir el viaje', [{ k: 'sigue-viaje' }])],
  },
  '5.21': {
    otro: 'taxista',
    cuando: ['tu-en-el-taxi', 'es-de-noche', 'otro-es-el-taxista'],
    mom: 'tu-sales',
    lug: COCHE,
    falta: ['lug-taxi', 'per-taxista', 'op-estacionarse', 'pre-taxi'],
    ops: [op('lucirte', 'Lucirte', [azar(0.75, [nota('Te ve por el retrovisor y baja la velocidad.')], [nota('Sube el volumen del radio y no te voltea a ver.')])], { luego: [op('estacionarse', 'Pedirle que se estacione', [acto({ entra: 'nunca', postura: 'encima', despues: [nota('No te cobra el viaje. «Ya sé dónde vives, güera.»'), bandera('taxista-sabe', 0)] })]), op('seguir', 'Seguir el viaje', [{ k: 'sigue-viaje' }])] }), op('seguir', 'Seguir el viaje', [{ k: 'sigue-viaje' }])],
  },
};

const N = 'el-duerme';
const CASA = 'tu-casa';
/** Lo que puede pasar si haces ruido con él dormido: solo sospecha. */
const ruido = (p, n, texto) => azar(p, [el({ sospecha: n }), nota(texto)]);

export const SPEC_9 = {
  // Ahí mismo, en la casa
  '9.01': {
    otro: 'sotano',
    cuando: [...NOCHE, 'otro-en-el-sotano'],
    mom: N,
    lug: CASA,
    falta: ['op-levantarte', 'pre-esconder-sotano', 'sen-pies'],
    ops: [op('levantarte', 'Levantarte sin ruido', [levantarte, vas('casa-sotano'), llega, bandera('fuera-de-la-cama', 240), acto({ cerca: true, entra: 'nunca', postura: 'agachada', despues: [marca('pies'), marca('polvo')] })], { detalle: 'Bajas al sótano descalza.' })],
  },
  '9.02': {
    otro: 'cita',
    cuando: [...NOCHE, 'cita-esta-noche'],
    mom: N,
    lug: CASA,
    falta: ['op-levantarte', 'op-abrirle', 'lug-pasillo'],
    ops: [op('levantarte', 'Levantarte sin ruido', [levantarte, vas('casa-pasillo'), bandera('fuera-de-la-cama', 240)], { luego: [op('abrirle', 'Abrirle', [llega, acto({ publico: true, cerca: true, entra: 'nunca', postura: 'cargada', despues: [ruido(0.25, 5, 'Adentro rechina la cama. Él se dio la vuelta.')] })])] })],
  },
  '9.03': {
    otro: 'cita',
    cuando: [...NOCHE, 'cita-esta-noche'],
    mom: N,
    lug: CASA,
    falta: ['op-levantarte'],
    ops: [op('levantarte', 'Levantarte sin ruido', [levantarte, vas('casa-bano'), llega, bandera('fuera-de-la-cama', 240)], { luego: [CERRAR({ cerca: true, entra: 'nunca', postura: 'sentada', despues: [ruido(0.15, 5, 'Alguien mueve la manija por fuera. «¿Estás ahí?»')] }, 'Poner el pestillo y cerrar la puerta')] })],
  },
  '9.04': {
    otro: 'cita',
    cuando: [...NOCHE, 'cita-esta-noche'],
    mom: N,
    lug: CASA,
    falta: ['op-bajarte-alfombra', 'pos-alfombra', 'reg-frente-dormido'],
    ops: [op('alfombra', 'Bajarte a la alfombra', [llega, bandera('fuera-de-la-cama', 240), acto({ cerca: true, frente: true, entra: 'nunca', postura: 'misionero', despues: [marca('rodillas'), ruido(0.25, 8, 'Él suspira y deja caer un brazo por la orilla de la cama. No abre los ojos.')] })], { detalle: 'Es lo más arriesgado: él duerme a un brazo de distancia.' })],
  },
  '9.05': {
    otro: 'closet',
    cuando: [...NOCHE, 'otro-en-el-closet'],
    mom: N,
    lug: CASA,
    falta: ['op-meterte-closet', 'pos-closet', 'ras-ropa-de-el'],
    ops: [op('closet', 'Meterte al clóset', [bandera('fuera-de-la-cama', 240), acto({ cerca: true, entra: 'nunca', postura: 'reves', despues: [rastro('ropa-de-el')] })])],
  },
  '9.06': {
    otro: 'cita',
    cuando: [...NOCHE, 'cita-esta-noche'],
    mom: N,
    lug: CASA,
    falta: ['op-levantarte'],
    ops: [op('levantarte', 'Levantarte sin ruido e ir a tu coche', [levantarte, vas('coche'), llega, bandera('fuera-de-la-cama', 240), acto({ entra: 'nunca', postura: 'sentada', despues: [ruido(0.15, 5, 'Arriba se prende la luz del cuarto y se vuelve a apagar.')] })])],
  },
  '9.07': {
    otro: 'cita',
    cuando: [...NOCHE, 'cita-esta-noche'],
    mom: N,
    lug: CASA,
    falta: ['op-salir-escalera', 'lug-escalera'],
    ops: [op('escalera', 'Salir a la escalera', [levantarte, vas('edificio-escalera'), llega, bandera('fuera-de-la-cama', 240), acto({ publico: true, entra: 'nunca', postura: 'sentada', despues: [marca('pies'), azar(0.2, [testigo('vecinos')])] })])],
  },
  // Alguien se quedó a dormir
  '9.08': {
    otro: 'huesped',
    cuando: [...NOCHE, 'alguien-se-quedo-a-dormir', 'otro-es-su-mejor-amigo'],
    mom: N,
    lug: CASA,
    falta: ['op-levantarte', 'op-ir-al-sillon', 'ev-huesped'],
    ops: [op('levantarte', 'Levantarte sin ruido', [levantarte, bandera('fuera-de-la-cama', 240)], { luego: [op('sillon', 'Ir al sillón', [vas('casa-sotano'), llega, acto({ cerca: true, entra: 'nunca', postura: 'encima', despues: [rastro('sillon')] })])] })],
  },
  '9.09': {
    otro: 'huesped',
    cuando: [...NOCHE, 'alguien-se-quedo-a-dormir', 'otro-es-su-hermano'],
    mom: N,
    lug: CASA,
    falta: ['op-levantarte', 'op-ir-por-agua', 'ev-huesped', 'lug-pasillo'],
    ops: [op('levantarte', 'Levantarte sin ruido', [levantarte, bandera('fuera-de-la-cama', 240)], { luego: [op('agua', 'Ir por agua', [vas('casa-pasillo'), llega, acto({ publico: true, cerca: true, entra: 'nunca', postura: 'sentada', despues: [interes(-4), nota('Se sube el pantalón sin verte. En la mañana no te va a mirar.')] })])] })],
  },
  '9.10': {
    otro: 'huesped',
    cuando: [...NOCHE, 'alguien-se-quedo-a-dormir', 'otro-es-su-companero'],
    mom: N,
    lug: CASA,
    falta: ['op-levantarte', 'op-bajar-cobija', 'ev-huesped'],
    ops: [op('levantarte', 'Levantarte sin ruido', [levantarte, bandera('fuera-de-la-cama', 240)], { luego: [op('cobija', 'Bajar con una cobija', [vas('casa-sotano'), llega, acto({ cerca: true, entra: 'nunca', postura: 'misionero', despues: [marca('polvo')] })])] })],
  },
  // Te sales de la casa
  '9.11': {
    otro: 'ex',
    cuando: [...NOCHE, 'tu-ex-escribio', 'otro-es-tu-ex'],
    mom: N,
    lug: COCHE,
    falta: ['op-salir-ex', 'ev-ex-escribe', 'lug-coche-otro', 'ras-mensaje'],
    ops: [op('salir', 'Salir', [quitaB('ex-escribio'), levantarte, vas('coche-del-otro'), llega, bandera('fuera-de-la-cama', 240), acto({ entra: 'nunca', postura: 'encima', despues: [rastro('mensaje')] })], { detalle: 'Su coche está a media cuadra, con las luces apagadas.' }), NO('No contestar')],
  },
  '9.12': {
    otro: 'amigo',
    cuando: [...NOCHE, 'otro-es-su-mejor-amigo', 'otro-dijo-si'],
    mom: N,
    lug: 'casa-de-otro',
    falta: ['op-levantarte'],
    ops: [op('levantarte', 'Levantarte sin ruido e ir a su casa', [levantarte, vas('casa-del-otro'), llega, bandera('fuera-de-la-cama', 300)], { luego: [CERRAR({ entra: 'nunca' })] })],
  },
  '9.13': {
    otro: 'vecino',
    cuando: [...NOCHE, 'quedaste-con-el-vecino', 'otro-es-el-vecino'],
    mom: N,
    lug: CASA,
    falta: ['op-cruzar-vecino', 'per-vecino', 'lug-entrada-vecino', 'pre-vecino'],
    ops: [op('cruzar', 'Cruzar con el vecino', [levantarte, vas('vecino-entrada'), llega, bandera('fuera-de-la-cama', 240), acto({ cerca: true, entra: 'nunca', postura: 'cargada', despues: [marca('pies'), bandera('vecino-sabe')] })], { detalle: 'Son seis pasos de tu puerta a la suya.' })],
  },
  '9.14': {
    otro: 'extrano',
    cuando: [...NOCHE, 'nadie-apalabrado'],
    mom: N,
    lug: 'calle',
    falta: ['op-salir-calle', 'sen-cigarro'],
    ops: [op('salir', 'Salir a la calle', [levantarte, vas('callejon'), bandera('fuera-de-la-cama', 300)], { luego: [op('lucirte', 'Lucirte', [azar(0.8, [llega, acto({ publico: true, entra: 'nunca', postura: 'agachada', despues: [marca('cigarro'), marca('polvo')] })], [nota('El único que pasa ni te voltea a ver.')])]), op('volver', 'Volver a casa', [vas('casa-habitacion')])] })],
  },
  '9.15': {
    otro: 'cita',
    cuando: [...NOCHE, 'cita-esta-noche', 'tu-traes-400'],
    mom: N,
    lug: 'hotel',
    falta: ['op-levantarte'],
    ops: [op('levantarte', 'Levantarte sin ruido y pedir un taxi al hotel', [levantarte, cobra(90, 'Taxi al hotel'), cobra(400, 'Cuarto de hotel'), vas('hotel-cuarto'), llega, bandera('fuera-de-la-cama', 360)], { detalle: 'Taxi y $400 del cuarto.', luego: [CERRAR({ entra: 'nunca', despues: [azar(0.2, [mensaje('el', '¿Dónde estás? Desperté y no estabas.', 2), el({ sospecha: 8 })])] })] })],
  },
  // Lo que puede pasar esa noche
  '9.16': {
    otro: 'ladron',
    cuando: [...NOCHE, 'ladron-en-la-casa', 'otro-es-el-ladron'],
    mom: N,
    lug: CASA,
    falta: ['ev-ladron', 'per-ladron', 'op-no-gritar', 'ras-ventana'],
    ops: [
      op('no-gritar', 'No gritar', [quitaB('ladron'), nota('Te ve desde la puerta, con tu bolsa en la mano. Te llevas un dedo a la boca.')], { luego: [op('sotano', 'Llevártelo al sótano', [vas('casa-sotano'), llega, bandera('fuera-de-la-cama', 240), acto({ cerca: true, entra: 'nunca', postura: 'agachada', despues: [rastro('ventana'), bandera('ladron-conocido'), marca('polvo')] })]), op('senalar', 'Señalarle la salida', [rastro('ventana')])] }),
      op('gritar', 'Gritar', [quitaB('ladron'), rastro('ventana'), el({ tierno: 6 }), desvia('casa-habitacion', 'casa', 'revisa las ventanas', 30), nota('El ladrón brinca por la ventana. Él despierta de golpe y te abraza.')]),
    ],
  },
  '9.17': {
    tipo: 'decision',
    otro: 'ladron',
    cuando: ['ladron-conocido', 'tu-en-casa', 'es-de-noche', 'otro-es-el-ladron'],
    mom: N,
    lug: CASA,
    falta: ['op-ventana', 'per-ladron', 'ras-ventana'],
    ops: [op('ventana', 'Dejar la ventana sin seguro', [cita('noche'), rastro('ventana'), bandera('ventana-sin-seguro', 600)], { detalle: 'Él va a notar que la ventana amanece abierta.' })],
  },
  '9.18': {
    tipo: 'evento',
    otro: 'nadie',
    cuando: ['el-se-mueve'],
    mom: N,
    lug: CASA,
    falta: ['ev-el-se-mueve', 'op-contestar-dormido'],
    ops: [
      op('bano', '«Al baño»', [quitaB('el-se-mueve'), cree(0.75, [bandera('prisa', 60), retoma], [el({ sospecha: 4 }), desvia('casa-habitacion', 'casa', 'se quedó despierto', 20), nota('«Te espero.» Se sienta en la cama y prende la lámpara.')])]),
      op('agua', '«Por agua»', [quitaB('el-se-mueve'), cree(0.75, [bandera('prisa', 60), retoma], [el({ sospecha: 4 }), desvia('casa-habitacion', 'casa', 'se quedó despierto', 20), nota('«Tráeme a mí también.» Y ya no se duerme.')])]),
      op('acostarte', 'Volver a acostarte', [quitaB('el-se-mueve'), nota('Te quedas quieta hasta que vuelve a respirar parejo.')]),
    ],
  },
  '9.19': {
    otro: 'si',
    cuando: ['el-duerme-pastillas', 'tu-en-tu-habitacion', 'otro-dijo-si'],
    mom: N,
    lug: CASA,
    falta: ['pre-pastillas-el', 'reg-frente-dormido'],
    ops: [op('abrirle', 'Abrirle y cerrar la puerta', [llega, acto({ cerca: true, frente: true, entra: 'nunca', despues: [bandera('amanece-confundido', 480)] })], { detalle: 'No se despierta con nada.' })],
  },
  '9.20': {
    tipo: 'decision',
    otro: 'nadie',
    cuando: ['acabas-de-volver', 'el-duerme'],
    mom: N,
    lug: CASA,
    falta: ['op-volver-cama'],
    ops: [
      op('volver', 'Volver a la cama', [quitaB('fuera-de-la-cama'), suelta, vas('casa-habitacion'), sat(3, 'Te acostaste junto a él sin bañarte'), rastro('sabanas')], { detalle: 'Las sábanas amanecen manchadas.' }),
      op('banarte', 'Bañarte antes', [quitaB('fuera-de-la-cama'), suelta, limpia, pasa(15), vas('casa-habitacion'), azar(0.3, [el({ sospecha: 4 }), nota('El agua lo despierta. «¿Te estás bañando a esta hora?»')])], { detalle: 'El ruido del agua puede despertarlo.' }),
    ],
  },
};
