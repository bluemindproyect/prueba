import { llegaInvitado } from './mensajes-hud';
import { CONFRONTACION } from '../datos/textos-pantalla-sistemas';
import type { SitioLibre } from '../datos/textos-lenceria';
import type { Estado } from './reacciones-del-mundo';
import { engancharMotor, lugarPorId, tramoEl } from './reacciones-del-mundo';
import { encolar, resolverCola } from './cola-de-eventos';
import { pasoTablero, provocarCierre } from './tablero';
import { amorEnElActo, pasoTelefono, resolverMensaje } from './telefono';
import { pasoRumores } from './rumores';
import { cobroDe, pagar, pasoDinero } from './dinero';
import type { Cobro } from './dinero';
import { contratar, pasoContactos, resolverTestigo } from './contactos';
import { aplazarFavor, cobradorEspera, pagarFavorDeuda, pagarIntereses, pagarTodo, pasoDeudas, situacionPago } from './deudas';
import { aceptarCobro, cobrar, negarCobro, pasoCoartadas } from './coartadas';
import { pasoPuerta, resolverCerrajero, resolverToque, sacarlo } from './puerta';
import { accionBano, entraAlBano, pasoRastros, vestir } from './cuerpo';
import type { AccionBano, ModoVestir } from './cuerpo';
import { pasoPlanes, resolverCruce, responderAmante, situacionCruce } from './planes';
import { dejarPrenda, pasoLenceria, ponerLenceria, reponerLenceria } from './lenceria';
import { pasoHueco } from './distracciones';
import { elegirVisita, pasoEncierro, situacionVisita } from './encierro';
import { pasoFinales } from './finales';
import { elegirArma, pasoArma, recibir } from './arma-y-sotano';
import { escribirDe } from './chats';
import { ES_SALIDA, elegirSalida, llegasA, pasoSalidas } from './salidas';
import { revisarLlegada } from './te-cacha';
import { acumular, ahora, ajustar, anotar, aplicarAcumulados, cerrarSituacion, ponerSituacion } from './sistemas-estado';
import type { Evento, Fuente, Rng } from './sistemas-estado';
import type { DOS_OPCIONES, AMANTE_OPCIONES } from '../datos/textos-salidas';
import type { SACARLO } from '../datos/textos-rutina-puerta-cuerpo';

/**
 * EL TICK DE LOS SISTEMAS
 * =======================
 * Cada minuto de juego, después de que el mundo mueve el reloj (paso 1, `unMinuto`), corren en
 * orden los pasos 2 a 10. Se engancha solo al importar este archivo (`engancharMotor`).
 *
 *   2. su rutina: si cambió de tramo y llega a donde estás, se encola su entrada (prioridad 80)
 *   3. la puerta: si llega con seguro, toca; la escalera de toques y el cerrajero
 *   4. el teléfono: batería, carga, lo que te escribe, si lo revisa
 *   5. el cuerpo y la lencería: olor, sudor, manchas; lo que él encuentra
 *   6. contactos y rumores: lealtad que se acaba, chismes que viajan
 *   7. dinero, deudas, coartadas y planes; sus huecos, el encierro y los finales
 *   8. la cola: lo que venció, uno por cuarto, el de más prioridad
 *   9. el tablero y lo acumulado del minuto
 *  10. las invariantes: si algo quedó imposible, se deshace el minuto (el reloj sí avanza)
 */

/** Paso 2: él cambia de tramo. Si llega al cuarto donde estás sin que haya seguro, entra. */
function pasoRutina(antes: Estado, s: Estado): Estado {
  const a = tramoEl(antes).lugar;
  const b = tramoEl(s).lugar;
  if (a === b) return s;
  // En el acto lo maneja el momento (o la puerta, si echaste el seguro).
  if (b === s.lugar && !s.enActo && s.puerta.estado !== 'seguro') return encolar(s, 'entrada', ahora(s), s.lugar);
  return s;
}

/** Lo que pasa cuando un evento sale de la cola. */
export function resolverEvento(s: Estado, ev: Evento, rng: Rng = Math.random): Estado {
  const d = ev.datos;
  switch (ev.tipo) {
    case 'cerrajero':
      return resolverCerrajero(s, rng);
    case 'toque':
      return resolverToque(s);
    case 'confrontacion':
      return ponerSituacion(s, {
        tipo: 'confrontacion',
        titulo: CONFRONTACION.titulo,
        texto: CONFRONTACION.texto.replaceAll('{n}', s.nombre),
        opciones: [
          { id: 'coartada', texto: CONFRONTACION.coartada.texto, detalle: CONFRONTACION.coartada.detalle },
          { id: 'negar', texto: CONFRONTACION.negar.texto, detalle: CONFRONTACION.negar.detalle },
          { id: 'llorar', texto: CONFRONTACION.llorar.texto, detalle: CONFRONTACION.llorar.detalle },
        ],
        datos: {},
        urgente: true,
      });
    case 'cruce':
      return situacionCruce(s, String(d.a), String(d.b));
    case 'entrada': {
      if (s.enActo || tramoEl(s).lugar !== s.lugar) return s;
      const x = lugarPorId(s.ciclo, s.lugar).escena === 'bano' ? entraAlBano(s) : s;
      return anotar(x, CONFRONTACION.entra.replaceAll('{n}', s.nombre));
    }
    case 'escenaPago':
      return situacionPago(s, String(d.deuda), String(d.acreedor));
    case 'cobro':
      return cobrar(s, String(d.contacto));
    case 'testigo':
      return resolverTestigo(s, String(d.contacto));
    case 'mensaje': {
      // La respuesta de un contacto va a su chat (si sigue vivo).
      if (d.contacto) {
        const c = s.contactos.find((x) => x.id === String(d.contacto));
        if (!c || c.muerto) return s;
        const x = escribirDe(s, c.id, String(d.texto));
        return d.llega && d.donde ? llegaInvitado(x, String(d.llega), String(d.donde)) : x;
      }
      if (d.de && d.de !== 'el') return anotar(s, `«${String(d.texto)}»`);
      let x = resolverMensaje(s, String(d.texto), !!d.aprieta);
      if (d.amor) x = x.enActo ? amorEnElActo(x, rng) : { ...x, senal: { ...x.senal, impulso: x.senal.impulso + 1 } };
      return x;
    }
    case 'acusacion':
    case 'rastro':
    case 'ambiente':
      return d.texto ? anotar(s, String(d.texto)) : s;
    default:
      return s;
  }
}

/** Acabas de llegar a un lugar: en el psiquiátrico se abre la visita. */
function llegasteA(s: Estado): Estado {
  if (s.ultimoLugar === s.lugar) return s;
  const x: Estado = llegasA({ ...s, ultimoLugar: s.lugar }, s.ultimoLugar);
  if (s.lugar === 'psiquiatrico' || s.lugar === 'carcel') return situacionVisita(x);
  return x;
}

/** Paso 10: lo que nunca puede pasar. Devuelve la lista de lo roto. */
function invariantes(s: Estado): string[] {
  const rotas: string[] = [];
  const nums: [string, number][] = [['sospecha', s.sospecha], ['quiebre', s.quiebre], ['bateria', s.bateria], ['confianza', s.confianza]];
  for (const [k, v] of nums) if (!Number.isFinite(v) || v < 0 || v > 100) rotas.push(`${k} fuera de rango (${v})`);
  if (s.tarjeta.saldo < 0) rotas.push('la tarjeta quedó en negativo');
  if (s.efectivo < 0) rotas.push('el efectivo quedó en negativo');
  if (s.prendas.filter((p) => p.sitio === 'puesta').length > 1) rotas.push('dos conjuntos puestos a la vez');
  if (s.puerta.tocando && s.puerta.estado === 'abierta') rotas.push('toca una puerta abierta');
  return rotas;
}

/** Un minuto de los sistemas: pasos 2 a 10. `antes` es el estado antes del reloj. */
export function minutoDeSistemas(antes: Estado, despues: Estado, rng: Rng = Math.random): Estado {
  let s = despues;
  try {
    s = pasoRutina(antes, s);
    s = pasoPuerta(s);
    s = revisarLlegada(s);
    s = pasoTelefono(s, rng);
    s = pasoRastros(s, rng);
    s = pasoLenceria(s, rng);
    s = pasoContactos(s);
    s = pasoRumores(s, rng);
    s = pasoDinero(s);
    s = pasoDeudas(s);
    s = pasoCoartadas(s);
    s = pasoPlanes(s, rng);
    s = pasoHueco(s);
    s = pasoEncierro(s, rng);
    s = pasoFinales(s, rng);
    s = pasoArma(s, rng);
    s = pasoSalidas(s, rng);
    s = llegasteA(s);
    s = resolverCola(s, ahora(s), (x, ev) => resolverEvento(x, ev, rng));
    s = pasoTablero(s, rng);
    s = aplicarAcumulados(s);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ...despues, errores: [`día ${despues.dia} ${despues.reloj}: ${msg}`, ...despues.errores].slice(0, 20) };
  }
  const rotas = invariantes(s);
  if (!rotas.length) return s;
  // Se deshace lo de los sistemas en este minuto; el reloj y el mundo sí avanzan.
  return { ...despues, errores: [...rotas.map((r) => `día ${despues.dia} ${despues.reloj}: ${r}`), ...despues.errores].slice(0, 20) };
}

engancharMotor((antes, despues) => minutoDeSistemas(antes, despues));

/* =====================================================================
   LAS SITUACIONES: lo que eliges en el panel
   ===================================================================== */

/** Qué hacer después de pagar algo (`Cobro.tras`). */
function trasPagar(s: Estado, tras: string, fuente: Fuente, monto: number): Estado {
  const [que, id] = tras.split(':');
  if (que === 'lenceria' && id) return reponerLenceria(s, id);
  if (que === 'sicario' && id) return contratar(s, id, fuente, monto);
  if (que === 'mochila' && id) return recibir(s, id);
  return s;
}

/** Paga ya, sin panel, y hace lo que sigue (`Cobro.tras`): las compras desde el teléfono. */
export function pagarYSeguir(e: Estado, c: Cobro, fuente: Fuente, rng: Rng = Math.random): Estado {
  const [x, ok] = pagar(e, c, fuente, rng);
  return ok && c.tras ? trasPagar(x, c.tras, fuente, c.monto) : x;
}

/** Eliges una opción de la situación en pantalla. */
export function elegirOpcion(e: Estado, opcion: string, rng: Rng = Math.random): Estado {
  const sit = e.situacion;
  if (!sit) return e;
  const d = sit.datos;
  let s = cerrarSituacion(e);
  if (ES_SALIDA.includes(sit.tipo)) return elegirSalida(s, sit.tipo, opcion, d, rng);
  switch (sit.tipo) {
    case 'pagar': {
      if (opcion === 'cancelar') return s;
      const c = cobroDe(d);
      const fuente = opcion as Fuente;
      const [x, ok] = pagar(s, c, fuente, rng);
      return ok && c.tras ? trasPagar(x, c.tras, fuente, c.monto) : x;
    }
    case 'cobrador': {
      const id = String(d.deuda);
      if (opcion === 'todo') return pagarTodo(s, id);
      if (opcion === 'intereses') return pagarIntereses(s, id);
      if (opcion === 'algo') {
        const deuda = s.deudas.find((x) => x.id === id);
        return deuda ? pagarFavorDeuda(s, id, deuda.acreedor, rng) : s;
      }
      return cobradorEspera(s, id);
    }
    case 'escenaPago':
      return opcion === 'ahora' ? pagarFavorDeuda(s, String(d.deuda), String(d.acreedor), rng) : aplazarFavor(s, String(d.deuda), String(d.acreedor));
    case 'cobro':
      return opcion === 'aceptar' ? aceptarCobro(s, String(d.contacto)) : negarCobro(s, String(d.contacto));
    case 'cruceAmantes':
      return resolverCruce(s, opcion as keyof typeof DOS_OPCIONES, String(d.a), String(d.b), rng);
    case 'amante':
      return responderAmante(s, String(d.persona), opcion as keyof typeof AMANTE_OPCIONES, rng);
    case 'entro':
      return sacarlo(s, opcion as keyof typeof SACARLO, rng);
    case 'confrontacion':
      if (opcion === 'coartada') return provocarCierre(s);
      if (opcion === 'llorar') {
        s = ajustar(s, { sospecha: -6, tierno: 6, quiebre: 4 });
        return anotar({ ...s, tablero: { ...s.tablero, confrontado: true } }, CONFRONTACION.lloro.replaceAll('{n}', s.nombre));
      }
      s = ajustar(s, { sospecha: 12, rabia: 20, quiebre: 6 });
      return anotar({ ...s, tablero: { ...s.tablero, confrontado: true } }, CONFRONTACION.nego.replaceAll('{n}', s.nombre));
    case 'prenda':
      if (opcion === 'nada') return s;
      if (d.accion === 'poner') return ponerLenceria(s, opcion);
      return dejarPrenda(s, String(d.prenda), opcion as SitioLibre);
    case 'vestir':
      return vestir(s, opcion as ModoVestir, rng);
    case 'bano':
      return opcion === 'nada' ? s : accionBano(s, opcion as AccionBano);
    case 'visita':
      return elegirVisita(s, opcion, rng);
    case 'aviso':
      return s;
    case 'mochila':
    case 'bolsa':
    case 'preso':
    case 'soltar':
    case 'explicar':
    case 'cateo':
      return elegirArma(s, sit, opcion, rng);
    default:
      return acumular(s, {});
  }
}
