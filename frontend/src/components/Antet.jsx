import { useAuth } from '../auth/AuthContext.jsx'

// antetul paginilor cu cont (ca un @include('partials.header') in Blade)
export default function Antet() {
  const { utilizator, logout } = useAuth()
  return (
    <header className="antet">
      <span className="logo">MedMonitor</span>
      <div className="antet-dreapta">
        <span className="gri">{utilizator.email}</span>
        <button type="button" onClick={logout}>Iesire</button>
      </div>
    </header>
  )
}
