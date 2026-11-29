// Traduce los errores de Supabase Auth (en inglés) a mensajes claros en castellano.
const RULES = [
  [/invalid login credentials/i, 'Correo o contraseña incorrectos.'],
  [
    /email not confirmed/i,
    'Todavía no has confirmado tu correo. Busca el enlace en tu bandeja de entrada (y en spam).',
  ],
  [
    /user already registered|already been registered/i,
    'Ya existe una cuenta con ese correo. Prueba a entrar.',
  ],
  [
    /password should be at least|weak password/i,
    'La contraseña es demasiado corta o débil. Usa al menos 8 caracteres.',
  ],
  [
    /should be different from the old password|same as the old/i,
    'La nueva contraseña debe ser distinta de la anterior.',
  ],
  [
    /rate limit|too many requests|security purposes/i,
    'Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.',
  ],
  [/unable to validate email|invalid email/i, 'Ese correo no parece válido.'],
  [/signups? not allowed|signup is disabled/i, 'El registro de cuentas nuevas está desactivado.'],
  [
    /failed to fetch|networkerror|load failed/i,
    'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.',
  ],
]

export function translateAuthError(message) {
  const text = String(message ?? '')
  const rule = RULES.find(([pattern]) => pattern.test(text))
  return rule ? rule[1] : text || 'Ha ocurrido un error inesperado.'
}
