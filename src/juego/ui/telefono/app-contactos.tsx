'use client';

import { MENTIRAS_CONTACTO, NOMBRE_DEMANDA, SICARIO } from '../../datos/textos-telefono-contactos-caso';
import { CONTACTOS_UI } from '../../datos/textos-pantalla-sistemas';
import { FIJOS, MADRE } from '../../datos/textos-encierro-locura-y-luto';
import type { Numero } from '../../datos/textos-encierro-locura-y-luto';
import { CONTACTOS_TEL, TEL } from '../../datos/textos-telefono-iphone';
import { avanzar, dondeEsta, elAqui, personas, seducir } from '../../reacciones/reacciones-del-mundo';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import type { Contacto } from '../../reacciones/sistemas-estado';
import { ahora } from '../../reacciones/sistemas-estado';
import { animoDe } from '../../reacciones/telefono';
import { archivar, cancelarSicario, cobrarleFavor, cumplirDemanda, fraseDemanda, maximoPrestamo, mentirContacto, OBJETIVO_EL, objetivosSicario, PRECIO_SICARIO, puedeIrPorEl } from '../../reacciones/contactos';
import { bloqueado, cuenta, disponibles, enRecarga, usar } from '../../reacciones/coartadas';
import { pedirPrestado } from '../../reacciones/deudas';
import { pedirPago } from '../../reacciones/dinero';
import { fijosArriba, puedeAcusar } from '../../reacciones/encierro';
import { mandarConMadre, puedeConMadre } from '../../reacciones/finales';
import { cn } from '@/lib/cn';
import { Cara, CaraEl, colorQueda, con, esMujer, gestoContacto } from './comun';
import type { PropsApp } from './comun';
import { Glifo, Insignia } from './iconos';
import { LOOK_FIJO } from './app-llamar';
import styles from './telefono.module.css';

const FIJO = (c: Contacto): c is Contacto & { tipo: Numero } => c.tipo === 'policia' || c.tipo === 'psiquiatrico';

/** Lo que le queda de paciencia, de 0 a 1. */
const paciencia = (e: Estado, c: Contacto): number => (c.vence === null || c.candado ? 1 : Math.max(0, Math.min(1, (c.vence - ahora(e)) / Math.max(1, c.total))));

function Retrato({ c, size = 40, amor = false }: { c: Contacto; size?: number; amor?: boolean }) {
  return (
    <span className={styles.retratoConCorazon}>
      {FIJO(c) ? <Insignia glifo={LOOK_FIJO[c.tipo].glifo} de={LOOK_FIJO[c.tipo].de} a={LOOK_FIJO[c.tipo].a} size={size} redondo /> : <Cara piel={c.piel} pelo={c.pelo} g={gestoContacto(c)} size={size} gris={c.muerto} mujer={esMujer(c.id)} />}
      {amor && <span className={styles.corazonContacto} aria-label="Hay interés romántico"><Glifo id="corazon" size={13} color="#fff" /></span>}
    </span>
  );
}

export function AppContactos(props: PropsApp) {
  const { e, sub, setSub } = props;
  // La agenda también incluye a todas las personas conocidas por el mundo del juego.
  // Los contactos que ya tienen historial conservan sus datos; los demás se muestran
  // como fichas básicas para que no desaparezcan de la agenda.
  const faltantes: Contacto[] = personas(e.ciclo)
    .filter((p) => !e.contactos.some((c) => c.id === p.id || c.persona === p.id))
    .map((p) => ({
      id: p.id,
      nombre: p.nombre,
      tipo: 'conocido',
      persona: p.id,
      bio: p.pista,
      vio: null,
      lealtad: 50,
      vence: null,
      total: 0,
      demanda: null,
      liston: 0,
      historial: [],
      archivado: false,
      candado: false,
      muerto: e.muertos.includes(p.id),
      congelado: false,
      aporteQuiebre: 0,
      favorDebe: 0,
      flechas: [],
      piel: p.look.piel,
      pelo: p.look.pelo,
    }));
  const agenda = [...e.contactos, ...faltantes];
  const ficha = sub ? agenda.find((c) => c.id === sub) : undefined;
  if (ficha) return <Ficha c={ficha} {...props} />;

  const t = ahora(e);
  const visibles = agenda.filter((c) => !c.archivado || c.vio);
  const fijos = visibles.filter(FIJO);
  const vivos = visibles.filter((c) => !FIJO(c) && !c.muerto);
  // Arriba los que esperan algo (el que se acaba primero, primero).
  const urgentes = vivos.filter((c) => c.vence !== null && !c.candado && c.demanda).sort((a, b) => (a.vence ?? 0) - (b.vence ?? 0));
  const demas = vivos.filter((c) => !urgentes.includes(c)).sort((a, b) => a.nombre.localeCompare(b.nombre));
  const idos = visibles.filter((c) => c.muerto);
  const arriba = fijosArriba(e);

  const personaDe = (c: Contacto) => personas(e.ciclo).find((p) => p.id === (c.persona || c.id));
  const fila = (c: Contacto) => {
    const persona = personaDe(c);
    const nivelAmor = persona ? corazones(e, persona) : 0;
    const k = paciencia(e, c);
    const horas = c.vence !== null ? Math.max(0, c.vence - t) : 0;
    return (
      <button key={c.id} type="button" className={cn(styles.fila, c.muerto && styles.apagada)} onClick={() => setSub(c.id)}>
        <Retrato c={c} amor={nivelAmor >= 4 && !c.muerto} />
        <span className={styles.filaTexto}>
          <b>
            {c.nombre}
            {c.muerto && (
              <span style={{ display: 'inline-block', verticalAlign: '-2px', marginLeft: 4 }}>
                <Glifo id="cruzLatina" size={13} color="#8e8e93" />
              </span>
            )}
          </b>
          <span>{c.candado ? CONTACTOS_TEL.candado : c.demanda && !c.muerto ? `${NOMBRE_DEMANDA[c.demanda]}` : c.bio}</span>
        </span>
        <span className={styles.filaDer}>
          {c.vio && !c.muerto && <Glifo id="ojo" size={16} color="#ff9f0a" />}
          {c.vence !== null && !c.candado && !c.muerto && (
            <span className={styles.chip} style={{ background: colorQueda(k) }}>
              {horas >= 60 ? CONTACTOS_TEL.quedan.replace('{h}', String(Math.round(horas / 60))) : CONTACTOS_TEL.minutos.replace('{m}', String(horas))}
            </span>
          )}
          {FIJO(c) && arriba && puedeAcusar(e) && <span className={styles.puntoRojo} />}
        </span>
      </button>
    );
  };

  const grupoFijos = fijos.length > 0 && (
    <>
      <p className={styles.seccion}>{CONTACTOS_TEL.fijos}</p>
      <div className={styles.grupo}>{fijos.map(fila)}</div>
    </>
  );

  return (
    <>
      <div className={styles.cabeza} />
      <h2 className={styles.tituloApp}>{CONTACTOS_TEL.titulo}</h2>
      <div className={styles.cuerpo}>
        {visibles.length === 0 && <p className={styles.vacio}>{CONTACTOS_UI.vacio}</p>}
        {arriba && grupoFijos}
        {urgentes.length > 0 && (
          <>
            <p className={styles.seccion}>{CONTACTOS_TEL.urgentes}</p>
            <div className={styles.grupo}>{urgentes.map(fila)}</div>
          </>
        )}
        {demas.length > 0 && (
          <>
            <p className={styles.seccion}>{CONTACTOS_TEL.demas}</p>
            <div className={styles.grupo}>{demas.map(fila)}</div>
          </>
        )}
        {!arriba && grupoFijos}
        {idos.length > 0 && (
          <>
            <p className={styles.seccion}>{CONTACTOS_TEL.idos}</p>
            <div className={styles.grupo}>{idos.map(fila)}</div>
          </>
        )}
      </div>
    </>
  );
}

/** La ficha de un contacto: quién es, qué vio, qué pide y qué puedes hacer. */
function Ficha({ c, e, hacer, abrir, setSub, invitar }: PropsApp & { c: Contacto }) {
  const t = ahora(e);
  const cos = disponibles(e, c.id);
  const fav = cuenta(e, c.id).favores;
  const prestamo = Math.min(5000, Math.floor(maximoPrestamo(c) / 500) * 500);
  const nombreCon = c.vio ? (personas(e.ciclo).find((p) => p.id === c.vio?.con)?.nombre ?? c.vio.con) : '';
  const persona = personas(e.ciclo).find((p) => p.id === (c.persona || c.id));
  const interesActual = persona ? (e.interes[persona.id] ?? 0) : 0;
  const nivelAmor = Math.max(0, Math.min(5, Math.floor(interesActual / 26)));
  const estadoRomantico = nivelAmor >= 5 ? 'Enamoramiento' : nivelAmor >= 4 ? 'Atracción mutua' : nivelAmor >= 3 ? 'Coqueteo' : nivelAmor >= 2 ? 'Confianza' : 'Conociéndose';
  const parejaYPersonaPresentes = !!persona && elAqui(e) && dondeEsta(persona, e)?.lugar === e.lugar;
  const k = paciencia(e, c);
  const esMadre = c.id === MADRE.id;
  const objetivo = e.sicario.objetivo;
  const nombreObjetivo = objetivo === OBJETIVO_EL ? e.nombre : (e.contactos.find((x) => x.id === objetivo)?.nombre ?? '');
  const contratarContra = (id: string) => hacer((s) => pedirPago(s, { concepto: SICARIO.cargo, monto: PRECIO_SICARIO(), lugar: s.lugar, nombre: SICARIO.cargo, tras: `sicario:${id}`, dobleEnEfectivo: true, conFavor: true }));
  const ejecutarRomance = (accion: string, transformar: (s: Estado) => Estado) => {
    if (!persona) return;
    const antes = e.interes[persona.id] ?? 0;
    const siguiente = hacer(transformar);
    const despues = siguiente.interes[persona.id] ?? 0;
    registrar?.('romance_interaccion', { personaje_id: persona.id, personaje: persona.nombre, accion, interes_antes: antes, interes_despues: despues, nivel: Math.max(0, Math.min(5, Math.floor(despues / 26))) });
    guardarYa?.(siguiente);
  };
  const disimular = (modo: 'natural' | 'tema' | 'distancia') => {
    if (!persona || !parejaYPersonaPresentes) return;
    const antes = e.sospecha;
    const siguiente = hacer((s) => {
      const interes = s.interes[persona.id] ?? 0;
      if (modo === 'natural') {
        const probabilidad = Math.max(0.2, Math.min(0.9, 0.82 - s.sospecha / 250 - interes / 500));
        const exito = Math.random() < probabilidad;
        const texto = exito ? `Actuaste con naturalidad frente a ${s.nombre}.` : `${s.nombre} notó algo extraño entre tú y ${persona.nombre}.`;
        const avanzado = avanzar(s, 3);
        return { ...avanzado, sospecha: Math.max(0, Math.min(100, avanzado.sospecha + (exito ? -8 : 7))), confianza: Math.max(0, Math.min(100, avanzado.confianza + (exito ? 2 : -1))), ultima: texto, log: [texto, ...avanzado.log].slice(0, 40) };
      }
      const texto = modo === 'tema' ? `Cambiaste la conversación para evitar que ${s.nombre} sospechara.` : `Tomaste distancia de ${persona.nombre} delante de ${s.nombre}.`;
      const avanzado = avanzar(s, modo === 'tema' ? 3 : 4);
      return { ...avanzado, sospecha: Math.max(0, avanzado.sospecha - (modo === 'tema' ? 4 : 7)), interes: modo === 'distancia' ? { ...avanzado.interes, [persona.id]: Math.max(0, interes - 3) } : avanzado.interes, ultima: texto, log: [texto, ...avanzado.log].slice(0, 40) };
    });
    registrar?.('romance_disimulo', { personaje_id: persona.id, modo, sospecha_antes: antes, sospecha_despues: siguiente.sospecha });
    guardarYa?.(siguiente);
  };

  return (
    <>
      <div className={styles.cabeza}>
        <button type="button" className={styles.volver} onClick={() => setSub(null)}>
          {TEL.atras}
        </button>
      </div>
      <div className={styles.cuerpo}>
        <div className={styles.ficha}>
          <Retrato c={c} size={84} amor={nivelAmor >= 4 && !c.muerto} />
          <h3>{c.nombre}</h3>
          <p>{FIJO(c) ? FIJOS[c.tipo].bio : con(c.bio, e)}</p>
          {c.muerto && <p>{CONTACTOS_TEL.muerto}</p>}
          {c.candado && <p>{CONTACTOS_TEL.candado}</p>}
        </div>

        {!c.muerto && (
          <div className={styles.botones} style={{ justifyContent: 'center' }}>
            {!FIJO(c) && (
              <>
                <button type="button" className={cn(styles.boton, styles.botonLleno)} onClick={() => abrir('mensajes', c.id)}>
                  {CONTACTOS_TEL.mensaje}
                </button>
                {persona && c.tipo !== 'sicario' && !esMadre && !c.muerto && (
                  <>
                    <button type="button" className={styles.boton} onClick={() => ejecutarRomance('halagar', (s) => seducir(s, persona, 'conversar'))}>
                      Halagar
                      <small>Mostrar atención y fortalecer la confianza</small>
                    </button>
                    <button type="button" className={styles.boton} onClick={() => ejecutarRomance('coquetear', (s) => seducir(s, persona, 'indirecta'))}>
                      Coquetear
                      <small>Dar señales de interés romántico</small>
                    </button>
                    <button type="button" className={styles.boton} onClick={() => ejecutarRomance('mostrar_interes', (s) => seducir(s, persona, 'mostrarte'))}>
                      Insinuar que te atrae
                      <small>Ser más directa; puede no corresponder</small>
                    </button>
                  </>
                )}
                {invitar && c.tipo !== 'sicario' && !esMadre && (
                  <button type="button" className={cn(styles.boton, styles.botonLleno)} onClick={() => invitar(c.persona || c.id)}>
                    {nivelAmor >= 4 ? 'Proponer encuentro' : 'Invitar a salir'}
                  </button>
                )}
              </>
            )}
            {FIJO(c) && (
              <button type="button" className={cn(styles.boton, styles.botonLleno)} onClick={() => abrir('llamar', c.tipo)}>
                {CONTACTOS_TEL.llamar}
              </button>
            )}
            {c.tipo === 'sicario' && (
              <button type="button" className={cn(styles.boton, styles.botonLleno)} onClick={() => abrir('llamar', 'r')}>
                {CONTACTOS_TEL.llamar}
              </button>
            )}
          </div>
        )}

        {persona && !c.muerto && !FIJO(c) && c.tipo !== 'sicario' && !esMadre && (
          <div className={styles.tarjetaBlanca}>
            <p>Relación · {estadoRomantico}</p>
            <div className={styles.barra}>
              <i style={{ width: `${Math.min(100, (interesActual / 130) * 100)}%`, background: '#c2306a' }} />
            </div>
            <p style={{ marginBottom: 0 }}>{interesActual}/130 de afinidad · {e.veces[persona.id] ?? 0} encuentros registrados</p>
            {nivelAmor >= 5 && <p style={{ color: '#c2306a', marginBottom: 0 }}>♥ Está enamorado/a de ti.</p>}
          </div>
        )}

        {parejaYPersonaPresentes && !e.escena && !c.muerto && (
          <div className={styles.tarjetaBlanca}>
            <p>Daniel y {persona?.nombre} están aquí. Elige cómo manejar la situación; algunas acciones pueden levantar sospechas.</p>
            <button type="button" className={styles.boton} onClick={() => disimular('natural')}>
              Actuar con naturalidad
              <small>Puede funcionar o hacer que Daniel note algo extraño</small>
            </button>
            <button type="button" className={styles.boton} onClick={() => disimular('tema')}>
              Cambiar de tema
              <small>Reducir ligeramente las sospechas</small>
            </button>
            <button type="button" className={styles.boton} onClick={() => disimular('distancia')}>
              Tomar distancia
              <small>Reducir sospechas, pero enfriar un poco la relación</small>
            </button>
          </div>
        )}

        {c.vio && (
          <div className={styles.tarjetaBlanca}>
            <p style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Glifo id="ojo" size={16} color="#ff9f0a" />
              {CONTACTOS_UI.vio.replace('{a}', c.vio.acto).replace('{p}', nombreCon)}
            </p>
          </div>
        )}

        {!c.muerto && !FIJO(c) && c.tipo !== 'sicario' && !esMadre && (
          <div className={styles.tarjetaBlanca}>
            <p>
              {CONTACTOS_UI.lealtad} {Math.round(c.lealtad)}
              {c.vence !== null && !c.candado ? ` · ${CONTACTOS_TEL.quedan.replace('{h}', String(Math.max(0, Math.round((c.vence - t) / 60))))}` : ''}
            </p>
            <div className={styles.barra}>
              <i style={{ width: `${c.lealtad}%`, background: colorQueda(c.lealtad / 100) }} />
            </div>
            {c.vence !== null && !c.candado && (
              <div className={styles.barra}>
                <i style={{ width: `${k * 100}%`, background: colorQueda(k) }} />
              </div>
            )}
            {c.demanda && !c.candado && <p>{CONTACTOS_UI.pide.replace('{d}', `${NOMBRE_DEMANDA[c.demanda]} — ${fraseDemanda(c)}`)}</p>}
          </div>
        )}

        {esMadre && (
          <div className={styles.tarjetaBlanca}>
            <p>
              {MADRE.carino} {Math.round(e.carinoMadre)}
            </p>
            <div className={styles.barra}>
              <i style={{ width: `${e.carinoMadre}%`, background: colorQueda(e.carinoMadre / 100) }} />
            </div>
            {e.madreLlave && <p>{MADRE.llave}</p>}
            <div className={styles.botones}>
              <button type="button" className={styles.boton} disabled={!puedeConMadre(e)} onClick={() => hacer(mandarConMadre)}>
                {con(MADRE.boton, e)}
                <small>{MADRE.detalle}</small>
              </button>
            </div>
          </div>
        )}

        {!c.muerto && !FIJO(c) && c.tipo !== 'sicario' && !esMadre && (
          <div className={styles.botones}>
            {c.demanda && !c.candado && (
              <button type="button" className={styles.boton} onClick={() => hacer((s) => cumplirDemanda(s, c.id))}>
                {CONTACTOS_UI.cumplir}
              </button>
            )}
            {c.vio && !c.candado && (
              <button type="button" className={styles.boton} onClick={() => hacer((s) => mentirContacto(s, c.id, MENTIRAS_CONTACTO[0].id))}>
                {CONTACTOS_UI.mentir}
                <small>{MENTIRAS_CONTACTO[0].texto}</small>
              </button>
            )}
            {c.favorDebe > 0 && (
              <button type="button" className={styles.boton} onClick={() => hacer((s) => cobrarleFavor(s, c.id))}>
                {CONTACTOS_UI.favor}
              </button>
            )}
            {prestamo >= 500 && (
              <button type="button" className={styles.boton} onClick={() => hacer((s) => pedirPrestado(s, c.id, prestamo))}>
                {CONTACTOS_UI.prestamo.replace('{m}', prestamo.toLocaleString('es-MX'))}
              </button>
            )}
            {c.vio && (
              <button type="button" className={styles.boton} onClick={() => hacer((s) => archivar(s, c.id))}>
                {CONTACTOS_UI.archivar}
              </button>
            )}
          </div>
        )}

        {cos.length > 0 && !c.muerto && (
          <>
            <p className={styles.seccion}>
              {CONTACTOS_UI.coartadas} · {bloqueado(e, c.id) ? CONTACTOS_UI.bloqueado : CONTACTOS_UI.favoresDebes.replace('{k}', String(fav))}
            </p>
            <div className={styles.grupo}>
              {cos.map((x) => (
                <button key={x.id} type="button" className={styles.fila} disabled={bloqueado(e, c.id)} onClick={() => hacer((s) => usar(s, c.id, x.id))}>
                  <span className={styles.filaTexto}>
                    <b>{x.texto}</b>
                    <span>
                      {con(x.detalle, e)}
                      {enRecarga(e, c.id, x.id) ? ` · ${CONTACTOS_UI.recarga}` : ''}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {c.tipo === 'sicario' && (
          <>
            {objetivo ? (
              <div className={styles.tarjetaBlanca}>
                <p>{CONTACTOS_UI.sicarioActivo.replace('{c}', nombreObjetivo)}</p>
                <div className={styles.botones}>
                  <button type="button" className={cn(styles.boton, styles.botonRojo)} onClick={() => hacer(cancelarSicario)}>
                    {CONTACTOS_UI.cancelarSicario}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className={styles.seccion}>{CONTACTOS_TEL.objetivos}</p>
                <div className={styles.grupo}>
                  {puedeIrPorEl(e) && (
                    <button type="button" className={styles.fila} onClick={() => contratarContra(OBJETIVO_EL)}>
                      <CaraEl animo={animoDe(e)} size={40} />
                      <span className={styles.filaTexto}>
                        <b>{con(SICARIO.aEl, e)}</b>
                        <span>{SICARIO.aElDetalle}</span>
                      </span>
                      <span className={styles.filaDer}>${PRECIO_SICARIO().toLocaleString('es-MX')}</span>
                    </button>
                  )}
                  {objetivosSicario(e).map((o) => (
                    <button key={o.id} type="button" className={styles.fila} onClick={() => contratarContra(o.id)}>
                      <Retrato c={o} />
                      <span className={styles.filaTexto}>
                        <b>{o.nombre}</b>
                        <span>{o.bio}</span>
                      </span>
                      <span className={styles.filaDer}>${PRECIO_SICARIO().toLocaleString('es-MX')}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
