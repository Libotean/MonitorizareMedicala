import { useAuth } from '../auth/AuthContext.jsx'

// se completeaza la pasul 8f
export default function PaginaPacient() {
  const { utilizator, logout } = useAuth()
  return (
    <div className="pagina">
      <header className="antet">
        <span className="logo">MedMonitor</span>
        <button type="button" onClick={logout}>Iesire</button>
      </header>
      <main className="continut">
        <h1>Pagina pacient</h1>
        <p>{utilizator.email} (pacient id {utilizator.id})</p>
      </main>
    </div>
  )
}
