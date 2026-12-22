import type { MallaLista, Cosa, Motor } from './motor';
import type { P2, Papel, V3 } from './contrato';
import type { Cuerpo, Utileria } from './cuerpo-fuera';
import type { Director } from './director';
import type { MundoCompleto } from './mundo';
import type { PersonaFuera } from '../datos/exterior/reparto-fuera';
import { VISTA, camaraDe, luzDe } from './camara';
import { crearCoche } from './coches';
import { crearCuerpo, crearUtileria, matricesDe, matrizUtileria } from './cuerpo-fuera';
import { crearDirector } from './director';
import { cadena, entre, girarY, mezclar, trasladar } from './matematicas';
import { crearMotor } from './motor';
import { crearMundo } from './mundo';
import { queTapa } from './mundo-tapado';

/** Junta el mundo, la gente y la cámara, y pinta un cuadro cada vez que se le pide. */
export interface Escena {
  motor: Motor;
  mundo: MundoCompleto;
  director: Director;
  /** hora del juego que se ve; cambia poco a poco hacia la que se pida */
  hora(minutos: number, deGolpe?: boolean): void;
  /** a quiénes sigue la cámara además de ti */
  mirarA(papeles: readonly Papel[]): void;
  /** parte de abajo de la pantalla que está tapada, de 0 a 1 */
  tapado(parte: number): void;
  /** avanza y pinta; `dedo` va de -1 a 1 y es relativo a la pantalla */
  cuadro(dt: number, dedo: P2 | null): void;
  /** dónde va el globo de texto de alguien, en píxeles */
  arribaDe(papel: Papel): { x: number; y: number } | null;
  /** cambia quién hace un papel (por ejemplo, con quién vas) */
  cambiar(papel: Papel, persona: PersonaFuera): void;
  soltar(): void;
}

interface Vestido { cuerpo: Cuerpo; piezas: MallaLista[]; caras: Record<string, MallaLista> }

export function crearEscena(canvas: HTMLCanvasElement, reparto: Record<Papel, PersonaFuera>): Escena | null {
  const motor = crearMotor(canvas); if (!motor) return null;
  const mundo = crearMundo(), fijo = motor.subir(mundo.fijo), tapan = mundo.tapan.map((t) => motor.subir(t.malla)), velo = mundo.tapan.map(() => 1);
  const quien = { ...reparto }, medidas = (p: PersonaFuera): { estatura: number; coche: string } => ({ estatura: p.apariencia.estatura ?? (p.apariencia.sexo === 'ella' ? 1.66 : 1.78), coche: p.coche });
  const gente = Object.fromEntries((Object.keys(reparto) as Papel[]).map((p) => [p, medidas(reparto[p])])) as Record<Papel, { estatura: number; coche: string }>;
  const director = crearDirector(mundo, gente);
  const vestidos = new Map<Papel, Vestido>(), autos = new Map<string, MallaLista>(), cosasMano = new Map<Utileria, MallaLista>();
  let reloj = 660, relojQuiere = 660, sigue: readonly Papel[] = [], parte = 0, parteQuiere = 0, foco: V3 | null = null, lejos = 1, tapa: boolean[] = velo.map(() => false), n = 0;

  const vestir = (p: Papel): Vestido => {
    let v = vestidos.get(p);
    if (!v) { const cuerpo = crearCuerpo(quien[p].apariencia); v = { cuerpo, piezas: cuerpo.piezas.map((m) => motor.subir(m)), caras: Object.fromEntries(Object.entries(cuerpo.caras).map(([k, m]) => [k, motor.subir(m)])) }; vestidos.set(p, v); }
    return v;
  };
  const guardada = <K,>(m: Map<K, MallaLista>, k: K, hacer: () => MallaLista): MallaLista => { let v = m.get(k); if (!v) { v = hacer(); m.set(k, v); } return v; };

  return {
    motor, mundo, director,
    hora(m, deGolpe) { relojQuiere = m; if (deGolpe) reloj = m; },
    mirarA(p) { sigue = p; },
    tapado(p) { parteQuiere = p; },
    arribaDe(p) {
      const a = director.actores.get(p); if (!a?.presente) return null;
      const q = motor.enPantalla([a.x, a.coche ? 1.6 : a.estatura * (a.sentado ? 0.78 : 1) + 0.28, a.z]);
      return q.atras ? null : { x: q.x, y: q.y };
    },
    cuadro(dt, dedo) {
      const giro = VISTA.giro;
      // En un teléfono lento cada cuadro dura más: se avanza en pasitos para que nadie camine en cámara lenta ni atraviese paredes.
      const pasitos = Math.max(1, Math.ceil(dt / 0.05)), paso = dt / pasitos;
      for (let i = 0; i < pasitos; i++) {
        if (dedo) director.caminar(dedo.x * Math.cos(giro) + dedo.z * Math.sin(giro), -dedo.x * Math.sin(giro) + dedo.z * Math.cos(giro), paso);
        director.avanzar(paso);
      }
      reloj += entre(relojQuiere - reloj, -dt * 420, dt * 420);
      parte += (parteQuiere - parte) * entre(dt * 4, 0, 1);

      // La cámara busca que quepan tú y quienes participan, sin alejarse demasiado.
      const ella = director.actores.get('ella'), juntos: P2[] = ella ? [ella] : [];
      for (const p of sigue) { const a = director.actores.get(p); if (a?.presente && ella && Math.hypot(a.x - ella.x, a.z - ella.z) < 13) juntos.push(a); }
      const xs = juntos.map((p) => p.x), zs = juntos.map((p) => p.z);
      const medio = (v: number[]): number => (Math.min(...v) + Math.max(...v)) / 2;
      let cx = medio(xs), cz = medio(zs);
      // Si alguien está lejos, la cámara se asoma un poco hacia allá, pero tú y quien está contigo nunca quedan en la orilla.
      if (ella) {
        const junto = juntos.filter((p) => Math.hypot(p.x - ella.x, p.z - ella.z) < 4), bx = medio(junto.map((p) => p.x)), bz = medio(junto.map((p) => p.z));
        const l = Math.hypot(cx - bx, cz - bz), k = l > 1.8 ? 1.8 / l : 1;
        cx = bx + (cx - bx) * k; cz = bz + (cz - bz) * k;
      }
      const ancho = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)), aspecto = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      const lejosQuiere = juntos.length > 1 ? entre(0.62 + ancho * (aspecto > 1 ? 0.045 : 0.085), 0.74, 1.35) : 1;
      const suave = entre(dt * 3.2, 0, 1); lejos += (lejosQuiere - lejos) * entre(dt * 1.8, 0, 1);
      if (!foco || Math.hypot(foco[0] - cx, foco[2] - cz) > 30) foco = [cx, 0, cz]; else foco = [mezclar(foco[0], cx, suave), 0, mezclar(foco[2], cz, suave)];
      const baja = parte * 9.5 * lejos, cam = camaraDe([foco[0] + Math.sin(giro) * baja, 0, foco[2] + Math.cos(giro) * baja], { giro, lejos }, aspecto), luz = luzDe(reloj);

      if (n++ % 6 === 0 && ella) {
        const ve = juntos.slice(0, 3).map((p) => queTapa(mundo.tapan, cam.ojo, p.x, p.z));
        tapa = velo.map((_, i) => ve.some((v) => v[i]));
      }
      const cosas: Cosa[] = [{ malla: fijo }];
      tapan.forEach((malla, i) => { velo[i] = entre(velo[i] + (tapa[i] ? -1 : 1) * dt * 3.5, 0.16, 1); cosas.push({ malla, visible: velo[i] }); });
      for (const c of director.coches) cosas.push({ malla: guardada(autos, c.color, () => motor.subir(crearCoche(c.color))), m: cadena(trasladar(c.x, 0, c.z), girarY(c.rumbo)) });
      const poses = director.poses();
      for (const [papel, pose] of poses) {
        const a = director.actores.get(papel); if (!a || a.alfa <= 0) continue;
        const v = vestir(papel);
        const { piezas, cabeza } = matricesDe(v.cuerpo, pose, a.x, a.z, a.rumbo), visible = a.alfa >= 1 ? 1 : a.alfa;
        v.piezas.forEach((malla, i) => cosas.push({ malla, m: piezas[i], visible }));
        cosas.push({ malla: v.caras[a.cara] ?? v.caras.normal, m: cabeza, visible, sinSombra: true });
        const u = director.enMano(a); if (u) cosas.push({ malla: guardada(cosasMano, u, () => motor.subir(crearUtileria(u))), m: matrizUtileria(v.cuerpo, u, piezas), visible });
      }
      motor.dibujar(cam, luz, cosas, foco);
    },
    cambiar(papel, persona) {
      quien[papel] = persona; gente[papel] = medidas(persona); vestidos.delete(papel);
      const a = director.actores.get(papel); if (a) a.estatura = gente[papel].estatura;
    },
    soltar: motor.soltar,
  };
}
