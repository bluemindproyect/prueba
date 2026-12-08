'use client';

import { useMemo, useState } from 'react';
import { CALENDARIO_UI } from '../../datos/textos-pantalla-sistemas';
import { TITULOS_COMPARTIDO } from '../../datos/textos-salidas';
import { CALENDARIO_TEL } from '../../datos/textos-telefono-iphone';
import { fmt, hora } from '../../reacciones/reacciones-del-mundo';
import type { PlanCal } from '../../reacciones/sistemas-estado';
import { ahora } from '../../reacciones/sistemas-estado';
import { cancelarPlan, crearPlan, genteDePlan, lugaresDePlan, salidasDeEl } from '../../reacciones/planes';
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

  const crear = () => {
    const base = e.dia * 1440;
    const de = base + (en % 24) * 60 + (en >= 24 ? 1440 : 0);
    const titulo = vista === 'compartido' ? TITULOS_COMPARTIDO[en % TITULOS_COMPARTIDO.length] : (gente.find((g) => g.id === conQuien)?.nombre ?? CALENDARIO_UI.nuevo);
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
      <div className={styles.cuerpo}>
        <p className={styles.nota}>{con(vista === 'compartido' ? CALENDARIO_TEL.compartidoTexto : CALENDARIO_TEL.privadoTexto, e)}</p>
        {dia(CALENDARIO_TEL.hoy, hoy, true)}
        {dia(CALENDARIO_TEL.manana, manana, false)}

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
          <select value={en} onChange={(ev) => setEn(Number(ev.target.value))}>
            {Array.from({ length: 24 }, (_, i) => Math.ceil((e.reloj + 60) / 60) + i).map((h) => (
              <option key={h} value={h}>
                {String(h % 24).padStart(2, '0')}:00{h >= 24 ? ` (${CALENDARIO_TEL.manana.toLowerCase()})` : ''}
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
      </div>
    </>
  );
}
