import usePageTitle from '../hooks/usePageTitle.js'

const DISCORD_INVITE_URL = 'https://discord.gg/FUvp22Nw4s'

const HIGHLIGHTS = [
  'Conversaciones sobre libros.',
  'Lecturas conjuntas y clubes de lectura.',
  'Recomendaciones literarias.',
  'Nuevas amistades y mucho fangirleo.',
  'Un espacio seguro para compartir tu pasión.',
]

export default function CommunityPage() {
  usePageTitle('Comunidad · Coffee & Candles')
  return (
    <section className="page page--narrow community-welcome">
      <p aria-hidden="true">╭────────────── ⋆｡°✩</p>
      <h1>✦ Bienvenida brujita o brujito</h1>
      <p className="eyebrow">☕ WELCOME TO COFFEE &amp; CANDLES 📚</p>
      <p>Un pequeño rincón para quienes encuentran refugio entre páginas, historias y una buena taza de café.</p>
      <p>
        Aquí podrás compartir tus lecturas, descubrir nuevos libros, hablar de personajes, recomendar historias y
        conocer a otros amantes de la literatura.
      </p>
      <h2>🕯️ ¿Qué encontrarás aquí?</h2>
      <ul className="community-welcome__list" style={{ listStyle: 'none', paddingLeft: 0 }}>
        {HIGHLIGHTS.map((item) => (
          <li key={item}>✧ {item}</li>
        ))}
      </ul>
      <p>♡ Ponte cómodo, prepara tu bebida favorita y disfruta de la compañía.</p>
      <p>
        <em>Every book has a story, and so do you.</em>
      </p>
      <p aria-hidden="true">╰────────────── ⋆｡°✩</p>
      <p>
        <a className="button" href={DISCORD_INVITE_URL} target="_blank" rel="noopener noreferrer">
          Entrar al servidor de Discord
        </a>
      </p>
      <p className="status-line">Se abrirá en una pestaña nueva.</p>
    </section>
  )
}
