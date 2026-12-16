/**
 * QUIÉN SE DIBUJA EN EL CUARTO
 * Arma la lista de figuras del escenario: la gente presente, él (normal o encerrado) y lo que quedó
 * en el cuarto (tirados, atados, bolsas). No guarda nada: recibe el estado y devuelve la lista.
 */
import type { Figura } from '../escenario/escenario-caminar';
import type { Gesto } from '../caras/caras-lista-de-gestos';
import { CHICO_PARADO } from '../chico/chico-cuerpo-y-poses';
import { LOOK_EL, LOOK_INTERNADO, LOOK_PRESO } from '../datos/datos-lugares-personas-y-tiempos';
import type { Persona } from '../datos/datos-lugares-personas-y-tiempos';
import { ETIQUETA } from '../datos/textos-arma-y-sotano';
import { personas } from '../reacciones/reacciones-del-mundo';
import type { Estado } from '../reacciones/reacciones-del-mundo';
import { corazones } from '../reacciones/reacciones-momento-a-solas';
import { bultosAqui, caidosAqui, presosAqui } from '../reacciones/arma-y-sotano';
import { gestoGastado, lookGastado, poseGastada } from '../chico/desgaste-de-el';
import { GESTO_OTRO, OJOS_CERRADOS, gesto, gestoEncerrado } from './ayudas';

export interface DatosGente {
  e: Estado;
  /** las personas presentes en el cuarto (sin la que está pendiente) */
  aqui: readonly { p: Persona }[];
  /** dónde se para cada quien */
  xs: Record<string, number>;
  ancho: number;
  aquiEl: boolean;
  encerradoAqui: boolean;
  /** con quien ya estuvo y está cerca: se le nota */
  conQuienEstuvo: string | null;
  elCeloso: boolean;
  gestoEl: Gesto;
  /** tramo de 20 minutos: cambia la cara de él encerrado */
  tramo20: number;
  /** dónde cayó cada quien (para dibujarlo donde estaba) */
  xTirado: Record<string, { lugar: string; x: number }>;
}

export function armarGente(d: DatosGente): Figura[] {
  const { e, aqui, xs, ancho, aquiEl, encerradoAqui, conQuienEstuvo, elCeloso, gestoEl, tramo20, xTirado } = d;

  const gente: Figura[] = aqui.map(({ p }) => {
    const n = corazones(e, p);
    // con quien ya estuvo: al tenerla cerca se le para (se le marca en el pantalón)
    const excitado = conQuienEstuvo === p.id;
    return {
      id: p.id,
      nombre: p.nombre,
      x: xs[p.id],
      look: p.look,
      g: gesto(excitado || n >= 4 ? 'embobado' : GESTO_OTRO[p.rasgo]),
      corazones: n,
      pose: excitado ? { ...CHICO_PARADO, ereccion: 1 } : undefined,
    };
  });

  // Encerrado: en la cárcel agarrado a las rejas; en el psiquiátrico con la camisa de fuerza.
  if (encerradoAqui && e.encierro) {
    const preso = e.encierro.tipo === 'carcel';
    const sedado = e.encierro.dosis === 'sedar';
    gente.unshift({
      id: 'el',
      nombre: e.nombre,
      // Cerca de la entrada, para que lo veas en cuanto llegas.
      x: Math.round(ancho * (preso ? 0.31 : 0.33)),
      look: preso ? LOOK_PRESO : LOOK_INTERNADO,
      g: gestoEncerrado(e, tramo20),
      corazones: null,
      esEl: true,
      encierro: preso ? 'carcel' : 'camisa',
      pose: preso ? { ...CHICO_PARADO, izq: [150, -40], der: [150, -40] } : { ...CHICO_PARADO, izq: [6, -115], der: [6, -115], cab: sedado ? 16 : 6, inc: sedado ? 4 : 0 },
    });
  } else if (aquiEl) {
    // Se le nota el quiebre: más pálido, la ropa apagada, encorvado, ojeras, greñas y barba.
    // En pasos de 5 para que no se redibuje a cada rato.
    const q = Math.round(e.quiebre / 5) * 5;
    gente.unshift({ id: 'el', nombre: e.nombre, x: xs.el, look: lookGastado(q), g: gestoGastado(elCeloso ? gesto('receloso') : gestoEl, q), pose: poseGastada(q), corazones: null, esEl: true });
  }

  // Lo que quedó en el cuarto: tirados, atados, bolsas. Son cosas del cuarto, no gente con quien hablar.
  const lookDe = (id: string) => (id === 'el' ? LOOK_EL : (personas(e.ciclo).find((p) => p.id === id)?.look ?? LOOK_EL));
  caidosAqui(e).forEach((c, i) => {
    const enBolsas = c.estado === 'muerto' && c.bolsas >= 2;
    gente.push({
      id: `caido:${c.id}`,
      nombre: (enBolsas ? ETIQUETA.bolsas : ETIQUETA[c.estado]).replaceAll('{p}', c.nombre),
      x: Math.max(120, Math.min(ancho - 120, xTirado[c.id]?.lugar === c.lugar ? xTirado[c.id].x : Math.round(ancho * (0.46 + 0.16 * i)))),
      look: lookDe(c.id),
      g: c.estado === 'herido' ? gesto('suplica') : OJOS_CERRADOS(),
      corazones: null,
      tirado: enBolsas ? 'bolsas' : 'piso',
      sangre: c.estado !== 'sedado',
      quieto: c.estado === 'muerto',
    });
  });
  presosAqui(e).forEach((p, i) => {
    const debil = Math.max(p.hambre, p.sed);
    gente.push({
      id: `preso:${p.id}`,
      nombre: ETIQUETA.atado.replaceAll('{p}', p.nombre),
      x: Math.round(ancho * (0.36 + 0.1 * i)),
      look: lookDe(p.id),
      g: !p.despierto ? OJOS_CERRADOS() : debil >= 60 ? gesto('derrumbado') : gesto(p.cinta ? 'suplica' : 'llanto'),
      corazones: null,
      tirado: 'atado',
      cinta: p.cinta,
      pose: { ...CHICO_PARADO, cab: !p.despierto || debil >= 60 ? 18 : 4, inc: debil >= 60 ? 4 : 0 },
    });
  });
  bultosAqui(e).forEach((b, i) => gente.push({ id: `bulto:${b.id}`, nombre: ETIQUETA.ropa, x: Math.round(ancho * (0.7 - 0.08 * i)), look: LOOK_EL, g: gesto('neutra'), corazones: null, tirado: 'ropa' }));

  return gente;
}
