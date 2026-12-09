'use client';

import { ELLA_3D, contacto3D, dibujarCuerpo3D, oscurecer } from '../cuerpo3d/cuerpo-3d';
import { vergaDeLado, vergaDesdeArriba, vergaRayos } from '../cuerpo3d/verga-2d';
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
}

export function RayosX({ x, y, angulo, hondo, leche, espasmo, piel }: PropsRayos) {
  const R = 40;
  const L = 58;
  const ent = -30; // la entrada, del lado de donde viene él
  const fondo = ent + L * 0.98; // hasta dónde llega el canal
  const punta = ent + Math.max(0, Math.min(1, hondo)) * L * 0.96;
  const raiz = punta - L;
  // el canal se abre donde está la verga y se cierra delante de ella
  const abre = (px: number) => (px <= punta ? 6.4 : 2.6);
  const borde = oscurecer(piel, 0.35);
  const lleno = Math.min(1, leche * 0.34);
  // de derecha a izquierda se voltea el corte para que la entrada quede del lado de él
  const ang = angulo;
  return (
    <g transform={`translate(${f(x)} ${f(y)})`} pointerEvents="none" aria-label={ACTO_EN_ESCENA.etiquetaRayos}>
      <circle r={R + 3} fill="#06131d" stroke="#7fe3ff" strokeWidth="1.6" opacity="0.95" />
      <clipPath id="lenteRayosX">
        <circle r={R} />
      </clipPath>
      <g clipPath="url(#lenteRayosX)">
        <circle r={R} fill="#0c2436" />
        <g transform={`rotate(${f(ang)})`}>
          {/* la carne de ella alrededor */}
          <path d={`M${ent} ${-R - 6} L${R + 8} ${-R - 6} L${R + 8} ${R + 6} L${ent} ${R + 6} Q${ent - 9} 0 ${ent} ${-R - 6}Z`} fill="#ff9ec4" opacity="0.2" />
          <path d={`M${ent} -14 Q${ent - 6} 0 ${ent} 14`} stroke="#ffb3cf" strokeWidth="1.4" fill="none" opacity="0.8" />
          {/* el canal: abierto alrededor de la verga, cerrado más adentro */}
          <path
            d={`M${ent} ${-abre(ent)} L${f(punta)} ${-abre(punta - 1)} L${f(Math.min(fondo, punta + 4))} -2.6 L${f(fondo)} -3.6 Q${f(fondo + 6)} 0 ${f(fondo)} 3.6 L${f(Math.min(fondo, punta + 4))} 2.6 L${f(punta)} ${abre(punta - 1)} L${ent} ${abre(ent)} Z`}
            fill="#5b1830"
            stroke="#ff8fb5"
            strokeWidth="1.2"
          />
          {/* la verga */}
          <g transform={`translate(${f(raiz)} 0)`} dangerouslySetInnerHTML={{ __html: vergaDeLado(L - 2, 11, piel, borde) }} opacity="0.95" />
          {/* lo que la va llenando */}
          {lleno > 0 && (
            <>
              <ellipse cx={f(Math.min(fondo - 3, punta + 6))} cy="0" rx={f(3 + lleno * 6)} ry={f(2.6 + lleno * 2.4)} fill="#fbfbf6" opacity="0.95" />
              <path d={`M${ent} -5.6 L${f(punta)} -5.8 M${ent} 5.6 L${f(punta)} 5.8`} stroke="#fbfbf6" strokeWidth={f(0.8 + lleno * 1.6)} opacity="0.8" strokeLinecap="round" />
            </>
          )}
          {/* los chorros */}
          {espasmo &&
            [0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${f(punta + 1)} 0)`}>
                <ellipse rx="3.2" ry="1.9" fill="#fff" className={styles.chorroRx} style={{ animationDelay: `${i * 0.15}s` }} />
              </g>
            ))}
        </g>
      </g>
      <text y={R + 13} textAnchor="middle" fontSize="7.5" fill="#7fe3ff" letterSpacing="1.6" fontWeight="700">
        {ACTO_EN_ESCENA.etiquetaRayos}
      </text>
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
  onCerrar: () => void;
}

export function VistaDeEl({ n, gesto, ropa, giro, inclinar, hacia, hondo, piel, rayos, leche, espasmo, escurre, manos, onCerrar }: PropsVista) {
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
            {lleno > 0 && <ellipse cx={cx} cy={cy - largo * hondo - 4} rx={6 + lleno * 10} ry={5 + lleno * 6} fill="#fbfbf6" opacity="0.92" />}
            {espasmo && [0, 1, 2].map((i) => <ellipse key={i} cx={cx} cy={cy - largo * hondo - 6} rx="4" ry="6" fill="#fff" className={styles.chorroVista} style={{ animationDelay: `${i * 0.15}s` }} />)}
          </g>
        )}
        {/* su verga, desde abajo */}
        <g dangerouslySetInnerHTML={{ __html: vergaDesdeArriba(cx, H + 30, cy, ancho, piel, borde, hondo < 0.12 ? 1 - hondo / 0.12 : 0) }} />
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
