import usePageTitle from '../hooks/usePageTitle.js'

const DISCORD_INVITE_URL = 'https://discord.gg/FUvp22Nw4s'

export default function CommunityPage() {
  usePageTitle('Comunidad · Coffee & Candles')
  return (
    <section className="page page--narrow">
      <header className="page-heading">
        <p className="eyebrow">COFFEE & CANDLES · COMUNIDAD</p>
        <h1>Únete a nuestro Discord</h1>
        <p>
          Un pequeño refugio para amantes de los libros y las buenas conversaciones. Compartimos lecturas,
          descubrimos historias nuevas y debatimos sobre nuestros libros favoritos.
        </p>
      </header>

      <p>
        <a className="button" href={DISCORD_INVITE_URL} target="_blank" rel="noopener noreferrer">
          Entrar al servidor de Discord
        </a>
      </p>

      <p className="status-line">
        Se abrirá en una pestaña nueva. Si ya tienes Discord instalado, te pedirá confirmar la invitación.
      </p>
    </section>
  )
}
