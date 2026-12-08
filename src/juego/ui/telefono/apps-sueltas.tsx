'use client';

import { useState } from 'react';
import { CAMARA, NOMBRE_EVIDENCIA, NOMBRE_FOTO, UMBRALES_CASO } from '../../datos/textos-telefono-contactos-caso';
import { BANCO_UI, CASO_UI, EXTRA_TEL, GALERIA_UI, HUD } from '../../datos/textos-pantalla-sistemas';
import { AJUSTES_UI, CAMARA_UI, CARTERA_UI, CASO_TEL, FOTOS_UI, TEL } from '../../datos/textos-telefono-iphone';
import { hora } from '../../reacciones/reacciones-del-mundo';
import type { Prefs, TipoFoto } from '../../reacciones/sistemas-estado';
import { borrarFoto, camaraLista, cargar, desconectar, mandarFoto, ocultarFoto, ponerFondo, rafaga, restaurarFoto, vaciarPapelera } from '../../reacciones/telefono';
import { maximoPrestamo } from '../../reacciones/contactos';
import { deudasAbiertas, favoresPara, pagarConFavores, pagarIntereses, pagarTodo, refinanciar, totalDeuda } from '../../reacciones/deudas';
import { justificar, transferir } from '../../reacciones/dinero';
import { certeza, provocarCierre, retirarTestimonio, romper } from '../../reacciones/tablero';
import { acelerar, comprarNodo, EL, rumoresVivos, sembrarVersion } from '../../reacciones/rumores';
import { comprarLenceria, conjuntoDe, perdidas } from '../../reacciones/lenceria';
import { cn } from '@/lib/cn';
import { colorQueda, con, diaDe, Interruptor, pesos } from './comun';
import type { PropsApp } from './comun';
import { Glifo } from './iconos';
import type { Glifo as TipoGlifo } from './iconos';
import styles from './telefono.module.css';

/* =====================================================================
   FOTOS
   ===================================================================== */

const MINIATURA: Record<TipoFoto, { glifo: TipoGlifo; de: string; a: string }> = {
  frontal: { glifo: 'persona', de: '#f7a8c4', a: '#b84a7a' },
  conOtro: { glifo: 'pareja', de: '#b89cff', a: '#5a3aa8' },
  sabana: { glifo: 'ondas', de: '#f3e6d6', a: '#b9a58c' },
  techo: { glifo: 'foco', de: '#c9ccd3', a: '#6b707a' },
  pared: { glifo: 'paisaje', de: '#e2a17a', a: '#8a4a2c' },
  pulsera: { glifo: 'corazon', de: '#ffd36e', a: '#c58a1a' },
  casa: { glifo: 'casa', de: '#8ec2ff', a: '#2f6fc0' },
  demanda: { glifo: 'candado', de: '#ff8a7a', a: '#a0202a' },
};

export function AppFotos({ e, hacer }: PropsApp) {
  const [donde, setDonde] = useState<'galeria' | 'oculto' | 'papelera'>('galeria');
  const [sel, setSel] = useState<string | null>(null);
  const fotos = e.galeria.filter((f) => f.donde === donde);
  const f = fotos.find((x) => x.id === sel);
  return (
    <>
      <div className={styles.cabeza} />
      <h2 className={styles.tituloApp}>{FOTOS_UI.titulo}</h2>
      <div className={styles.pestanas}>
        {(['galeria', 'oculto', 'papelera'] as const).map((d) => (
          <button
            key={d}
            type="button"
            className={cn(donde === d && styles.pestanaOn)}
            onClick={() => {
              setDonde(d);
              setSel(null);
            }}
          >
            {GALERIA_UI[d]} ({e.galeria.filter((x) => x.donde === d).length})
          </button>
        ))}
      </div>
      <div className={styles.cuerpo} style={{ padding: 0 }}>
        {fotos.length === 0 && <p className={styles.vacio}>{GALERIA_UI.vacia}</p>}
        <div className={styles.mosaico}>
          {fotos.map((x) => {
            const m = MINIATURA[x.tipo];
            return (
              <button
                key={x.id}
                type="button"
                className={styles.miniatura}
                style={{ background: `linear-gradient(160deg, ${m.de}, ${m.a})`, outline: sel === x.id ? '3px solid #0a84ff' : 'none', outlineOffset: -3 }}
                onClick={() => setSel(sel === x.id ? null : x.id)}
              >
                <Glifo id={m.glifo} size={34} color="rgba(255,255,255,0.92)" />
                <small>{hora(x.en % 1440)}</small>
              </button>
            );
          })}
        </div>
        <div style={{ padding: '0 14px' }}>
          {fotos.length > 0 && !f && <p className={styles.nota}>{FOTOS_UI.elegir}</p>}
          {f && (
            <div className={styles.tarjetaBlanca}>
              <p>
                <b>{NOMBRE_FOTO[f.tipo]}</b> · {diaDe(e, f.en)} {hora(f.en % 1440)}
              </p>
              {f.con && <p>{FOTOS_UI.conAlguien}</p>}
              {f.desnuda && <p>{FOTOS_UI.desnuda}</p>}
              {f.mancha && <p>{FOTOS_UI.mancha}</p>}
              {f.vista && <p>{con(FOTOS_UI.enviada, e)}</p>}
              <div className={styles.botones}>
                {donde !== 'papelera' && (
                  <button type="button" className={cn(styles.boton, styles.botonRojo)} onClick={() => hacer((s) => borrarFoto(s, f.id))}>
                    {GALERIA_UI.borrar}
                  </button>
                )}
                {donde === 'galeria' && (
                  <button type="button" className={styles.boton} onClick={() => hacer((s) => ocultarFoto(s, f.id))}>
                    {GALERIA_UI.ocultar}
                  </button>
                )}
                {donde !== 'galeria' && (
                  <button type="button" className={styles.boton} onClick={() => hacer((s) => restaurarFoto(s, f.id))}>
                    {GALERIA_UI.restaurar}
                  </button>
                )}
              </div>
            </div>
          )}
          <div className={styles.botones}>
            {donde === 'papelera' && fotos.length > 0 && (
              <button type="button" className={cn(styles.boton, styles.botonRojo)} onClick={() => hacer(vaciarPapelera)}>
                {GALERIA_UI.vaciar}
              </button>
            )}
            <button type="button" className={styles.boton} onClick={() => hacer(ponerFondo)}>
              {GALERIA_UI.fondo}
            </button>
            <button type="button" className={styles.boton} onClick={() => hacer(rafaga)}>
              {FOTOS_UI.rafaga}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* =====================================================================
   CÁMARA
   ===================================================================== */

type Toma = 'frontal' | 'techo' | 'sabana' | 'conOtro';
const GLIFO_TOMA: Record<Toma, TipoGlifo> = { frontal: 'persona', techo: 'foco', sabana: 'ondas', conOtro: 'pareja' };

export function AppCamara({ e, hacer }: PropsApp) {
  const [lado, setLado] = useState<'frontal' | 'trasera'>('frontal');
  const [toma, setToma] = useState<Toma>('frontal');
  const lista = camaraLista(e);
  const tomas: Toma[] = lado === 'frontal' ? ['frontal', 'conOtro'] : ['techo', 'sabana'];
  const actual = tomas.includes(toma) ? toma : tomas[0];
  const off = !lista || (actual === 'conOtro' && !e.pendiente);
  return (
    <>
      <div className={styles.cabeza} />
      <div className={styles.visor}>
        {lista ? <Glifo id={GLIFO_TOMA[actual]} size={110} color="rgba(255,255,255,0.35)" /> : <span style={{ fontSize: '0.9rem', opacity: 0.7 }}>{CAMARA_UI.sinCamara}</span>}
      </div>
      <p className={styles.nota} style={{ textAlign: 'center', color: 'rgba(255,255,255,0.7)', minHeight: '2.2em' }}>
        {CAMARA[actual].detalle} {con(CAMARA_UI.aQuien, e)}
      </p>
      <div className={styles.tomas}>
        {tomas.map((k) => (
          <button key={k} type="button" className={cn(styles.toma, actual === k && styles.tomaOn)} disabled={k === 'conOtro' && !e.pendiente} onClick={() => setToma(k)}>
            {CAMARA[k].texto}
          </button>
        ))}
      </div>
      <div className={styles.modos}>
        {(['frontal', 'trasera'] as const).map((l) => (
          <button key={l} type="button" className={cn(lado === l && styles.modoOn)} onClick={() => setLado(l)}>
            {l === 'frontal' ? CAMARA_UI.frontal : CAMARA_UI.trasera}
          </button>
        ))}
      </div>
      <button type="button" className={styles.disparo} disabled={off} aria-label={CAMARA_UI.disparar} onClick={() => hacer((s) => mandarFoto(s, actual, actual === 'conOtro' ? s.pendiente : null))} />
    </>
  );
}

/* =====================================================================
   CARTERA
   ===================================================================== */

export function AppCartera({ e, hacer }: PropsApp) {
  const deudas = deudasAbiertas(e);
  const perdi = perdidas(e);
  const k = e.tarjeta.saldo / Math.max(1, e.tarjeta.limite);
  return (
    <>
      <div className={styles.cabeza} />
      <h2 className={styles.tituloApp}>{CARTERA_UI.titulo}</h2>
      <div className={styles.cuerpo}>
        <div className={styles.plastico}>
          <small>{BANCO_UI.tarjeta}</small>
          <b>{pesos(e.tarjeta.saldo)}</b>
          <div className={styles.barrita}>
            <i style={{ width: `${k * 100}%`, background: e.tarjeta.saldo < e.tarjeta.umbral ? '#ff9f0a' : '#0a84ff' }} />
          </div>
          <small>{BANCO_UI.disponible.replace('{s}', Math.round(e.tarjeta.saldo).toLocaleString('es-MX')).replace('{l}', e.tarjeta.limite.toLocaleString('es-MX'))}</small>
        </div>
        <div className={cn(styles.plastico, styles.efectivo)}>
          <small>{BANCO_UI.efectivo}</small>
          <b>{pesos(e.efectivo)}</b>
        </div>

        <p className={styles.seccion}>{BANCO_UI.boletos}</p>
        {e.boletos.length === 0 && <p className={styles.nota}>{HUD.nadaAun}</p>}
        {e.boletos.length > 0 && (
          <div className={styles.grupo}>
            {[...e.boletos]
              .reverse()
              .slice(0, 12)
              .map((b) => (
                <div key={b.id} className={styles.fila} style={{ cursor: 'default', flexWrap: 'wrap' }}>
                  <span className={styles.filaTexto}>
                    <b>{b.nombre || b.concepto}</b>
                    <span>
                      {CARTERA_UI.dia.replace('{d}', String(Math.floor(b.en / 1440)))} · {hora(b.en % 1440)}
                      {b.justificado ? ` · ${CARTERA_UI.contado}` : ''}
                    </span>
                  </span>
                  <span className={styles.filaDer} style={{ color: '#111', fontSize: '0.9rem' }}>
                    −{pesos(b.monto)}
                  </span>
                  {!b.justificado && b.tipo === 'cargo' && (
                    <div className={styles.botones} style={{ width: '100%', marginTop: 4 }}>
                      <button type="button" className={styles.boton} style={{ background: '#f2f2f7' }} onClick={() => hacer((s) => justificar(s, b.id))}>
                        {BANCO_UI.justificar}
                      </button>
                      <button type="button" className={styles.boton} style={{ background: '#f2f2f7' }} disabled={e.efectivo < b.monto} onClick={() => hacer((s) => transferir(s, b.id))}>
                        {BANCO_UI.transferir}
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}

        <p className={styles.seccion}>{BANCO_UI.deudas}</p>
        {deudas.length === 0 && <p className={styles.nota}>{BANCO_UI.sinDeudas}</p>}
        {deudas.map((d) => (
          <div key={d.id} className={styles.tarjetaBlanca}>
            <p>
              <b>{e.contactos.find((c) => c.id === d.acreedor)?.nombre ?? d.acreedor}</b> · {pesos(totalDeuda(d))}
            </p>
            <p className={styles.gris}>{CARTERA_UI.intereses.replace('{d}', String(d.dias)).replace('{m}', pesos(d.intereses))}</p>
            <div className={styles.botones}>
              <button type="button" className={styles.boton} style={{ background: '#f2f2f7' }} disabled={e.efectivo < totalDeuda(d)} onClick={() => hacer((s) => pagarTodo(s, d.id))}>
                {BANCO_UI.pagarTodo}
              </button>
              <button type="button" className={styles.boton} style={{ background: '#f2f2f7' }} disabled={d.intereses <= 0 || e.efectivo < d.intereses} onClick={() => hacer((s) => pagarIntereses(s, d.id))}>
                {BANCO_UI.pagarIntereses}
              </button>
              <button type="button" className={styles.boton} style={{ background: '#f2f2f7' }} onClick={() => hacer((s) => pagarConFavores(s, d.id))}>
                {BANCO_UI.conFavores.replace('{k}', String(favoresPara(d)))}
              </button>
              {e.contactos
                .filter((c) => c.id !== d.acreedor && !c.muerto && maximoPrestamo(c) >= totalDeuda(d))
                .slice(0, 2)
                .map((c) => (
                  <button key={c.id} type="button" className={styles.boton} style={{ background: '#f2f2f7' }} onClick={() => hacer((s) => refinanciar(s, d.id, c.id))}>
                    {EXTRA_TEL.refinanciar.replace('{c}', c.nombre)}
                  </button>
                ))}
            </div>
          </div>
        ))}

        {perdi.length > 0 && (
          <>
            <p className={styles.seccion}>{BANCO_UI.lenceria}</p>
            <div className={styles.botones}>
              {perdi.map((p) => (
                <button key={p.id} type="button" className={styles.boton} onClick={() => hacer((s) => comprarLenceria(s, p.id))}>
                  {BANCO_UI.reponer.replace('{c}', conjuntoDe(p).nombre)}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

/* =====================================================================
   SU CASO
   ===================================================================== */

export function AppCaso({ e, hacer }: PropsApp) {
  const c = certeza(e);
  const u = [...UMBRALES_CASO].reverse().find((x) => c >= x.desde);
  const fichas = e.evidencias.filter((x) => !x.rota);
  const rumores = rumoresVivos(e);
  const color = c >= 75 ? '#ff3b30' : c >= 50 ? '#ff6b2a' : c >= 25 ? '#ff9f0a' : '#0a84ff';
  return (
    <>
      <div className={styles.cabeza} />
      <h2 className={styles.tituloApp}>{CASO_TEL.titulo}</h2>
      <div className={styles.cuerpo}>
        <div className={styles.tarjetaBlanca}>
          <p className={styles.gris}>{CASO_UI.certeza}</p>
          <p style={{ fontSize: '2.2rem', fontWeight: 700, color }}>{Math.round(c)}%</p>
          <div className={styles.barra}>
            <i style={{ width: `${Math.min(100, c)}%`, background: color }} />
          </div>
          {u && (
            <p>
              <b>{u.nombre}</b> · {con(u.texto, e)}
            </p>
          )}
        </div>

        <p className={styles.seccion}>{CASO_UI.fichas}</p>
        {fichas.length === 0 && <p className={styles.nota}>{CASO_UI.sinFichas}</p>}
        {fichas.length > 0 && (
          <div className={styles.grupo}>
            {fichas
              .slice(-15)
              .reverse()
              .map((f) => (
                <div key={f.id} className={styles.fila} style={{ cursor: 'default', flexWrap: 'wrap' }}>
                  <span className={styles.filaTexto}>
                    <b>
                      {NOMBRE_EVIDENCIA[f.tipo]} · {f.peso > 0 ? `+${f.peso}` : f.peso}
                    </b>
                    <span style={{ whiteSpace: 'normal' }}>
                      {f.texto} · {hora(f.hora % 1440)}
                    </span>
                  </span>
                  {(f.tipo === 'foto' || f.tipo === 'testimonio') && (
                    <button type="button" className={styles.volver} style={{ fontSize: '0.8rem' }} onClick={() => hacer((s) => (f.tipo === 'foto' ? romper(s, f.id) : retirarTestimonio(s, f.id)))}>
                      {f.tipo === 'foto' ? EXTRA_TEL.romper : EXTRA_TEL.retirar}
                    </button>
                  )}
                </div>
              ))}
          </div>
        )}

        <p className={styles.seccion}>{CASO_UI.rumores}</p>
        {rumores.length === 0 && <p className={styles.nota}>{CASO_UI.sinRumores}</p>}
        {rumores.map((r) => (
          <div key={r.id} className={styles.tarjetaBlanca}>
            <p>
              <b>{r.acto}</b>
            </p>
            <p className={styles.gris}>
              {CASO_TEL.exacto.replace('{p}', String(Math.round(r.exactitud))).replace('{s}', String(r.saltos))}
              {r.detenido ? ` · ${CASO_TEL.detenido}` : ''}
            </p>
            <div className={styles.botones}>
              <button type="button" className={styles.boton} style={{ background: '#f2f2f7' }} onClick={() => hacer((s) => comprarNodo(s, r.id))}>
                {CASO_UI.comprar}
              </button>
              {r.propio ? (
                <button type="button" className={styles.boton} style={{ background: '#f2f2f7' }} onClick={() => hacer((s) => acelerar(s, r.id))}>
                  {CASO_UI.acelerar}
                </button>
              ) : (
                <button type="button" className={styles.boton} style={{ background: '#f2f2f7' }} onClick={() => hacer((s) => sembrarVersion(s, r.id, EL, s.lugar))}>
                  {con(EXTRA_TEL.version, e)}
                </button>
              )}
            </div>
          </div>
        ))}
        <div className={styles.botones}>
          <button type="button" className={cn(styles.boton, styles.botonAncho, c >= 25 && styles.botonRojo)} onClick={() => hacer(provocarCierre)} disabled={c < 25}>
            {CASO_UI.cierre}
            <small>{CASO_UI.cierreDetalle}</small>
          </button>
        </div>
      </div>
    </>
  );
}

/* =====================================================================
   AJUSTES
   ===================================================================== */

export function AppAjustes({ e, hacer }: PropsApp) {
  const pref = (p: Partial<Prefs>) => hacer((s) => ({ ...s, prefs: { ...s.prefs, ...p } }));
  const cargandoAqui = e.cargandoEn === e.lugar;
  const b = Math.round(e.bateria);
  return (
    <>
      <div className={styles.cabeza} />
      <h2 className={styles.tituloApp}>{AJUSTES_UI.titulo}</h2>
      <div className={styles.cuerpo}>
        <p className={styles.seccion}>{AJUSTES_UI.bateria}</p>
        <div className={styles.grupo}>
          <div className={styles.fila} style={{ cursor: 'default' }}>
            <span className={styles.filaTexto}>
              <b>
                {b}% {cargandoAqui ? `· ${TEL.cargando}` : ''}
              </b>
            </span>
          </div>
          <div style={{ padding: '0 12px 10px' }}>
            <div className={styles.barra}>
              <i style={{ width: `${b}%`, background: cargandoAqui ? '#34c759' : colorQueda(b / 100) }} />
            </div>
          </div>
          <button type="button" className={styles.fila} onClick={() => hacer(cargandoAqui ? desconectar : cargar)}>
            <Glifo id="rayo" size={20} color={cargandoAqui ? '#34c759' : '#8e8e93'} />
            <span className={styles.filaTexto}>
              <b>{cargandoAqui ? AJUSTES_UI.desconectar : AJUSTES_UI.cargar}</b>
            </span>
          </button>
        </div>

        <p className={styles.seccion}>{con(AJUSTES_UI.medallon, e)}</p>
        <div className={styles.grupo}>
          {(Object.keys(AJUSTES_UI.esquinas) as Prefs['esquina'][]).map((k) => (
            <button key={k} type="button" className={styles.fila} onClick={() => pref({ esquina: k })}>
              <span className={styles.filaTexto}>
                <b>{AJUSTES_UI.esquinas[k]}</b>
              </span>
              {e.prefs.esquina === k && <span style={{ color: '#0a84ff', fontWeight: 700 }}>✓</span>}
            </button>
          ))}
        </div>
        <div className={styles.grupo} style={{ marginTop: 10 }}>
          <button type="button" className={styles.fila} onClick={() => pref({ punto: !e.prefs.punto })}>
            <span className={styles.filaTexto}>
              <b>{AJUSTES_UI.punto}</b>
            </span>
            <Interruptor on={e.prefs.punto} />
          </button>
          <button type="button" className={styles.fila} onClick={() => pref({ sonido: !e.prefs.sonido })}>
            <span className={styles.filaTexto}>
              <b>{AJUSTES_UI.sonido}</b>
            </span>
            <Interruptor on={e.prefs.sonido} />
          </button>
        </div>
      </div>
    </>
  );
}
