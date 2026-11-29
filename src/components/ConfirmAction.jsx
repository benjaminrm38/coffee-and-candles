import { useState } from 'react'

/** Botón que pide confirmación en la propia página (sin ventanas del navegador, que pueden estar bloqueadas). */
export default function ConfirmAction({
  label,
  question = '¿Seguro?',
  confirmLabel = 'Sí, borrar',
  cancelLabel = 'Cancelar',
  onConfirm,
  className = 'link-button link-button--danger',
}) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!asking) {
    return (
      <button type="button" className={className} onClick={() => setAsking(true)}>
        {label}
      </button>
    )
  }

  async function confirm() {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
      setAsking(false)
    }
  }

  return (
    <span className="confirm" role="group" aria-label={question}>
      <span className="confirm__question">{question}</span>
      <button type="button" className="link-button link-button--danger" disabled={busy} onClick={confirm}>
        {confirmLabel}
      </button>
      <button type="button" className="link-button" autoFocus onClick={() => setAsking(false)}>
        {cancelLabel}
      </button>
    </span>
  )
}
