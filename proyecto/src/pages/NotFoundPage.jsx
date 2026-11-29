import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle.js'

export default function NotFoundPage() {
  usePageTitle('Página no encontrada')
  return (
    <section className="page page--narrow">
      <h1>Esta página no existe</h1>
      <p>Puede que el enlace esté mal escrito o que el contenido ya no esté disponible.</p>
      <p>
        <Link className="button" to="/">
          Volver al inicio
        </Link>
      </p>
    </section>
  )
}
