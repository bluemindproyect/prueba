'use client';

import { ELLA_3D, contacto3D, dibujarCuerpo3D, oscurecer } from '../cuerpo3d/cuerpo-3d';
import { embarrado, lecheDeOtro, vergaDeLado, vergaDesdeArriba, vergaRayos } from '../cuerpo3d/verga-2d';
import type { Pose3D, RopaElla } from '../cuerpo3d/cuerpo-3d';
import type { Gesto } from '../caras/caras-lista-de-gestos';
import { ACTO_EN_ESCENA } from '../datos/textos-pantalla-sistemas';
import styles from '../juego-principal.module.css';

/**
 * Lo que no se ve desde afuera.
 *
 * `RayosX`: un lente redondo en una ventanita fija arriba. Es un corte de ella por dentro,
 * girado como va la verga de él: se ve cuánto le entra con cada empujón y, cuando él se viene, los
 * chorros y cómo la va llenando.
 *
 * `VistaDeEl`: una ventana arriba con lo que ve él. Se dibuja a ella con el mismo cuerpo 3D, girada
 * para que la cámara quede en sus ojos, y la verga sale de abajo hasta su entrada o su boca.
 */

const f = (n: number): string => n.toFixed(1);

interface PropsRayos {
  /** centro del lente dentro de su ventanita */
  x: number;
  y: number;
  /** hacia dónde va la verga en la escena (grados) */
  angulo: number;
  /** 0 la punta, 1 hasta el fondo */
  hondo: number;
  /** cuántas veces se vino adentro */
  leche: number;
  /** se está viniendo ahorita */
  espasmo: boolean;
  piel: string;
  /** lo blanco de otro que todavía trae ella adentro (0 a 1) */
  otro?: number;
  /** qué tanto se le ha embarrado a él en la verga (0 a 1) */
  embarra?: number;
  /** de quién es lo blanco (ya con el nombre) */
  deQuien?: string;
  /** ella se está viniendo: lo suyo corre por el canal hacia afuera */
  ellaViene?: boolean;
  /** cuántas veces se vino ella (lo mojado que queda) */
  mojada?: number;
}

/**
 * El canal de ella en corte, como se ve por dentro: los labios a la entrada, las paredes rojas con
 * sus pliegues de lado a lado y bolitas en la orilla, el cuello del útero al fondo y el brillo de lo
 * mojado. Donde está la verga el canal se abre (más alrededor del glande) y los pliegues se estiran;
 * delante de la punta se cierra hasta quedar como una rendija.
 */
function canal(ent: number, fondo: number, punta: number, cab: number, dentro: boolean) {
  const suave = (t: number) => t * t * (3 - 2 * t);
  const cerrado = (px: number) => 1.3 + 0.45 * Math.sin(px * 0.9);
  const pico = 6.1 + Math.sin(Math.PI * 0.85);
  const h = (px: number): number => {
    if (!dentro) return px < ent + 4 ? 3 + (cerrado(px) - 3) * suave(Math.max(0, (px - ent) / 4)) : cerrado(px);
    if (px <= punta - cab) return 6.1;
    if (px <= punta) return 6.1 + Math.sin(((px - (punta - cab)) / cab) * Math.PI * 0.85);
    return pico + (cerrado(px) - pico) * suave(Math.min(1, (px - punta) / 7));
  };
  const grueso = (px: number, fase: number) => Math.max(5, 9.5 + 1.6 * Math.sin(px * 0.55 + fase) - (h(px) - 1.3) * 0.35);
  const xs: number[] = [];
  for (let px = ent; px < fondo; px += 1.5) xs.push(px);
  xs.push(fondo);
  const arriba = xs.map((px) => `${f(px)} ${f(-h(px))}`);
  const abajo = xs.map((px) => `${f(px)} ${f(h(px))}`);
  const fueraA = xs.map((px) => `${f(px)} ${f(-h(px) - grueso(px, 0.8))}`);
  const fueraB = xs.map((px) => `${f(px)} ${f(h(px) + grueso(px, 2.1))}`);
  const hf = h(fondo), gA = hf + grueso(fondo, 0.8), gB = hf + grueso(fondo, 2.1);
  const pared = `M${fueraA.join(' L')} C${f(fondo + 10)} ${f(-gA)} ${f(fondo + 10)} ${f(gB)} ${f(fondo)} ${f(gB)} L${fueraB.slice().reverse().join(' L')} Z`;
  const hueco = `M${arriba.join(' L')} Q${f(fondo + 4)} 0 ${f(fondo)} ${f(hf)} L${abajo.slice().reverse().join(' L')} Z`;
  const orillas = `M${arriba.join(' L')} M${abajo.join(' L')}`;
  // los pliegues: de la orilla hacia la carne, más cortos donde está estirado
  let pliegues = '', sombras = '';
  const bolitas: { x: number; y: number; r: number }[] = [];
  const brillos: { x: number; y: number }[] = [];
  let i = 0;
  for (let px = ent + 2.4; px < fondo - 2.5; px += 3, i++) {
    const hp = h(px);
    const k = Math.max(0.45, Math.min(1, 1 - (hp - 1.3) / 9));
    for (const sg of [-1, 1]) {
      const g = grueso(px, sg < 0 ? 0.8 : 2.1) * 0.85 * k;
      const lado = sg * (0.5 + ((i * 3) % 4) * 0.15);
      pliegues += `M${f(px)} ${f(sg * (hp + 0.2))} q${f(lado)} ${f(sg * g * 0.5)} ${f(lado * 1.6)} ${f(sg * g)} `;
      sombras += `M${f(px + 0.9)} ${f(sg * (hp + 0.3))} q${f(lado)} ${f(sg * g * 0.5)} ${f(lado * 1.6)} ${f(sg * g * 0.9)} `;
      const bx = px + 1.3;
      bolitas.push({ x: bx, y: sg * (h(bx) + 0.5), r: 1 + (((i * 7 + (sg > 0 ? 3 : 0)) % 4) * 0.18) });
      if ((i + (sg > 0 ? 1 : 0)) % 3 === 0) brillos.push({ x: px + 0.4, y: sg * (hp + grueso(px, 0) * 0.45) });
    }
  }
  return { h, pared, hueco, orillas, pliegues, sombras, bolitas, brillos, hf };
}

/** «Azar» fijo: mismo número de entrada, mismo resultado (0 a 1). */
const azar = (n: number): number => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

export function RayosX({ x, y, angulo, hondo, leche, espasmo, piel, otro = 0, embarra = 0, deQuien = '', ellaViene = false, mojada = 0 }: PropsRayos) {
  const R = 40;
  const L = 58;
  const ent = -30; // la entrada, del lado de donde viene él
  const fondo = ent + L * 0.98; // hasta dónde llega el canal
  const punta = ent + Math.max(0, Math.min(1, hondo)) * L * 0.96;
  const raiz = punta - L;
  const borde = oscurecer(piel, 0.35);
  const lleno = Math.min(1, leche * 0.34);
  const cab = Math.min((L - 2) * 0.24, 11 * 1.25);
  const c = canal(ent, fondo, punta, cab, hondo > 0.02);
  const he = c.h(ent);
  // de derecha a izquierda se voltea el corte para que la entrada quede del lado de él
  const ang = angulo;
  return (
    <g transform={`translate(${f(x)} ${f(y)})`} pointerEvents="none" aria-label={ACTO_EN_ESCENA.etiquetaRayos}>
      <defs>
        <radialGradient id="rxCarne" cx="0.55" cy="0.5" r="0.7">
          <stop offset="0" stopColor="#f8d6c8" />
          <stop offset="1" stopColor="#e6a796" />
        </radialGradient>
        <linearGradient id="rxPared" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9646d" />
          <stop offset="0.5" stopColor="#c7344a" />
          <stop offset="1" stopColor="#e9646d" />
        </linearGradient>
        <radialGradient id="rxVidrio" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.62" stopColor="#0c2436" stopOpacity="0" />
          <stop offset="1" stopColor="#0c2436" stopOpacity="0.6" />
        </radialGradient>
      </defs>
      <circle r={R + 3} fill="#06131d" stroke="#7fe3ff" strokeWidth="1.6" opacity="0.95" />
      <clipPath id="lenteRayosX">
        <circle r={R} />
      </clipPath>
      <g clipPath="url(#lenteRayosX)">
        <circle r={R} fill="#0c2436" />
        <g transform={`rotate(${f(ang)})`}>
          {/* la carne de ella alrededor, con el bulto del pubis arriba y el perineo abajo */}
          <path
            d={`M${ent + 3} ${-R - 8} L${R + 10} ${-R - 8} L${R + 10} ${R + 8} L${ent + 4} ${R + 8} C${ent + 1} ${f(he + 16)} ${ent - 6} ${f(he + 10)} ${ent - 5} ${f(he + 4)} L${ent - 5} ${f(-he - 4)} C${ent - 7} ${f(-he - 12)} ${ent - 1} ${f(-he - 18)} ${ent + 3} ${-R - 8} Z`}
            fill="url(#rxCarne)"
          />
          {/* la pared del canal: roja, con pliegues y bolitas */}
          <path d={c.pared} fill="url(#rxPared)" stroke="#b0293f" strokeWidth="0.6" strokeLinejoin="round" />
          <path d={c.hueco} fill="#6e1426" />
          <path d={c.sombras} fill="none" stroke="#9a1f34" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
          <path d={c.pliegues} fill="none" stroke="#ff8d99" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
          {c.brillos.map((b, i) => (
            <ellipse key={i} cx={f(b.x)} cy={f(b.y)} rx="1.5" ry="0.55" fill="#fff" opacity="0.5" />
          ))}
          {/* el cuello del útero al fondo, con su hoyito */}
          <ellipse cx={f(fondo - 0.8)} cy="0" rx="3.4" ry={f(Math.max(3.2, c.hf + 2.4))} fill="#e46b78" stroke="#b0293f" strokeWidth="0.6" />
          <ellipse cx={f(fondo - 2.2)} cy="0" rx="0.7" ry="1.1" fill="#7a1830" />
          <ellipse cx={f(fondo - 1.4)} cy={f(-c.hf - 0.8)} rx="1.1" ry="0.5" fill="#fff" opacity="0.55" />
          {/* los labios: los de afuera, gorditos, y los de adentro, rojos y arrugados, asomando */}
          {[-1, 1].map((sg) => (
            <g key={sg}>
              <path
                d={`M${ent + 4} ${f(sg * (he + 2))} C${ent + 1} ${f(sg * (he + 1))} ${ent - 7} ${f(sg * (he + 2.5))} ${ent - 7.5} ${f(sg * (he + 8))} C${ent - 7.5} ${f(sg * (he + 13))} ${ent - 2} ${f(sg * (he + 15))} ${ent + 4} ${f(sg * (he + 13))} Z`}
                fill="#efb2a1"
                stroke="#c98a7a"
                strokeWidth="0.7"
                strokeLinejoin="round"
              />
              <path
                d={`M${ent + 3} ${f(sg * (he + 0.2))} C${ent - 1} ${f(sg * (he - 0.3))} ${ent - 6} ${f(sg * (he + 0.4))} ${ent - 6.8} ${f(sg * (he + 2.2))} q1.2 ${f(sg * 0.7)} 0.3 ${f(sg * 1.5)} q1.4 ${f(sg * 0.4)} 0.7 ${f(sg * 1.6)} q1.2 ${f(sg * 0.6)} 0.9 ${f(sg * 1.5)} C${ent - 2.5} ${f(sg * (he + 7.2))} ${ent + 1} ${f(sg * (he + 6.4))} ${ent + 3} ${f(sg * (he + 5))} Z`}
                fill="#d14a63"
                stroke="#9e2a3e"
                strokeWidth="0.6"
                strokeLinejoin="round"
              />
              <path d={`M${ent - 4.5} ${f(sg * (he + 1.6))} q2 ${f(sg * 0.6)} 4.5 ${f(sg * 0.4)}`} fill="none" stroke="#ffc4cb" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
            </g>
          ))}
          {/* el clítoris, arriba de la entrada, bajo su capuchón */}
          <path d={`M${ent - 1.5} ${f(-he - 15.5)} q-3.4 1.8 -2 4.4`} fill="none" stroke="#c98a7a" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx={ent - 2.6} cy={f(-he - 13)} r="1.4" fill="#e0607a" stroke="#9e2a3e" strokeWidth="0.5" />
          {/* la verga */}
          <g transform={`translate(${f(raiz)} 0)`} dangerouslySetInnerHTML={{ __html: vergaDeLado(L - 2, 11, piel, borde) }} opacity="0.95" />
          {/* las bolitas de la orilla, apretándola */}
          {c.bolitas.map((b, i) => (
            <g key={i}>
              <circle cx={f(b.x)} cy={f(b.y)} r={f(b.r)} fill="#e05866" stroke="#a82338" strokeWidth="0.3" />
              <circle cx={f(b.x - b.r * 0.3)} cy={f(b.y - b.r * 0.35)} r={f(b.r * 0.28)} fill="#ffc4cb" opacity="0.6" />
            </g>
          ))}
          {/* lo de otro: al fondo, apretado contra la punta, y lo que se le va pegando en la verga */}
          {otro > 0 && (
            <>
              <g dangerouslySetInnerHTML={{ __html: lecheDeOtro(Math.min(fondo - 3, punta + 3 + (fondo - punta) * 0.45), 0, Math.max(3.4, (fondo - punta) * 0.5), 3.6, otro) }} />
              {/* empujado contra la punta: se abre en dos y se corre por los lados del glande */}
              {[-1, 1].map((sg) => (
                <ellipse key={sg} cx={f(punta - 2)} cy={f(sg * 5.6)} rx={f(2.4 + 2 * otro)} ry={f(1.3 + 0.6 * otro)} fill="#fbfaf3" opacity={f(0.55 + 0.4 * otro)} />
              ))}
              {/* gotas en las paredes, de las que salen con cada empujón */}
              {[0.2, 0.45, 0.7].map((q, i) => (
                <ellipse key={q} cx={f(ent + (punta - ent) * q)} cy={f((i % 2 ? -1 : 1) * 6.2)} rx="1.6" ry="1" fill="#fbfaf3" opacity={f(0.3 + 0.6 * embarra)} />
              ))}
            </>
          )}
          {embarra > 0 && <g dangerouslySetInnerHTML={{ __html: embarrado([punta - 1, 0], [raiz + 4, 0], 11, embarra) }} />}
          {/* lo de ella: moja las paredes y, cuando se viene, corre hacia afuera alrededor de la verga */}
          {mojada > 0 && (
            <path d={c.orillas} fill="none" stroke="#e8f4ff" strokeWidth={f(0.6 + Math.min(3, mojada) * 0.45)} opacity="0.7" strokeLinecap="round" strokeLinejoin="round" />
          )}
          {ellaViene &&
            [-1, 1].flatMap((sg) =>
              [0, 1, 2].map((i) => (
                <ellipse key={`${sg}${i}`} cx={f(fondo - 4 - i * 9)} cy={f(sg * (6 - i * 0.4))} rx="3.4" ry="1.5" fill="#dff1ff" className={styles.fluyeRx} style={{ animationDelay: `${i * 0.14 + (sg > 0 ? 0.07 : 0)}s` }} />
              )),
            )}
          {/* lo que la va llenando: se junta al fondo con la orilla dispareja, embarra las paredes y escurre hacia la entrada */}
          {lleno > 0 && (() => {
            const t = Date.now() / 1000, x0 = Math.max(punta + 1.5, fondo - 4 - lleno * 15), hh = 5.3;
            let d = `M${f(fondo)} ${-hh}`;
            for (let k = 0; k <= 8; k++) { const yy = -hh + (k / 8) * hh * 2; d += ` L${f(x0 + 1.9 * Math.sin(yy * 1.1 + t * 1.7) + 2.4 * azar(k + 3) + 1.2 * Math.sin(t * 2.6 + k))} ${f(yy)}`; }
            d += ` L${f(fondo)} ${hh} Q${f(fondo + 3)} 0 ${f(fondo)} ${-hh}Z`;
            const hilo = (sg: number): string => { let h = `M${f(x0)} ${f(sg * 5.2)}`; for (let k = 1; k <= 6; k++) { const xx = x0 + ((ent - x0) * k) / 6; h += ` L${f(xx)} ${f(sg * (5.4 + 0.5 * Math.sin(k * 1.9 + t * 1.3 + sg)))}`; } return h; };
            // la gota que se asoma por la entrada, engorda, se suelta y cae; cada una tarda distinto
            const n = Math.floor(t / 1.7), p = (t / 1.7) % 1, larga = 5 + 9 * azar(n), gx = ent - 1 - 2 * azar(n + 9);
            return (
              <>
                <path d={d} fill="#f6f3e6" opacity="0.93" />
                <path d={d} fill="none" stroke="#fff" strokeWidth="0.7" opacity="0.6" />
                {[-1, 1].map((sg) => <path key={sg} d={hilo(sg)} fill="none" stroke="#f6f3e6" strokeWidth={f(0.7 + lleno * (1.3 + 0.8 * azar(sg + 5)))} opacity="0.85" strokeLinecap="round" strokeLinejoin="round" />)}
                {lleno > 0.2 && (
                  <>
                    <path d={`M${f(ent + 1)} 5.4 Q${f(gx)} ${f(6 + larga * p * 0.5)} ${f(gx - 0.6)} ${f(6 + larga * Math.min(1, p * 1.4))}`} fill="none" stroke="#f6f3e6" strokeWidth={f(1.5 * (1 - p * 0.6))} strokeLinecap="round" opacity="0.9" />
                    <ellipse cx={f(gx - 0.6)} cy={f(6.5 + larga * Math.min(1, p * 1.4) + (p > 0.7 ? (p - 0.7) * 40 : 0))} rx={f(1.1 + p * 0.7)} ry={f(1.5 + p * 1.1)} fill="#f6f3e6" opacity={f(p > 0.7 ? Math.max(0, 1 - (p - 0.7) * 3.3) : 0.95)} />
                  </>
                )}
              </>
            );
          })()}
          {/* los chorros: cada uno sale con otro largo, otra dirección y otro grueso */}
          {espasmo && (() => {
            const t = Date.now() / 1000;
            return [0, 1, 2].map((i) => {
              const u = t / (0.38 + 0.09 * i) + i * 0.37, n = Math.floor(u), p = u % 1;
              const lg = 7 + 13 * azar(n * 3 + i), dy = (azar(n * 7 + i + 1) - 0.5) * 7, x1 = punta + 1 + lg * p;
              return <path key={i} d={`M${f(punta + 1 + lg * p * 0.35)} ${f(dy * p * 0.3)} Q${f(punta + 1 + lg * p * 0.7)} ${f(dy * p * 1.3)} ${f(x1)} ${f(dy * p)}`} fill="none" stroke="#fff" strokeWidth={f((1.2 + 1.6 * azar(n + i * 5)) * (1 - p * 0.6))} strokeLinecap="round" opacity={f(1 - p * p)} />;
            });
          })()}
        </g>
        {/* el vidrio del lente: se oscurece hacia la orilla */}
        <circle r={R} fill="url(#rxVidrio)" />
      </g>
      <text y={R + 13} textAnchor="middle" fontSize="7.5" fill="#7fe3ff" letterSpacing="1.6" fontWeight="700">
        {ACTO_EN_ESCENA.etiquetaRayos}
      </text>
      {otro > 0 && deQuien && (
        <text y={R + 22} textAnchor="middle" fontSize="6.2" fill="#fbfaf3" letterSpacing="0.6" fontStyle="italic">
          {ACTO_EN_ESCENA.deOtro.replace('{p}', deQuien)}
        </text>
      )}
    </g>
  );
}

interface PropsVista {
  /** la pose 3D de ella tal como está en la escena */
  n: Pose3D;
  gesto: Gesto;
  ropa: RopaElla;
  /** giro e inclinación con que se ve desde los ojos de él */
  giro: number;
  inclinar: number;
  hacia: 'entrada' | 'boca';
  hondo: number;
  piel: string;
  /** se ve por dentro (no en la mamada) */
  rayos: boolean;
  leche: number;
  espasmo: boolean;
  /** le escurre blanco de la boca */
  escurre: boolean;
  /** las manos de él en su cadera */
  manos: boolean;
  /** lo blanco de otro adentro de ella (0 a 1) y lo que ya trae él embarrado (0 a 1) */
  otro?: number;
  embarra?: number;
  /** ella se está viniendo (sale a chorros) y cuántas veces se vino (lo mojado que lo deja) */
  ellaViene?: boolean;
  mojada?: number;
  onCerrar: () => void;
}

export function VistaDeEl({ n, gesto, ropa, giro, inclinar, hacia, hondo, piel, rayos, leche, espasmo, escurre, manos, otro = 0, embarra = 0, ellaViene = false, mojada = 0, onCerrar }: PropsVista) {
  const W = 240;
  const H = 210;
  const pov: Pose3D = { ...n, apoyo: 0, inclinar };
  const k = contacto3D(ELLA_3D, pov, giro, 10);
  const c = hacia === 'boca' ? k.boca : k.entrada;
  const Z = hacia === 'boca' ? 1.15 : 0.85;
  const cx = W / 2;
  const cy = hacia === 'boca' ? 112 : 150;
  // con cada empujón ella se acerca un poco a la cámara
  const zz = Z * (1 + 0.05 * hondo);
  const cuerpo = dibujarCuerpo3D(ELLA_3D, pov, { gesto, uid: 'vista', giro, elev: 10, ropaElla: ropa });
  // la verga sale de abajo; lo que queda afuera se ve, lo que entró se ve solo por rayos X
  const largo = hacia === 'boca' ? 70 : 62;
  const ancho = hacia === 'boca' ? 15 : 17;
  const afuera = largo * (1 - Math.max(0, Math.min(1, hondo)));
  const base = cy + afuera;
  const borde = oscurecer(piel, 0.35);
  const lleno = Math.min(1, leche * 0.34);
  return (
    <div className={styles.vistaEl} role="img" aria-label={ACTO_EN_ESCENA.etiquetaVista}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <rect width={W} height={H} fill="#22161f" />
        <ellipse cx={cx} cy={cy + 40} rx="150" ry="120" fill="#3a2430" opacity="0.6" />
        <g transform={`translate(${cx} ${cy}) scale(${zz.toFixed(3)}) translate(${f(-c[0])} ${f(-c[1])})`} dangerouslySetInnerHTML={{ __html: cuerpo }} />
        {/* lo que entró, por rayos X */}
        {rayos && hacia === 'entrada' && (
          <g>
            <g dangerouslySetInnerHTML={{ __html: vergaRayos([cx, cy], [cx, cy - largo * hondo], ancho * 0.92) }} />
            {otro > 0 && <g dangerouslySetInnerHTML={{ __html: lecheDeOtro(cx, cy - largo * hondo - 8, 9, 7, otro) }} />}
            {lleno > 0 && <ellipse cx={cx} cy={cy - largo * hondo - 4} rx={6 + lleno * 10} ry={5 + lleno * 6} fill="#fbfbf6" opacity="0.92" />}
            {espasmo && [0, 1, 2].map((i) => <ellipse key={i} cx={cx} cy={cy - largo * hondo - 6} rx="4" ry="6" fill="#fff" className={styles.chorroVista} style={{ animationDelay: `${i * 0.15}s` }} />)}
          </g>
        )}
        {/* su verga, desde abajo */}
        <g dangerouslySetInnerHTML={{ __html: vergaDesdeArriba(cx, H + 30, cy, ancho, piel, borde, hondo < 0.12 ? 1 - hondo / 0.12 : 0) }} />
        {/* lo mojado que lo deja ella: brillo en la verga y en la panza */}
        {hacia === 'entrada' && mojada > 0 && (
          <g opacity={Math.min(0.85, 0.35 + mojada * 0.15)}>
            {[-1, 1].map((sg) => (
              <path key={sg} d={`M${f(cx + sg * ancho * 0.42)} ${f(cy + 4)} q${sg * 2} 24 ${sg * 1} 52`} stroke="#d9eeff" strokeWidth="2" fill="none" strokeLinecap="round" />
            ))}
            <ellipse cx={cx} cy={H - 14} rx={20 + mojada * 8} ry="5" fill="#bfe0f7" opacity="0.5" />
          </g>
        )}
        {/* cuando se viene: le sale a chorros sobre la verga y la panza */}
        {hacia === 'entrada' && ellaViene &&
          [-1.5, -0.5, 0.5, 1.5].map((k, i) => (
            <path key={i} d={`M${f(cx + k * 3)} ${f(cy)} q${f(k * 14)} -8 ${f(k * 30)} ${f(22 + i * 6)}`} stroke="#e4f3ff" strokeWidth={2.8 - i * 0.3} fill="none" strokeLinecap="round" className={styles.chorroElla} style={{ animationDelay: `${i * 0.12}s` }} />
          ))}
        {/* lo que se le pegó: él lo ve en su propia verga cada vez que la saca */}
        {hacia === 'entrada' && embarra > 0 && <g dangerouslySetInnerHTML={{ __html: embarrado([cx, cy + 2], [cx, H + 30], ancho, embarra) }} />}
        {/* su panza y su cadera, que se acercan con cada empujón */}
        <path d={`M-20 ${f(H + 10)} Q${cx} ${f(base - 4)} ${W + 20} ${f(H + 10)} L${W + 20} ${H + 40} L-20 ${H + 40} Z`} fill={oscurecer(piel, 0.06)} stroke={borde} strokeWidth="1.4" />
        {/* la boca de ella alrededor */}
        {hacia === 'boca' && <ellipse cx={cx} cy={cy + 1} rx={ancho * 0.58} ry="3.4" fill="none" stroke="#b8605a" strokeWidth="2.6" />}
        {escurre && hacia === 'boca' && (
          <g>
            <path d={`M${f(cx - 6)} ${f(cy + 3)} q-1.5 6 0 12 q1 5 -1 9`} stroke="#fbfbf6" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d={`M${f(cx + 6)} ${f(cy + 3)} q1.5 5 0 9`} stroke="#fbfbf6" strokeWidth="1.9" fill="none" strokeLinecap="round" />
            {[0, 1].map((i) => <ellipse key={i} cx={cx - 7} cy={cy + 26} rx="1.7" ry="2.6" fill="#fff" className={styles.escurre} style={{ animationDelay: `${i * 0.7}s` }} />)}
          </g>
        )}
        {/* sus manos en tu cadera */}
        {manos && hacia === 'entrada' &&
          [-1, 1].map((s) => (
            <g key={s} transform={`translate(${f(cx + s * 30)} ${f(cy - 10)}) rotate(${s * -22})`}>
              <ellipse rx="8" ry="6" fill={piel} stroke={borde} strokeWidth="1.1" />
              {[-3.3, -1.1, 1.1, 3.3].map((dx) => (
                <rect key={dx} x={dx - 1.1} y={-13} width="2.4" height="9" rx="1.2" fill={piel} stroke={borde} strokeWidth="0.8" />
              ))}
            </g>
          ))}
        <text x="10" y="16" fontSize="8" fill="#ffd2e1" letterSpacing="1.4" fontWeight="700">
          {ACTO_EN_ESCENA.etiquetaVista}
        </text>
      </svg>
      <button type="button" className={styles.vistaCerrar} onClick={onCerrar} aria-label={ACTO_EN_ESCENA.cerrarVista}>
        ✕
      </button>
    </div>
  );
}
