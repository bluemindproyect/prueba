'use client';

import { useEffect, useMemo, useState } from 'react';
import { ICONO_ACTIVIDAD, NOMBRE_ACTIVIDAD, OPCIONES_PUERTA } from '../datos/textos-rutina-puerta-cuerpo';
import { CAMARA, COLOR_ANIMO, ICONO_EVIDENCIA, MENTIRAS_CONTACTO, NOMBRE_ANIMO, NOMBRE_DEMANDA, NOMBRE_EVIDENCIA, NOMBRE_FOTO, PREDEFINIDOS, UMBRALES_CASO } from '../datos/textos-telefono-contactos-caso';
import { APPS, BANCO_UI, CALENDARIO_UI, CASO_UI, CHAT, CONTACTOS_UI, EXTRA_TEL, GALERIA_UI, HUD, PUERTA_UI } from '../datos/textos-pantalla-sistemas';
import type { AppTelefono } from '../datos/textos-pantalla-sistemas';
import { TITULOS_COMPARTIDO } from '../datos/textos-salidas';
import { elFuera, hora, personas, tramoActual } from '../reacciones/reacciones-del-mundo';
import type { Estado } from '../reacciones/reacciones-del-mundo';
import { ahora } from '../reacciones/sistemas-estado';
import type { ModoAbrir } from '../reacciones/puerta';
import { abrir, mentirPuerta } from '../reacciones/puerta';
import { animoDe, borrarFoto, cargar, chatAbierto, camaraLista, conTelefono, desconectar, mandarFoto, mandarMensaje, margenEl, noMandar, ocultarFoto, ponerFondo, rafaga, restaurarFoto, vaciarPapelera } from '../reacciones/telefono';
import { archivar, asegurarSicario, cancelarSicario, cobrarleFavor, cumplirDemanda, fraseDemanda, maximoPrestamo, mentirContacto, objetivosSicario, PRECIO_SICARIO } from '../reacciones/contactos';
import { bloqueado, cuenta, disponibles, enRecarga, usar } from '../reacciones/coartadas';
import { deudasAbiertas, favoresPara, pagarConFavores, pagarIntereses, pagarTodo, pedirPrestado, refinanciar, totalDeuda } from '../reacciones/deudas';
import { justificar, pedirPago, transferir } from '../reacciones/dinero';
import { cancelarPlan, crearPlan, genteDePlan, lugaresDePlan, salidasDeEl } from '../reacciones/planes';
import { certeza, provocarCierre, retirarTestimonio, romper } from '../reacciones/tablero';
import { acelerar, comprarNodo, EL, rumoresVivos, sembrarVersion } from '../reacciones/rumores';
import { comprarLenceria, conjuntoDe, perdidas } from '../reacciones/lenceria';
import { cn } from '@/lib/cn';
import styles from './sistemas-hud.module.css';

type Hacer = (f: (s: Estado) => Estado) => void;
const pesos = (n: number): string => `$${Math.round(n).toLocaleString('es-MX')}`;
const con = (t: string, e: Estado): string => t.replaceAll('{n}', e.nombre);

/* =====================================================================
   EL MEDALLÓN: dónde está él, sin palabras (icono, color de su ánimo, cuánto le queda)
   ===================================================================== */

export function Medallon({ e }: { e: Estado }) {
  const [abierto, setAbierto] = useState(false);
  const [golpe, setGolpe] = useState(false);
  useEffect(() => {
    if (!e.senal.golpe) return;
    setGolpe(true);
    const id = window.setTimeout(() => setGolpe(false), 520);
    return () => window.clearTimeout(id);
  }, [e.senal.golpe]);
  useEffect(() => {
    if (!abierto) return;
    const id = window.setTimeout(() => setAbierto(false), 3500);
    return () => window.clearTimeout(id);
  }, [abierto]);
  // Si no está (lo cortaste o ya no vive) o está encerrado, el medallón no existe.
  if (elFuera(e) || e.encierro?.dentro) return null;
  const tr = tramoActual(e);
  if (!tr) return null;
  const fijo = e.final === 'coma' || e.final === 'depresion';
  const animo = fijo ? 'gris' : animoDe(e);
  const color = COLOR_ANIMO[animo];
  const m = margenEl(e);
  const k = fijo ? 1 : Math.max(0, Math.min(1, m.min / m.total));
  const R = 26, L = 2 * Math.PI * R;
  return (
    <button
      type="button"
      className={cn(styles.medallon, styles[e.prefs.esquina], golpe && styles.golpe)}
      style={{ boxShadow: `0 0 0 2px ${color}55, 0 4px 14px rgba(0,0,0,0.45)` }}
      onClick={() => setAbierto((x) => !x)}
      aria-label={con(HUD.medallon, e)}
    >
      <svg viewBox="0 0 58 58" aria-hidden>
        <circle cx="29" cy="29" r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
        <circle cx="29" cy="29" r={R} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(L * k).toFixed(1)} ${L.toFixed(1)}`} transform="rotate(-90 29 29)" />
      </svg>
      <span className={styles.medallonIco} aria-hidden>
        {ICONO_ACTIVIDAD[tr.act]}
      </span>
      {abierto && (
        <span className={styles.medallonEtiqueta}>
          {NOMBRE_ACTIVIDAD[tr.act]} · {NOMBRE_ANIMO[animo]}
          {fijo ? ` · ${HUD.fijo}` : ` · ${HUD.quedan.replace('{m}', String(m.min))}`}
        </span>
      )}
    </button>
  );
}

/* =====================================================================
   LAS SITUACIONES: un panel con opciones (pagar, cobro, cruce, prenda…)
   ===================================================================== */

export function PanelSituacion({ e, alto, onElegir }: { e: Estado; alto?: boolean; onElegir: (id: string) => void }) {
  const s = e.situacion;
  if (!s) return null;
  return (
    <div className={cn(styles.velo, alto && styles.veloAlto)}>
      <div className={styles.hoja} role="dialog" aria-label={s.titulo}>
        <h2 className={styles.hojaH}>{s.titulo}</h2>
        <p className={styles.texto}>{s.texto}</p>
        <div className={styles.opciones}>
          {s.opciones.map((o) => (
            <button key={o.id} type="button" className={styles.op} disabled={o.off} onClick={() => onElegir(o.id)}>
              {o.texto}
              {o.detalle && <small>{o.detalle}</small>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   LA PUERTA: él toca y tú decides (encima de todo, también del momento)
   ===================================================================== */

const MODO: Partial<Record<keyof typeof OPCIONES_PUERTA, ModoAbrir>> = { abrirSucia: 'sucia', abrirDesnuda: 'desnuda', abrirLimpia: 'limpia', abrir: 'normal' };

export function PanelPuerta({ e, hacer, enActo }: { e: Estado; hacer: Hacer; enActo: boolean }) {
  const p = e.puerta;
  const [oculto, setOculto] = useState(false);
  useEffect(() => setOculto(false), [p.escalon]);
  if (!p.tocando) return null;
  if (oculto) return null;
  const ops: (keyof typeof OPCIONES_PUERTA)[] = enActo ? ['seguir', 'vistiendo', 'bano', 'abrirSucia', 'abrirDesnuda', 'abrirLimpia'] : ['esperar', 'vistiendo', 'bano', 'abrir'];
  const elegir = (k: keyof typeof OPCIONES_PUERTA) => {
    if (k === 'seguir' || k === 'esperar') return setOculto(true);
    if (k === 'vistiendo' || k === 'bano') return hacer((s) => mentirPuerta(s, k));
    const modo = MODO[k];
    if (modo) hacer((s) => abrir(s, modo));
  };
  return (
    <div className={cn(styles.puerta, styles.tiembla)} key={p.toques} role="dialog" aria-label="La puerta">
      <h3>{con(PUERTA_UI.titulo, e)}</h3>
      <p className={styles.sub}>
        {PUERTA_UI.escalon[Math.min(4, p.escalon)]} · {PUERTA_UI.anillo}
      </p>
      <div className={styles.barra}>
        <i style={{ width: `${100 - p.anillo}%`, background: p.escalon >= 3 ? '#d8323c' : '#e0a23a' }} />
      </div>
      <div className={styles.opciones} style={{ marginTop: '0.5rem' }}>
        {ops.map((k) => (
          <button key={k} type="button" className={styles.op} onClick={() => elegir(k)}>
            {OPCIONES_PUERTA[k].texto}
            <small>{OPCIONES_PUERTA[k].detalle}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

/* =====================================================================
   EL TELÉFONO
   ===================================================================== */

export const sinLeer = (e: Estado): number => e.chat.filter((m) => m.de === 'el' && !m.leido).length;

export function BotonTelefono({ e, onAbrir, flotante }: { e: Estado; onAbrir: () => void; flotante?: boolean }) {
  const n = sinLeer(e);
  const aqui = conTelefono(e);
  return (
    <button type="button" className={cn(styles.telBtn, flotante && styles.telFlotante)} onClick={onAbrir} aria-label={HUD.telefono}>
      📱{(!aqui || e.bateria <= 20) && <span className={styles.telBat}>{aqui ? `${Math.round(e.bateria)}%` : '—'}</span>}
      {n > 0 && <span className={styles.badge}>{n}</span>}
    </button>
  );
}

export function Telefono({ e, hacer, onCerrar, alto }: { e: Estado; hacer: Hacer; onCerrar: () => void; alto?: boolean }) {
  const [app, setApp] = useState<AppTelefono>('chat');
  // Al abrir el chat, lo de él queda leído.
  useEffect(() => {
    if (app === 'chat' && sinLeer(e) > 0 && chatAbierto(e)) hacer((s) => ({ ...s, chat: s.chat.map((m) => ({ ...m, leido: true })) }));
  }, [app, e.chat.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    hacer((s) => (s.telefonoAbierto ? s : { ...s, telefonoAbierto: true }));
    return () => hacer((s) => (s.telefonoAbierto ? { ...s, telefonoAbierto: false } : s));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const aqui = conTelefono(e);
  return (
    <div className={cn(styles.velo, alto && styles.veloAlto)} onClick={onCerrar}>
      <div className={cn(styles.hoja, styles.tel)} role="dialog" aria-label={HUD.telefono} onClick={(ev) => ev.stopPropagation()}>
        <div className={styles.telArriba}>
          <h2>
            📱 {hora(e.reloj)} · 🔋 {aqui ? `${Math.round(e.bateria)}%` : HUD.cargando}
          </h2>
          {e.cargandoEn === e.lugar ? (
            <button type="button" className={styles.chico} onClick={() => hacer(desconectar)}>
              {HUD.desconectar}
            </button>
          ) : (
            aqui && (
              <button type="button" className={styles.chico} onClick={() => hacer(cargar)}>
                {HUD.cargar}
              </button>
            )
          )}
          <button type="button" className={styles.chico} onClick={onCerrar}>
            {HUD.cerrar}
          </button>
        </div>
        {!aqui || e.bateria <= 0 ? (
          <p className={styles.vacio}>{aqui ? HUD.sinBateria : HUD.cargando}</p>
        ) : (
          <>
            <div className={styles.apps}>
              {(Object.keys(APPS) as AppTelefono[]).map((k) => (
                <button key={k} type="button" className={cn(styles.app, app === k && styles.appOn)} onClick={() => setApp(k)}>
                  {APPS[k].ico}
                  <span>{APPS[k].nombre}</span>
                  {k === 'chat' && sinLeer(e) > 0 && <span className={styles.badge}>{sinLeer(e)}</span>}
                </button>
              ))}
            </div>
            <div className={styles.pantalla}>
              {app === 'chat' && <AppChat e={e} hacer={hacer} />}
              {app === 'contactos' && <AppContactos e={e} hacer={hacer} />}
              {app === 'galeria' && <AppGaleria e={e} hacer={hacer} />}
              {app === 'banco' && <AppBanco e={e} hacer={hacer} />}
              {app === 'calendario' && <AppCalendario e={e} hacer={hacer} />}
              {app === 'caso' && <AppCaso e={e} hacer={hacer} />}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function AppChat({ e, hacer }: { e: Estado; hacer: Hacer }) {
  const puede = chatAbierto(e);
  const foto = camaraLista(e);
  return (
    <>
      <p className={styles.sub}>{con(CHAT.titulo, e)}</p>
      <div className={styles.msgs}>
        {e.chat.length === 0 && <p className={styles.vacio}>{CHAT.sinMensajes}</p>}
        {e.chat.slice(-30).map((m) => (
          <div key={m.id} className={cn(styles.msg, m.de === 'yo' ? styles.msgYo : styles.msgEl)}>
            {m.foto ? `📷 ${m.foto}` : m.texto}
            <small>
              {hora(m.en % 1440)}
              {m.de === 'yo' ? (m.alVacio ? ' ✓' : ' ✓✓') : ''}
            </small>
          </div>
        ))}
      </div>
      <div className={styles.fila}>
        {PREDEFINIDOS.map((p) => (
          <button key={p.id} type="button" className={styles.pill} disabled={!puede} onClick={() => hacer((s) => mandarMensaje(s, p.id))}>
            {p.texto}
          </button>
        ))}
        <button type="button" className={styles.pill} onClick={() => hacer(noMandar)}>
          {CHAT.noContestar}
        </button>
      </div>
      <p className={styles.sub}>{CHAT.camara}</p>
      <div className={styles.fila}>
        {(['frontal', 'techo', 'sabana', 'conOtro'] as const).map((k) => (
          <button key={k} type="button" className={styles.pill} disabled={!foto || (k === 'conOtro' && !e.pendiente)} onClick={() => hacer((s) => mandarFoto(s, k, k === 'conOtro' ? s.pendiente : null))} title={CAMARA[k].detalle}>
            {CAMARA[k].ico} {CAMARA[k].texto}
          </button>
        ))}
      </div>
    </>
  );
}

function AppContactos({ e, hacer }: { e: Estado; hacer: Hacer }) {
  const t = ahora(e);
  const lista = e.contactos.filter((c) => !c.archivado || c.vio);
  const sicarioLibre = !e.sicario.objetivo;
  return (
    <>
      {lista.length === 0 && <p className={styles.vacio}>{CONTACTOS_UI.vacio}</p>}
      {lista.map((c) => {
        const cos = disponibles(e, c.id);
        const fav = cuenta(e, c.id).favores;
        const prestamo = Math.min(5000, Math.floor(maximoPrestamo(c) / 500) * 500);
        const nombreCon = c.vio ? (personas(e.ciclo).find((p) => p.id === c.vio?.con)?.nombre ?? c.vio.con) : '';
        return (
          <div key={c.id} className={styles.tarjeta}>
            <b>
              {c.nombre} {c.muerto ? CONTACTOS_UI.muerto : c.candado ? CONTACTOS_UI.candado : ''}
            </b>
            <p>{c.bio}</p>
            {c.vio && <p>{CONTACTOS_UI.vio.replace('{a}', c.vio.acto).replace('{p}', nombreCon)}</p>}
            {!c.muerto && c.tipo !== 'sicario' && (
              <>
                <p>
                  {CONTACTOS_UI.lealtad} {Math.round(c.lealtad)}
                  {c.vence !== null && !c.candado ? ` · ${Math.max(0, Math.round((c.vence - t) / 60))} h` : ''}
                </p>
                <div className={styles.barra}>
                  <i style={{ width: `${c.lealtad}%`, background: c.lealtad > 60 ? '#45b36b' : c.lealtad > 30 ? '#e0a23a' : '#d8323c' }} />
                </div>
              </>
            )}
            {c.demanda && !c.candado && !c.muerto && <p>{CONTACTOS_UI.pide.replace('{d}', `${NOMBRE_DEMANDA[c.demanda]} — ${fraseDemanda(c)}`)}</p>}
            {!c.muerto && (
              <div className={styles.fila}>
                {c.demanda && !c.candado && (
                  <button type="button" className={styles.pill} onClick={() => hacer((s) => cumplirDemanda(s, c.id))}>
                    {CONTACTOS_UI.cumplir}
                  </button>
                )}
                {c.vio && !c.candado && (
                  <button type="button" className={styles.pill} onClick={() => hacer((s) => mentirContacto(s, c.id, MENTIRAS_CONTACTO[0].id))}>
                    {CONTACTOS_UI.mentir}: {MENTIRAS_CONTACTO[0].texto}
                  </button>
                )}
                {c.favorDebe > 0 && (
                  <button type="button" className={styles.pill} onClick={() => hacer((s) => cobrarleFavor(s, c.id))}>
                    {CONTACTOS_UI.favor}
                  </button>
                )}
                {prestamo >= 500 && (
                  <button type="button" className={styles.pill} onClick={() => hacer((s) => pedirPrestado(s, c.id, prestamo))}>
                    {CONTACTOS_UI.prestamo.replace('{m}', prestamo.toLocaleString('es-MX'))}
                  </button>
                )}
                {c.vio && (
                  <button type="button" className={styles.pill} onClick={() => hacer((s) => archivar(s, c.id))}>
                    {CONTACTOS_UI.archivar}
                  </button>
                )}
              </div>
            )}
            {cos.length > 0 && !c.muerto && (
              <>
                <p className={styles.sub}>
                  {CONTACTOS_UI.coartadas} · {bloqueado(e, c.id) ? CONTACTOS_UI.bloqueado : CONTACTOS_UI.favoresDebes.replace('{k}', String(fav))}
                </p>
                <div className={styles.fila}>
                  {cos.map((x) => (
                    <button key={x.id} type="button" className={styles.pill} disabled={bloqueado(e, c.id)} title={con(x.detalle, e)} onClick={() => hacer((s) => usar(s, c.id, x.id))}>
                      {x.ico} {x.texto}
                      {enRecarga(e, c.id, x.id) ? ` · ${CONTACTOS_UI.recarga}` : ''}
                    </button>
                  ))}
                </div>
              </>
            )}
            {c.tipo === 'sicario' && (
              <div className={styles.fila}>
                {sicarioLibre ? (
                  objetivosSicario(e).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={styles.pill}
                      onClick={() => hacer((s) => pedirPago(s, { concepto: 'Servicios R. S.A.', monto: PRECIO_SICARIO(), lugar: s.lugar, nombre: 'Servicios R. S.A.', tras: `sicario:${o.id}`, dobleEnEfectivo: true, conFavor: true }))}
                    >
                      {CONTACTOS_UI.sicario.replace('{c}', o.nombre).replace('{m}', PRECIO_SICARIO().toLocaleString('es-MX'))}
                    </button>
                  ))
                ) : (
                  <>
                    <p>{CONTACTOS_UI.sicarioActivo.replace('{c}', e.contactos.find((x) => x.id === e.sicario.objetivo)?.nombre ?? '')}</p>
                    <button type="button" className={styles.pill} onClick={() => hacer(cancelarSicario)}>
                      {CONTACTOS_UI.cancelarSicario}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
      {!e.contactos.some((c) => c.tipo === 'sicario') && e.quiebre >= 40 && (
        <button type="button" className={styles.pill} onClick={() => hacer(asegurarSicario)}>
          📇 R.
        </button>
      )}
    </>
  );
}

function AppGaleria({ e, hacer }: { e: Estado; hacer: Hacer }) {
  const [donde, setDonde] = useState<'galeria' | 'oculto' | 'papelera'>('galeria');
  const fotos = e.galeria.filter((f) => f.donde === donde);
  return (
    <>
      <div className={styles.fila}>
        {(['galeria', 'oculto', 'papelera'] as const).map((d) => (
          <button key={d} type="button" className={cn(styles.pill, donde === d && styles.opRosa)} onClick={() => setDonde(d)}>
            {GALERIA_UI[d]} ({e.galeria.filter((f) => f.donde === d).length})
          </button>
        ))}
      </div>
      {fotos.length === 0 && <p className={styles.vacio}>{GALERIA_UI.vacia}</p>}
      <div className={styles.fotos}>
        {fotos.map((f) => (
          <div key={f.id} className={styles.foto}>
            {f.desnuda ? '🍑' : f.con ? '👥' : '🤳'}
            <span>
              {NOMBRE_FOTO[f.tipo]} · {hora(f.en % 1440)}
            </span>
            <div className={styles.fila}>
              {donde !== 'papelera' && (
                <button type="button" className={styles.chico} onClick={() => hacer((s) => borrarFoto(s, f.id))}>
                  {GALERIA_UI.borrar}
                </button>
              )}
              {donde === 'galeria' && (
                <button type="button" className={styles.chico} onClick={() => hacer((s) => ocultarFoto(s, f.id))}>
                  {GALERIA_UI.ocultar}
                </button>
              )}
              {donde !== 'galeria' && (
                <button type="button" className={styles.chico} onClick={() => hacer((s) => restaurarFoto(s, f.id))}>
                  {GALERIA_UI.restaurar}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className={styles.fila}>
        {donde === 'papelera' && fotos.length > 0 && (
          <button type="button" className={styles.pill} onClick={() => hacer(vaciarPapelera)}>
            {GALERIA_UI.vaciar}
          </button>
        )}
        <button type="button" className={styles.pill} onClick={() => hacer(ponerFondo)}>
          {GALERIA_UI.fondo}
        </button>
        <button type="button" className={styles.pill} onClick={() => hacer(rafaga)}>
          {EXTRA_TEL.rafaga}
        </button>
      </div>
    </>
  );
}

function AppBanco({ e, hacer }: { e: Estado; hacer: Hacer }) {
  const deudas = deudasAbiertas(e);
  const perdi = perdidas(e);
  return (
    <>
      <div className={styles.tarjeta}>
        <b>{BANCO_UI.tarjeta}</b>
        <p>{BANCO_UI.disponible.replace('{s}', Math.round(e.tarjeta.saldo).toLocaleString('es-MX')).replace('{l}', e.tarjeta.limite.toLocaleString('es-MX'))}</p>
        <div className={styles.barra}>
          <i style={{ width: `${(100 * e.tarjeta.saldo) / e.tarjeta.limite}%`, background: e.tarjeta.saldo < e.tarjeta.umbral ? '#e0a23a' : '#4f8fe0' }} />
        </div>
        <p>
          {BANCO_UI.efectivo}: {pesos(e.efectivo)}
        </p>
      </div>
      <p className={styles.sub}>{BANCO_UI.boletos}</p>
      {e.boletos.length === 0 && <p className={styles.vacio}>{HUD.nadaAun}</p>}
      {[...e.boletos].reverse().slice(0, 12).map((b) => (
        <div key={b.id} className={styles.tarjeta}>
          <b>
            🧾 {b.nombre || b.concepto} · {pesos(b.monto)}
          </b>
          <p>
            Día {Math.floor(b.en / 1440)} · {hora(b.en % 1440)} {b.justificado ? `· ${BANCO_UI.justificado}` : ''}
          </p>
          {!b.justificado && b.tipo === 'cargo' && (
            <div className={styles.fila}>
              <button type="button" className={styles.pill} onClick={() => hacer((s) => justificar(s, b.id))}>
                {BANCO_UI.justificar}
              </button>
              <button type="button" className={styles.pill} disabled={e.efectivo < b.monto} onClick={() => hacer((s) => transferir(s, b.id))}>
                {BANCO_UI.transferir}
              </button>
            </div>
          )}
        </div>
      ))}
      <p className={styles.sub}>{BANCO_UI.deudas}</p>
      {deudas.length === 0 && <p className={styles.vacio}>{BANCO_UI.sinDeudas}</p>}
      {deudas.map((d) => (
        <div key={d.id} className={styles.tarjeta}>
          <b>
            {e.contactos.find((c) => c.id === d.acreedor)?.nombre ?? d.acreedor} · {pesos(totalDeuda(d))}
          </b>
          <p>
            {d.dias} días · intereses {pesos(d.intereses)}
          </p>
          <div className={styles.fila}>
            <button type="button" className={styles.pill} disabled={e.efectivo < totalDeuda(d)} onClick={() => hacer((s) => pagarTodo(s, d.id))}>
              {BANCO_UI.pagarTodo}
            </button>
            <button type="button" className={styles.pill} disabled={d.intereses <= 0 || e.efectivo < d.intereses} onClick={() => hacer((s) => pagarIntereses(s, d.id))}>
              {BANCO_UI.pagarIntereses}
            </button>
            <button type="button" className={styles.pill} onClick={() => hacer((s) => pagarConFavores(s, d.id))}>
              {BANCO_UI.conFavores.replace('{k}', String(favoresPara(d)))}
            </button>
            {e.contactos
              .filter((c) => c.id !== d.acreedor && !c.muerto && maximoPrestamo(c) >= totalDeuda(d))
              .slice(0, 2)
              .map((c) => (
                <button key={c.id} type="button" className={styles.pill} onClick={() => hacer((s) => refinanciar(s, d.id, c.id))}>
                  {EXTRA_TEL.refinanciar.replace('{c}', c.nombre)}
                </button>
              ))}
          </div>
        </div>
      ))}
      {perdi.length > 0 && (
        <>
          <p className={styles.sub}>{BANCO_UI.lenceria}</p>
          <div className={styles.fila}>
            {perdi.map((p) => (
              <button key={p.id} type="button" className={styles.pill} onClick={() => hacer((s) => comprarLenceria(s, p.id))}>
                👙 {BANCO_UI.reponer.replace('{c}', conjuntoDe(p).nombre)}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function AppCalendario({ e, hacer }: { e: Estado; hacer: Hacer }) {
  const gente = useMemo(() => genteDePlan(e), [e]);
  const lugaresP = useMemo(() => lugaresDePlan(e), [e.ciclo]); // eslint-disable-line react-hooks/exhaustive-deps
  const [tipo, setTipo] = useState<'privado' | 'compartido'>('privado');
  const [conQuien, setConQuien] = useState<string>('');
  const [lugar, setLugar] = useState<string>(lugaresP[0]?.id ?? '');
  const [en, setEn] = useState<number>(Math.ceil((e.reloj + 60) / 60));
  const [dura, setDura] = useState<number>(90);
  const crear = () => {
    const base = e.dia * 1440;
    const de = base + (en % 24) * 60 + (en >= 24 ? 1440 : 0);
    const titulo = tipo === 'compartido' ? TITULOS_COMPARTIDO[en % TITULOS_COMPARTIDO.length] : (gente.find((g) => g.id === conQuien)?.nombre ?? 'Plan');
    hacer((s) => crearPlan(s, { tipo, titulo, con: conQuien || null, lugar, de, a: de + dura })[0]);
  };
  const vivos = e.planes.filter((p) => p.estado === 'pendiente' || p.estado === 'abierto');
  return (
    <>
      <p className={styles.sub}>{con(EXTRA_TEL.salidasEl, e)}</p>
      {salidasDeEl(e).length === 0 && <p className={styles.vacio}>{EXTRA_TEL.sinSalidas}</p>}
      {salidasDeEl(e).slice(0, 6).map((x) => (
        <p key={`${x.de}-${x.lugar}`} className={styles.vacio}>
          ▒ {hora(x.de % 1440)}–{hora(x.a % 1440)} · {x.hace}
        </p>
      ))}
      {vivos.length === 0 && <p className={styles.vacio}>{CALENDARIO_UI.sinPlanes}</p>}
      {vivos.map((p) => (
        <div key={p.id} className={styles.tarjeta}>
          <b>
            {p.tipo === 'compartido' ? '👫' : '🔒'} {p.titulo} · {hora(p.de % 1440)}–{hora(p.a % 1440)}
          </b>
          <p>
            {lugaresP.find((l) => l.id === p.lugar)?.nombre ?? p.lugar} · {CALENDARIO_UI.estado[p.estado]}
            {p.choque ? ` · ⚠️ ${p.choque}` : ''}
          </p>
          <div className={styles.fila}>
            <button type="button" className={styles.pill} onClick={() => hacer((s) => cancelarPlan(s, p.id))}>
              {CALENDARIO_UI.cancelar}
            </button>
          </div>
        </div>
      ))}
      <p className={styles.sub}>{CALENDARIO_UI.nuevo}</p>
      <div className={styles.form}>
        <span>{CALENDARIO_UI.tipo}</span>
        <select value={tipo} onChange={(ev) => setTipo(ev.target.value as 'privado' | 'compartido')}>
          <option value="privado">🔒 Privado</option>
          <option value="compartido">👫 Compartido</option>
        </select>
        <span>{CALENDARIO_UI.con}</span>
        <select value={conQuien} onChange={(ev) => setConQuien(ev.target.value)}>
          <option value="">{CALENDARIO_UI.nadie}</option>
          {gente.map((g) => (
            <option key={g.id} value={g.id}>
              {g.nombre}
            </option>
          ))}
        </select>
        <span>{CALENDARIO_UI.donde}</span>
        <select value={lugar} onChange={(ev) => setLugar(ev.target.value)}>
          {lugaresP.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nombre}
            </option>
          ))}
        </select>
        <span>{CALENDARIO_UI.cuando}</span>
        <select value={en} onChange={(ev) => setEn(Number(ev.target.value))}>
          {Array.from({ length: 24 }, (_, i) => Math.ceil((e.reloj + 60) / 60) + i).map((h) => (
            <option key={h} value={h}>
              {String(h % 24).padStart(2, '0')}:00{h >= 24 ? ' (mañana)' : ''}
            </option>
          ))}
        </select>
        <span>{CALENDARIO_UI.dura}</span>
        <select value={dura} onChange={(ev) => setDura(Number(ev.target.value))}>
          {[60, 90, 120, 180, 240].map((m) => (
            <option key={m} value={m}>
              {m} min
            </option>
          ))}
        </select>
      </div>
      <button type="button" className={cn(styles.op, styles.opRosa)} onClick={crear}>
        {CALENDARIO_UI.crear}
      </button>
    </>
  );
}

function AppCaso({ e, hacer }: { e: Estado; hacer: Hacer }) {
  const c = certeza(e);
  const u = [...UMBRALES_CASO].reverse().find((x) => c >= x.desde);
  const fichas = e.evidencias.filter((x) => !x.rota);
  const rumores = rumoresVivos(e);
  return (
    <>
      <div className={styles.tarjeta}>
        <p>{CASO_UI.certeza}</p>
        <span className={styles.grande}>{Math.round(c)}%</span>
        <div className={styles.barra}>
          <i style={{ width: `${Math.min(100, c)}%`, background: c >= 75 ? '#d8323c' : c >= 50 ? '#e86a2a' : c >= 25 ? '#e0a23a' : '#4f8fe0' }} />
        </div>
        {u && <p>{con(u.texto, e)}</p>}
      </div>
      <p className={styles.sub}>{CASO_UI.fichas}</p>
      {fichas.length === 0 && <p className={styles.vacio}>{CASO_UI.sinFichas}</p>}
      {fichas.slice(-15).reverse().map((f) => (
        <div key={f.id} className={styles.tarjeta}>
          <b>
            {ICONO_EVIDENCIA[f.tipo]} {NOMBRE_EVIDENCIA[f.tipo]} · {f.peso > 0 ? `+${f.peso}` : f.peso}
          </b>
          <p>
            {f.texto} · {hora(f.hora % 1440)}
          </p>
          {f.tipo === 'foto' && (
            <div className={styles.fila}>
              <button type="button" className={styles.pill} onClick={() => hacer((s) => romper(s, f.id))}>
                {EXTRA_TEL.romper}
              </button>
            </div>
          )}
          {f.tipo === 'testimonio' && (
            <div className={styles.fila}>
              <button type="button" className={styles.pill} onClick={() => hacer((s) => retirarTestimonio(s, f.id))}>
                {EXTRA_TEL.retirar}
              </button>
            </div>
          )}
        </div>
      ))}
      <p className={styles.sub}>{CASO_UI.rumores}</p>
      {rumores.length === 0 && <p className={styles.vacio}>{CASO_UI.sinRumores}</p>}
      {rumores.map((r) => (
        <div key={r.id} className={styles.tarjeta}>
          <b>🗣️ {r.acto}</b>
          <p>
            {Math.round(r.exactitud)}% exacto · {r.saltos} saltos{r.detenido ? ' · detenido' : ''}
          </p>
          <div className={styles.fila}>
            <button type="button" className={styles.pill} onClick={() => hacer((s) => comprarNodo(s, r.id))}>
              {CASO_UI.comprar}
            </button>
            {r.propio ? (
              <button type="button" className={styles.pill} onClick={() => hacer((s) => acelerar(s, r.id))}>
                {CASO_UI.acelerar}
              </button>
            ) : (
              <button type="button" className={styles.pill} onClick={() => hacer((s) => sembrarVersion(s, r.id, EL, s.lugar))}>
                {con(EXTRA_TEL.version, e)}
              </button>
            )}
          </div>
        </div>
      ))}
      <button type="button" className={styles.op} onClick={() => hacer(provocarCierre)} disabled={c < 25}>
        {CASO_UI.cierre}
        <small>{CASO_UI.cierreDetalle}</small>
      </button>
    </>
  );
}
