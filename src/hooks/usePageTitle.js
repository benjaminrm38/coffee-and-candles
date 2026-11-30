import { useEffect } from 'react'

/** Pone un título distinto a cada pantalla (historial, pestañas y lectores de pantalla). */
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Coffee & Candles` : 'Coffee & Candles · tu diario de lectura'
  }, [title])
}
