import { Client } from '@stomp/stompjs'
import { useEffect, useEffectEvent } from 'react'
import { CHEIE_TOKEN } from '../api/client.js'

// http://localhost:8080 -> ws://localhost:8080/ws ; in Docker: aceeasi gazda ca pagina
function adresaWs() {
  const baza = import.meta.env.VITE_API_URL || window.location.origin
  return baza.replace(/^http/, 'ws') + '/ws'
}

// se conecteaza la deschiderea paginii, se deconecteaza la iesire
export function useAbonare(destinatie, laMesaj) {
  // mereu functia curenta, fara reconectare la fiecare re-render
  const primeste = useEffectEvent(laMesaj)
  useEffect(() => {
    const client = new Client({
      brokerURL: adresaWs(),
      // browserul nu poate pune header pe handshake, deci tokenul merge in CONNECT (il verifica StompAuthInterceptor)
      connectHeaders: { Authorization: `Bearer ${localStorage.getItem(CHEIE_TOKEN)}` },
      reconnectDelay: 5000, // daca pica serverul, reincearca la 5 s
      onConnect: () => client.subscribe(destinatie, (m) => primeste(JSON.parse(m.body))),
    })
    client.activate()
    return () => client.deactivate()
  }, [destinatie])
}
