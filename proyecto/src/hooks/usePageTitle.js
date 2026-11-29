import { useEffect } from 'react'

/** Pone un título distinto a cada pantalla (historial, pestañas y lectores de pantalla). */
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · COFFEE & CANDLES` : 'COFFEE & CANDLES · tu diario de lectura'
  }, [title])
}
