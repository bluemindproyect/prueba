'use client';

import { useMemo, useState } from 'react';
import { CALENDARIO_UI } from '../../datos/textos-pantalla-sistemas';
import { TITULOS_COMPARTIDO } from '../../datos/textos-salidas';
import { CALENDARIO_TEL, DIAS_CORTOS, DIAS_SEMANA, MESES } from '../../datos/textos-telefono-iphone';
import { fmt, hora } from '../../reacciones/reacciones-del-mundo';
import type { PlanCal } from '../../reacciones/sistemas-estado';
import { ahora } from '../../reacciones/sistemas-estado';
import { cancelarPlan, crearPlan, genteDePlan, lugaresDePlan, salidasDeEl } from '../../reacciones/planes';
import { cuando, diaDeFecha, diasDelMes, fechaDeDia } from '../../reacciones/fechas';
import { cn } from '@/lib/cn';
import { con } from './comun';
import type { PropsApp } from './comun';
import { Glifo } from './iconos';
import styles from './telefono.module.css';

type Vista = 'compartido' | 'privado';
interface Renglon {
  id: string;
  de: number;
  a: number;
  titulo: string;
  sub: string;
  clase: string;
  /** el punto que deja en el cuadro del día */
  punto?: string;
  salida?: boolean;
  plan?: PlanCal;
}

export function AppCalendario({ e, hacer }: PropsApp) {
  const [vista, setVista] = useState<Vista>('privado');
  const gente = useMemo(() => genteDePlan(e), [e]);
  const lugaresP = useMemo(() => lugaresDePlan(e), [e.ciclo]); // eslint-disable-line react-hooks/exhaustive-deps
  const hoyF = fechaDeDia(e.dia);
  const [mes, setMes] = useState<{ a: number; m: number }>({ a: hoyF.getUTCFullYear(), m: hoyF.getUTCMonth() });
  const [sel, setSel] = useState<number>(e.dia);
  const [conQuien, setConQuien] = useState<string>('');
  const [lugar, setLugar] = useState<string>(lugaresP[0]?.id ?? '');
  const [en, setEn] = useState<number>(Math.ceil((e.reloj + 60) / 60) % 24);
  const [dura, setDura] = useState<number>(90);
  const t = ahora(e);
  const enc = e.encierro?.dentro ? e.encierro : null;
  const salidas = enc ? [] : salidasDeEl(e);
  const cubre = (p: PlanCal) => salidas.some((x) => x.de <= p.de && x.a >= p.a);
  const nombreLugar = (id: string) => lugaresP.find((l) => l.id === id)?.nombre ?? id;

  // Todo lo que hay, sin importar el día.
  const renglones: Renglon[] = [];
  if (vista === 'privado') {
    salidas.forEach((x) => renglones.push({ id: `s${x.de}`, de: x.de, a: x.a, titulo: con(CALENDARIO_TEL.salida, e), sub: `${fmt(x.hace, e)} · ${x.lugar}`, clase: styles.evSalida, punto: styles.ptSalida, salida: true }));
    if (enc) {
      const donde = enc.tipo === 'carcel' ? CALENDARIO_TEL.preso : CALENDARIO_TEL.internado;
      renglones.push({ id: 'enc', de: enc.desde, a: enc.hasta, titulo: donde, sub: cuando(enc.hasta, t), clase: styles.evSalida });
      renglones.push({ id: 'sale', de: enc.hasta, a: enc.hasta, titulo: con(CALENDARIO_TEL.sale, e), sub: cuando(enc.hasta, t), clase: styles.evVerde });
    }
  }
  e.planes
    .filter((p) => p.tipo === vista && (p.estado === 'pendiente' || p.estado === 'abierto'))
    .forEach((p) => {
      const verde = vista === 'privado' && cubre(p);
      const sub = `${nombreLugar(p.lugar)} · ${CALENDARIO_UI.estado[p.estado]}${vista === 'privado' ? ` · ${con(verde ? CALENDARIO_TEL.cae : CALENDARIO_TEL.noCae, e)}` : ''}`;
      const [clase, punto] = vista === 'compartido' ? [styles.evAzul, styles.ptAzul] : verde ? [styles.evVerde, styles.ptVerde] : [styles.evAmbar, styles.ptAmbar];
      renglones.push({ id: p.id, de: p.de, a: p.a, titulo: p.titulo, sub, clase, punto, plan: p });
    });
  renglones.sort((a, b) => a.de - b.de);
  const delDia = (d: number) => renglones.filter((r) => (r.a > r.de ? r.de < (d + 1) * 1440 && r.a > d * 1440 : Math.floor(r.de / 1440) === d));
  const encerradoEl = (d: number) => !!enc && enc.desde < (d + 1) * 1440 && enc.hasta > d * 1440;
  const saleEl = (d: number) => !!enc && Math.floor(enc.hasta / 1440) === d;

  // La cuadrícula del mes: lunes primero.
  const hueco = (new Date(Date.UTC(mes.a, mes.m, 1)).getUTCDay() + 6) % 7;
  const cuadros = Array.from({ length: diasDelMes(mes.a, mes.m) }, (_, i) => ({ k: i + 1, d: diaDeFecha(mes.a, mes.m, i + 1) }));
  const moverMes = (paso: number) => setMes(({ a, m }) => ({ a: a + Math.floor((m + paso) / 12), m: (((m + paso) % 12) + 12) % 12 }));
  const irAHoy = () => {
    setMes({ a: hoyF.getUTCFullYear(), m: hoyF.getUTCMonth() });
    setSel(e.dia);
  };
  const fSel = fechaDeDia(sel);
  const tituloSel = sel === e.dia ? CALENDARIO_TEL.hoy : sel === e.dia + 1 ? CALENDARIO_TEL.manana : `${DIAS_SEMANA[fSel.getUTCDay()]} ${fSel.getUTCDate()} de ${MESES[fSel.getUTCMonth()]}`;

  // Las horas que todavía se pueden apartar en el día elegido.
  const horas = sel < e.dia ? [] : Array.from({ length: 24 }, (_, i) => i).filter((h) => sel > e.dia || h * 60 > e.reloj);
  const h = horas.includes(en) ? en : (horas[0] ?? 0);

  const crear = () => {
    const de = sel * 1440 + h * 60;
    const titulo = vista === 'compartido' ? TITULOS_COMPARTIDO[h % TITULOS_COMPARTIDO.length] : (gente.find((g) => g.id === conQuien)?.nombre ?? CALENDARIO_UI.nuevo);
    hacer((s) => crearPlan(s, { tipo: vista, titulo, con: vista === 'privado' ? conQuien || null : null, lugar, de, a: de + dura })[0]);
  };

  const dia = (titulo: string, lista: Renglon[], conAhora: boolean) => (
    <>
      <p className={styles.seccion}>{titulo}</p>
      <div className={styles.linea}>
        {lista.length === 0 && <p className={styles.nota} style={{ padding: '6px 10px' }}>{CALENDARIO_TEL.sinNada}</p>}
        {lista.map((r, i) => (
          <div key={r.id}>
            {conAhora && r.de > t && (i === 0 || lista[i - 1].de <= t) && <div className={styles.ahoraLinea} />}
            <div className={styles.hora}>
              <span>{Math.floor(r.de / 1440) === sel ? hora(r.de % 1440) : ''}</span>
              <div>
                <div className={cn(styles.evento, r.clase)}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                    {r.salida && <Glifo id="flecha" size={13} color="#3a3a3c" />}
                    {r.titulo}
                  </span>
                  <small>{r.a > r.de && Math.floor(r.de / 1440) === Math.floor(r.a / 1440) ? `${hora(r.de % 1440)}–${hora(r.a % 1440)} · ${r.sub}` : r.sub}</small>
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
      <div className={styles.cuerpo}>
        <p className={styles.nota}>{con(vista === 'compartido' ? CALENDARIO_TEL.compartidoTexto : CALENDARIO_TEL.privadoTexto, e)}</p>

        <div className={styles.mesCabeza}>
          <b>{CALENDARIO_TEL.mes.replace('{m}', MESES[mes.m]).replace('{a}', String(mes.a))}</b>
          <div>
            <button type="button" className={styles.mesHoyBoton} onClick={irAHoy}>
              {CALENDARIO_TEL.hoyBoton}
            </button>
            <button type="button" className={styles.mesFlecha} onClick={() => moverMes(-1)} aria-label={CALENDARIO_TEL.anterior}>
              ‹
            </button>
            <button type="button" className={styles.mesFlecha} onClick={() => moverMes(1)} aria-label={CALENDARIO_TEL.siguiente}>
              ›
            </button>
          </div>
        </div>
        <div className={styles.mesGrid}>
          {DIAS_CORTOS.map((d, i) => (
            <span key={`s${i}`} className={styles.mesSemana}>
              {d}
            </span>
          ))}
          {Array.from({ length: hueco }, (_, i) => (
            <span key={`v${i}`} className={styles.mesVacio} />
          ))}
          {cuadros.map(({ k, d }) => {
            const puntos = [...new Set(delDia(d).map((r) => r.punto).filter((x): x is string => !!x))].slice(0, 3);
            return (
              <button
                key={k}
                type="button"
                className={cn(styles.mesDia, d < e.dia && styles.mesPasado, d === e.dia && styles.mesHoy, d === sel && styles.mesSel, encerradoEl(d) && (enc?.tipo === 'carcel' ? styles.mesEncierroCarcel : styles.mesEncierro))}
                onClick={() => setSel(d)}
              >
                <span>{k}</span>
                {saleEl(d) ? (
                  <span className={styles.mesSale}>{CALENDARIO_TEL.leyenda.sale}</span>
                ) : (
                  <span className={styles.mesPuntos}>
                    {puntos.map((p) => (
                      <i key={p} className={p} />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className={styles.mesLeyenda}>
          <span>
            <i className={styles.ptSalida} />
            {CALENDARIO_TEL.leyenda.salida}
          </span>
          <span>
            <i className={styles.ptVerde} />
            {CALENDARIO_TEL.leyenda.plan}
          </span>
          {enc && (
            <span>
              <i className={enc.tipo === 'carcel' ? styles.mesEncierroCarcel : styles.mesEncierro} />
              {CALENDARIO_TEL.leyenda.encierro}
            </span>
          )}
        </div>

        {dia(tituloSel, delDia(sel), sel === e.dia)}

        {horas.length === 0 ? (
          sel < e.dia && <p className={styles.nota}>{CALENDARIO_TEL.pasado}</p>
        ) : (
          <>
        <p className={styles.seccion}>{CALENDARIO_UI.nuevo}</p>
        <div className={styles.form}>
          {vista === 'privado' && (
            <>
              <span>{CALENDARIO_UI.con}</span>
              <select value={conQuien} onChange={(ev) => setConQuien(ev.target.value)}>
                <option value="">{CALENDARIO_UI.nadie}</option>
                {gente.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.nombre}
                  </option>
                ))}
              </select>
            </>
          )}
          <span>{CALENDARIO_UI.donde}</span>
          <select value={lugar} onChange={(ev) => setLugar(ev.target.value)}>
            {lugaresP.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nombre}
              </option>
            ))}
          </select>
          <span>{CALENDARIO_UI.cuando}</span>
          <select value={h} onChange={(ev) => setEn(Number(ev.target.value))}>
            {horas.map((x) => (
              <option key={x} value={x}>
                {String(x).padStart(2, '0')}:00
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
        <div className={styles.botones}>
          <button type="button" className={cn(styles.boton, styles.botonLleno, styles.botonAncho)} onClick={crear}>
            {CALENDARIO_UI.crear}
          </button>
        </div>
          </>
        )}
      </div>
    </>
  );
}
