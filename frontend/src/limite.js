// aceleasi praguri ca in MasuratoareService.alerte() din backend: daca le schimbi acolo, schimba-le si aici
const IN_AFARA = {
  puls: (v) => v < 60 || v > 100,
  tensiuneSistolica: (v) => v >= 140 || v < 90,
  tensiuneDiastolica: (v) => v >= 90,
  temperatura: (v) => v >= 38 || v < 35,
  glicemie: (v) => v < 70 || v > 180,
}

// true daca valoarea exista si e in afara limitelor
export const inAfara = (cheie, v) => v != null && IN_AFARA[cheie](v)
