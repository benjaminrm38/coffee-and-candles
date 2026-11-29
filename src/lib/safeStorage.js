// localStorage con red de seguridad: si el navegador lo bloquea (modo privado, iframes, políticas),
// la app sigue funcionando con memoria temporal en lugar de romperse.
const memory = new Map()

export const safeStorage = {
  getItem(key) {
    try {
      return globalThis.localStorage.getItem(key)
    } catch {
      return memory.get(key) ?? null
    }
  },
  setItem(key, value) {
    try {
      globalThis.localStorage.setItem(key, String(value))
    } catch {
      memory.set(key, String(value))
    }
  },
  removeItem(key) {
    try {
      globalThis.localStorage.removeItem(key)
    } catch {
      memory.delete(key)
    }
  },
}
