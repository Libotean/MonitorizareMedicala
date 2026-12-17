import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

const GOL = { nume: '', prenume: '', dataNasterii: '', email: '', parola: '' }
// data nasterii nu poate fi in viitor (ca @Past pe server); calculata o data, la incarcarea paginii
const AZI = new Date().toISOString().slice(0, 10)

export default function Inregistrare() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [date, setDate] = useState(GOL)
  const [eroare, setEroare] = useState(null)
  const [emailFolosit, setEmailFolosit] = useState(false)
  const [seTrimite, setSeTrimite] = useState(false)

  function schimba(e) {
    setDate({ ...date, [e.target.name]: e.target.value })
    if (e.target.name === 'email') setEmailFolosit(false)
  }

  async function trimite(e) {
    e.preventDefault()
    setEroare(null)
    setEmailFolosit(false)
    setSeTrimite(true)
    try {
      await register(date)
      navigate('/pacient', { replace: true })
    } catch (err) {
      if (err.status === 409) setEmailFolosit(true)
      else setEroare(err.message)
    } finally {
      setSeTrimite(false)
    }
  }

  return (
    <div className="pagina">
      <header className="antet">
        <span className="logo">MedMonitor</span>
        <Link to="/login">Autentificare</Link>
      </header>
      <main className="centru">
        <form className="formular lat" onSubmit={trimite}>
          <div className="titlu">
            <h1>Cont nou de pacient</h1>
            <p className="nota">Conturile de medic sunt create de administrator.</p>
          </div>
          {eroare && <p className="eroare" role="alert">{eroare}</p>}
          <div className="doua-coloane">
            <div className="camp">
              <label htmlFor="nume">Nume</label>
              <input id="nume" name="nume" type="text" autoComplete="family-name" required maxLength={100}
                     value={date.nume} onChange={schimba} />
            </div>
            <div className="camp">
              <label htmlFor="prenume">Prenume</label>
              <input id="prenume" name="prenume" type="text" autoComplete="given-name" required maxLength={100}
                     value={date.prenume} onChange={schimba} />
            </div>
          </div>
          <div className="camp">
            <label htmlFor="dataNasterii">Data nasterii</label>
            <input id="dataNasterii" name="dataNasterii" type="date" autoComplete="bday" required max={AZI}
                   value={date.dataNasterii} onChange={schimba} />
          </div>
          <div className="camp">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="email" required maxLength={150}
                   aria-invalid={emailFolosit} aria-describedby={emailFolosit ? 'email-eroare' : undefined}
                   value={date.email} onChange={schimba} />
            {emailFolosit && <p id="email-eroare" className="eroare-camp">Exista deja un cont cu acest email.</p>}
          </div>
          <div className="camp">
            <label htmlFor="parola">Parola</label>
            <input id="parola" name="parola" type="password" autoComplete="new-password" required
                   minLength={6} maxLength={72} aria-describedby="parola-ajutor"
                   value={date.parola} onChange={schimba} />
            <p id="parola-ajutor" className="ajutor">Minim 6 caractere.</p>
          </div>
          <button type="submit" className="principal" disabled={seTrimite}>Creeaza contul</button>
          <p className="nota">Ai deja cont? <Link to="/login">Autentifica-te</Link></p>
        </form>
      </main>
    </div>
  )
}
