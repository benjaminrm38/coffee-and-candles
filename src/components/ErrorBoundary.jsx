import { Component } from 'react'

/** Evita la pantalla en blanco: si una pantalla falla, se muestra un aviso y la cabecera sigue funcionando. */
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Error en la interfaz:', error, info?.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <section className="page page--narrow" role="alert">
        <h1>Algo ha salido mal</h1>
        <p>Ha ocurrido un error inesperado en esta pantalla. Tus datos no se han perdido.</p>
        <p>
          <button type="button" className="button" onClick={() => window.location.reload()}>
            Recargar la página
          </button>
        </p>
      </section>
    )
  }
}
