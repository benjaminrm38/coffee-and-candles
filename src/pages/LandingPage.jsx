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
        <div className="hero__candle" aria-hidden="true"><span /></div>
        <div className="hero__copy">
          <p className="hero__eyebrow">COFFEE · CANDLES · LITERATURE</p>
          <h1>Un refugio cálido para las historias que te acompañan</h1>
          <p className="hero__lead">
            Entre el aroma del café y la luz de una vela, guarda tus lecturas, escribe lo que despiertan en ti y comparte tus hallazgos con otros lectores. Tu rincón literario, a tu propio ritmo.
          </p>
          <p className="hero__actions">
            <Link className="button button--large" to="/entrar">
              Entrar en mi refugio
            </Link>
            {isDemo && (
              <button type="button" className="button button--large button--ghost" onClick={tryDemo}>
                Explorar la biblioteca
              </button>
            )}
          </p>
        </div>

        <figure className="sample" aria-label="Una página del diario Coffee & Candles">
          <div className="sample__head">
            <span className="sample__ornament" aria-hidden="true">✦</span>
            <strong>Don Quijote de la Mancha</strong>
            <span>Miguel de Cervantes · una lectura junto al fuego</span>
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

      <section className="brand-manifesto" aria-label="La filosofía de Coffee & Candles"><span>✦ &nbsp; UN LUGAR ENTRE PÁGINAS &nbsp; ✦</span><p>Prepara tu café. Enciende una vela. Vuelve a ese mundo que solo existe cuando lees.</p></section>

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
