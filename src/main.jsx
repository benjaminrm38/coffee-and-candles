import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import './styles/index.css'

const future = { v7_startTransition: true, v7_relativeSplatPath: true }

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter future={future}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
