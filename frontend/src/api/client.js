// in dezvoltare: http://localhost:8080 (din .env.development); in Docker: gol, cai relative prin nginx
const BAZA = import.meta.env.VITE_API_URL ?? ''

export const CHEIE_TOKEN = 'token'
export const CHEIE_UTILIZATOR = 'utilizator'

// toate cererile catre backend trec pe aici: adauga tokenul, trimite/citeste JSON, arunca erorile
export async function apiFetch(cale, { metoda = 'GET', corp } = {}) {
  const token = localStorage.getItem(CHEIE_TOKEN)
  const headers = {}
  if (corp !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const raspuns = await fetch(BAZA + cale, {
    method: metoda,
    headers,
    body: corp !== undefined ? JSON.stringify(corp) : undefined,
  })

  // token expirat sau invalid: iesim din cont (la login gresit nu exista token, deci nu intra aici)
  if (raspuns.status === 401 && token) {
    localStorage.removeItem(CHEIE_TOKEN)
    localStorage.removeItem(CHEIE_UTILIZATOR)
    window.location.assign('/login')
  }

  const text = await raspuns.text()
  const date = text ? JSON.parse(text) : null
  if (!raspuns.ok) {
    // ProblemDetail: mesajul serverului e in "detail"
    const eroare = new Error(date?.detail ?? `Eroare ${raspuns.status}`)
    eroare.status = raspuns.status
    throw eroare
  }
  return date
}
