import { useAuth } from '../auth/AuthContext.jsx'
import Antet from '../components/Antet.jsx'

// se completeaza la pasul 8f
export default function PaginaPacient() {
  const { utilizator } = useAuth()
  return (
    <div className="pagina">
      <Antet />
      <main className="continut">
        <h1>Pagina pacient</h1>
        <p>{utilizator.email} (pacient id {utilizator.id})</p>
      </main>
    </div>
  )
}
