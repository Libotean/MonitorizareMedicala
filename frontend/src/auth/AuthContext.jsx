import { createContext, useContext, useState } from 'react'
import { apiFetch, CHEIE_TOKEN, CHEIE_UTILIZATOR } from '../api/client.js'

const AuthContext = createContext(null)

function citesteUtilizator() {
  const salvat = localStorage.getItem(CHEIE_UTILIZATOR)
  return salvat ? JSON.parse(salvat) : null
}

// pagina de start a fiecarui rol
export function rutaPentru(rol) {
  if (rol === 'MEDIC') return '/medic'
  if (rol === 'PACIENT') return '/pacient'
  return '/login'
}

export function AuthProvider({ children }) {
  // la refresh, utilizatorul se citeste din localStorage
  const [utilizator, setUtilizator] = useState(citesteUtilizator)

  async function login(email, parola) {
    const r = await apiFetch('/api/auth/login', { metoda: 'POST', corp: { email, parola } })
    const u = { email, rol: r.rol, id: r.id }
    localStorage.setItem(CHEIE_TOKEN, r.token)
    localStorage.setItem(CHEIE_UTILIZATOR, JSON.stringify(u))
    setUtilizator(u)
    return u
  }

  function logout() {
    localStorage.removeItem(CHEIE_TOKEN)
    localStorage.removeItem(CHEIE_UTILIZATOR)
    setUtilizator(null)
  }

  return <AuthContext.Provider value={{ utilizator, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
