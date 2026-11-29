import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { isDemo, store } from '../data/index.js'
import usePageTitle from '../hooks/usePageTitle.js'

export default function LandingPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  usePageTitle()

  async function tryDemo() {
    // Primero se crean los libros y después se inicia sesión: al entrar, la biblioteca ya los encuentra.
    await store.seedDemo()
    await signIn('lector@ejemplo.com')
    navigate('/biblioteca')
  }

  return (
    <>
      <section className="hero">
        <div className="hero__copy">
          <p className="hero__eyebrow">A LITERARY SANCTUARY</p>
          <h1>COFFEE <span>&</span> CANDLES</h1>
          <p className="hero__tagline">Libros, café y pequeñas ceremonias.</p>
          <p className="hero__lead">
            COFFEE & CANDLES es un diario de lectura. Anota ideas, guarda citas y escribe reseñas de cada libro. Todo es
            privado hasta que tú decides publicarlo.
          </p>
          <p className="hero__actions">
            <Link className="button button--large" to="/entrar">
              Empezar mi diario
            </Link>
            {isDemo && (
              <button type="button" className="button button--large button--ghost" onClick={tryDemo}>
                Probar con libros de ejemplo
              </button>
            )}
          </p>
        </div>

        <figure className="sample" aria-label="Ejemplo de una página de COFFEE & CANDLES">
          <div className="sample__head">
            <strong>Don Quijote de la Mancha</strong>
            <span>Miguel de Cervantes</span>
          </div>
          <div className="entry">
            <div className="entry__margin">
              <span className="entry__kind">Cita</span>
              <span className="entry__page">p. 1</span>
            </div>
            <div className="entry__main">
              <blockquote className="entry__body entry__body--quote">
                <mark>En un lugar de la Mancha, de cuyo nombre no quiero acordarme</mark>
              </blockquote>
            </div>
          </div>
          <div className="entry">
            <div className="entry__margin">
              <span className="entry__kind">Nota</span>
              <span className="entry__page">p. 40</span>
            </div>
            <div className="entry__main">
              <p className="entry__body">
                Sancho baja a Don Quijote a la tierra sin quitarle la ilusión. De ahí sale casi todo el humor.
              </p>
              <p className="entry__footer">
                <span className="pill">Solo yo</span>
              </p>
            </div>
          </div>
        </figure>
      </section>

      <section className="features" aria-label="Qué puedes hacer">
        <div>
          <h2>Cuatro tipos de entrada</h2>
          <p>Notas mientras lees, citas con su página, reseñas al terminar y un diario para tus sesiones.</p>
        </div>
        <div>
          <h2>Privado por defecto</h2>
          <p>Cada entrada nace en modo «Solo yo». Publicas únicamente lo que quieres que otros lean.</p>
        </div>
        <div>
          <h2>Tu perfil público</h2>
          <p>Tus reseñas y citas públicas viven en una página tuya que puedes compartir con un enlace.</p>
        </div>
        <div>
          <h2>Tus datos son tuyos</h2>
          <p>Descarga tu diario completo en Markdown cuando quieras. Sin ataduras.</p>
        </div>
      </section>
    </>
  )
}
