import { useState } from 'react'
import { hashString } from '../lib/utils.js'

// Paleta [fondo, texto] para las portadas generadas cuando el libro no tiene imagen.
const COVER_COLORS = [
  ['#3A1623', '#E0C58A'],
  ['#1D2A2A', '#D9C28F'],
  ['#2B1B3A', '#E6CFA0'],
  ['#14171F', '#D8B86C'],
  ['#3B2A1A', '#F0DCAE'],
  ['#2A1620', '#E8C9A0'],
]

export default function BookCover({ book, size = 'md' }) {
  const [failed, setFailed] = useState(false)
  const showImage = book.coverUrl && !failed
  const seed = `${book.title}|${book.authors?.[0] ?? ''}`
  const [bg, fg] = COVER_COLORS[hashString(seed) % COVER_COLORS.length]

  return (
    <div className={`cover cover--${size}`} style={showImage ? undefined : { background: bg, color: fg }}>
      {showImage ? (
        <img
          src={book.coverUrl}
          alt={`Portada de ${book.title}`}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="cover__text">
          {book.authors?.[0] && <span className="cover__author">{book.authors[0]}</span>}
          <span className="cover__title">{book.title}</span>
        </div>
      )}
    </div>
  )
}
