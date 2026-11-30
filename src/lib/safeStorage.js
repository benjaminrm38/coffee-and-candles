// localStorage con red de seguridad: si el navegador lo bloquea (modo privado, iframes, políticas),
// la app sigue funcionando con memoria temporal en lugar de romperse.
const memory = new Map()

export const safeStorage = {
  getItem(key) {
    if (memory.has(key)) return memory.get(key)
    try {
      return globalThis.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem(key, value) {
    const normalized = String(value)
    try {
      globalThis.localStorage.setItem(key, normalized)
      memory.delete(key)
    } catch {
      memory.set(key, normalized)
    }
  },
  removeItem(key) {
    memory.delete(key)
    try {
      globalThis.localStorage.removeItem(key)
    } catch {
      // La copia temporal también se ha eliminado; no queda nada más que limpiar.
    }
  },
}
