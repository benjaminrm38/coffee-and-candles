export const STATUSES = [
  { value: 'quiero_leer', label: 'Quiero leer' },
  { value: 'leyendo', label: 'Leyendo' },
  { value: 'leido', label: 'Leído' },
]

export const KINDS = [
  { value: 'nota', label: 'Nota', hint: 'Una idea o duda mientras lees' },
  { value: 'cita', label: 'Cita', hint: 'Un fragmento que quieres guardar' },
  { value: 'resena', label: 'Reseña', hint: 'Tu opinión sobre el libro' },
  { value: 'diario', label: 'Diario', hint: 'Cómo ha ido tu sesión de lectura' },
]

export const VISIBILITIES = [
  { value: 'privada', label: 'Solo yo' },
  { value: 'publica', label: 'Pública' },
]

export const statusLabel = (value) => STATUSES.find((s) => s.value === value)?.label ?? value
export const kindLabel = (value) => KINDS.find((k) => k.value === value)?.label ?? value
