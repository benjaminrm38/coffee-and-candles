import { useCallback, useEffect, useState } from 'react'
import { safeStorage } from '../lib/safeStorage.js'

const KEY = 'coffee-and-candles:theme'
const LEGACY_KEY = 'marginalia:theme'
const ORDER = ['auto', 'claro', 'oscuro']

/** Tema: «auto» sigue al sistema; «claro» y «oscuro» lo fuerzan. Se recuerda entre visitas. */
export default function useTheme() {
  const [theme, setTheme] = useState(() => {
    const saved = safeStorage.getItem(KEY) ?? safeStorage.getItem(LEGACY_KEY)
    return ORDER.includes(saved) ? saved : 'auto'
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'claro') root.dataset.theme = 'light'
    else if (theme === 'oscuro') root.dataset.theme = 'dark'
    else delete root.dataset.theme
    safeStorage.setItem(KEY, theme)
  }, [theme])

  const next = useCallback(() => setTheme((t) => ORDER[(ORDER.indexOf(t) + 1) % ORDER.length]), [])
  return { theme, next }
}
