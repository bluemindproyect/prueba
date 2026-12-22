// Acción 10 (llegar de madrugada: 30 llegadas) y acción 19 (el segundo del día: 6 reacciones).
import { CERRAR, abre, acto, azar, bandera, cansa, cree, el, excusa, existente, interes, limpia, nota, op, pasa, quita, rastro, suelta } from './spec-ayudas.mjs';

const L = (senal, falta, ops) => ({ tipo: 'llegada', otro: 'nadie', cuando: ['llegas-de-madrugada', senal], mom: 'el-te-espera', lug: 'tu-casa', falta: ['ev-llegada', 'op-excusas', ...falta], ops });
const calla = (texto, n, mas = []) => op('nada', texto, [el({ sospecha: n }), ...mas]);
const antes = (id, texto, hace, detalle) => op(id, texto, hace, { detalle: detalle ?? 'Antes de entrar.' });

export const SPEC_10 = {
  // Se te nota en el cuerpo
  '10.01': L('duro-mucho', ['sen-pinguino'], [excusa('gym', '«Me torcí en el gym»', 2, 6), excusa('zapatos', '«Son los zapatos»', 2, 6), calla('No decir nada', 6)]),
  '10.02': L('traes-adentro', ['ras-sillon'], [op('bano', 'Pararte al baño', [el({ sospecha: 4 }), nota('Te paras de golpe, con los muslos apretados. Él te sigue con la mirada.')]), op('cruzar', 'Cruzar las piernas', [azar(0.5, [nota('Aprietas y aguantas. No se sale nada.')], [rastro('sillon')])]), op('sentada', 'Quedarte sentada', [rastro('sillon')], { detalle: 'El sillón queda manchado.' })]),
  '10.03': L('muy-cansada', [], [excusa('copas', '«Me tomé dos copas»', 2, 5), excusa('comida', '«No comí nada»', 2, 5)]),
  '10.04': L('fue-muy-duro', ['sen-no-sentarse'], [excusa('caida', '«Me caí»', 3, 6), excusa('espalda', '«Me duele la espalda»', 3, 6), op('de-pie', 'Comer de pie', [el({ sospecha: 3, tierno: 2 }), nota('«A ver, déjame revisarte.» Te levanta la blusa por atrás.')])]),
  '10.05': L('rodillas-marcadas', ['sen-rodillas', 'op-antes-de-entrar'], [excusa('sentadillas', '«Hice sentadillas»', 2, 6), excusa('arete', '«Me hinqué a buscar un arete»', 2, 6), antes('luz', 'Apagar la luz antes', [nota('Apagas la luz del pasillo antes de que te vea las piernas.')], 'No las ve.')]),
  '10.06': L('voz-ronca', ['sen-voz'], [excusa('karaoke', '«Canté en el karaoke»', 2, 4, { mas: [bandera('te-cuida', 90)] }), excusa('enferma', '«Me voy a enfermar»', 2, 4, { mas: [bandera('te-cuida', 90)] }), calla('Contestar con señas', 4)]),
  '10.07': L('boca-hinchada', ['sen-boca'], [excusa('mordida', '«Me mordí»', 2, 4), excusa('picoso', '«Comí algo picoso»', 2, 4), op('besarlo', 'Besarlo tú primero', [abre('59.01')])]),
  '10.08': L('traes-chupeton', ['sen-chupeton', 'op-antes-de-entrar'], [antes('pelo', 'Taparlo con el pelo', [azar(0.6, [nota('Te acomodas el pelo sobre el cuello. No lo ve.')], [el({ sospecha: 12 }), nota('Te aparta el pelo para besarte. Se queda viendo la marca.')])]), antes('bufanda', 'Ponerte la bufanda', [bandera('chupeton-tapado', 0)], 'No lo ve hoy. Mañana hay que taparlo otra vez.'), excusa('golpe', '«Me pegué»', 6, 12), calla('Callarte', 12)]),
  '10.09': L('traes-moretones', ['sen-moretones', 'op-antes-de-entrar'], [excusa('mesa', '«Me pegué con la mesa»', 3, 8), antes('cortina', 'Cerrar la cortina', [nota('Te cambias a oscuras, de espaldas a él.')], 'No las ve.')]),
  // Se te nota en la ropa
  '10.10': L('botones-cruzados', ['op-antes-de-entrar'], [antes('espejo', 'Corregirte frente al espejo', [existente('corregir')], 'No pasa nada.'), calla('Entrar así', 6)]),
  '10.11': L('blusa-al-reves', [], [excusa('gym', '«Me cambié en el gym»', 2, 6), excusa('reir', 'Reírte: «Qué mensa»', 3, 6)]),
  '10.12': L('falta-una-pieza', [], [excusa('apretaba', '«Me lo quité, me apretaba»', 4, 8, { mas: [bandera('prenda-con-el-otro', 0)] }), calla('No voltear', 8, [bandera('prenda-con-el-otro', 0)])]),
  '10.13': L('prenda-ajena', [], [excusa('vale', '«Es de Vale»', 4, 8, { mas: [azar(0.3, [el({ sospecha: 7 }), nota('«Esa sudadera yo ya la vi en otro lado.»')])] }), excusa('grande', '«La compré grande»', 4, 8)]),
  '10.14': L('calzon-en-la-bolsa', ['sen-calzon-bolsa', 'ras-calzon-bajo-cama'], [op('patear', 'Pisarlo y patearlo bajo la cama', [azar(0.7, [quita('calzon-bolsa'), rastro('calzon-bajo-cama')], [el({ sospecha: 8 }), nota('Él lo levanta con dos dedos. «¿Y esto?»')])]), excusa('repuesto', '«Traía uno de repuesto»', 4, 8)]),
  '10.15': L('vestido-manchado', ['sen-mancha-vestido'], [excusa('sente', '«Me senté en algo»', 5, 10), excusa('pasta', '«Es pasta de dientes»', 5, 10)]),
  // Se te nota en el olor y en el pelo
  '10.16': L('hueles-a-otro', ['reg-olor-de-dos', 'op-antes-de-entrar'], [antes('esperar', 'Esperar afuera a que baje el olor', [pasa(30), el({ sospecha: 2 })], 'Llegas media hora más tarde.'), op('entrar', 'Entrar', [el({ sospecha: 6, siDos: 6 })], { detalle: 'Con la luz prendida y él a un paso.' })]),
  '10.17': L('locion-conocida', [], [excusa('saludo', '«Lo saludé hoy»', 5, 10, { mas: [el({ intriga: 5 })] }), excusa('medio-mundo', '«Así huele medio mundo»', 5, 10, { mas: [el({ intriga: 5 })] })]),
  '10.18': L('hueles-a-cigarro', ['sen-cigarro'], [excusa('vale', '«Vale sí fuma»', 1, 4), calla('No contestar', 4)]),
  '10.19': L('otro-jabon', ['sen-jabon'], [excusa('gym', '«Me bañé en el gym»', 2, 5), excusa('crema', '«Es crema nueva»', 2, 5)]),
  '10.20': L('pelo-mojado', ['sen-pelo-mojado', 'op-antes-de-entrar'], [excusa('alberca', '«Me metí a la alberca»', 2, 5), excusa('fuente', '«Me mojé en la fuente»', 2, 5), antes('secar', 'Secártelo antes de entrar', [pasa(10), quita('pelo-mojado')], 'Tardas 10 minutos más.')]),
  '10.21': L('algo-en-el-pelo', [], [excusa('gel', '«Es gel»', 5, 10), excusa('helado', '«Me cayó helado»', 5, 10)]),
  '10.22': L('traes-polvo', ['sen-polvo'], [excusa('pared', '«Me recargué en una pared»', 2, 5), op('blusa', 'Quitarte la blusa rápido', [azar(0.6, [quita('polvo'), nota('La avientas al cesto antes de que voltee.')], [el({ sospecha: 5 })])])]),
  '10.23': L('vienes-sudada', [], [excusa('taxi', '«No pasaba el taxi y caminé»', 1, 3), excusa('calor', '«Hace calor»', 1, 3)]),
  // Se te nota en lo que haces al llegar
  '10.24': L('vienes-sucia', ['reg-tres-noches-bano'], [op('banarte', 'Bañarte', [{ k: 'bano-noche' }], { detalle: 'Quita el olor y las manchas.' }), op('saludar', 'Saludarlo primero', [el({ sospecha: 4 }), nota('Te abraza. Se queda un segundo de más con la nariz en tu cuello.')])]),
  '10.25': L('traes-el-sabor', ['sen-sabor'], [op('esquivar', 'Esquivarlo', [el({ sospecha: 5, tierno: -6 })]), op('besarlo', 'Besarlo', [abre('59.01')])]),
  '10.26': L('otro-te-escribe', ['op-antes-de-entrar'], [excusa('vale', '«Es Vale»', 4, 8), calla('Voltear el teléfono', 8), antes('silenciar', 'Silenciarlo antes de entrar', [nota('Lo pones en silencio en la escalera. Vibra en tu bolsa y nadie lo oye.')], 'No pasa nada.')]),
  '10.27': L('el-tiene-ganas', [], [op('dejarlo', 'Dejarlo', [abre('60.01')]), op('cansada', '«Estoy cansada»', [el({ sospecha: 6, tierno: -20 })])]),
  '10.28': L('muy-cansada', [], [op('dormirte', 'Dejarte caer en la cama', [el({ sospecha: 3 }), pasa(60), azar(0.4, [el({ sospecha: 4 }), nota('Te quita los zapatos dormida. Ve todo lo que traes encima.')])])]),
  '10.29': L('fue-con-su-gente', [], [excusa('pregunta', '«¿Y a dónde fue?»', 4, 8), op('bano', 'Meterte al baño', [el({ sospecha: 8, intriga: 4 })])]),
  '10.30': L('te-trajeron', ['sen-te-trajo', 'op-antes-de-entrar'], [antes('cuadras', 'Bajarte a dos cuadras', [pasa(12), cansa(8), quita('te-trajo')], 'Llegas más tarde y más cansada.'), excusa('taxi', '«Era un taxi»', 3, 8), excusa('novio', '«El novio de Vale»', 3, 8)]),
};

const SEG = ['ya-cogiste-hoy-con-otro', 'tu-sin-banarte', 'tu-en-lugar-privado', 'otro-te-sigue'];
const R = (otro, rol, ops) => ({ tipo: 'reaccion', otro, cuando: [...SEG, rol], mom: 'cuando-sea', lug: 'tu-casa', falta: ['reg-segundo-reacciona', 'reg-bono-segundo', 'reg-bono-sin-banarte'], ops });

/** `sin` y `conoce` salen del borrador: lo que hace al notarlo, y lo que cambia si conoce al primero. */
export const SPEC_19 = (r) => ({
  '19.01': R('hermano', 'otro-es-su-hermano', [op('cerrar', 'Cerrar la puerta', [nota(r[0].sin, r[0].conoce), interes(0, 8), acto()])]),
  '19.02': R('amigo', 'otro-es-su-mejor-amigo', [op('cerrar', 'Cerrar la puerta', [nota(r[1].sin, r[1].conoce)], { luego: [op('banarte', 'Bañarte y volver', [limpia, pasa(15), acto()]), op('asi', 'Convencerlo así', [azar(0.35, [acto()], [suelta, interes(-6), nota('«Así no.» Agarra sus llaves y se va.')])])] })]),
  '19.03': R('companero', 'otro-es-su-companero', [op('cerrar', 'Cerrar la puerta', [nota(r[2].sin, r[2].conoce), acto({ base: 6 })])]),
  '19.04': R('tuamigo', 'otro-es-tu-mejor-amigo', [op('cerrar', 'Cerrar la puerta', [nota(r[3].sin, r[3].conoce), interes(0, -10), acto()])]),
  '19.05': R('ex', 'otro-es-tu-ex', [op('cerrar', 'Cerrar la puerta', [nota(r[4].sin, r[4].conoce), interes(4, 6), acto({ postura: 'perrito' })])]),
  '19.06': R('extrano', 'otro-es-un-desconocido', [op('cerrar', 'Cerrar la puerta', [nota(r[5].sin), acto()])]),
});
