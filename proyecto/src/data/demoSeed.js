// Datos de ejemplo para el modo demo. Las citas son de obras de dominio público;
// el resto está escrito con palabras propias para no reproducir textos con derechos.
export const DEMO_BOOKS = [
  {
    title: 'Don Quijote de la Mancha',
    authors: ['Miguel de Cervantes'],
    year: 1605,
    status: 'leyendo',
    entries: [
      {
        kind: 'cita',
        page: 1,
        visibility: 'publica',
        body: 'En un lugar de la Mancha, de cuyo nombre no quiero acordarme',
      },
      {
        kind: 'nota',
        page: 40,
        visibility: 'privada',
        body: 'Sancho funciona como ancla: baja a Don Quijote a la tierra sin quitarle la ilusión. De ahí sale casi todo el humor.',
      },
      {
        kind: 'diario',
        visibility: 'privada',
        body: 'Media hora en el tren. Me cuesta el castellano antiguo al principio, pero a la tercera página ya no lo noto.',
      },
    ],
  },
  {
    title: 'Frankenstein',
    authors: ['Mary Shelley'],
    year: 1818,
    status: 'leido',
    rating: 4,
    entries: [
      {
        kind: 'resena',
        visibility: 'publica',
        body: 'Esperaba una novela de monstruos y me encontré una historia sobre la responsabilidad. El científico es el verdadero problema; la criatura solo quiere que alguien le conteste.',
      },
    ],
  },
  {
    title: 'Cien años de soledad',
    authors: ['Gabriel García Márquez'],
    year: 1967,
    status: 'quiero_leer',
    entries: [],
  },
]
