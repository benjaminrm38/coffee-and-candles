import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { isStaticDemo } from './lib/env.js'
import './styles/index.css'

const future = { v7_startTransition: true, v7_relativeSplatPath: true }
// En la demostración autocontenida (publicada dentro de otra página) la navegación vive en memoria.
const Router = isStaticDemo ? MemoryRouter : BrowserRouter

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router future={future}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Router>
  </StrictMode>,
)
