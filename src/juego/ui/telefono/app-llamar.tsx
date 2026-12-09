'use client';

import { useState } from 'react';
import { FIJOS, LLAMADA, LLAMADA_DENTRO, MADRE, NUMEROS, VOZ } from '../../datos/textos-encierro-locura-y-luto';
import type { Numero } from '../../datos/textos-encierro-locura-y-luto';
import { LLAMAR_UI, TECLAS } from '../../datos/textos-telefono-iphone';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import { animoDe } from '../../reacciones/telefono';
import { acusar, catalogo, cargoPorId, enPalabras, fijosArriba, firmar, llamarDentro, maxHoras, minHoras, opcionesDentro, PASO_HORAS, puedeAcusar, vozDentro } from '../../reacciones/encierro';
import { cn } from '@/lib/cn';
import { Cara, CaraEl, gestoContacto, PISTOLA } from './comun';
import type { Hacer, PropsApp } from './comun';
import { Glifo, Insignia } from './iconos';
import type { Glifo as TipoGlifo } from './iconos';
import { LlamadaR } from './llamada-r';
import { LLAMADA_R } from '../../datos/textos-arma-y-sotano';
import { SICARIO } from '../../datos/textos-telefono-contactos-caso';
import styles from './telefono.module.css';

/** Cómo se ve cada número fijo. */
export const LOOK_FIJO: Record<Numero, { glifo: TipoGlifo; de: string; a: string }> = {
  policia: { glifo: 'escudo', de: '#4a7bd8', a: '#1b3c8a' },
  psiquiatrico: { glifo: 'cruz', de: '#5fd0c0', a: '#1f8c7e' },
};

const NUMERO_DE: Record<string, Numero> = Object.fromEntries((Object.keys(NUMEROS) as Numero[]).map((n) => [NUMEROS[n], n]));

export function AppLlamar({ e, hacer, abrir, sub, setSub }: PropsApp) {
  const [pestana, setPestana] = useState<'fijos' | 'teclado'>('fijos');
  const [marcado, setMarcado] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  if (sub === 'policia' || sub === 'psiquiatrico') return <Llamada n={sub} e={e} hacer={hacer} onColgar={() => setSub(null)} />;
  if (sub === 'r' || sub?.startsWith('r:')) return <LlamadaR key={sub} e={e} hacer={hacer} inicial={sub.split(':')[1]} abrir={abrir} onColgar={() => setSub(null)} />;

  const marcar = () => {
    const n = NUMERO_DE[marcado];
    if (n) {
      setMarcado('');
      setSub(n);
      return;
    }
    setAviso(LLAMADA.noExiste);
    setMarcado('');
  };

  return (
    <>
      <div className={styles.cabeza} />
      <div className={styles.pestanas}>
        <button type="button" className={cn(pestana === 'fijos' && styles.pestanaOn)} onClick={() => setPestana('fijos')}>
          {LLAMAR_UI.fijos}
        </button>
        <button type="button" className={cn(pestana === 'teclado' && styles.pestanaOn)} onClick={() => setPestana('teclado')}>
          {LLAMAR_UI.teclado}
        </button>
      </div>
      {pestana === 'fijos' ? (
        <div className={styles.cuerpo}>
          <div className={styles.grupo}>
            {(Object.keys(NUMEROS) as Numero[]).map((n) => (
              <button key={n} type="button" className={styles.fila} onClick={() => setSub(n)}>
                <Insignia glifo={LOOK_FIJO[n].glifo} de={LOOK_FIJO[n].de} a={LOOK_FIJO[n].a} size={40} redondo />
                <span className={styles.filaTexto}>
                  <b>{FIJOS[n].nombre}</b>
                  <span>{NUMEROS[n]}</span>
                </span>
                {fijosArriba(e) && puedeAcusar(e) && <span className={styles.puntoRojo} />}
                <Glifo id="auricular" size={20} color="#34c759" />
              </button>
            ))}
            <button type="button" className={styles.fila} onClick={() => setSub('r')}>
              <Cara piel="" pelo="" g={PISTOLA} size={40} />
              <span className={styles.filaTexto}>
                <b>{SICARIO.nombre}</b>
                <span>{LLAMADA_R.numero}</span>
              </span>
              <Glifo id="auricular" size={20} color="#34c759" />
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.cuerpo}>
          <div className={styles.marcado}>{marcado || (aviso ? <span style={{ fontSize: '0.85rem', color: '#ff3b30' }}>{aviso}</span> : ' ')}</div>
          <div className={styles.teclado}>
            {TECLAS.map((k) => (
              <button
                key={k.n}
                type="button"
                className={styles.tecla}
                onClick={() => {
                  setAviso(null);
                  setMarcado((m) => (m.length < 12 ? m + k.n : m));
                }}
              >
                <b>{k.n}</b>
                <small>{k.l || ' '}</small>
              </button>
            ))}
            <span />
            <button type="button" className={cn(styles.tecla, styles.verde)} onClick={marcar} disabled={!marcado} aria-label={LLAMAR_UI.llamar}>
              <Glifo id="auricular" size={30} />
            </button>
            {marcado ? (
              <button type="button" className={styles.tecla} style={{ background: 'none' }} onClick={() => setMarcado((m) => m.slice(0, -1))} aria-label={LLAMAR_UI.borrar}>
                <Glifo id="borrar" size={26} color="#8e8e93" />
              </button>
            ) : (
              <span />
            )}
          </div>
        </div>
      )}
    </>
  );
}

type Paso = 'persona' | 'cargo' | 'tiempo' | 'fin';
const PASOS: Paso[] = ['persona', 'cargo', 'tiempo'];

/** La llamada: a quién, por qué y cuánto tiempo. La voz lo repite al final. */
function Llamada({ n, e, hacer, onColgar }: { n: Numero; e: Estado; hacer: Hacer; onColgar: () => void }) {
  const voz = VOZ[n];
  const [paso, setPaso] = useState<Paso>('persona');
  const [cargoId, setCargoId] = useState<string | null>(null);
  const [horas, setHoras] = useState<number>(minHoras(e));
  const [dicho, setDicho] = useState<string | null>(null);
  const cargo = cargoId ? (cargoPorId(cargoId) ?? null) : null;
  const min = minHoras(e, cargo);
  const max = maxHoras(n, e.madreLlave);
  const h = Math.max(min, Math.min(max, horas));
  const puede = puedeAcusar(e);
  const conMama = e.contactos.some((c) => c.id === MADRE.id);
  const otros = e.contactos.filter((c) => !c.muerto && c.persona).slice(0, 4);

  const dentro = !!e.encierro?.dentro;
  const pedidos = dentro ? opcionesDentro(e, n) : [];
  const textoVoz = dentro ? (dicho ?? vozDentro(e, n)) : !puede && paso !== 'fin' ? (e.encierro ? voz.ya : voz.nada) : (dicho ?? (paso === 'persona' ? `${voz.contesta} ${voz.persona}` : paso === 'cargo' ? voz.cargo : paso === 'tiempo' ? voz.tiempo : ''));

  const atras = () => {
    setDicho(null);
    if (paso === 'cargo') setPaso('persona');
    if (paso === 'tiempo') setPaso('cargo');
  };
  const confirmar = () => {
    if (!cargo) return;
    hacer((s) => acusar(s, n, cargo.id, h));
    setDicho(voz.repite.replace('{p}', e.nombre).replace('{c}', cargo.texto.toLowerCase()).replace('{t}', enPalabras(h)));
    setPaso('fin');
  };

  return (
    <div className={styles.llamada}>
      <span className={styles.llamadaSub}>{LLAMADA.llamando}</span>
      <h3 className={styles.llamadaQuien}>{FIJOS[n].nombre}</h3>
      <span className={styles.llamadaSub}>
        {NUMEROS[n]} · {FIJOS[n].voz}
      </span>
      {puede && paso !== 'fin' && (
        <div className={styles.pasos}>
          {PASOS.map((p, i) => (
            <i key={p} className={cn(PASOS.indexOf(paso) >= i && styles.pasoOn)} />
          ))}
        </div>
      )}
      <div className={styles.voz}>{textoVoz}</div>

      {pedidos.length > 0 && (
        <>
          <span className={styles.nota}>{LLAMADA_DENTRO.pide}</span>
          {pedidos.map((o) => (
            <button
              key={o.id}
              type="button"
              className={styles.opcion}
              disabled={o.off}
              style={o.off ? { opacity: 0.45 } : undefined}
              onClick={() => {
                setDicho(llamarDentro(e, n, o.id).ultima);
                hacer((s) => llamarDentro(s, n, o.id));
              }}
            >
              <span>
                <b>{o.texto}</b>
                {o.detalle && <small>{o.detalle}</small>}
              </span>
            </button>
          ))}
        </>
      )}

      {puede && paso === 'persona' && (
        <>
          <span className={styles.nota}>{LLAMADA.acusarA}</span>
          <button
            type="button"
            className={styles.opcion}
            onClick={() => {
              setDicho(null);
              setPaso('cargo');
            }}
          >
            <CaraEl animo={animoDe(e)} size={36} />
            <span>
              <b>{e.nombre}</b>
              <small>{LLAMAR_UI.quien}</small>
            </span>
          </button>
          {otros.map((c) => (
            <button key={c.id} type="button" className={styles.opcion} onClick={() => setDicho(voz.noEs)}>
              <Cara piel={c.piel} pelo={c.pelo} g={gestoContacto(c)} size={36} />
              <span>
                <b>{c.nombre}</b>
                <small>{LLAMAR_UI.otro}</small>
              </span>
            </button>
          ))}
        </>
      )}

      {puede && paso === 'cargo' && (
        <>
          <span className={styles.nota}>{n === 'policia' ? LLAMADA.delito : LLAMADA.motivo}</span>
          {catalogo(n).map((c) => (
            <button
              key={c.id}
              type="button"
              className={cn(styles.opcion, cargoId === c.id && styles.opcionOn)}
              onClick={() => {
                setCargoId(c.id);
                setHoras(minHoras(e, c));
                setPaso('tiempo');
              }}
            >
              <span>
                <b>{c.texto}</b>
                <small>{c.detalle}</small>
              </span>
              <span className={styles.peso}>{'●'.repeat(c.peso)}</span>
            </button>
          ))}
        </>
      )}

      {puede && paso === 'tiempo' && cargo && (
        <>
          <span className={styles.nota}>
            {LLAMADA.tiempo} · {LLAMADA.minimo.replace('{h}', enPalabras(min))}
          </span>
          <div className={styles.tiempoGrande}>{enPalabras(h)}</div>
          <span className={styles.llamadaSub}>{LLAMADA.dias.replace('{d}', (h / 24).toFixed(h % 24 ? 1 : 0))}</span>
          <input className={styles.rango} type="range" min={min} max={max} step={PASO_HORAS} value={h} onChange={(ev) => setHoras(Number(ev.target.value))} aria-label={LLAMADA.tiempo} />
          {n === 'psiquiatrico' &&
            (e.madreLlave ? (
              <span className={styles.nota}>{LLAMADA.firmado.replace('{c}', MADRE.nombre)}</span>
            ) : (
              <>
                <span className={styles.nota}>
                  {LLAMADA.firmaAviso} {LLAMADA.sinFirma}
                </span>
                {conMama && (
                  <button type="button" className={styles.opcion} onClick={() => hacer(firmar)}>
                    <Glifo id="pluma" size={20} />
                    <span>
                      <b>{LLAMADA.pedirFirma}</b>
                    </span>
                  </button>
                )}
              </>
            ))}
        </>
      )}

      <div className={styles.abajoLlamada}>
        {puede && (paso === 'cargo' || paso === 'tiempo') ? (
          <button type="button" className={cn(styles.redondo, styles.redondoGris)} onClick={atras}>
            {LLAMADA.atras}
          </button>
        ) : (
          <span style={{ width: 64 }} />
        )}
        <button type="button" className={cn(styles.redondo, styles.rojo)} onClick={onColgar} aria-label={LLAMADA.colgar}>
          <Glifo id="colgar" size={30} />
        </button>
        {puede && paso === 'tiempo' ? (
          <button type="button" className={cn(styles.redondo, styles.verde)} style={{ fontSize: '0.78rem', fontWeight: 700 }} onClick={confirmar} disabled={!cargo}>
            {LLAMADA.confirmar}
          </button>
        ) : (
          <span style={{ width: 64 }} />
        )}
      </div>
    </div>
  );
}
