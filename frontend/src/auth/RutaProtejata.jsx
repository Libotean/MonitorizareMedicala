import { Navigate } from 'react-router-dom'
import { rutaPentru, useAuth } from './AuthContext.jsx'

// doar confort in interfata: accesul real il verifica serverul
export default function RutaProtejata({ rol, children }) {
  const { utilizator } = useAuth()
  if (!utilizator) return <Navigate to="/login" replace />
  if (utilizator.rol !== rol) return <Navigate to={rutaPentru(utilizator.rol)} replace />
  return children
}
