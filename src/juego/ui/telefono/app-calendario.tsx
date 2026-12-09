'use client';

import { useMemo, useState } from 'react';
import { CALENDARIO_UI } from '../../datos/textos-pantalla-sistemas';
import { CALENDARIO, TITULOS_COMPARTIDO } from '../../datos/textos-salidas';
import { CALENDARIO_TEL } from '../../datos/textos-telefono-iphone';
import { fmt, hora, lugarPorId, personas } from '../../reacciones/reacciones-del-mundo';
import type { PlanCal } from '../../reacciones/sistemas-estado';
import { ahora } from '../../reacciones/sistemas-estado';
import { cancelarPlan, crearPlan, genteDePlan, lugaresDePlan, salidasDeEl } from '../../reacciones/planes';
import { cn } from '@/lib/cn';
import { Cara, con, esMujer } from './comun';
import type { PropsApp } from './comun';
import { Glifo, Insignia } from './iconos';
import type { Glifo as TipoGlifo } from './iconos';
import { InsigniaZona, nombreZona } from './zonas';
import styles from './telefono.module.css';

type Vista = 'compartido' | 'privado';
type PasoPlan = 'quien' | 'donde' | 'cuando' | 'listo';
const PASOS_PLAN: readonly PasoPlan[] = ['quien', 'donde', 'cuando', 'listo'];
/** El dibujito de cada pretexto del calendario compartido (mismo orden que `TITULOS_COMPARTIDO`). */
const GLIFO_TITULO: readonly TipoGlifo[] = ['pesa', 'tarro', 'casa', 'tele', 'bolsa', 'mano'];
interface Renglon {
  id: string;
  de: number;
  a: number;
  titulo: string;
  sub: string;
  clase: string;
  salida?: boolean;
  plan?: PlanCal;
}

export function AppCalendario({ e, hacer }: PropsApp) {
  const [vista, setVista] = useState<Vista>('privado');
  const gente = useMemo(() => genteDePlan(e), [e]);
  const lugaresP = useMemo(() => lugaresDePlan(e), [e.ciclo]); // eslint-disable-line react-hooks/exhaustive-deps
  const [conQuien, setConQuien] = useState<string>('');
  const [lugar, setLugar] = useState<string>(lugaresP[0]?.id ?? '');
  const [en, setEn] = useState<number>(Math.ceil((e.reloj + 60) / 60));
  const [dura, setDura] = useState<number>(90);
  const [nuevo, setNuevo] = useState<PasoPlan | null>(null);
  const [titulo, setTitulo] = useState<string>(TITULOS_COMPARTIDO[0]);
  const [hecho, setHecho] = useState<string | null>(null);
  const t = ahora(e);
  const salidas = salidasDeEl(e);
  const cubre = (p: PlanCal) => salidas.some((x) => x.de <= p.de && x.a >= p.a);
  const nombreLugar = (id: string) => lugaresP.find((l) => l.id === id)?.nombre ?? id;

  const renglones: Renglon[] = [];
  if (vista === 'privado') {
    salidas.forEach((x) => renglones.push({ id: `s${x.de}`, de: x.de, a: x.a, titulo: con(CALENDARIO_TEL.salida, e), sub: `${fmt(x.hace, e)} · ${x.lugar}`, clase: styles.evSalida, salida: true }));
  }
  e.planes
    .filter((p) => p.tipo === vista && (p.estado === 'pendiente' || p.estado === 'abierto'))
    .forEach((p) => {
      const verde = vista === 'privado' && cubre(p);
      const sub = `${nombreLugar(p.lugar)} · ${CALENDARIO_UI.estado[p.estado]}${vista === 'privado' ? ` · ${con(verde ? CALENDARIO_TEL.cae : CALENDARIO_TEL.noCae, e)}` : ''}`;
      renglones.push({ id: p.id, de: p.de, a: p.a, titulo: p.titulo, sub, clase: vista === 'compartido' ? styles.evAzul : verde ? styles.evVerde : styles.evAmbar, plan: p });
    });
  renglones.sort((a, b) => a.de - b.de);
  const hoy = renglones.filter((r) => Math.floor(r.de / 1440) <= e.dia);
  const manana = renglones.filter((r) => Math.floor(r.de / 1440) > e.dia);

  /** El minuto en que empieza la hora `h` (contada desde las 00 de hoy; 24 y más son mañana). */
  const deDe = (h: number) => e.dia * 1440 + (h % 24) * 60 + (h >= 24 ? 1440 : 0);
  const fueraEn = (de: number, a: number) => salidas.some((x) => x.de <= de && x.a >= a);
  const primera = Math.ceil((e.reloj + 60) / 60);
  const horas = Array.from({ length: 24 }, (_, i) => primera + i);
  const de = deDe(en);
  const quien = gente.find((g) => g.id === conQuien);
  const personaDe = (id: string) => personas(e.ciclo).find((p) => p.id === id);

  const plan = () => ({
    tipo: vista,
    titulo: vista === 'compartido' ? titulo : (quien?.nombre ?? CALENDARIO_UI.nuevo),
    con: vista === 'privado' ? conQuien || null : null,
    lugar,
    de,
    a: de + dura,
  });
  const crear = () => {
    const n = plan();
    const [, error] = crearPlan(e, n);
    hacer((s) => crearPlan(s, n)[0]);
    setHecho(error ?? CALENDARIO.creado);
  };
  const empezar = () => {
    setHecho(null);
    setNuevo('quien');
  };
  const atrasPlan = () => setNuevo((p) => (p === 'quien' || !p ? null : PASOS_PLAN[PASOS_PLAN.indexOf(p) - 1]));

  const dia = (titulo: string, lista: Renglon[], conAhora: boolean) => (
    <>
      <p className={styles.seccion}>{titulo}</p>
      <div className={styles.linea}>
        {lista.length === 0 && <p className={styles.nota} style={{ padding: '6px 10px' }}>{CALENDARIO_TEL.sinNada}</p>}
        {lista.map((r, i) => (
          <div key={r.id}>
            {conAhora && r.de > t && (i === 0 || lista[i - 1].de <= t) && <div className={styles.ahoraLinea} />}
            <div className={styles.hora}>
              <span>{hora(r.de % 1440)}</span>
              <div>
                <div className={cn(styles.evento, r.clase)}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                    {r.salida && <Glifo id="flecha" size={13} color="#3a3a3c" />}
                    {r.titulo}
                  </span>
                  <small>
                    {hora(r.de % 1440)}–{hora(r.a % 1440)} · {r.sub}
                  </small>
                </div>
                {r.plan && (
                  <button type="button" className={styles.volver} style={{ fontSize: '0.75rem', alignSelf: 'flex-start' }} onClick={() => hacer((s) => cancelarPlan(s, r.plan?.id ?? ''))}>
                    {CALENDARIO_UI.cancelar}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  return (
    <>
      <div className={styles.cabeza} />
      <div className={styles.pestanas}>
        {(['compartido', 'privado'] as const).map((v) => (
          <button key={v} type="button" className={cn(vista === v && styles.pestanaOn)} onClick={() => setVista(v)}>
            {v === 'compartido' ? CALENDARIO_TEL.compartido : CALENDARIO_TEL.privado}
          </button>
        ))}
      </div>
      {nuevo ? (
        <div className={styles.cuerpo}>
          <button type="button" className={styles.volver} onClick={atrasPlan}>
            {CALENDARIO_TEL.atras}
          </button>
          <div className={cn(styles.pasos, styles.pasosCal)}>
            {PASOS_PLAN.map((p, i) => (
              <i key={p} className={cn(PASOS_PLAN.indexOf(nuevo) >= i && styles.pasoOn)} />
            ))}
          </div>

          {nuevo === 'quien' && (
            <>
              <p className={styles.seccion}>{vista === 'privado' ? CALENDARIO_TEL.conQuien : con(CALENDARIO_TEL.queLeDices, e)}</p>
              <div className={styles.vitrina}>
                {vista === 'privado' ? (
                  <>
                    <button type="button" className={cn(styles.producto, conQuien === '' && styles.elegido)} onClick={() => (setConQuien(''), setNuevo('donde'))}>
                      <Insignia glifo="persona" de="#ff9ec0" a="#d6336c" size={52} />
                      <b>{CALENDARIO_TEL.sola}</b>
                      <small>{CALENDARIO_TEL.solaDetalle}</small>
                    </button>
                    {gente.map((g) => {
                      const p = personaDe(g.id);
                      return (
                        <button key={g.id} type="button" className={cn(styles.producto, conQuien === g.id && styles.elegido)} onClick={() => (setConQuien(g.id), setNuevo('donde'))}>
                          <Cara piel={p?.look.piel ?? '#e3b58e'} pelo={p?.look.pelo ?? '#2a1a12'} g="feliz" size={52} mujer={esMujer(g.id)} />
                          <b>{g.nombre}</b>
                        </button>
                      );
                    })}
                  </>
                ) : (
                  TITULOS_COMPARTIDO.map((t, i) => (
                    <button key={t} type="button" className={cn(styles.producto, titulo === t && styles.elegido)} onClick={() => (setTitulo(t), setNuevo('donde'))}>
                      <Insignia glifo={GLIFO_TITULO[i % GLIFO_TITULO.length]} de="#8ec2ff" a="#2f6fc0" size={48} />
                      <b>{t}</b>
                    </button>
                  ))
                )}
              </div>
            </>
          )}

          {nuevo === 'donde' && (
            <>
              <p className={styles.seccion}>{CALENDARIO_TEL.donde}</p>
              {[...new Set(lugaresP.map((l) => lugarPorId(e.ciclo, l.id).zona))].map((z) => (
                <div key={z} className={styles.zonaTaxi}>
                  <div className={styles.zonaTaxiCabeza}>
                    <InsigniaZona zona={z} />
                    <b>{nombreZona(e, z)}</b>
                  </div>
                  <div className={styles.cuartos}>
                    {lugaresP
                      .filter((l) => lugarPorId(e.ciclo, l.id).zona === z)
                      .map((l) => (
                        <button key={l.id} type="button" className={cn(styles.cuarto, lugar === l.id && styles.cuartoAqui)} onClick={() => (setLugar(l.id), setNuevo('cuando'))}>
                          {l.nombre}
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </>
          )}

          {nuevo === 'cuando' && (
            <>
              <p className={styles.seccion}>{CALENDARIO_TEL.cuando}</p>
              <div className={styles.horas}>
                {horas.map((h) => {
                  const d0 = deDe(h);
                  const fuera = fueraEn(d0, d0 + 30);
                  const ocupado = vista === 'privado' && !!quien && !quien.libre(d0, d0 + dura);
                  return (
                    <button key={h} type="button" className={cn(styles.horaChip, en === h && styles.horaOn, ocupado && styles.horaOcupada)} onClick={() => setEn(h)}>
                      <b>{String(h % 24).padStart(2, '0')}</b>
                      <i className={cn(fuera && styles.horaFuera)} />
                    </button>
                  );
                })}
              </div>
              <p className={styles.leyenda}>
                <i className={styles.horaFuera} /> {con(CALENDARIO_TEL.fuera, e)} <i /> {con(CALENDARIO_TEL.enCasa, e)}
              </p>
              <p className={styles.seccion}>{CALENDARIO_TEL.cuanto}</p>
              <div className={styles.duras}>
                {CALENDARIO_TEL.duraciones.map((d) => (
                  <button key={d.m} type="button" className={cn(styles.cuarto, dura === d.m && styles.cuartoAqui)} onClick={() => setDura(d.m)}>
                    {d.t}
                  </button>
                ))}
              </div>
              <button type="button" className={styles.llamarR} style={{ background: '#0a84ff' }} onClick={() => setNuevo('listo')}>
                {CALENDARIO_TEL.resumen}
              </button>
            </>
          )}

          {nuevo === 'listo' && (
            <>
              <div className={styles.resumenPlan}>
                {vista === 'privado' ? (
                  quien ? (
                    <Cara piel={personaDe(quien.id)?.look.piel ?? '#e3b58e'} pelo={personaDe(quien.id)?.look.pelo ?? '#2a1a12'} g="feliz" size={64} mujer={esMujer(quien.id)} />
                  ) : (
                    <Insignia glifo="persona" de="#ff9ec0" a="#d6336c" size={64} />
                  )
                ) : (
                  <Insignia glifo={GLIFO_TITULO[Math.max(0, TITULOS_COMPARTIDO.indexOf(titulo)) % GLIFO_TITULO.length]} de="#8ec2ff" a="#2f6fc0" size={64} />
                )}
                <b>{plan().titulo}</b>
                <span className={styles.resumenLugar}>
                  <InsigniaZona zona={lugarPorId(e.ciclo, lugar).zona} size={26} />
                  {lugarPorId(e.ciclo, lugar).nombre}
                </span>
                <span className={styles.modoMin}>
                  {hora(de % 1440)}–{hora((de + dura) % 1440)}
                </span>
                {vista === 'privado' && (
                  <span className={cn(styles.chip, fueraEn(de, de + dura) ? styles.chipVerde : styles.chipRojo)}>{con(fueraEn(de, de + dura) ? CALENDARIO_TEL.cae : CALENDARIO_TEL.noCae, e)}</span>
                )}
                {vista === 'privado' && quien && !quien.libre(de, de + dura) && <span className={cn(styles.chip, styles.chipRojo)}>{CALENDARIO_TEL.ocupado.replace('{p}', quien.nombre)}</span>}
              </div>
              {hecho ? (
                <>
                  <p className={styles.voz} style={{ color: '#111', background: '#fff' }}>
                    {hecho}
                  </p>
                  <button type="button" className={styles.llamarR} onClick={() => setNuevo(null)}>
                    ✓ {CALENDARIO_TEL.otro}
                  </button>
                </>
              ) : (
                <button type="button" className={styles.llamarR} onClick={crear}>
                  <Glifo id="reloj" size={18} />
                  {CALENDARIO_TEL.apuntar}
                </button>
              )}
            </>
          )}
        </div>
      ) : (
      <div className={styles.cuerpo}>
        <p className={styles.nota}>{con(vista === 'compartido' ? CALENDARIO_TEL.compartidoTexto : CALENDARIO_TEL.privadoTexto, e)}</p>
        {dia(CALENDARIO_TEL.hoy, hoy, true)}
        {dia(CALENDARIO_TEL.manana, manana, false)}

        {!nuevo && (
          <button type="button" className={styles.llamarR} style={{ background: '#ff3b30' }} onClick={empezar}>
            <Glifo id="reloj" size={18} />
            {CALENDARIO_TEL.nuevoPlan}
          </button>
        )}
      </div>
      )}
    </>
  );
}
