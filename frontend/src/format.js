// functii mici de afisare, folosite de mai multe pagini

const doua = (n) => String(n).padStart(2, '0')

// "azi, 09:15" / "ieri, 20:40" / "04.12, 19:30"
export function cand(text) {
  const d = new Date(text)
  const ora = `${doua(d.getHours())}:${doua(d.getMinutes())}`
  const azi = new Date()
  const ieri = new Date()
  ieri.setDate(azi.getDate() - 1)
  if (d.toDateString() === azi.toDateString()) return `azi, ${ora}`
  if (d.toDateString() === ieri.toDateString()) return `ieri, ${ora}`
  return `${doua(d.getDate())}.${doua(d.getMonth() + 1)}, ${ora}`
}

// "acum 4 s" / "acum 5 min" / "acum 3 ore" / "acum 2 zile"
export function timpTrecut(text) {
  const secunde = Math.max(0, Math.round((Date.now() - new Date(text)) / 1000))
  if (secunde < 60) return `acum ${secunde} s`
  if (secunde < 3600) return `acum ${Math.floor(secunde / 60)} min`
  if (secunde < 86400) return `acum ${Math.floor(secunde / 3600)} ore`
  return `acum ${Math.floor(secunde / 86400)} zile`
}

// 36.7 -> "36,7"
export const cuVirgula = (n) => String(n).replace('.', ',')

// "06.12.2026 09:15"
export function dataOra(text) {
  const d = new Date(text)
  return `${doua(d.getDate())}.${doua(d.getMonth() + 1)}.${d.getFullYear()} ${doua(d.getHours())}:${doua(d.getMinutes())}`
}
