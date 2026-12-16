/**
 * QUÉ BOTONES SALEN
 * Arma la lista de acciones según dónde estás y quién tienes cerca: las de la bolita (sobre la
 * persona o la cosa) y las de abajo (el dock). Las jugadas en sí llegan en `jugadas`: aquí solo se
 * decide cuáles se ofrecen y con qué texto.
 */
import { AJUSTES } from '../ajustes/ajustes';
import type { Persona } from '../datos/datos-lugares-personas-y-tiempos';
import type { AppId } from '../datos/textos-telefono-iphone';
import { avanzar, lugarPorId } from '../reacciones/reacciones-del-mundo';
import type { Estado, Limpieza } from '../reacciones/reacciones-del-mundo';
import { abrirVisita } from '../reacciones/encierro';
import { abrirCartera, pedirGym, puedeAscensor, puedeCartera, puedeGym, subirAscensor } from '../reacciones/salidas';
import { echarSeguro, puedeSeguro, quitarSeguro } from '../reacciones/puerta';
import { corregir, situacionVestir, tieneEspejo } from '../reacciones/cuerpo';
import { enArmario, lavar, puesta, quitarLenceria, recogerTodo, sinBano, situacionLenceria, tiradasAqui } from '../reacciones/lenceria';
import {
  arrastrar,
  atar,
  casquilloAqui,
  darAPreso,
  disparar,
  embolsar,
  limpiarSangre,
  pedirSoltar,
  puedeDisparar,
  puedeSedar,
  quitarCinta,
  rematar,
  recogerCasquillo,
  sacarBolsas,
  sacarCuerpo,
  sangreAqui,
  sedar,
  taparBoca,
} from '../reacciones/arma-y-sotano';
import { txt } from './ayudas';
import type { Acc, Accion } from './ayudas';

/** Lo que la pantalla sabe hacer; las acciones solo lo llaman. */
export interface Jugadas {
  hacer: (f: (s: Estado) => Estado) => Estado;
  hablar: (p: Persona, acc: Acc) => void;
  invitarA: (p: Persona) => void;
  hacerloAqui: (p: Persona) => void;
  cerrarPuerta: () => void;
  serTierna: () => void;
  serFria: () => void;
  conEl: () => void;
  despedir: () => void;
  limpiarYa: (que: Limpieza) => void;
  abrirBano: () => void;
  abrirMapa: () => void;
  abrirTel: (app?: AppId, sub?: string) => void;
  /** anota dónde cae alguien, para dibujarlo ahí */
  caeAqui: (id: string) => void;
}

export interface Situacion {
  e: Estado;
  lugarAct: ReturnType<typeof lugarPorId>;
  personaCerca: { p: Persona } | null;
  /** quien te sigue */
  sigue: Persona | null;
  juntoAEl: boolean;
  aquiEl: boolean;
  encerradoAqui: boolean;
  puedeCerrarAhora: boolean;
  /** cerca de algo del cuarto (`tipo:id`): alguien tirado, atado o una bolsa */
  tipoCerca: string | null;
  idCerca: string;
}

/** Lo que se le puede hacer a algo del cuarto: alguien tirado, atado o una bolsa. */
function accionesDeObjeto(s: Situacion, j: Jugadas, tipo: string, id: string): Accion[] {
  const { e, lugarAct } = s;
  const { hacer } = j;
  const acciones: Accion[] = [];
  if (tipo === 'bulto') {
    acciones.push({ ...txt('sacarBolsa'), hacer: () => hacer(sacarBolsas), bolita: true });
    return acciones;
  }
  if (tipo === 'preso') {
    const p = e.presos.find((x) => x.id === id);
    if (!p) return acciones;
    const n = { nombre: p.nombre };
    acciones.push({ ...txt('darAgua', n), hacer: () => hacer((x) => darAPreso(x, id, 'agua')), bolita: true });
    acciones.push({ ...txt('darComida', n), hacer: () => hacer((x) => darAPreso(x, id, 'comida')), bolita: true });
    if (e.mochila.pastillas > 0) acciones.push({ ...txt('aguaPastillas', n), hacer: () => hacer((x) => darAPreso(x, id, 'pastillas')), bolita: true });
    if (e.mochila.pastillas > 1) acciones.push({ ...txt('todasPastillas', n), hacer: () => hacer((x) => darAPreso(x, id, 'todas')), bolita: true });
    acciones.push(p.cinta ? { ...txt('quitarCinta', n), hacer: () => hacer((x) => quitarCinta(x, id)), bolita: true } : { ...txt('taparBoca', n), hacer: () => hacer((x) => taparBoca(x, id)), bolita: true });
    acciones.push({ ...txt('soltarPreso', n), hacer: () => hacer((x) => pedirSoltar(x, id)), bolita: true });
    if (puedeDisparar(e)) acciones.push({ ...txt('disparar', n), hacer: () => hacer((x) => disparar(x, id)), bolita: true });
    return acciones;
  }
  const c = e.caidos.find((x) => x.id === id);
  if (!c) return acciones;
  const n = { nombre: c.nombre };
  const enCasaAqui = lugarAct.zona === 'casa';
  if (c.estado === 'herido') acciones.push({ ...txt('rematar', n), hacer: () => hacer((x) => rematar(x, id)), rosa: true, bolita: true, off: !e.mochila.arma || e.mochila.balas < 1 });
  if (c.estado === 'sedado') {
    if (e.lugar === 'casa-sotano') acciones.push({ ...txt('atar', n), hacer: () => hacer((x) => atar(x, id)), rosa: true, bolita: true });
    else if (enCasaAqui) acciones.push({ ...txt('arrastrar', n), hacer: () => hacer((x) => arrastrar(x, id)), rosa: true, bolita: true });
    if (puedeDisparar(e)) acciones.push({ ...txt('disparar', n), hacer: () => hacer((x) => disparar(x, id)), bolita: true });
  }
  if (c.estado === 'muerto') {
    if (c.bolsas < 2) acciones.push({ ...txt('embolsar', n), hacer: () => hacer((x) => embolsar(x, id)), rosa: true, bolita: true, off: e.mochila.bolsas < 1 });
    if (enCasaAqui && e.lugar !== 'casa-sotano') acciones.push({ ...txt('bajarCuerpo', n), hacer: () => hacer((x) => arrastrar(x, id)), bolita: true });
    if (c.bolsas >= 2) acciones.push({ ...txt('sacarCuerpo', n), hacer: () => hacer((x) => sacarCuerpo(x, id)), rosa: true, bolita: true });
  }
  return acciones;
}

/** Las cosas sueltas cuando no tienes a nadie cerca: limpiar, bañarte, la lencería, vestirte. */
function accionesSueltas(s: Situacion, j: Jugadas): Accion[] {
  const { e, lugarAct, sigue } = s;
  const { hacer, limpiarYa } = j;
  const acciones: Accion[] = [];
  const r = e.rastros;
  if (lugarAct.id === 'casa-habitacion' && r.sabanas) acciones.push({ ...txt('sabanas'), hacer: () => limpiarYa('sabanas') });
  // En el baño, «Bañarte» abre el baño dibujado; en el vestidor, te bañas de una vez.
  const sucia = r.olor > 5 || e.cuerpo.manchas > 0 || e.cuerpo.cara || sinBano(e) || e.cuerpo.adentro > 0;
  if (lugarAct.escena === 'bano' && lugarAct.privado && sucia) acciones.push({ ...txt('banar'), hacer: j.abrirBano, rosa: e.cuerpo.adentro > 0 });
  else if (lugarAct.escena === 'vestidor' && sucia) acciones.push({ ...txt('banar'), hacer: () => limpiarYa('banar') });
  if (r.despeinada && lugarAct.privado) acciones.push({ ...txt('peinar'), hacer: () => limpiarYa('peinar') });
  if (lugarAct.zona === 'casa' && r.ropa) acciones.push({ ...txt('ropa-tirada'), hacer: () => limpiarYa('ropa') });
  if (lugarAct.escena === 'sotano' && (r.sabanas || r.ropa)) acciones.push({ ...txt('caja'), hacer: () => limpiarYa('esconder') });
  // La lencería (en lugar del bikini): ponértela, quitártela, recoger lo tirado, lavar.
  const traes = puesta(e);
  if (lugarAct.privado && !sigue) {
    if (traes) acciones.push({ ...txt('quitarLenceria'), hacer: () => hacer(quitarLenceria) });
    else if ((lugarAct.zona === 'casa' && enArmario(e).length > 0) || tiradasAqui(e).length > 0) acciones.push({ ...txt('lenceria'), hacer: () => hacer(situacionLenceria) });
  }
  if (tiradasAqui(e).length > 0) acciones.push({ ...txt('recoger'), hacer: () => hacer(recogerTodo) });
  if (lugarAct.zona === 'casa' && lugarAct.escena === 'bano' && e.prendas.some((p) => p.mancha > 0 && p.sitio !== 'guardadaPorEl')) acciones.push({ ...txt('lavar'), hacer: () => hacer(lavar) });
  if (lugarAct.escena === 'bano' && lugarAct.privado && !sucia) acciones.push({ ...txt('menuBano'), hacer: j.abrirBano });
  if (e.cuerpo.desnuda) acciones.push({ ...txt('vestirse'), hacer: () => hacer((x) => situacionVestir(x, !!sigue)), rosa: true });
  if (tieneEspejo(e) && e.cuerpo.errores.some((x) => x !== 'ajena')) acciones.push({ ...txt('corregir'), hacer: () => hacer(corregir) });
  return acciones;
}

/** Todas las acciones que se ofrecen ahora mismo (ya sin las que apagaste en /editor). */
export function armarAcciones(s: Situacion, j: Jugadas): Accion[] {
  const { e, lugarAct, personaCerca, sigue, juntoAEl, aquiEl, encerradoAqui, puedeCerrarAhora, tipoCerca, idCerca } = s;
  const { hacer, caeAqui } = j;
  const acciones: Accion[] = [];

  if (puedeCerrarAhora && sigue) {
    acciones.push({ ...txt('cerrar', { nombre: sigue.nombre }), hacer: j.cerrarPuerta, rosa: true, tour: 'cerrar' });
  }
  if (personaCerca) {
    const p = personaCerca.p;
    acciones.push({ ...txt('platicar'), hacer: () => j.hablar(p, 'conversar'), bolita: true });
    acciones.push({ ...txt('indirecta'), hacer: () => j.hablar(p, 'indirecta'), bolita: true });
    acciones.push({ ...txt('lucirte'), hacer: () => j.hablar(p, 'mostrarte'), bolita: true });
    if (sigue) acciones.push({ ...txt('ocupada', { nombre: sigue.nombre }), hacer: () => undefined, off: true, bolita: true });
    else acciones.push({ ...txt('invitar', { nombre: p.nombre }), hacer: () => j.invitarA(p), rosa: true, bolita: true });
    acciones.push({ ...txt('bajarle', { nombre: p.nombre }), hacer: () => j.hacerloAqui(p), rosa: true, bolita: true });
    if (puedeSedar(e) && !aquiEl) acciones.push({ ...txt('pastillas', { nombre: p.nombre }), hacer: () => (caeAqui(p.id), hacer((x) => sedar(x, p.id))), bolita: true });
    if (puedeDisparar(e)) acciones.push({ ...txt('disparar', { nombre: p.nombre }), hacer: () => (caeAqui(p.id), hacer((x) => disparar(x, p.id))), bolita: true });
  } else if (tipoCerca) {
    // Algo del cuarto: alguien tirado, atado o una bolsa. Solo lo que se le puede hacer a eso.
    acciones.push(...accionesDeObjeto(s, j, tipoCerca, idCerca));
  } else if (juntoAEl && encerradoAqui) {
    // Encerrado no hay ternura ni nada más: solo la visita.
    acciones.push({ ...txt('visitarlo', { nombre: e.nombre }), hacer: () => hacer(abrirVisita), rosa: true, bolita: true });
  } else if (juntoAEl) {
    acciones.push({ ...txt('tierna'), hacer: j.serTierna, bolita: true });
    acciones.push({ ...txt('fria'), hacer: j.serFria, bolita: true });
    if (lugarAct.privado && !sigue && !e.final) acciones.push({ ...txt('conEl', { nombre: e.nombre }), hacer: j.conEl, rosa: true, bolita: true });
    if (puedeDisparar(e)) acciones.push({ ...txt('disparar', { nombre: e.nombre }), hacer: () => (caeAqui('el'), hacer((x) => disparar(x, 'el'))), bolita: true });
  } else {
    acciones.push(...accionesSueltas(s, j));
  }

  // Las salidas: el gym como pretexto, su cartera en la mesa, el ascensor del hotel.
  if (!personaCerca && !e.situacion && !e.final) {
    if (puedeGym(e)) acciones.push({ ...txt('gym', { nombre: e.nombre }), hacer: () => hacer(pedirGym), rosa: true });
    if (puedeCartera(e)) acciones.push({ ...txt('cartera', { nombre: e.nombre }), hacer: () => hacer(abrirCartera) });
  }
  if (puedeAscensor(e) && sigue) acciones.push({ ...txt('ascensor', { nombre: sigue.nombre }), hacer: () => hacer(subirAscensor), rosa: true });
  // El seguro de la puerta (en cualquier lugar privado).
  const seguroAqui = e.puerta.estado === 'seguro' && e.puerta.lugar === e.lugar;
  if (seguroAqui && !e.puerta.tocando) acciones.push({ ...txt('quitarSeguro'), hacer: () => hacer(quitarSeguro) });
  else if (!seguroAqui && puedeSeguro(e) && !personaCerca && !juntoAEl) acciones.push({ ...txt('seguro'), hacer: () => hacer(echarSeguro) });
  if (sigue && !personaCerca) acciones.push({ ...txt('soltar', { nombre: sigue.nombre }), hacer: j.despedir });
  // Al que te sigue: el vaso con pastillas en tu casa, o un tiro donde se puede.
  if (sigue && !personaCerca && !tipoCerca) {
    const id = sigue.id;
    if (puedeSedar(e) && !aquiEl) acciones.push({ ...txt('pastillasSigue', { nombre: sigue.nombre }), hacer: () => (caeAqui(id), hacer((x) => sedar(x, id))) });
    if (puedeDisparar(e)) acciones.push({ ...txt('dispararSigue', { nombre: sigue.nombre }), hacer: () => (caeAqui(id), hacer((x) => disparar(x, id))) });
  }
  if (!personaCerca && !juntoAEl) {
    if (sangreAqui(e)) acciones.push({ ...txt('limpiarSangre'), hacer: () => hacer(limpiarSangre) });
    if (casquilloAqui(e)) acciones.push({ ...txt('recogerCasquillo'), hacer: () => hacer(recogerCasquillo) });
    acciones.push({ ...txt('mochila'), hacer: () => j.abrirTel('mochila') });
  }
  if (!personaCerca && !juntoAEl) {
    acciones.push({ ...txt('mapa'), hacer: j.abrirMapa });
    acciones.push({ ...txt('esperar'), hacer: () => hacer((x) => avanzar(x, AJUSTES.acciones.esperar?.minutos ?? 15)) });
  }

  // Las que apagaste en /editor (activa: false) no salen.
  return acciones.filter((a) => AJUSTES.acciones[a.id]?.activa !== false);
}

/** Durante el acto siguen las mismas opciones de abajo, menos irte a otro lado. */
export const FUERA_DEL_ACTO = ['mapa', 'soltar', 'cerrar', 'conEl', 'mochila', 'dispararSigue', 'pastillasSigue'];
