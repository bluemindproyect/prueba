'use client';

import { useState } from 'react';
import { MOCHILA } from '../../datos/textos-arma-y-sotano';
import { CONJUNTOS } from '../../datos/textos-lenceria';
import { SICARIO } from '../../datos/textos-telefono-contactos-caso';
import { BANCO_UI, HUD } from '../../datos/textos-pantalla-sistemas';
import { CARTERA_UI, TAXI_UI } from '../../datos/textos-telefono-iphone';
import { maximoPrestamo } from '../../reacciones/contactos';
import { deudasAbiertas, favoresPara, pagarConFavores, pagarIntereses, pagarTodo, refinanciar, totalDeuda } from '../../reacciones/deudas';
import { justificar, transferir } from '../../reacciones/dinero';
import { perdidas } from '../../reacciones/lenceria';
import { hora, lugares } from '../../reacciones/reacciones-del-mundo';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import type { Boleto, Contacto, Deuda } from '../../reacciones/sistemas-estado';
import { cn } from '@/lib/cn';
import { Cara, PISTOLA, con, esMujer, gestoContacto, pesos } from './comun';
import type { PropsApp } from './comun';
import { DibujoTaxi, IconoCosa, IconoLenceria } from './cosas';
import { Glifo, Insignia } from './iconos';
import { DibujoFuente } from './pago';
import { InsigniaZona } from './zonas';
import styles from './telefono.module.css';

/** La tarjeta compartida, grande, con lo que queda impreso. */
function TarjetaGrande({ e }: { e: Estado }) {
  const k = e.tarjeta.saldo / Math.max(1, e.tarjeta.limite);
  const baja = e.tarjeta.saldo < e.tarjeta.umbral;
  return (
    <div className={cn(styles.tarjetaGrande, baja && styles.tarjetaBaja)}>
      <div className={styles.tarjetaArriba}>
        <small>{BANCO_UI.tarjeta}</small>
        <svg viewBox="0 0 36 22" width={36} height={22} aria-hidden>
          <circle cx="13" cy="11" r="10" fill="#ff5f57" opacity="0.9" />
          <circle cx="23" cy="11" r="10" fill="#ffbd2e" opacity="0.9" />
        </svg>
      </div>
      <svg viewBox="0 0 40 30" width={40} height={30} aria-hidden className={styles.tarjetaChip}>
        <rect width="40" height="30" rx="5" fill="#e8c35a" />
        <path d="M0 10h14M0 20h14M26 10h14M26 20h14M14 0v30M26 0v30" stroke="#a5822a" strokeWidth="1.2" />
      </svg>
      <b>{pesos(e.tarjeta.saldo)}</b>
      <small>
        {CARTERA_UI.disponible} · {CARTERA_UI.limite.replace('{l}', pesos(e.tarjeta.limite))}
      </small>
      <div className={styles.tarjetaBarra}>
        <i style={{ width: `${Math.max(0, Math.min(1, k)) * 100}%` }} />
      </div>
    </div>
  );
}

/** El dibujo de cada boleto, según lo que se pagó. */
function DibujoBoleto({ b, e }: { b: Boleto; e: Estado }) {
  const t = `${b.nombre ?? ''} ${b.concepto}`;
  if (b.tipo === 'transferencia') return <Insignia glifo="flecha" de="#8ec2ff" a="#2f6fc0" size={40} />;
  if (t.includes(TAXI_UI.nombre) || t.includes(TAXI_UI.concepto)) return <DibujoTaxi size={44} />;
  if (t.includes(MOCHILA.nombreArma) || t.includes(SICARIO.cargo)) return <Cara piel="" pelo="" g={PISTOLA} size={40} />;
  if (t.includes(MOCHILA.nombreBolsas)) return <IconoCosa que="bolsas" size={40} />;
  if (t.includes(MOCHILA.nombrePastillas)) return <IconoCosa que="pastillas" size={40} />;
  const conjunto = CONJUNTOS.find((c) => t.includes(c.nombre));
  if (conjunto) return <IconoLenceria color={conjunto.color} encaje={conjunto.encaje} size={40} />;
  const l = lugares(e.ciclo).find((x) => x.id === b.lugar);
  if (l) return <InsigniaZona zona={l.zona} size={40} />;
  return <Insignia glifo="tarjeta" de="#c7c7cc" a="#8e8e93" size={40} />;
}

/** Un boleto como recibo de papel: qué, cuándo, cuánto, si él ya lo vio y qué puedes hacer. */
function Recibo({ b, e, hacer }: { b: Boleto; e: Estado; hacer: PropsApp['hacer'] }) {
  return (
    <div className={cn(styles.recibo, b.registrado && !b.justificado && styles.reciboVisto)}>
      <div className={styles.reciboFila}>
        <DibujoBoleto b={b} e={e} />
        <span className={styles.reciboTexto}>
          <b>{b.nombre || b.concepto}</b>
          <small>
            {CARTERA_UI.dia.replace('{d}', String(Math.floor(b.en / 1440)))} · {hora(b.en % 1440)}
          </small>
        </span>
        <span className={styles.reciboMonto}>−{pesos(b.monto)}</span>
      </div>
      <div className={styles.reciboPie}>
        {b.justificado ? (
          <span className={cn(styles.chip, styles.chipVerde)}>✓ {CARTERA_UI.contado}</span>
        ) : b.tipo === 'transferencia' ? (
          <span className={styles.chip}>{CARTERA_UI.transferencia}</span>
        ) : (
          <span className={cn(styles.chip, b.registrado && styles.chipRojo)}>
            <Glifo id="ojo" size={11} color={b.registrado ? '#d70015' : '#8e8e93'} /> {b.registrado ? con(CARTERA_UI.vio, e) : CARTERA_UI.sinVer}
          </span>
        )}
        {!b.justificado && b.tipo === 'cargo' && (
          <span className={styles.reciboAcciones}>
            <button type="button" onClick={() => hacer((s) => justificar(s, b.id))}>
              <Glifo id="burbuja" size={14} color="#0a84ff" />
              {CARTERA_UI.contarlo}
            </button>
            <button type="button" disabled={e.efectivo < b.monto} onClick={() => hacer((s) => transferir(s, b.id))}>
              <Glifo id="flecha" size={14} color="#0a84ff" />
              {CARTERA_UI.transferir}
            </button>
          </span>
        )}
      </div>
    </div>
  );
}

const caraDe = (c: Contacto | undefined, size: number) => (c ? <Cara piel={c.piel} pelo={c.pelo} g={gestoContacto(c)} size={size} mujer={esMujer(c.id)} /> : <Insignia glifo="persona" de="#c7c7cc" a="#8e8e93" size={size} />);

/** Cómo pagar una deuda: cada forma es una tarjeta con su dibujo y lo que cuesta. */
function PagarDeuda({ d, e, hacer, onListo }: { d: Deuda; e: Estado; hacer: PropsApp['hacer']; onListo: () => void }) {
  const total = totalDeuda(d);
  const hacerY = (f: (s: Estado) => Estado) => {
    hacer(f);
    onListo();
  };
  const prestan = e.contactos.filter((c) => c.id !== d.acreedor && !c.muerto && maximoPrestamo(c) >= total).slice(0, 2);
  return (
    <div className={styles.checkout}>
      <span className={styles.nota}>{CARTERA_UI.comoPagas}</span>
      <div className={styles.pagoRejilla}>
        <button type="button" className={cn(styles.pagoFuente, e.efectivo < total && styles.pagoNo)} disabled={e.efectivo < total} onClick={() => hacerY((s) => pagarTodo(s, d.id))}>
          <DibujoFuente f="efectivo" size={58} />
          <b>{CARTERA_UI.todo}</b>
          <span className={styles.pagoMonto}>{pesos(total)}</span>
        </button>
        <button type="button" className={cn(styles.pagoFuente, (d.intereses <= 0 || e.efectivo < d.intereses) && styles.pagoNo)} disabled={d.intereses <= 0 || e.efectivo < d.intereses} onClick={() => hacerY((s) => pagarIntereses(s, d.id))}>
          <DibujoFuente f="efectivo" size={40} />
          <b>{CARTERA_UI.soloIntereses}</b>
          <span className={styles.pagoMonto}>{pesos(d.intereses)}</span>
        </button>
        <button type="button" className={styles.pagoFuente} onClick={() => hacerY((s) => pagarConFavores(s, d.id))}>
          <DibujoFuente f="favor" size={58} />
          <b>{CARTERA_UI.favores.replace('{k}', String(favoresPara(d)))}</b>
          <small className={styles.pagoPista}>{CARTERA_UI.favoresDetalle}</small>
        </button>
        {prestan.map((c) => (
          <button key={c.id} type="button" className={styles.pagoFuente} onClick={() => hacerY((s) => refinanciar(s, d.id, c.id))}>
            {caraDe(c, 44)}
            <b>{CARTERA_UI.pedirle.replace('{c}', c.nombre)}</b>
            <small className={styles.pagoPista}>{CARTERA_UI.pedirleDetalle.replace('{c}', c.nombre)}</small>
          </button>
        ))}
        <button type="button" className={styles.pagoCancelar} onClick={onListo}>
          {CARTERA_UI.cancelar}
        </button>
      </div>
    </div>
  );
}

/**
 * La cartera: la tarjeta y tu efectivo dibujados arriba; los boletos como recibos (si él ya
 * los vio, en rojo) y las deudas, cada una con su cara y su forma de pagarla.
 */
export function AppCartera({ e, hacer, abrir }: PropsApp) {
  const [deudaAbierta, setDeudaAbierta] = useState<string | null>(null);
  const deudas = deudasAbiertas(e);
  const abierta = deudas.find((d) => d.id === deudaAbierta);
  return (
    <>
      <div className={styles.cabeza} />
      <h2 className={styles.tituloApp}>{CARTERA_UI.titulo}</h2>
      <div className={styles.cuerpo}>
        <TarjetaGrande e={e} />
        <div className={styles.billetera}>
          <div className={styles.dinero}>
            <DibujoFuente f="efectivo" size={64} />
            <span>
              <small>{BANCO_UI.efectivo}</small>
              <b>{pesos(e.efectivo)}</b>
            </span>
          </div>
          {e.cartera.donde === 'mano' && (
            <div className={styles.dinero}>
              <DibujoFuente f="cartera" size={64} />
              <span>
                <small>{CARTERA_UI.suCartera}</small>
                <b>{pesos(e.cartera.efectivo)}</b>
              </span>
            </div>
          )}
        </div>

        {abierta ? (
          <>
            <p className={styles.seccion}>{BANCO_UI.deudas}</p>
            <div className={styles.deuda}>
              {caraDe(
                e.contactos.find((c) => c.id === abierta.acreedor),
                48,
              )}
              <span className={styles.reciboTexto}>
                <b>{e.contactos.find((c) => c.id === abierta.acreedor)?.nombre ?? abierta.acreedor}</b>
                <small>{CARTERA_UI.intereses.replace('{d}', String(abierta.dias)).replace('{m}', pesos(abierta.intereses))}</small>
              </span>
              <span className={styles.deudaMonto}>{pesos(totalDeuda(abierta))}</span>
            </div>
            <PagarDeuda d={abierta} e={e} hacer={hacer} onListo={() => setDeudaAbierta(null)} />
          </>
        ) : (
          <>
            <p className={styles.seccion}>{BANCO_UI.deudas}</p>
            {deudas.length === 0 && <p className={styles.nota}>{BANCO_UI.sinDeudas}</p>}
            {deudas.map((d) => {
              const c = e.contactos.find((x) => x.id === d.acreedor);
              const k = Math.min(1, d.intereses / Math.max(1, d.monto * 0.3));
              return (
                <div key={d.id} className={styles.deuda}>
                  {caraDe(c, 48)}
                  <span className={styles.reciboTexto}>
                    <b>{c?.nombre ?? d.acreedor}</b>
                    <small>{CARTERA_UI.intereses.replace('{d}', String(d.dias)).replace('{m}', pesos(d.intereses))}</small>
                    <span className={styles.deudaBarra}>
                      <i style={{ width: `${k * 100}%` }} />
                    </span>
                  </span>
                  <span className={styles.deudaDer}>
                    <span className={styles.deudaMonto}>{pesos(totalDeuda(d))}</span>
                    <button type="button" className={styles.comprar} style={{ border: 0, cursor: 'pointer' }} onClick={() => setDeudaAbierta(d.id)}>
                      {CARTERA_UI.pagar}
                    </button>
                  </span>
                </div>
              );
            })}

            {perdidas(e).length > 0 && (
              <button type="button" className={styles.embolsar} onClick={() => abrir('tienda')}>
                <Insignia glifo="bolsa" de="#ff9ec0" a="#d6336c" size={36} />
                <span>
                  <b>{CARTERA_UI.faltaLenceria}</b>
                </span>
              </button>
            )}

            <p className={styles.seccion}>{BANCO_UI.boletos}</p>
            {e.boletos.length === 0 && <p className={styles.nota}>{HUD.nadaAun}</p>}
            {[...e.boletos]
              .reverse()
              .slice(0, 12)
              .map((b) => (
                <Recibo key={b.id} b={b} e={e} hacer={hacer} />
              ))}
          </>
        )}
      </div>
    </>
  );
}
