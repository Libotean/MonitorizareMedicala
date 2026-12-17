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

  // raspunsul de login/register: { token, rol, id }
  function salveaza(raspuns, email) {
    const u = { email, rol: raspuns.rol, id: raspuns.id }
    localStorage.setItem(CHEIE_TOKEN, raspuns.token)
    localStorage.setItem(CHEIE_UTILIZATOR, JSON.stringify(u))
    setUtilizator(u)
    return u
  }

  async function login(email, parola) {
    const r = await apiFetch('/api/auth/login', { metoda: 'POST', corp: { email, parola } })
    return salveaza(r, email)
  }

  // date = { nume, prenume, dataNasterii, email, parola }; dupa inregistrare pacientul e deja logat
  async function register(date) {
    const r = await apiFetch('/api/auth/register', { metoda: 'POST', corp: date })
    return salveaza(r, date.email)
  }

  function logout() {
    localStorage.removeItem(CHEIE_TOKEN)
    localStorage.removeItem(CHEIE_UTILIZATOR)
    setUtilizator(null)
  }

  return <AuthContext.Provider value={{ utilizator, login, register, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
