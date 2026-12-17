import { useAuth } from '../auth/AuthContext.jsx'

// se completeaza la pasul 8e
export default function PanouMedic() {
  const { utilizator, logout } = useAuth()
  return (
    <div className="pagina">
      <header className="antet">
        <span className="logo">MedMonitor</span>
        <button type="button" onClick={logout}>Iesire</button>
      </header>
      <main className="continut">
        <h1>Panou medic</h1>
        <p>{utilizator.email} (medic id {utilizator.id})</p>
      </main>
    </div>
  )
}
