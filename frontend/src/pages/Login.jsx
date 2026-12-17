import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { rutaPentru, useAuth } from '../auth/AuthContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [parola, setParola] = useState('')
  const [eroare, setEroare] = useState(null)
  const [seTrimite, setSeTrimite] = useState(false)

  async function trimite(e) {
    e.preventDefault()
    setEroare(null)
    setSeTrimite(true)
    try {
      const u = await login(email, parola)
      navigate(rutaPentru(u.rol), { replace: true })
    } catch (err) {
      setEroare(err.message)
    } finally {
      setSeTrimite(false)
    }
  }

  return (
    <div className="pagina">
      <header className="antet">
        <span className="logo">MedMonitor</span>
        <Link to="/inregistrare">Cont nou</Link>
      </header>
      <main className="centru">
        <form className="formular" onSubmit={trimite}>
          <h1>Autentificare</h1>
          {eroare && <p className="eroare" role="alert">{eroare}</p>}
          <div className="camp">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="username" required
                   value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="camp">
            <label htmlFor="parola">Parola</label>
            <input id="parola" type="password" autoComplete="current-password" required
                   value={parola} onChange={(e) => setParola(e.target.value)} />
          </div>
          <button type="submit" className="principal" disabled={seTrimite}>Intra in cont</button>
          <p className="nota">Pacient nou? <Link to="/inregistrare">Creeaza un cont</Link></p>
        </form>
      </main>
    </div>
  )
}
