import { useState } from 'react'
import { hashString } from '../lib/utils.js'

// Paleta [fondo, texto] para las portadas generadas cuando el libro no tiene imagen.
const COVER_COLORS = [
  ['#14213D', '#FFE27A'],
  ['#3B2F63', '#F6C1D6'],
  ['#1F4E5F', '#E9F2B3'],
  ['#5B2A3C', '#FFD9C2'],
  ['#2D3B2F', '#DCE9C8'],
  ['#4A3B1F', '#F3E2B3'],
  ['#2B3A67', '#D6E4FF'],
  ['#4C2A5E', '#FFE3A3'],
]

export default function BookCover({ book, size = 'md' }) {
  const [failed, setFailed] = useState(false)
  const showImage = book.coverUrl && !failed
  const seed = `${book.title}|${book.authors?.[0] ?? ''}`
  const [bg, fg] = COVER_COLORS[hashString(seed) % COVER_COLORS.length]

  return (
    <div className={`cover cover--${size}`} style={showImage ? undefined : { background: bg, color: fg }}>
      {showImage ? (
        <img src={book.coverUrl} alt={`Portada de ${book.title}`} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <div className="cover__text">
          {book.authors?.[0] && <span className="cover__author">{book.authors[0]}</span>}
          <span className="cover__title">{book.title}</span>
        </div>
      )}
    </div>
  )
}
