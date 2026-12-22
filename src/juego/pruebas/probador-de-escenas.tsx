'use client';

/**
 * PROBADOR DE ESCENAS (página /situaciones)
 * =========================================
 * Abre la escena propia de una situación, sola, en su cuarto: sin partida, sin reloj y sin
 * guardar nada. Sirve para ver cada escena tal como sale en el juego.
 */
import { useMemo, useRef, useState } from 'react';
import { ESCENAS } from '../datos/escenas/escenas-lista';
import { circuloDe } from '../datos/datos-lugares-personas-y-tiempos';
import { situacionPorId } from '../datos/situaciones-lista';
import { TEXTOS_PROBADOR } from '../datos/textos-probador-escenas';
import { Escenario } from '../escenario/escenario-caminar';
import type { Camara, Foco } from '../escenario/escenario-caminar';
import { anchoDe } from '../escenario/escenario-cuartos-medidas';
import { Momento } from '../escenas/escena-momento-intimo';
import { gesto } from '../pantalla-principal/ayudas';
import styles from './probador-de-escenas.module.css';

const NOMBRE_EL = 'Daniel';
const SALIDA = { tipo: 'salida' } as const;

export default function ProbadorDeEscenas({ inicial }: { inicial?: string }) {
  const [id, setId] = useState<string | null>(inicial && ESCENAS.some((g) => g.id === inicial) ? inicial : null);
  const [vuelta, setVuelta] = useState(0);
  const [capa, setCapa] = useState<SVGGElement | null>(null);
  const [tapa, setTapa] = useState<number | null>(null);
  const camara = useRef<Camara | null>(null);
  const foco = useRef<Foco | null>(null);
  const guion = useMemo(() => ESCENAS.find((g) => g.id === id) ?? null, [id]);
  const otro = useMemo(() => circuloDe(1).find((p) => p.rol === 'companero') ?? circuloDe(1)[0], []);

  if (!guion) {
    return (
      <main className={styles.lista}>
        <h1>{TEXTOS_PROBADOR.titulo}</h1>
        <p>{TEXTOS_PROBADOR.ayuda}</p>
        <ul>
          {ESCENAS.map((g) => (
            <li key={g.id}>
              <button type="button" onClick={() => setId(g.id)}>
                <b>{g.id}</b> {situacionPorId(g.id)?.titulo ?? ''}
              </button>
            </li>
          ))}
        </ul>
      </main>
    );
  }

  const ancho = anchoDe(guion.cuarto);
  const x = Math.round(guion.x * ancho);
  return (
    <div className={styles.root}>
      <header className={styles.top}>
        <button type="button" onClick={() => setId(null)}>
          {TEXTOS_PROBADOR.volver}
        </button>
        <span>
          <b>{guion.id}</b> {situacionPorId(guion.id)?.titulo ?? ''}
        </span>
      </header>
      <Escenario
        clave={`${guion.id}-${vuelta}`}
        escena={guion.cuarto}
        ancho={ancho}
        luz={1}
        puertas={{ izq: SALIDA, der: SALIDA }}
        gente={[]}
        ropa="normal"
        ropaN={0}
        gestoElla={gesto('neutra')}
        seguidor={null}
        entrada="centro"
        bloqueado
        burbuja={null}
        onCerca={() => undefined}
        onPuerta={() => undefined}
        acto={{ ocultar: [] }}
        xElla={{ current: x }}
        onCapa={setCapa}
        tapaDesde={tapa}
        camara={camara}
        foco={foco}
      />
      <Momento
        key={`${guion.id}-${vuelta}`}
        escena={guion.cuarto}
        ancho={ancho}
        capa={capa}
        x={x}
        lugar={situacionPorId(guion.id)?.titulo ?? ''}
        otro={{ nombre: otro.nombre, look: otro.look }}
        nombreEl={NOMBRE_EL}
        etapa={0}
        sospecha={0}
        plan={{ entra: false, en: 999, cerca: false }}
        guion={guion}
        onTapa={setTapa}
        camara={camara}
        foco={foco}
        onFin={() => setVuelta((n) => n + 1)}
      />
    </div>
  );
}
