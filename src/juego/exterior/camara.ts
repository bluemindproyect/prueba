import type { V3 } from './contrato';
import type { Camara, Luz } from './motor';
import { entre, mezclar, rad } from './matematicas';

/** La vista desde arriba: la cámara va atrás y en alto, inclinada, siguiéndote. */
export interface Vista { /** hacia dónde gira la cámara alrededor de ti, radianes */ giro: number; /** 1 normal; menos es más cerca */ lejos: number }
export const VISTA: Vista = { giro: rad(24), lejos: 1 };
const INCLINACION = rad(47), DISTANCIA = 17;

export function camaraDe(sigue: V3, v: Vista = VISTA, aspecto = 0.5): Camara {
  const d = DISTANCIA * v.lejos * (aspecto > 1 ? 0.85 : 1), plano = Math.cos(INCLINACION) * d;
  const objetivo: V3 = [sigue[0], sigue[1] + 0.9, sigue[2]];
  return { objetivo, fov: rad(aspecto > 1 ? 34 : 46), ojo: [objetivo[0] + Math.sin(v.giro) * plano, objetivo[1] + Math.sin(INCLINACION) * d, objetivo[2] + Math.cos(v.giro) * plano] };
}

const m3 = (a: V3, b: V3, t: number): V3 => [mezclar(a[0], b[0], t), mezclar(a[1], b[1], t), mezclar(a[2], b[2], t)];
/** Luz según la hora del juego (minutos del día). */
export function luzDe(reloj: number): Luz {
  const h = (((reloj % 1440) + 1440) % 1440) / 60;
  const noche = h < 6 ? 1 : h < 7.5 ? 1 - (h - 6) / 1.5 : h < 18 ? 0 : h < 19.5 ? (h - 18) / 1.5 : 1;
  const dorado = Math.max(0, 1 - Math.abs(h - 18) / 1.6, 1 - Math.abs(h - 7.2) / 1.4);
  const a = entre((h - 6) / 13, 0.12, 0.88) * Math.PI;
  const sol: V3 = noche > 0.6 ? [-0.45, 0.8, 0.35] : [Math.cos(a) * 0.95, Math.max(0.45, Math.sin(a)), 0.5];
  return {
    sol, noche,
    colorSol: m3(m3([0.8, 0.75, 0.64], [1.05, 0.66, 0.38], dorado), [0.16, 0.2, 0.34], noche),
    cielo: m3(m3([0.42, 0.47, 0.54], [0.52, 0.46, 0.5], dorado), [0.2, 0.24, 0.4], noche),
    suelo: m3([0.25, 0.26, 0.22], [0.1, 0.11, 0.19], noche),
    fondo: m3(m3([0.35, 0.45, 0.3], [0.42, 0.38, 0.28], dorado), [0.05, 0.07, 0.12], noche),
  };
}
