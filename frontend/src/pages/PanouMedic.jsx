import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api/client.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Antet from '../components/Antet.jsx'
import { cand, cuVirgula, timpTrecut } from '../format.js'
import { useAbonare } from '../realtime/useAbonare.js'

const TIPURI = { PULS: 'Puls', TENSIUNE: 'Tensiune', TEMPERATURA: 'Temperatura', GLICEMIE: 'Glicemie' }

export default function PanouMedic() {
  const { utilizator } = useAuth()
  const baza = `/api/medici/${utilizator.id}`
  const [alerte, setAlerte] = useState(null)
  const [pacienti, setPacienti] = useState(null)
  const [eroare, setEroare] = useState('')
  const [email, setEmail] = useState('')
  const [eroareAdauga, setEroareAdauga] = useState('')
  const [seTrimite, setSeTrimite] = useState(false)

  // la deschiderea paginii: alertele si pacientii, in paralel
  useEffect(() => {
    Promise.all([apiFetch(`${baza}/alerte`), apiFetch(`${baza}/pacienti`)])
      .then(([a, p]) => {
        setAlerte(a)
        setPacienti(p)
      })
      .catch((e) => setEroare(e.message))
  }, [baza])

  // alerta noua sosita live: o punem prima in tabel (daca nu e deja)
  useAbonare('/user/queue/alerte', (a) =>
    setAlerte((lista) => (lista && !lista.some((x) => x.id === a.id) ? [a, ...lista] : lista)))

  async function marcheazaCitita(id) {
    try {
      await apiFetch(`/api/alerte/${id}/citita`, { metoda: 'PATCH' })
      setAlerte((lista) => lista.filter((a) => a.id !== id))
    } catch (e) {
      setEroare(e.message)
    }
  }

  async function adaugaPacient(e) {
    e.preventDefault()
    setEroareAdauga('')
    setSeTrimite(true)
    try {
      const nou = await apiFetch(`${baza}/pacienti`, { metoda: 'POST', corp: { email } })
      setPacienti((lista) => [...lista, nou])
      setEmail('')
    } catch (err) {
      setEroareAdauga(err.message)
    } finally {
      setSeTrimite(false)
    }
  }

  return (
    <div className="pagina">
      <Antet />
      <main className="continut">
        <h1>Pacientii mei</h1>
        {eroare && <p className="eroare" role="alert">{eroare}</p>}
        {!eroare && (!alerte || !pacienti) && <p className="nota">Se incarca...</p>}

        {alerte && (
          <section className="sectiune">
            <h2 className="titlu-alerte">Alerte necitite ({alerte.length})</h2>
            {alerte.length === 0 ? (
              <p className="nota">Nicio alerta necitita.</p>
            ) : (
              <div className="tabel">
                <table>
                  <thead>
                    <tr>
                      <th>Pacient</th>
                      <th>Tip</th>
                      <th>Valoare</th>
                      <th>Cand</th>
                      <th><span className="ascuns">Actiune</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {alerte.map((a) => (
                      <tr key={a.id}>
                        <td><Link to={`/medic/pacienti/${a.pacientId}`}>{a.pacientNume}</Link></td>
                        <td>{TIPURI[a.tip]}</td>
                        <td className="valoare-alerta">{cuVirgula(a.valoare)}</td>
                        <td className="gri">{cand(a.creatLa)}</td>
                        <td><button type="button" className="mic" onClick={() => marcheazaCitita(a.id)}>Citita</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {pacienti && (
          <section className="sectiune">
            <h2>Pacienti</h2>
            {pacienti.length === 0 ? (
              <p className="nota">Nu urmaresti inca niciun pacient.</p>
            ) : (
              <div className="tabel">
                <table>
                  <thead>
                    <tr>
                      <th>Nume</th>
                      <th>Ultima masuratoare</th>
                      <th>Puls</th>
                      <th>Tensiune</th>
                      <th>Temperatura</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pacienti.map((p) => {
                      const m = p.ultimaMasuratoare
                      return (
                        <tr key={p.id}>
                          <td><Link to={`/medic/pacienti/${p.id}`}>{p.prenume} {p.nume}</Link></td>
                          <td className="gri">{m ? timpTrecut(m.masuratLa) : '—'}</td>
                          <td>{m?.puls != null ? `${m.puls} bpm` : '—'}</td>
                          <td>{m?.tensiuneSistolica != null ? `${m.tensiuneSistolica}/${m.tensiuneDiastolica}` : '—'}</td>
                          <td>{m?.temperatura != null ? `${cuVirgula(m.temperatura)} °C` : '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <form className="adauga" onSubmit={adaugaPacient}>
              <div className="camp">
                <label htmlFor="email-pacient">Adauga pacient (email)</label>
                <input id="email-pacient" type="email" required value={email}
                  onChange={(e) => setEmail(e.target.value)} aria-invalid={eroareAdauga ? 'true' : undefined} />
              </div>
              <button type="submit" disabled={seTrimite}>Adauga</button>
            </form>
            {eroareAdauga && <p className="eroare-camp" role="alert">{eroareAdauga}</p>}
          </section>
        )}
      </main>
    </div>
  )
}
