import { Navigate, Route, Routes } from 'react-router-dom'
import { rutaPentru, useAuth } from './auth/AuthContext.jsx'
import RutaProtejata from './auth/RutaProtejata.jsx'
import Inregistrare from './pages/Inregistrare.jsx'
import Login from './pages/Login.jsx'
import PanouMedic from './pages/PanouMedic.jsx'
import PaginaPacient from './pages/PaginaPacient.jsx'

export default function App() {
  const { utilizator } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/inregistrare" element={<Inregistrare />} />
      <Route path="/medic" element={<RutaProtejata rol="MEDIC"><PanouMedic /></RutaProtejata>} />
      <Route path="/medic/pacienti/:id" element={<RutaProtejata rol="MEDIC"><PaginaPacient /></RutaProtejata>} />
      <Route path="/pacient" element={<RutaProtejata rol="PACIENT"><PaginaPacient /></RutaProtejata>} />
      {/* orice alta adresa: pagina rolului sau login */}
      <Route path="*" element={<Navigate to={rutaPentru(utilizator?.rol)} replace />} />
    </Routes>
  )
}
