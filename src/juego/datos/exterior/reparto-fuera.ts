import type { Apariencia, Papel } from '../../exterior/contrato';
import type { Look, Persona, Rasgo, Rol } from '../datos-lugares-personas-y-tiempos';
import { LOOK_EL, LOOK_ELLA, NOMBRES_EL, TU_GENTE, circuloDe } from '../datos-lugares-personas-y-tiempos';

/** Cómo se ve afuera cada quien, cómo se llama y de qué color es su coche. */
export interface PersonaFuera { nombre: string; apariencia: Apariencia; coche: string; rasgo?: Rasgo; rol?: Rol }

const l = (piel: string, pelo: string, ropa: string, pantalon: string, largo?: boolean): Look => ({ piel, pelo, ropa, pantalon, largo });
const deJuego = (p: Persona, estatura: number, coche: string, extra: Partial<Apariencia> = {}): PersonaFuera => ({ nombre: p.nombre, rasgo: p.rasgo, rol: p.rol, coche, apariencia: { sexo: 'el', look: p.look, estatura, ...extra } });

/** Todos los papeles de las situaciones. `otro` es con quien vas: aquí, tu mejor amigo si no se dice quién. */
export function repartoFuera(ciclo: number, otro: Persona = TU_GENTE[0]): Record<Papel, PersonaFuera> {
  const [hermano, amigo, companero] = circuloDe(ciclo), [tuamigo, ex] = TU_GENTE;
  return {
    ella: { nombre: 'Tú', coche: '#e9e7e1', apariencia: { sexo: 'ella', look: LOOK_ELLA, falda: true } },
    el: { nombre: NOMBRES_EL[ciclo % NOMBRES_EL.length], coche: '#b3232b', apariencia: { sexo: 'el', look: LOOK_EL, estatura: 1.8 } },
    otro: deJuego(otro, 1.76, '#4f7f78'),
    hermano: deJuego(hermano, 1.78, '#2f4d73', { barba: true }),
    amigo: deJuego(amigo, 1.75, '#33363b', { gorra: '#33363b' }),
    companero: deJuego(companero, 1.72, '#8d959c'),
    tuamigo: deJuego(tuamigo, 1.76, '#4f7f78'),
    ex: deJuego(ex, 1.8, '#33363b', { barba: true }),
    vecina: { nombre: 'La vecina', coche: '#7a2f45', apariencia: { sexo: 'ella', look: l('#d9a57c', '#8f8a86', '#7a5fa0', '#5a4a6a'), estatura: 1.56, falda: true } },
    vecino: { nombre: 'El vecino', coche: '#8d959c', apariencia: { sexo: 'el', look: l('#c98f68', '#9a9690', '#c9a15a', '#4a4438'), estatura: 1.68, gorra: '#5b6b4a' } },
    tendero: { nombre: 'El tendero', coche: '#c98a2e', apariencia: { sexo: 'el', look: l('#b57a52', '#3a332e', '#f1ede2', '#3f5a48'), estatura: 1.7, barba: true } },
    suegra: { nombre: 'Tu suegra', coche: '#e9e7e1', apariencia: { sexo: 'ella', look: l('#e3b58e', '#6e4a3a', '#2f6f6a', '#2b3f4a'), estatura: 1.58, falda: true } },
    extrano: { nombre: 'Un desconocido', coche: '#c98a2e', apariencia: { sexo: 'el', look: l('#c08a62', '#1c1c1c', '#c4583a', '#3a3f4a'), estatura: 1.73, gorra: '#c4583a' } },
    amiga: { nombre: 'Tu amiga', coche: '#4f7f78', apariencia: { sexo: 'ella', look: l('#b8805a', '#1a1210', '#e8b23c', '#2f3b52', true), estatura: 1.64 } },
    guardia: { nombre: 'El guardia', coche: '#33363b', apariencia: { sexo: 'el', look: l('#a8714c', '#111', '#2b3442', '#1f2530'), estatura: 1.82, gorra: '#1f2530' } },
  };
}
