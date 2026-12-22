import type { Escena } from './escena';
import type { P2, Papel } from './contrato';
import type { PersonaFuera } from '../datos/exterior/reparto-fuera';
import { crearEscena } from './escena';

/**
 * El lienzo de la calle: pinta cuadro a cuadro, mueve a ella con el dedo o con las flechas del
 * teclado y pone los globos de texto sobre cada quien. No sabe nada de la partida.
 */

export interface Lienzo {
  escena: Escena;
  /** puedes caminar */
  libre(si: boolean): void;
  /** hay algo encima: se deja de pintar para no gastar batería */
  quieto(si: boolean): void;
  soltar(): void;
}
export interface OpcionesLienzo {
  /** caja donde va el canvas; los globos y la palanca también se ponen aquí */
  caja: HTMLElement;
  reparto: Record<Papel, PersonaFuera>;
  clases: { canvas: string; globo: string; palanca: string };
  etiqueta: string;
  /** pixeles de abajo que tapan las tarjetas */
  tapado(): number;
  nombre(papel: Papel): string;
  cadaCuadro(dt: number, camina: boolean): void;
  alPerderse(): void;
}

const RADIO = 44;
const FLECHAS: Record<string, P2> = { ArrowUp: { x: 0, z: -1 }, ArrowDown: { x: 0, z: 1 }, ArrowLeft: { x: -1, z: 0 }, ArrowRight: { x: 1, z: 0 } };

export function montarLienzo(o: OpcionesLienzo): Lienzo | null {
  const canvas = document.createElement('canvas'), globos = document.createElement('div'), palanca = document.createElement('div'), perilla = document.createElement('b');
  canvas.className = o.clases.canvas; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', o.etiqueta);
  globos.setAttribute('aria-live', 'polite');
  palanca.className = o.clases.palanca; palanca.hidden = true; palanca.append(perilla);
  o.caja.append(canvas, globos, palanca);
  const quitar = (): void => { canvas.remove(); globos.remove(); palanca.remove(); };

  let hecha: Escena | null = null;
  try { hecha = crearEscena(canvas, o.reparto); } catch { hecha = null; }
  if (!hecha) { quitar(); return null; }
  const escena = hecha, { director } = escena, fin = new AbortController(), s = { signal: fin.signal };
  let libre = true, quieto = false, vivo = true, cuadroId = 0;

  /* ---------- dedo y teclas ---------- */
  const dedo: P2 = { x: 0, z: 0 }, teclas = new Set<string>();
  let inicio: P2 | null = null;
  const soltarDedo = (): void => { inicio = null; dedo.x = 0; dedo.z = 0; palanca.hidden = true; };
  canvas.addEventListener('pointerdown', (e) => {
    if (!libre || quieto) return;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* sin captura también se puede */ }
    inicio = { x: e.clientX, z: e.clientY };
    const q = o.caja.getBoundingClientRect();
    palanca.hidden = false; palanca.style.left = `${e.clientX - q.left}px`; palanca.style.top = `${e.clientY - q.top}px`; perilla.style.transform = '';
  }, s);
  canvas.addEventListener('pointermove', (e) => {
    if (!inicio) return;
    const x = e.clientX - inicio.x, z = e.clientY - inicio.z, l = Math.hypot(x, z), k = l > RADIO ? RADIO / l : 1;
    dedo.x = (x * k) / RADIO; dedo.z = (z * k) / RADIO; perilla.style.transform = `translate(${x * k}px, ${z * k}px)`;
  }, s);
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) canvas.addEventListener(t, soltarDedo, s);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault(), s);
  window.addEventListener('keydown', (e) => { if (FLECHAS[e.key] && libre && !quieto) { teclas.add(e.key); e.preventDefault(); } }, s);
  window.addEventListener('keyup', (e) => teclas.delete(e.key), s);
  window.addEventListener('blur', () => { teclas.clear(); soltarDedo(); }, s);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (vivo) o.alPerderse(); }, s);

  /* ---------- globos ---------- */
  const vivos = new Map<Papel, { caja: HTMLElement; texto: string }>();
  const pintarGlobos = (): void => {
    const W = o.caja.clientWidth, H = o.caja.clientHeight, abajo = o.tapado();
    for (const a of director.actores.values()) {
      const quiere = a.presente ? a.dice : null;
      let v = vivos.get(a.papel);
      if (v && v.texto !== quiere) { v.caja.remove(); vivos.delete(a.papel); v = undefined; }
      if (!quiere) continue;
      if (!v) {
        const caja = document.createElement('div'), quien = document.createElement('i');
        caja.className = o.clases.globo; quien.textContent = o.nombre(a.papel); caja.append(quien, quiere); globos.append(caja);
        v = { caja, texto: quiere }; vivos.set(a.papel, v);
      }
      const q = escena.arribaDe(a.papel);
      if (!q) { v.caja.style.visibility = 'hidden'; continue; }
      const w = v.caja.offsetWidth, h = v.caja.offsetHeight, x = Math.min(W - w - 10, Math.max(10, q.x - w / 2)), y = Math.max(118, Math.min(H - abajo - h - 12, q.y - h - 8));
      v.caja.style.visibility = ''; v.caja.style.transform = `translate(${x}px, ${y}px)`;
      v.caja.style.setProperty('--cola', `${Math.max(-w / 2 + 18, Math.min(w / 2 - 18, q.x - x - w / 2))}px`);
    }
  };

  /* ---------- cuadro a cuadro ---------- */
  let antes = 0, lentos = 0, cuadros = 0, calidad = 2;
  const cuadro = (t: number): void => {
    if (!vivo) return;
    cuadroId = requestAnimationFrame(cuadro);
    const crudo = antes ? (t - antes) / 1000 : 1 / 60; antes = t;
    if (quieto) return;
    const dt = Math.min(0.05, crudo);
    if (libre && teclas.size) { let x = 0, z = 0; for (const k of teclas) { x += FLECHAS[k].x; z += FLECHAS[k].z; } dedo.x = x * 0.8; dedo.z = z * 0.8; } else if (!inicio) { dedo.x = 0; dedo.z = 0; }
    escena.tapado(Math.min(0.5, o.tapado() / Math.max(1, o.caja.clientHeight)));
    escena.cuadro(dt, libre ? dedo : null);
    pintarGlobos();
    o.cadaCuadro(dt, libre && Math.hypot(dedo.x, dedo.z) > 0.12);
    // Si el teléfono va lento, se pinta con menos detalle.
    cuadros++; if (crudo > 0.03 && crudo < 0.5) lentos++;
    if (cuadros % 60 === 0) {
      if (lentos > 24 && calidad > 0.75) { calidad = calidad > 1.5 ? 1.5 : calidad > 1 ? 1 : 0.75; escena.motor.calidad(calidad); }
      lentos = 0;
    }
  };
  cuadroId = requestAnimationFrame(cuadro);

  return {
    escena,
    libre(si) { libre = si; if (!si) { soltarDedo(); teclas.clear(); } },
    quieto(si) { quieto = si; if (si) { soltarDedo(); teclas.clear(); } },
    soltar() { vivo = false; cancelAnimationFrame(cuadroId); fin.abort(); escena.soltar(); quitar(); },
  };
}
