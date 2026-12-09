'use client';

import { Fragment, useEffect } from 'react';
import { NOMBRE_ACTIVIDAD } from '../../datos/textos-rutina-puerta-cuerpo';
import { COLOR_ANIMO, NOMBRE_ANIMO } from '../../datos/textos-telefono-contactos-caso';
import { A_EL, HUD } from '../../datos/textos-mensajes-hud';
import { MADRE, MUERTE, RESPUESTA_QUEJA } from '../../datos/textos-encierro-locura-y-luto';
import { CHAT_ENCERRADO, MENSAJES_UI, TEL } from '../../datos/textos-telefono-iphone';
import { elFuera, hora, tramoActual } from '../../reacciones/reacciones-del-mundo';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import type { Mensaje } from '../../reacciones/sistemas-estado';
import { animoDe, chatAbierto } from '../../reacciones/telefono';
import { destinatarios, elegirContacto, elegirEl, gruposContacto, gruposEl } from '../../reacciones/mensajes-hud';
import { chatDe, leerChat } from '../../reacciones/chats';
import { cuando } from '../../reacciones/fechas';
import { ahora } from '../../reacciones/sistemas-estado';
import { contestarQueja, escribirAlVacio, releer } from '../../reacciones/finales';
import { cn } from '@/lib/cn';
import { Cara, CaraEl, diaDe, esMujer, gestoContacto } from './comun';
import type { PropsApp } from './comun';
import { Glifo } from './iconos';
import { HudMensajes, LapizNuevo } from './hud-mensajes';
import styles from './telefono.module.css';

/** Una conversación de la lista. */
interface Conversacion {
  id: string;
  tipo: 'el' | 'contacto' | 'hilo';
  nombre: string;
  mensajes: Mensaje[];
  piel: string;
  pelo: string;
  gesto: string;
}

function conversaciones(e: Estado): Conversacion[] {
  const lista: Conversacion[] = [];
  for (const [id, mensajes] of Object.entries(e.chats)) {
    const c = e.contactos.find((x) => x.id === id);
    if (!c || c.muerto || !mensajes.length) continue;
    lista.push({ id, tipo: 'contacto', nombre: c.nombre, mensajes, piel: c.piel, pelo: c.pelo, gesto: gestoContacto(c) });
  }
  for (const h of e.hilos) {
    lista.push({ id: `hilo:${h.id}`, tipo: 'hilo', nombre: h.nombre, mensajes: h.chat, piel: h.piel ?? '#c9c9c9', pelo: h.pelo ?? '#333', gesto: 'feliz' });
  }
  const ultima = (c: Conversacion) => c.mensajes[c.mensajes.length - 1]?.en ?? 0;
  lista.sort((a, b) => ultima(b) - ultima(a));
  // Él, mientras exista, va fijo arriba.
  if (!elFuera(e)) lista.unshift({ id: 'el', tipo: 'el', nombre: e.nombre, mensajes: e.chat, piel: '', pelo: '', gesto: '' });
  return lista;
}

const sinLeer = (c: Conversacion): number => (c.tipo === 'hilo' ? 0 : c.mensajes.filter((m) => m.de === 'el' && !m.leido).length);

const NUEVO = 'nuevo';

/** Un contacto vivo al que todavía no le has escrito: su chat abre vacío. */
function vacia(e: Estado, id: string): Conversacion | undefined {
  const c = e.contactos.find((x) => x.id === id);
  if (!c || c.muerto) return undefined;
  return { id, tipo: 'contacto', nombre: c.nombre, mensajes: [], piel: c.piel, pelo: c.pelo, gesto: gestoContacto(c) };
}

/** Mensaje nuevo: eliges a quién. */
function Nuevo({ e, setSub }: PropsApp) {
  return (
    <>
      <div className={styles.cabeza}>
        <button type="button" className={styles.volver} onClick={() => setSub(null)}>
          {TEL.atras}
        </button>
      </div>
      <h2 className={styles.tituloApp}>{HUD.nuevo}</h2>
      <div className={styles.cuerpo}>
        <p className={styles.seccion}>{HUD.para}</p>
        <div className={styles.grupo}>
          {destinatarios(e).map((c) => (
            <button key={c.id} type="button" className={styles.fila} onClick={() => setSub(c.id)}>
              <Cara piel={c.piel} pelo={c.pelo} g={gestoContacto(c)} size={40} mujer={esMujer(c.id)} />
              <span className={styles.filaTexto}>
                <b>{c.nombre}</b>
                <span>{c.bio.replaceAll('{n}', e.nombre)}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export function AppMensajes(props: PropsApp) {
  const { e, sub, setSub } = props;
  const lista = conversaciones(e);
  if (sub === NUEVO) return <Nuevo {...props} />;
  const abierta = sub ? (lista.find((c) => c.id === sub) ?? vacia(e, sub)) : undefined;
  if (abierta) return <VistaChat c={abierta} {...props} />;
  return (
    <>
      <div className={styles.cabeza}>
        <LapizNuevo onClick={() => setSub(NUEVO)} />
      </div>
      <h2 className={styles.tituloApp}>{MENSAJES_UI.titulo}</h2>
      <div className={styles.cuerpo}>
        {lista.length === 0 && <p className={styles.vacio}>{MENSAJES_UI.vacio}</p>}
        <div className={styles.grupo}>
          {lista.map((c) => {
            const m = c.mensajes[c.mensajes.length - 1];
            const n = sinLeer(c);
            const muerto = c.tipo === 'hilo';
            return (
              <button key={c.id} type="button" className={cn(styles.fila, muerto && styles.apagada)} onClick={() => setSub(c.id)}>
                {c.tipo === 'el' ? <CaraEl animo={animoDe(e)} size={44} /> : <Cara piel={c.piel} pelo={c.pelo} g={c.gesto} size={44} gris={muerto} mujer={esMujer(c.id.replace('hilo:', ''))} />}
                <span className={styles.filaTexto}>
                  <b>
                    {c.nombre}
                    {muerto && (
                      <span style={{ display: 'inline-block', verticalAlign: '-2px', marginLeft: 4 }}>
                        <Glifo id="cruzLatina" size={13} color="#8e8e93" />
                      </span>
                    )}
                  </b>
                  <span>{m ? (m.foto ? MENSAJES_UI.foto : m.texto) : MENSAJES_UI.vacioChat}</span>
                </span>
                <span className={styles.filaDer}>
                  {m && <span>{diaDe(e, m.en) === MENSAJES_UI.hoy ? hora(m.en % 1440) : diaDe(e, m.en)}</span>}
                  {n > 0 && <span className={styles.puntoAzul} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

/** Las burbujas, con el día cuando cambia. */
function Burbujas({ e, mensajes, gris, onQueja }: { e: Estado; mensajes: Mensaje[]; gris?: boolean; onQueja?: (id: string, op: 'razon' | 'mentira' | 'silencio') => void }) {
  const vistos = mensajes.slice(-40);
  return (
    <div className={styles.burbujas}>
      {vistos.length === 0 && <p className={styles.vacio}>{MENSAJES_UI.vacioChat}</p>}
      {vistos.map((m, i) => {
        const dia = diaDe(e, m.en);
        const cambia = i === 0 || diaDe(e, vistos[i - 1].en) !== dia;
        const mia = m.de === 'yo';
        const viejo = ahoraDe(e) - m.en > 2880;
        return (
          <Fragment key={m.id}>
            {cambia && <span className={styles.dia}>{dia}</span>}
            <div className={cn(styles.burbuja, mia ? styles.mia : styles.suya, (gris || m.alVacio) && mia && styles.alVacio, m.queja && styles.queja, m.queja && e.rabia >= 50 && styles.quejaRoja)}>
              {m.foto ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Glifo id="camara" size={16} color={mia ? '#fff' : '#111'} /> {MENSAJES_UI.foto}
                </span>
              ) : (
                m.texto
              )}
              <small>
                {hora(m.en % 1440)}
                {/* Una palomita si ya no está; a los dos días se apaga. */}
                {mia && <span style={{ opacity: (m.alVacio || gris) && viejo ? 0.4 : 1 }}>{m.alVacio || gris ? ' ✓' : ' ✓✓'}</span>}
              </small>
            </div>
            {m.queja && !m.queja.contestada && onQueja && (
              <div className={styles.respuestas}>
                {(['razon', 'mentira', 'silencio'] as const).map((op) => (
                  <button key={op} type="button" className={styles.pastilla} onClick={() => onQueja(m.id, op)}>
                    {RESPUESTA_QUEJA[op]}
                  </button>
                ))}
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}

const ahoraDe = (e: Estado): number => e.dia * 1440 + e.reloj;

function VistaChat({ c, e, hacer, abrir, setSub }: PropsApp & { c: Conversacion }) {
  // Al abrirla, lo suyo queda leído (si el teléfono da para leer).
  const n = sinLeer(c);
  useEffect(() => {
    if (!n) return;
    if (c.tipo === 'el' && chatAbierto(e)) hacer((s) => ({ ...s, chat: s.chat.map((m) => (m.queja && !m.queja.contestada ? m : { ...m, leido: true })) }));
    if (c.tipo === 'contacto') hacer((s) => leerChat(s, c.id));
  }, [c.id, n]); // eslint-disable-line react-hooks/exhaustive-deps

  const volver = (
    <button type="button" className={styles.volver} onClick={() => setSub(null)}>
      {TEL.atras}
    </button>
  );

  if (c.tipo === 'hilo') {
    const id = c.id.slice(5);
    const h = e.hilos.find((x) => x.id === id);
    return (
      <>
        <div className={styles.chatCabeza}>
          {volver}
          <Cara piel={c.piel} pelo={c.pelo} g="feliz" size={46} gris mujer={esMujer(c.id.replace('hilo:', ''))} />
          <span className={styles.chatNombre}>{c.nombre}</span>
          <span className={styles.chatSub}>{h ? MUERTE.ultima.replace('{f}', `${diaDe(e, h.fechaUltima)} ${hora(h.fechaUltima % 1440)}`) : ''}</span>
        </div>
        <Burbujas e={e} mensajes={c.mensajes} gris />
        <div className={styles.componer}>
          <div className={styles.pastillas}>
            <button type="button" className={cn(styles.pastilla, styles.pastillaAzul)} disabled={!!h?.releido} onClick={() => hacer((s) => releer(s, id))}>
              {MENSAJES_UI.releer}
            </button>
            {A_EL.carino.map((t) => (
              <button key={t} type="button" className={styles.pastilla} onClick={() => hacer((s) => escribirAlVacio(s, id, t))}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </>
    );
  }

  if (c.tipo === 'contacto') {
    const ct = e.contactos.find((x) => x.id === c.id);
    return (
      <>
        <div className={styles.chatCabeza}>
          {volver}
          <Cara piel={c.piel} pelo={c.pelo} g={c.gesto} size={46} mujer={esMujer(c.id)} />
          <span className={styles.chatNombre}>{c.nombre}</span>
          <button type="button" className={styles.chatSub} style={{ border: 0, background: 'none', color: '#0a84ff', cursor: 'pointer', font: 'inherit' }} onClick={() => abrir('contactos', c.id)}>
            {MENSAJES_UI.verFicha}
          </button>
        </div>
        <Burbujas e={e} mensajes={chatDe(e, c.id)} />
        <div className={styles.componer}>
          <HudMensajes grupos={ct ? gruposContacto(e, ct) : []} onElegir={(cat, op) => hacer((s) => elegirContacto(s, c.id, cat, op))} />
        </div>
      </>
    );
  }

  // Él.
  const encerrado = e.encierro?.dentro ? e.encierro : null;
  const puede = chatAbierto(e) && !encerrado;
  const animo = animoDe(e);
  const tr = tramoActual(e);
  const sub = encerrado ? CHAT_ENCERRADO[encerrado.tipo].replace('{f}', cuando(encerrado.hasta, ahora(e))) : chatAbierto(e) ? `${tr ? NOMBRE_ACTIVIDAD[tr.act] : ''} · ${NOMBRE_ANIMO[animo]}` : MENSAJES_UI.apagado;
  return (
    <>
      <div className={styles.chatCabeza}>
        {volver}
        <CaraEl animo={animo} size={46} aro={COLOR_ANIMO[animo]} />
        <span className={styles.chatNombre}>{e.nombre}</span>
        <span className={styles.chatSub}>{sub}</span>
      </div>
      <Burbujas e={e} mensajes={e.chat} onQueja={(id, op) => hacer((s) => contestarQueja(s, id, op))} />
      <div className={styles.componer}>
        <HudMensajes grupos={gruposEl(e)} apagado={!puede} aviso={encerrado ? CHAT_ENCERRADO.aviso : undefined} onElegir={(cat, op) => hacer((s) => elegirEl(s, cat, op))} />
      </div>
    </>
  );
}
