// Atajos para escribir lo que hace cada situación (ver src/juego/datos/situaciones-tipos.ts).
export const sat = (n, por) => ({ k: 'sat', n, por });
export const el = (o) => ({ k: 'el', ...o });
export const interes = (n, siConoce) => (siConoce === undefined ? { k: 'interes', n } : { k: 'interes', n, siConoce });
export const marca = (id) => ({ k: 'marca', id });
export const quita = (id) => ({ k: 'quita', id });
export const limpia = { k: 'limpia' };
export const sinRastro = { k: 'sin-rastro' };
export const cobra = (n, concepto) => ({ k: 'cobra', n, concepto });
export const pasa = (min) => ({ k: 'pasa', min });
export const cansa = (n) => ({ k: 'cansa', n });
export const vas = (a) => ({ k: 'vas', a });
export const llega = { k: 'llega' };
export const suelta = { k: 'suelta' };
export const esconde = (en = 'casa-sotano') => ({ k: 'esconde', en });
export const cita = (cuando) => ({ k: 'cita', cuando });
export const huesped = { k: 'huesped' };
export const desvia = (lugar, act, hace, min, sorpresa) => (sorpresa ? { k: 'desvia', lugar, act, hace, min, sorpresa } : { k: 'desvia', lugar, act, hace, min });
export const rastro = (id) => ({ k: 'rastro', id });
export const mensaje = (de, texto, en = 5) => ({ k: 'mensaje', de, texto, en });
export const favor = (a) => ({ k: 'favor', a });
export const testigo = (quien) => ({ k: 'testigo', quien });
export const bandera = (id, min = 0) => ({ k: 'bandera', id, min });
export const quitaB = (id) => ({ k: 'quita-bandera', id });
export const nota = (texto, siConoce) => (siConoce ? { k: 'nota', texto, siConoce } : { k: 'nota', texto });
export const azar = (p, si, no = []) => ({ k: 'azar', p, si, no });
export const cree = (p, si, no) => ({ k: 'azar', p, cree: true, si, no });
export const existente = (id) => ({ k: 'existente', id });
export const levantarte = { k: 'levantarte' };
export const retoma = { k: 'retoma' };
export const abre = (sit) => ({ k: 'abre', sit });
export const acto = (o = {}) => ({ k: 'acto', ...o });

/** Una opción. `x`: { detalle, luego } */
export const op = (id, texto, hace, x = {}) => ({ id, texto, ...(x.detalle ? { detalle: x.detalle } : {}), hace, ...(x.luego ? { luego: x.luego } : {}) });
export const CERRAR = (a = {}, texto = 'Cerrar la puerta') => op('cerrar', texto, [acto(a)]);
export const AQUI = (a = {}) => op('aqui', 'Bajarle el pantalón (aquí mismo)', [acto({ publico: true, ...a })]);
export const NO = (texto = 'Mejor no') => op('no', texto, []);

/** Una excusa: si te cree, la sospecha sube `bien`; si no, `mal`. */
export const excusa = (id, texto, bien, mal, x = {}) => op(id, texto, [cree(0.7, [el({ sospecha: bien })], [el({ sospecha: mal })]), ...(x.mas ?? [])], x);

/** Con alguien que ya te sigue, en un lugar donde se cierra la puerta. */
export const PRIV = ['tu-en-lugar-privado', 'otro-te-sigue'];
/** Él duerme y tú estás en la cama. */
export const NOCHE = ['el-duerme', 'tu-en-tu-habitacion'];
