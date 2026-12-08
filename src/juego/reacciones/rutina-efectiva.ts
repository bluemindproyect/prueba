import { LUGARES_BASE, LUGARES_DE_EL, LUGARES_ESPECIALES } from '../datos/datos-lugares-personas-y-tiempos';
import type { Actividad, Tramo } from '../datos/datos-lugares-personas-y-tiempos';
import { HACE_HUECO } from '../datos/textos-rutina-puerta-cuerpo';

/**
 * La rutina de él tal como pasa de verdad: la del día (`rutinaEl`) más lo que tú le cambias.
 * - `alargues`: minutos extra de un tramo (las distracciones); lo siguiente empieza después.
 * - `desvios`: ratos en que se va a otro lado (la tienda, buscar la cartera, regresar antes).
 *   Un desvío `secreto` no lo sabe el medallón: el tramo sigue «terminando» a su hora visible.
 * Entre dos tramos de zonas distintas, maneja. Todo en minutos absolutos (día × 1440 + minuto).
 * Funciones puras: no importa nada del motor.
 */

export interface Desvio {
  id: string;
  de: number;
  a: number;
  lugar: string;
  hace: string;
  act: Actividad;
  /** el medallón no lo ve venir (regresa antes, sin avisar) */
  secreto: boolean;
  /** a qué hora cree el medallón que termina este desvío (si regresa antes de lo dicho) */
  finVisible?: number;
}

export interface ModsRutina {
  /** minutos extra por tramo; clave `${dia}:${de}` */
  alargues: Record<string, number>;
  desvios: Desvio[];
}

export interface TramoEf {
  de: number;
  a: number;
  lugar: string;
  hace: string;
  act: Actividad;
  /** `${dia}:${de}` del tramo original, o `d:${id}` si es un desvío */
  clave: string;
  /** a qué hora cree el medallón que termina */
  finVisible: number;
  desvio: boolean;
}

export const modsVacios = (): ModsRutina => ({ alargues: {}, desvios: [] });

/** La zona de cualquier lugar (también los de él y las casas de otros). */
export function zonaDeId(id: string): string {
  const l = LUGARES_BASE.find((x) => x.id === id) ?? LUGARES_DE_EL.find((x) => x.id === id) ?? LUGARES_ESPECIALES.find((x) => x.id === id);
  if (l) return l.zona;
  const m = /^(.+)-(dormitorio|bano)$/.exec(id);
  return m ? `casa-${m[1]}` : 'fuera';
}

/** Los tramos efectivos de un día. */
export function rutinaEfectiva(base: readonly Tramo[], dia: number, mods: ModsRutina): TramoEf[] {
  const o = dia * 1440;
  const t: TramoEf[] = [...base]
    .sort((a, b) => a.de - b.de)
    .map((x) => {
      const clave = `${dia}:${x.de}`;
      const extra = mods.alargues[clave] ?? 0;
      return { de: o + x.de, a: o + x.a + extra, lugar: x.lugar, hace: x.hace, act: x.act ?? 'casa', clave, finVisible: o + x.a + extra, desvio: false };
    });
  // Si uno se alargó, el que sigue empieza después (y si ya no cabe, se lo salta).
  const empujados: TramoEf[] = [];
  for (const x of t) {
    const prev = empujados[empujados.length - 1];
    const de = prev && x.de < prev.a ? prev.a : x.de;
    if (de < x.a) empujados.push({ ...x, de });
  }
  // Los desvíos parten lo que haya en su rato.
  let lista = empujados;
  const dsv = mods.desvios.filter((d) => d.a > o && d.de < o + 1440).sort((a, b) => a.de - b.de);
  for (const d of dsv) {
    const de = Math.max(o, d.de);
    const a = Math.min(o + 1440, d.a);
    const out: TramoEf[] = [];
    for (const x of lista) {
      if (x.a <= de || x.de >= a) {
        out.push(x);
        continue;
      }
      if (x.de < de) out.push({ ...x, a: de, finVisible: d.secreto ? x.finVisible : de });
      if (x.a > a) out.push({ ...x, de: a });
    }
    out.push({ de, a, lugar: d.lugar, hace: d.hace, act: d.act, clave: `d:${d.id}`, finVisible: Math.max(a, d.finVisible ?? a), desvio: true });
    lista = out.sort((p, q) => p.de - q.de);
  }
  // Huecos: si cambia de zona, maneja; si no, anda por ahí.
  const final: TramoEf[] = [];
  for (const x of lista) {
    const prev = final[final.length - 1];
    if (prev && x.de > prev.a) {
      const mueve = zonaDeId(prev.lugar) !== zonaDeId(x.lugar);
      final.push({
        de: prev.a,
        a: x.de,
        lugar: mueve ? 'fuera-camino' : prev.lugar,
        hace: mueve ? HACE_HUECO.maneja : HACE_HUECO.anda,
        act: mueve ? 'manejar' : 'casa',
        clave: `h:${prev.a}`,
        finVisible: x.de,
        desvio: false,
      });
    }
    final.push(x);
  }
  return final;
}

/** El tramo que corre a la hora `ahora` (minuto absoluto), si hay. */
export const tramoEn = (lista: readonly TramoEf[], ahora: number): TramoEf | undefined => lista.find((x) => ahora >= x.de && ahora < x.a);
