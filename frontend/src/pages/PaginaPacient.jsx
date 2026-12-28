import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiFetch } from '../api/client.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Antet from '../components/Antet.jsx'
import GraficMic from '../components/GraficMic.jsx'
import { cuVirgula, dataOra, timpTrecut } from '../format.js'
import { inAfara } from '../limite.js'

const ZI = 24 * 60 * 60 * 1000

// cheile sunt chiar campurile din MasuratoareRequest; min/max la fel ca validarea din backend
const CAMPURI = [
  { cheie: 'puls', eticheta: 'Puls (bpm)', min: 20, max: 250 },
  { cheie: 'tensiuneSistolica', eticheta: 'Sistolica', min: 50, max: 300 },
  { cheie: 'tensiuneDiastolica', eticheta: 'Diastolica', min: 30, max: 200 },
  { cheie: 'temperatura', eticheta: 'Temperatura (°C)', min: 30, max: 45, step: 0.1 },
  { cheie: 'glicemie', eticheta: 'Glicemie (mg/dL)', min: 20, max: 800 },
]
const GOL = Object.fromEntries(CAMPURI.map((c) => [c.cheie, '']))

// o celula de istoric: ingrosata si cu "!" daca e in afara limitelor
function Celula({ text, rau }) {
  return <td className={rau ? 'rau' : undefined}>{text}{rau && ' !'}</td>
}

// pacientul isi vede datele pe /pacient; medicul, pe /medic/pacienti/:id (fara formular)
export default function PaginaPacient() {
  const { utilizator } = useAuth()
  const { id } = useParams()
  const eMedic = utilizator.rol === 'MEDIC'
  const baza = `/api/pacienti/${id ?? utilizator.id}`
  const [pacient, setPacient] = useState(null)
  const [masuratori, setMasuratori] = useState(null)
  const [incarcatLa, setIncarcatLa] = useState(0)
  const [eroare, setEroare] = useState('')
  const [valori, setValori] = useState(GOL)
  const [eroareForm, setEroareForm] = useState('')
  const [salvat, setSalvat] = useState(false)
  const [seTrimite, setSeTrimite] = useState(false)

  // datele pacientului + istoricul (cel mai nou primul)
  const incarca = useCallback(() =>
    Promise.all([apiFetch(baza), apiFetch(`${baza}/masuratori`)]).then(([p, m]) => {
      setPacient(p)
      setMasuratori(m)
      setIncarcatLa(Date.now())
    }), [baza])

  useEffect(() => {
    incarca().catch((e) => setEroare(e.message))
  }, [incarca])

  async function salveaza(e) {
    e.preventDefault()
    setEroareForm('')
    setSalvat(false)
    // campurile goale pleaca drept null
    const corp = Object.fromEntries(Object.entries(valori).map(([k, v]) => [k, v === '' ? null : Number(v)]))
    if (Object.values(corp).every((v) => v === null)) {
      setEroareForm('Completeaza cel putin un camp.')
      return
    }
    setSeTrimite(true)
    try {
      await apiFetch(`${baza}/masuratori`, { metoda: 'POST', corp })
      setValori(GOL)
      setSalvat(true)
      await incarca()
    } catch (err) {
      setEroareForm(err.message)
    } finally {
      setSeTrimite(false)
    }
  }

  const inapoi = eMedic && <Link to="/medic">Inapoi la pacienti</Link>

  if (eroare || !pacient || !masuratori) {
    return (
      <div className="pagina">
        <Antet />
        <main className="continut">
          {inapoi}
          {eroare ? <p className="eroare" role="alert">{eroare}</p> : <p className="nota">Se incarca...</p>}
        </main>
      </div>
    )
  }

  // graficele: doar ultimele 24 de ore, in ordine cronologica
  const start = incarcatLa - ZI
  const recente = masuratori
    .map((m) => ({ ...m, t: new Date(m.masuratLa).getTime() }))
    .filter((m) => m.t >= start)
    .reverse()
  const serie = (cheie) => recente.filter((m) => m[cheie] != null).map((m) => ({ t: m.t, v: m[cheie] }))
  // ultima valoare cunoscuta a fiecarui camp (poate fi mai veche de 24 de ore)
  const ultima = (cheie) => masuratori.find((m) => m[cheie] != null)?.[cheie]
  const sis = ultima('tensiuneSistolica')
  const dia = ultima('tensiuneDiastolica')
  const temp = ultima('temperatura')

  return (
    <div className="pagina">
      <Antet />
      <main className="continut stiva-mare">
        <div>
          {inapoi}
          <h1 className="fara-margine">{pacient.prenume} {pacient.nume}</h1>
          <p className="nota">
            {masuratori.length > 0 ? `Ultima valoare ${timpTrecut(masuratori[0].masuratLa)}` : 'Nicio masuratoare inca.'}
          </p>
        </div>

        <section className="stiva">
          <h2>Ultimele 24 de ore</h2>
          <div className="grafice">
            <GraficMic titlu="Puls (bpm)" acum={ultima('puls') ?? '—'} serii={[serie('puls')]}
              min={40} max={140} limita={100} start={start} sfarsit={incarcatLa} />
            <GraficMic titlu="Tensiune (mmHg)" acum={sis != null || dia != null ? `${sis ?? '-'}/${dia ?? '-'}` : '—'}
              serii={[serie('tensiuneSistolica'), serie('tensiuneDiastolica')]}
              min={50} max={180} limita={140} start={start} sfarsit={incarcatLa} />
            <GraficMic titlu="Temperatura (°C)" acum={temp != null ? cuVirgula(temp) : '—'} serii={[serie('temperatura')]}
              min={35} max={40} limita={38} start={start} sfarsit={incarcatLa} />
          </div>
        </section>

        {!eMedic && <section>
          <form className="stiva" onSubmit={salveaza}>
            <div>
              <h2>Adauga manual</h2>
              <p className="nota">Pentru valori masurate acasa. Completeaza cel putin un camp.</p>
            </div>
            <div className="campuri">
              {CAMPURI.map((c) => (
                <div className="camp" key={c.cheie}>
                  <label htmlFor={c.cheie}>{c.eticheta}</label>
                  <input id={c.cheie} type="number" inputMode={c.step ? 'decimal' : 'numeric'}
                    min={c.min} max={c.max} step={c.step ?? 1} value={valori[c.cheie]}
                    onChange={(e) => setValori({ ...valori, [c.cheie]: e.target.value })} />
                </div>
              ))}
            </div>
            {eroareForm && <p className="eroare" role="alert">{eroareForm}</p>}
            {salvat && <p className="nota" role="status">Masuratoarea a fost salvata.</p>}
            <button type="submit" className="principal stanga" disabled={seTrimite}>Salveaza</button>
          </form>
        </section>}

        <section className="stiva">
          <h2>Istoric</h2>
          {masuratori.length === 0 ? (
            <p className="nota">Nicio masuratoare inca.</p>
          ) : (
            <>
              {/* shortcut: tot istoricul intr-un singur tabel, fara paginare; cand devine lung, paginare in backend */}
              <div className="tabel">
                <table>
                  <thead>
                    <tr><th>Data</th><th>Puls</th><th>Tensiune</th><th>Temperatura</th><th>Glicemie</th></tr>
                  </thead>
                  <tbody>
                    {masuratori.map((m) => {
                      const areTensiune = m.tensiuneSistolica != null || m.tensiuneDiastolica != null
                      return (
                        <tr key={m.id}>
                          <td>{dataOra(m.masuratLa)}</td>
                          <Celula text={m.puls ?? '—'} rau={inAfara('puls', m.puls)} />
                          <Celula text={areTensiune ? `${m.tensiuneSistolica ?? '-'}/${m.tensiuneDiastolica ?? '-'}` : '—'}
                            rau={inAfara('tensiuneSistolica', m.tensiuneSistolica) || inAfara('tensiuneDiastolica', m.tensiuneDiastolica)} />
                          <Celula text={m.temperatura != null ? cuVirgula(m.temperatura) : '—'} rau={inAfara('temperatura', m.temperatura)} />
                          <Celula text={m.glicemie ?? '—'} rau={inAfara('glicemie', m.glicemie)} />
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <p className="ajutor">Valorile ingrosate cu ! sunt in afara limitelor.</p>
            </>
          )}
        </section>
      </main>
    </div>
  )
}
