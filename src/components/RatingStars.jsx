export default function RatingStars({ value, onChange, label = 'Valoración' }) {
  // Solo lectura: un único elemento con texto accesible (así puede ir dentro de un enlace).
  if (!onChange) {
    if (!value) return null
    return (
      <span className="rating" role="img" aria-label={`${label}: ${value} de 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} aria-hidden="true" className={`rating__star${n <= value ? ' is-on' : ''}`}>
            ★
          </span>
        ))}
      </span>
    )
  }

  return (
    <div className="rating" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} de 5`}
          className={`rating__star${value && n <= value ? ' is-on' : ''}`}
          onClick={() => onChange(value === n ? null : n)}
        >
          ★
        </button>
      ))}
    </div>
  )
}
