import type { Estado } from './reacciones-del-mundo';
import { ahora, nuevoId } from './sistemas-estado';
import type { Mensaje } from './sistemas-estado';

/**
 * Los chats con los contactos (el de él es `Estado.chat`; estos van por id de contacto en
 * `Estado.chats`). Un contacto que ya no está no contesta: lo que le escribes sale con una
 * palomita y nunca llega a «visto».
 */

const MAX = 40;

export const chatDe = (e: Estado, id: string): Mensaje[] => e.chats[id] ?? [];

/** La pregunta que te hizo y todavía no contestas (su último mensaje, si trae tema). */
export function preguntaPendiente(e: Estado, id: string): string | null {
  const chat = chatDe(e, id);
  const ult = chat[chat.length - 1];
  return ult && ult.de === 'el' && ult.tema ? ult.tema : null;
}

/** Un mensaje del contacto (llega sin leer). */
export function escribirDe(e: Estado, id: string, texto: string, tema?: string): Estado {
  const [s, mid] = nuevoId(e, 'm');
  const m: Mensaje = { id: mid, de: 'el', texto, en: ahora(e), leido: false, ...(tema ? { tema } : {}) };
  return { ...s, chats: { ...s.chats, [id]: [...chatDe(s, id), m].slice(-MAX) } };
}

/** Un mensaje tuyo al contacto. Si ya no está, se queda con una palomita. */
export function escribirA(e: Estado, id: string, texto: string): Estado {
  const [s, mid] = nuevoId(e, 'm');
  const muerto = !!s.contactos.find((c) => c.id === id)?.muerto;
  const m: Mensaje = { id: mid, de: 'yo', texto, en: ahora(e), leido: true, alVacio: muerto || undefined };
  return { ...s, chats: { ...s.chats, [id]: [...chatDe(s, id).map((x) => ({ ...x, leido: true })), m].slice(-MAX) } };
}

/** Marca leído lo de un contacto. */
export const leerChat = (e: Estado, id: string): Estado => (chatDe(e, id).some((m) => !m.leido) ? { ...e, chats: { ...e.chats, [id]: chatDe(e, id).map((m) => ({ ...m, leido: true })) } } : e);

/** Cuántos mensajes sin leer hay en todos los chats de contactos. */
export const sinLeerContactos = (e: Estado): number => Object.values(e.chats).reduce((k, l) => k + l.filter((m) => m.de === 'el' && !m.leido).length, 0);

/** Recorta un mensaje como se escribe en pleno acto: corto y sin acentos. */
export function recortado(t: string): string {
  const sin = t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const corto = sin.split(' ').slice(0, 3).join(' ');
  return corto.replace(/[.,!¡¿?]+$/, '');
}
