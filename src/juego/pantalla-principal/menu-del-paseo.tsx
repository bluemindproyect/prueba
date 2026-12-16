'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ETAPAS } from '../datos/datos-lugares-personas-y-tiempos';
import { dejarPista, hora, puedeCambiar } from '../reacciones/reacciones-del-mundo';
import type { Estado } from '../reacciones/reacciones-del-mundo';
import type { useGuardado } from '../guardado/guardado-partida';
import styles from '../juego-principal.module.css';

/**
 * EL MENÚ (☰)
 * Dónde está él, los rastros, ir a otro lado, pausar, la guía, guardar en la nube y empezar de cero.
 */
interface Props {
  e: Estado;
  /** la etapa de él (para el nombre) */
  etapa: number;
  /** nombre del lugar donde está él y lo que hace */
  lugarEl: string;
  haceEl: string;
  rastros: readonly string[];
  pausa: boolean;
  onPausa: () => void;
  confirmarCiclo: boolean;
  onCicloNuevo: () => void;
  guardado: ReturnType<typeof useGuardado>;
  hacer: (f: (s: Estado) => Estado) => Estado;
  onCerrar: () => void;
  onMapa: () => void;
  onProbador: () => void;
  onGuia: () => void;
  onEmpezarDeCero: () => void;
}

export function MenuDelPaseo(p: Props) {
  const { e, guardado } = p;
  const [correo, setCorreo] = useState('');

  return (
    <div className={styles.velo} onClick={p.onCerrar}>
      <nav className={styles.menu} aria-label="Menú" onClick={(ev) => ev.stopPropagation()}>
        <h2 className={styles.menuH}>El paseo</h2>
        <p className={styles.menuSub}>
          Ciclo {e.ciclo + 1} · Día {e.dia} · {hora(e.reloj)}
        </p>
        <div className={styles.menuEl}>
          <p>
            <b>♥ {e.nombre}</b> · {ETAPAS[p.etapa]}
          </p>
          <p>
            Está en {p.lugarEl.toLowerCase()}: {p.haceEl}.
          </p>
          <p>
            Sospecha {Math.round(e.sospecha)}% · Quiebre {Math.round(e.quiebre)}%
          </p>
        </div>
        {p.rastros.length > 0 && (
          <div className={styles.menuEl}>
            <p>
              <b>Rastros</b>
            </p>
            {p.rastros.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        )}
        <button
          type="button"
          className={styles.menuBtn2}
          onClick={() => {
            p.onCerrar();
            p.onMapa();
          }}
        >
          🗺 Ir a otro lugar
        </button>
        <button
          type="button"
          className={styles.menuBtn2}
          onClick={() => {
            p.onCerrar();
            p.onProbador();
          }}
        >
          🧪 Probar gestos y acciones de ella
        </button>
        <a className={styles.menuBtn2} href="/editor">
          🛠 Editor de monos y acciones
        </a>
        <button type="button" className={styles.menuBtn2} onClick={p.onGuia}>
          ❓ Cómo se juega
        </button>
        <button type="button" className={styles.menuBtn2} onClick={p.onPausa}>
          {p.pausa ? '▶ Seguir el tiempo' : '❚❚ Pausar el tiempo'}
        </button>
        <button
          type="button"
          className={styles.menuBtn2}
          onClick={() => {
            p.hacer(dejarPista);
            p.onCerrar();
          }}
        >
          🔎 Dejar una pista a la vista
        </button>
        {puedeCambiar(e) && (
          <button type="button" className={styles.menuBtn2} onClick={p.onCicloNuevo}>
            {p.confirmarCiclo ? 'Toca otra vez para confirmar' : '💔 Ciclo nuevo: enamorar a otro'}
          </button>
        )}

        {guardado.estado !== 'apagada' && (
          <div className={styles.nubeEstado}>
            {guardado.estado === 'lista' ? (
              <p>
                ☁️ Tu partida se guarda sola{guardado.email ? ` (${guardado.email})` : ''}.{' '}
                <button type="button" className={styles.linkBtn} onClick={guardado.salir}>
                  Salir
                </button>
              </p>
            ) : guardado.estado === 'enviado' ? (
              <p>Te llegó un enlace a {guardado.email}. Ábrelo en este mismo teléfono.</p>
            ) : guardado.estado === 'enviando' || guardado.estado === 'cargando' ? (
              <p>{guardado.estado === 'enviando' ? 'Enviando…' : 'Buscando tu partida…'}</p>
            ) : (
              <form
                className={styles.nubeForm}
                onSubmit={(ev) => {
                  ev.preventDefault();
                  guardado.enviar(correo);
                }}
              >
                <p>Para no perder tu partida, escribe tu correo y te llega un enlace para entrar.</p>
                <input
                  className={styles.nubeIn}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="tu@correo.com"
                  value={correo}
                  onChange={(ev) => setCorreo(ev.target.value)}
                />
                <button type="submit" className={styles.menuBtn2}>
                  Mandar enlace
                </button>
              </form>
            )}
            {guardado.mensaje && <p>{guardado.mensaje}</p>}
          </div>
        )}

        <Link href="/palabras" className={styles.menuBtn2}>
          Tus palabras
        </Link>
        <button type="button" className={styles.menuBtn2} onClick={p.onEmpezarDeCero}>
          Empezar de cero
        </button>
        <p className={styles.menuSub}>Juego de ficción. Todos los personajes son adultos e inventados.</p>
      </nav>
    </div>
  );
}
