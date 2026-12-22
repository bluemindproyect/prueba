import type { CaraFuera, Mundo, MovId, P2, Papel, Paso, PoseFuera, PuntoId, SitioFuera, LugarFueraId, SitioResuelto } from './contrato';
import type { Utileria } from './cuerpo-fuera';
import { emparejarAlturas, mezclarPoses, poseEn } from './animador';
import { difAngulo, entre, mezclar } from './matematicas';
import { rumbosDeRuta } from './rutas';
import { MOVIMIENTOS, VELOCIDAD } from '../datos/exterior/movimientos';

/**
 * EL DIRECTOR
 * ===========
 * Hace que los pasos de una situación ocurran: quién camina a dónde, quién abraza a quién, qué
 * coche llega. No pinta nada: lleva la cuenta de dónde está cada quien y en qué pose.
 * Cada paso es un generador que recibe los segundos que pasaron y termina cuando el paso acaba.
 */

export interface Actor extends P2 {
  papel: Papel;
  estatura: number;
  rumbo: number;
  presente: boolean;
  /** 0 a 1: aparece y se va poco a poco */
  alfa: number;
  mov: MovId;
  /** milisegundos que lleva en `mov` */
  ms: number;
  cara: CaraFuera;
  dice: string | null;
  mira: Papel | PuntoId | null;
  coche: CocheVivo | null;
  sentado: boolean;
}
export interface CocheVivo extends P2 { id: number; rumbo: number; color: string; dueno: Papel; alfa: number; andando: boolean }

interface Interno extends Actor { previa: PoseFuera | null; mezcla: number; dando: Interno | null; caminando: boolean; ocupado: number }
type Tarea = Generator<undefined, void, number>;

const DISTANCIA_PLATICA = 0.95, VELOCIDAD_COCHE = 8.5, TRAMO_COCHE = 36;
const COSA_EN_MANO: Partial<Record<MovId, Utileria>> = { llamar: 'telefono', 'ver-telefono': 'telefono', escribir: 'telefono', 'tomar-foto': 'telefono', 'cargar-bolsa': 'bolsa', barrer: 'escoba', regar: 'manguera' };
const lejosDe = (a: P2, b: P2): number => Math.hypot(a.x - b.x, a.z - b.z);
const hacia = (a: P2, b: P2): number => Math.atan2(b.x - a.x, b.z - a.z);
/** Segundos para alcanzar a leer una frase. */
const lectura = (t: string): number => 1.1 + t.length * 0.045;

export interface Director {
  actores: ReadonlyMap<Papel, Actor>;
  coches: readonly CocheVivo[];
  /** mete a alguien en el mundo sin escena */
  poner(papel: Papel, en: PuntoId | (P2 & { rumbo?: number }), mov?: MovId): Actor;
  /** te mueve a ti con el dedo; dx y dz van de -1 a 1 */
  caminar(dx: number, dz: number, dt: number): void;
  /** corre los pasos en orden; avisa al terminar */
  hacer(pasos: readonly Paso[], alTerminar: () => void): void;
  ocupado(): boolean;
  avanzar(dt: number): void;
  /** pose de cada quien en este instante */
  poses(): Map<Papel, PoseFuera>;
  enMano(a: Actor): Utileria | null;
  /** termina la escena: todos dejan lo que hacían y los demás se van */
  limpiar(sigue?: readonly Papel[]): void;
  /** termina la escena sin cortar: los demás se van caminando o en su coche */
  despedir(sigue?: readonly Papel[]): void;
  /** alguien camina detrás de ti, por donde tú pasaste */
  acompanar(papel: Papel, dt: number): void;
  punto(p: PuntoId): SitioResuelto;
}

export function crearDirector(mundo: Mundo, gente: Record<Papel, { estatura: number; coche: string }>): Director {
  const actores = new Map<Papel, Interno>(), coches: CocheVivo[] = [];
  let enCurso: { grupos: Paso[][]; tareas: Tarea[]; fin: () => void } | null = null, fondo: Tarea[] = [], folio = 0;
  let huella: P2[] = [];

  /* ---------- lo básico ---------- */
  const actor = (p: Papel): Interno => {
    let a = actores.get(p);
    if (!a) {
      a = { papel: p, estatura: gente[p].estatura, x: 0, z: 0, rumbo: 0, presente: false, alfa: 0, mov: 'parada', ms: 0, cara: 'normal', dice: null, mira: null, coche: null, sentado: false, previa: null, mezcla: 1, dando: null, caminando: false, ocupado: 0 };
      actores.set(p, a);
    }
    return a;
  };
  const poseDe = (a: Interno): PoseFuera => {
    const p = poseEn(MOVIMIENTOS[a.mov], a.ms).pose;
    return a.previa && a.mezcla < 1 ? mezclarPoses(a.previa, p, a.mezcla) : p;
  };
  const mover = (a: Interno, mov: MovId): void => {
    if (a.dando) { const b = a.dando; a.dando = null; if (b.mov === MOVIMIENTOS[a.mov].pareja?.hace && !b.ocupado) mover(b, 'parada'); }
    if (a.mov === mov && MOVIMIENTOS[mov].bucle) return;
    a.previa = poseDe(a); a.mezcla = 0; a.mov = mov; a.ms = 0; a.sentado = mov === 'sentarse';
  };
  const esPapel = (d: Papel | PuntoId): d is Papel => !d.includes('.');
  const punto = (p: PuntoId): SitioResuelto => {
    const [l, s] = p.split('.') as [LugarFueraId, SitioFuera], lugar = mundo.lugares[l];
    return lugar.sitios[s] ?? lugar.sitios.banqueta ?? { ...lugar.centro, rumbo: 0 };
  };
  const lugarDe = (d: Papel | PuntoId): P2 => { if (!esPapel(d)) return punto(d); const a = actor(d); return a.coche ?? a; };
  const cabe = (p: P2): boolean => lejosDe(mundo.chocar(p, p, 0.28), p) < 0.05;
  const ocupadoPor = (p: P2, yo: Papel): boolean => [...actores.values()].some((a) => a.papel !== yo && a.presente && !a.coche && lejosDe(a, p) < 0.75);
  /** A un lado del coche, donde quepa alguien: primero el lado más cercano a `cerca`. */
  const juntoA = (c: CocheVivo | SitioResuelto, cerca: P2, yo: Papel): P2 => {
    const lados = [1, -1].flatMap((s) => [0.25, -0.9].map((f) => ({ x: c.x + Math.cos(c.rumbo) * 1.4 * s + Math.sin(c.rumbo) * f, z: c.z - Math.sin(c.rumbo) * 1.4 * s + Math.cos(c.rumbo) * f })));
    lados.sort((a, b) => lejosDe(a, cerca) - lejosDe(b, cerca));
    return lados.find((p) => cabe(p) && !ocupadoPor(p, yo)) ?? lados.find(cabe) ?? lados[0];
  };
  /** El punto pedido, o el hueco libre más cercano si ya hay alguien. */
  const hueco = (d: PuntoId, yo: Papel): SitioResuelto => {
    const s = punto(d);
    if (d.endsWith('.coche')) { const p = juntoA(s, punto(`${d.split('.')[0]}.banqueta` as PuntoId), yo); return { ...p, rumbo: hacia(s, p) }; }
    if (!ocupadoPor(s, yo)) return s;
    for (const k of d.endsWith('.banca') ? [0.62, -0.62] : [1.1, -1.1, 1.9, -1.9]) { const p = { x: s.x + Math.cos(s.rumbo) * k, z: s.z - Math.sin(s.rumbo) * k }; if ((cabe(p) || d.endsWith('.banca')) && !ocupadoPor(p, yo)) return { ...p, rumbo: s.rumbo }; }
    return s;
  };
  const bancaCerca = (p: P2, tope: number): PuntoId | null => {
    let mejor: PuntoId | null = null, d = tope;
    for (const l of Object.values(mundo.lugares)) if (l.sitios.banca && lejosDe(l.sitios.banca, p) < d) { d = lejosDe(l.sitios.banca, p); mejor = `${l.id}.banca`; }
    return mejor;
  };

  /* ---------- tareas ---------- */
  function* esperar(s: number): Tarea { let t = 0; while (t < s) t += yield; }
  function* deslizar(a: Interno, hasta: P2, s: number): Tarea { const x = a.x, z = a.z; let t = 0; while (t < s) { t += yield; const k = entre(t / s, 0, 1), u = k * k * (3 - 2 * k); a.x = mezclar(x, hasta.x, u); a.z = mezclar(z, hasta.z, u); } }
  function* pararse(a: Interno): Tarea {
    if (!a.sentado) return;
    mover(a, 'levantarse'); a.sentado = false;
    yield* deslizar(a, { x: a.x + Math.sin(a.rumbo) * 0.55, z: a.z + Math.cos(a.rumbo) * 0.55 }, 1.1);
    mover(a, 'parada');
  }
  function* andar(a: Interno, destino: Papel | PuntoId | P2, corre: boolean, modo?: MovId, alto = DISTANCIA_PLATICA, tope = 0): Tarea {
    yield* pararse(a);
    const persona = typeof destino === 'string' && esPapel(destino);
    const fijo = typeof destino === 'string' && !esPapel(destino) ? hueco(destino, a.papel) : null;
    const meta = (): P2 => fijo ?? (typeof destino === 'string' ? lugarDe(destino) : destino), para = persona ? (actor(destino as Papel).coche ? 2 : alto) : 0.06;
    const mov: MovId = modo ?? (corre ? 'correr' : a.cara === 'furia' || a.cara === 'enojo' ? 'caminar-rapido' : 'caminar');
    const v = (VELOCIDAD[mov] ?? VELOCIDAD.caminar ?? 1.4) * (a.estatura / 1.66) * (mov === 'caminar' ? 1.12 : 1);
    let ruta: P2[] = [], visto: P2 | null = null, reloj = 0, andado = 0;
    a.caminando = true; a.mira = null;
    for (let t = 0; t < 45; ) {
      const m = meta(), d = lejosDe(a, m);
      if (d <= para + 0.02 || (tope > 0 && andado > tope)) break;
      if (!visto || (persona && reloj > 0.5 && lejosDe(visto, m) > 0.35)) { ruta = mundo.rutaPie(a, m); visto = { x: m.x, z: m.z }; reloj = 0; }
      while (ruta.length > 1 && lejosDe(a, ruta[0]) < 0.12) ruta.shift();
      const sig = ruta[0] ?? m, dt = yield; t += dt; reloj += dt;
      mover(a, mov);
      const dd = lejosDe(a, sig), paso = Math.min(v * dt, dd, Math.max(0, d - para));
      if (dd < 0.01) { if (ruta.length > 1) ruta.shift(); else break; continue; }
      const r = hacia(a, sig); a.x += Math.sin(r) * paso; a.z += Math.cos(r) * paso; andado += paso;
      a.rumbo += difAngulo(a.rumbo, r) * entre(dt * 9, 0, 1);
    }
    a.caminando = false; mover(a, 'parada');
    if (persona) a.mira = destino as Papel; else if (fijo) a.rumbo += difAngulo(a.rumbo, fijo.rumbo) * 0.5;
  }
  function* aparecer(a: Interno, en: PuntoId): Tarea {
    if (a.presente && a.papel !== 'ella') return;
    const p = hueco(en, a.papel); a.x = p.x; a.z = p.z; a.rumbo = p.rumbo; a.coche = null; a.presente = true; a.mira = null; a.previa = null; a.mov = 'parada'; a.ms = 0; a.sentado = false;
    if (en.endsWith('.banca')) { a.mov = 'sentarse'; a.sentado = true; }
    a.alfa = 0; while (a.alfa < 1) a.alfa = Math.min(1, a.alfa + (yield) * 3);
  }
  function* irse(a: Interno): Tarea { while (a.alfa > 0) a.alfa = Math.max(0, a.alfa - (yield) * 3); a.presente = false; a.coche = null; mover(a, 'parada'); }

  /** Recorre una ruta en coche. `hasta` corta antes de llegar. */
  function* manejar(c: CocheVivo, ruta: P2[], rumbos: { rumbo: number; reversa: boolean }[], frena: boolean): Tarea {
    const largos = ruta.slice(1).map((p, i) => lejosDe(ruta[i], p));
    let i = 0, s = 0, v = frena ? VELOCIDAD_COCHE : 0.4, falta = largos.reduce((a, b) => a + b, 0);
    c.andando = true;
    while (i < largos.length) {
      const dt = yield, rev = rumbos[i].reversa, cambia = rumbos.findIndex((r, k) => k > i && r.reversa !== rev);
      const alCambio = cambia > 0 ? largos.slice(i, cambia).reduce((a, b) => a + b, 0) - s : Infinity;
      const tope = Math.min(rev ? 2.6 : VELOCIDAD_COCHE, Math.sqrt(2 * 3.4 * Math.max(0.02, Math.min(alCambio, frena ? falta : Infinity))) + 0.25);
      v = Math.min(tope, v + 3.6 * dt); s += v * dt; falta -= v * dt;
      while (i < largos.length && s >= largos[i]) { s -= largos[i]; i++; }
      if (i >= largos.length) break;
      const k = s / (largos[i] || 1); c.x = mezclar(ruta[i].x, ruta[i + 1].x, k); c.z = mezclar(ruta[i].z, ruta[i + 1].z, k);
      c.rumbo += difAngulo(c.rumbo, rumbos[i].rumbo) * entre(dt * (2 + v * 1.4), 0, 1);
    }
    const u = ruta[ruta.length - 1]; c.x = u.x; c.z = u.z; c.andando = false;
  }
  const cocheDe = (p: Papel): CocheVivo | undefined => coches.find((c) => c.dueno === p);
  function* llegar(a: Interno, en: PuntoId): Tarea {
    const s = punto(en), rutas = mundo.entradasCoche.map((e) => mundo.rutaCoche(e, s)).map((r) => ({ r, l: r.slice(1).reduce((m, p, i) => m + lejosDe(r[i], p), 0) })).filter((r) => r.l > TRAMO_COCHE).sort((x, y) => x.l - y.l);
    let ruta = rutas[0]?.r ?? mundo.rutaCoche(mundo.entradasCoche[0], s), sobra = (rutas[0]?.l ?? 0) - TRAMO_COCHE;
    // Empieza ya cerca, fuera de cuadro, para no hacerte esperar.
    while (sobra > 0 && ruta.length > 2) { const l = lejosDe(ruta[0], ruta[1]); if (l > sobra) { const k = sobra / l; ruta = [{ x: mezclar(ruta[0].x, ruta[1].x, k), z: mezclar(ruta[0].z, ruta[1].z, k) }, ...ruta.slice(1)]; break; } sobra -= l; ruta = ruta.slice(1); }
    const viejo = cocheDe(a.papel); if (viejo) coches.splice(coches.indexOf(viejo), 1);
    const rumbos = rumbosDeRuta(ruta), c: CocheVivo = { id: ++folio, x: ruta[0].x, z: ruta[0].z, rumbo: rumbos[0].rumbo, color: gente[a.papel].coche, dueno: a.papel, alfa: 1, andando: true };
    coches.push(c); a.presente = true; a.alfa = 1; a.coche = c; a.dice = null; a.sentado = false; a.x = c.x; a.z = c.z;
    yield* manejar(c, ruta, rumbos, true);
    let t = 0; while (t < 0.3) { const dt = yield; t += dt; c.rumbo += difAngulo(c.rumbo, s.rumbo) * entre(dt * 12, 0, 1); }
    c.rumbo = s.rumbo;
  }
  function* bajarse(a: Interno, animado: boolean): Tarea {
    const c = a.coche; if (!c) return;
    const ella = actor('ella'), p = juntoA(c, a.papel !== 'ella' && ella.presente && !ella.coche ? ella : { x: c.x, z: c.z - 4 }, a.papel);
    a.coche = null; a.x = p.x; a.z = p.z; a.rumbo = hacia(c, p); a.previa = null; a.mov = 'bajar-coche'; a.ms = 0;
    if (animado) return;
    yield* esperar(MOVIMIENTOS['bajar-coche'].dura / 1000); mover(a, 'parada');
  }
  function* subirse(a: Interno, seg: number): Tarea {
    if (a.coche) return;
    const c = cocheDe(a.papel) ?? [...coches].filter((k) => !k.andando).sort((x, y) => lejosDe(x, a) - lejosDe(y, a))[0];
    if (!c || lejosDe(c, a) > 25) { mover(a, 'subir-coche'); yield* esperar(seg); mover(a, 'parada'); return; }
    if (lejosDe(a, c) > 1.9 || ocupadoPor(a, a.papel)) yield* andar(a, juntoA(c, a, a.papel), false);
    a.mira = null; a.rumbo = hacia(c, a); mover(a, 'subir-coche');
    yield* esperar(Math.max(seg, MOVIMIENTOS['subir-coche'].dura / 1000)); a.coche = c;
  }
  function* arrancar(a: Interno): Tarea {
    if (!cocheDe(a.papel) && !a.coche) { yield* andar(a, 'parada.banqueta', true); yield* irse(a); return; }
    if (!a.coche) yield* subirse(a, 0);
    const c = a.coche ?? cocheDe(a.papel); if (!c) return;
    const ruta = mundo.entradasCoche.map((e) => mundo.rutaCoche(c, e)).map((r) => ({ r, l: r.slice(1).reduce((m, p, i) => m + lejosDe(r[i], p), 0) })).filter((r) => r.l > 25).sort((x, y) => x.l - y.l)[0]?.r;
    if (!ruta) return;
    const inicio = { x: c.x, z: c.z };
    // El coche sigue su camino mientras la escena continúa.
    fondo.push((function* (): Tarea {
      const m = manejar(c, ruta, rumbosDeRuta(ruta, c.rumbo), false); m.next(0);
      let t = 0; for (;;) { const dt = yield; t += dt; if (m.next(dt).done || lejosDe(c, inicio) > 48 || t > 25) break; }
      coches.splice(coches.indexOf(c), 1);
      for (const b of actores.values()) if (b.coche === c) { if (b.papel === 'ella') continue; b.coche = null; b.presente = false; b.alfa = 0; }
    })());
    let t = 0; while (t < 5 && lejosDe(c, inicio) < 11) t += yield;
  }
  function* entreDos(a: Interno, b: Interno, mov: MovId, seg: number, suelto: boolean): Tarea {
    const par = MOVIMIENTOS[mov].pareja; if (!par) return;
    if (b.coche) yield* bajarse(b, false);
    yield* pararse(b);
    if (lejosDe(a, b) > par.distancia + 0.75) yield* andar(a, b.papel, false, undefined, Math.max(par.distancia, 0.8));
    a.mira = b.papel; if (suelto) b.mira = a.papel;
    const r = lejosDe(a, b) > 0.05 ? hacia(b, a) : b.rumbo, quiere: P2 = { x: b.x + Math.sin(r) * par.distancia, z: b.z + Math.cos(r) * par.distancia };
    yield* deslizar(a, quiere, 0.3);
    mover(a, mov);
    if (suelto) { b.mov = b.mov === par.hace ? 'parada' : b.mov; mover(b, par.hace); a.dando = b; }
    yield* esperar(seg);
    if (par.distancia < 0.7 && !MOVIMIENTOS[mov].bucle) { mover(a, 'parada'); yield* deslizar(a, { x: b.x + Math.sin(r) * 0.85, z: b.z + Math.cos(r) * 0.85 }, 0.4); }
  }

  function* hacerPaso(p: Paso, delGrupo: readonly Papel[]): Tarea {
    const a = actor(p.quien); a.ocupado++;
    try {
      if (p.aparece) yield* aparecer(a, p.aparece);
      else if (!a.presente && !p.coche) { const e = actor('ella'); a.x = e.x + 1; a.z = e.z; if (!cabe(a)) a.x = e.x - 1; a.presente = true; a.alfa = 1; a.mira = 'ella'; }
      if (p.cara) a.cara = p.cara;
      const texto = p.dice ?? null; let hablado = 0;
      const hablar = function* (t: Tarea): Tarea { a.dice = texto; let r = t.next(0); while (!r.done) { const dt = yield; hablado += dt; r = t.next(dt); } };
      const base = p.mov ? (MOVIMIENTOS[p.mov].bucle ? Math.min(MOVIMIENTOS[p.mov].dura, 2600) : MOVIMIENTOS[p.mov].dura) / 1000 : p.mira || p.cara || p.dura ? 0.55 : 0;
      const seg = p.dura ?? base;
      if (p.coche === 'llega' && p.ir && !esPapel(p.ir)) yield* llegar(a, p.ir);
      else if (p.ir) { if (a.coche) yield* bajarse(a, false); yield* hablar(andar(a, p.ir, p.corre ?? false, p.mov === 'irse-enojado' || p.mov === 'caminar-rapido' ? p.mov : undefined)); }
      if (p.coche === 'se-va') { yield* hablar(arrancar(a)); }
      if (p.mira && p.mira !== p.quien) a.mira = p.mira;
      const quieto = p.mov === undefined || p.mov === 'irse-enojado' || (p.ir !== undefined && MOVIMIENTOS[p.mov].id === 'caminar-rapido');
      if (p.mov === 'subir-coche') yield* hablar(subirse(a, seg));
      else if (p.mov === 'bajar-coche') { if (a.coche) yield* bajarse(a, true); else { mover(a, 'bajar-coche'); } a.dice = texto; }
      else if (p.mov === 'sentarse') {
        const b = a.sentado ? null : bancaCerca(a, 6);
        if (b) { yield* andar(a, b, false); a.mira = p.mira ?? null; const s = hueco(b, a.papel); a.rumbo = s.rumbo; mover(a, 'sentarse'); yield* deslizar(a, s, 0.45); }
        else if (!a.sentado) mover(a, 'bajar-mirada');
        a.dice = texto;
      } else if (p.mov === 'levantarse') { yield* hablar(pararse(a)); }
      else if (!quieto && p.mov) {
        if (a.coche) yield* bajarse(a, false);
        yield* pararse(a);
        const par = MOVIMIENTOS[p.mov].pareja, con = p.mira && esPapel(p.mira) ? actor(p.mira) : null;
        if (par && con?.presente) { yield* hablar(entreDos(a, con, p.mov, seg, !delGrupo.includes(con.papel))); }
        else {
          mover(a, p.mov); a.dice = texto;
          if (p.mov === 'apartarse' && p.mira) { const q = lugarDe(p.mira), r = hacia(q, a), f = mundo.chocar(a, { x: a.x + Math.sin(r) * 0.6, z: a.z + Math.cos(r) * 0.6 }, 0.28); yield* deslizar(a, f, 0.7); hablado += 0.7; }
        }
      } else a.dice = texto;
      const hecho = p.mov && !quieto && (p.mov === 'subir-coche' || p.mov === 'levantarse' || (MOVIMIENTOS[p.mov].pareja && p.mira));
      yield* esperar(Math.max(hecho || (p.ir && !p.mov) || p.coche ? 0 : seg - (p.mov === 'apartarse' ? 0.7 : 0), texto ? Math.max(lectura(texto), p.dura ?? 0) - hablado : 0));
      a.dice = null;
      if (p.desaparece) yield* irse(a);
    } finally { a.ocupado--; }
  }

  /* ---------- cuadro a cuadro ---------- */
  const girarse = (a: Interno, dt: number): void => {
    if (a.caminando || a.sentado || a.coche || !a.mira || a.mov === 'bajar-coche' || a.mov === 'subir-coche') return;
    const p = lugarDe(a.mira); if (lejosDe(a, p) < 0.1) return;
    const r = hacia(a, p) + (a.mov === 'dar-la-espalda' ? Math.PI : 0);
    a.rumbo += difAngulo(a.rumbo, r) * entre(dt * 7, 0, 1);
  };
  const siguiente = (): void => {
    while (enCurso && !enCurso.tareas.length) {
      const g = enCurso.grupos.shift();
      if (!g) { const fin = enCurso.fin; enCurso = null; fin(); return; }
      const quienes = g.map((p) => p.quien);
      enCurso.tareas = g.map((p) => hacerPaso(p, quienes)).filter((t) => !t.next(0).done);
    }
  };

  /** Si la escena te dejó en un coche, sales de él (o en la parada, si ya iba lejos). */
  const bajarTe = (): void => {
    const ella = actor('ella'), c = ella.coche; if (!c) return;
    ella.coche = null; const p = c.andando ? punto('parada.banqueta') : juntoA(c, { x: c.x, z: c.z - 4 }, 'ella');
    ella.x = p.x; ella.z = p.z; ella.presente = true; ella.alfa = 1;
  };
  /** Se va por la banqueta o en su coche y desaparece ya lejos de ti. */
  function* retirarse(a: Interno): Tarea {
    if (cocheDe(a.papel) || a.coche) { yield* arrancar(a); if (a.coche) return; }
    else {
      const ella = actor('ella'), salidas = (['parada', 'gym', 'vecina', 'parque'] as const).map((l) => `${l}.banqueta` as PuntoId);
      yield* andar(a, salidas.sort((x, y) => lejosDe(punto(y), ella) - lejosDe(punto(x), ella))[0], false, undefined, undefined, 9);
    }
    yield* irse(a);
  }

  return {
    actores, coches, punto,
    poner(papel, en, mov = 'parada') {
      const a = actor(papel), p = typeof en === 'string' ? hueco(en, papel) : en;
      Object.assign(a, { x: p.x, z: p.z, rumbo: p.rumbo ?? a.rumbo, presente: true, alfa: 1, mov, ms: 0, coche: null, previa: null, dice: null, mira: null, sentado: mov === 'sentarse' });
      return a;
    },
    caminar(dx, dz, dt) {
      const a = actor('ella'), f = Math.min(1, Math.hypot(dx, dz));
      if (f < 0.12) { if (a.mov === 'caminar' || a.mov === 'correr') mover(a, 'parada'); return; }
      if (a.sentado) { a.sentado = false; a.x += Math.sin(a.rumbo) * 0.55; a.z += Math.cos(a.rumbo) * 0.55; }
      const corre = f > 0.85, v = corre ? VELOCIDAD.correr ?? 3.4 : (VELOCIDAD.caminar ?? 1.4) * 1.3, r = Math.atan2(dx, dz);
      const q = mundo.chocar(a, { x: a.x + Math.sin(r) * v * dt, z: a.z + Math.cos(r) * v * dt }, 0.3), L = mundo.limites;
      a.x = entre(q.x, L.minX, L.maxX); a.z = entre(q.z, L.minZ, L.maxZ); a.mira = null; a.cara = 'normal';
      a.rumbo += difAngulo(a.rumbo, r) * entre(dt * 11, 0, 1); mover(a, corre ? 'correr' : 'caminar');
    },
    hacer(pasos, alTerminar) {
      const grupos: Paso[][] = [];
      for (const p of pasos) { if (p.alMismoTiempo && grupos.length) grupos[grupos.length - 1].push(p); else grupos.push([p]); }
      enCurso = { grupos, tareas: [], fin: alTerminar }; siguiente();
    },
    ocupado: () => enCurso !== null,
    avanzar(dt) {
      if (enCurso) { enCurso.tareas = enCurso.tareas.filter((t) => !t.next(dt).done); siguiente(); }
      const antes = fondo; fondo = []; const quedan = antes.filter((t) => !t.next(dt).done); fondo.unshift(...quedan);
      for (const a of actores.values()) {
        if (!a.presente) continue;
        a.ms += dt * 1000 * (a.caminando ? 1.05 : 1); a.mezcla = Math.min(1, a.mezcla + dt / 0.26);
        if (a.coche) { a.x = a.coche.x; a.z = a.coche.z; continue; }
        if (!MOVIMIENTOS[a.mov].bucle && a.ms >= MOVIMIENTOS[a.mov].dura) { a.dando = null; mover(a, 'parada'); }
        girarse(a, dt);
      }
    },
    poses() {
      const r = new Map<Papel, PoseFuera>();
      for (const a of actores.values()) if (a.presente && !a.coche) r.set(a.papel, poseDe(a));
      for (const a of actores.values()) {
        const b = a.dando, pa = r.get(a.papel), pb = b && r.get(b.papel);
        if (b && pa && pb && a.mezcla >= 1) { const [x, y] = emparejarAlturas(MOVIMIENTOS[a.mov], a.ms, { pose: pa, estatura: a.estatura }, { pose: pb, estatura: b.estatura }); r.set(a.papel, x); r.set(b.papel, y); }
      }
      return r;
    },
    enMano(a) {
      const k = a.ms / MOVIMIENTOS[a.mov].dura;
      return a.mov === 'dar-objeto' ? (k < 0.6 ? 'paquete' : null) : a.mov === 'recibir-objeto' ? (k >= 0.6 ? 'paquete' : null) : COSA_EN_MANO[a.mov] ?? null;
    },
    limpiar(sigue = []) {
      enCurso = null; huella = []; bajarTe();
      for (const a of actores.values()) {
        a.dice = null; a.caminando = false; a.ocupado = 0;
        if (a.papel === 'ella') { a.presente = true; a.alfa = 1; mover(a, 'parada'); a.cara = 'normal'; a.mira = null; continue; }
        if (!sigue.includes(a.papel)) { a.presente = false; a.alfa = 0; a.coche = null; a.mov = 'parada'; a.sentado = false; }
      }
      fondo = []; coches.splice(0);
    },
    despedir(sigue = []) {
      enCurso = null; huella = []; bajarTe();
      for (const a of actores.values()) {
        a.dice = null; a.caminando = false; a.ocupado = 0; a.dando = null;
        if (a.papel === 'ella') { a.presente = true; a.alfa = 1; if (!a.sentado) mover(a, 'parada'); a.cara = 'normal'; a.mira = null; continue; }
        if (!a.presente) continue;
        if (sigue.includes(a.papel)) { if (!a.sentado) mover(a, 'parada'); a.cara = 'normal'; a.mira = null; } else fondo.push(retirarse(a));
      }
    },
    acompanar(papel, dt) {
      const a = actor(papel), ella = actor('ella'); if (!a.presente || a.coche || a.ocupado) return;
      const u = huella[huella.length - 1]; if (!u || lejosDe(u, ella) > 0.3) huella.push({ x: ella.x, z: ella.z });
      const d = lejosDe(a, ella);
      if (d > 22) { const p = mundo.chocar(ella, { x: ella.x + 1, z: ella.z }, 0.28); a.x = p.x; a.z = p.z; huella = []; return; }
      if (d < (a.mov === 'caminar' || a.mov === 'correr' ? 1.05 : 1.45)) { if (a.mov === 'caminar' || a.mov === 'correr') mover(a, 'parada'); a.mira = 'ella'; if (d < 1.05) huella = []; return; }
      if (a.sentado) { a.sentado = false; a.x += Math.sin(a.rumbo) * 0.55; a.z += Math.cos(a.rumbo) * 0.55; }
      while (huella.length > 1 && lejosDe(a, huella[0]) < 0.35) huella.shift();
      const meta = huella[0] ?? ella, corre = d > 3 || ella.mov === 'correr', v = corre ? (VELOCIDAD.correr ?? 3.4) * 1.05 : (VELOCIDAD.caminar ?? 1.4) * 1.38, r = hacia(a, meta), paso = Math.min(v * dt, lejosDe(a, meta));
      a.x += Math.sin(r) * paso; a.z += Math.cos(r) * paso; a.mira = null; a.rumbo += difAngulo(a.rumbo, r) * entre(dt * 9, 0, 1); mover(a, corre ? 'correr' : 'caminar');
    },
  };
}
