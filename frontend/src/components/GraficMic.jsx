// grafic mic SVG (ca pe canvas): o linie pe serie + linia punctata a limitei de alerta.
// serii: liste de puncte { t: timp in ms, v: valoare }; x = timpul in fereastra [start, sfarsit]
const CULORI = ['#10A400', '#176FC1']

export default function GraficMic({ titlu, acum, serii, min, max, limita, start, sfarsit }) {
  const x = (t) => ((t - start) / (sfarsit - start)) * 300
  // valorile in afara scalei se lipesc de margine, nu ies din grafic
  const y = (v) => 100 - ((Math.min(Math.max(v, min), max) - min) / (max - min)) * 100
  const goale = serii.every((s) => s.length === 0)

  return (
    <div className="grafic">
      <div className="grafic-cap">
        <span className="gri">{titlu}</span>
        <span className="grafic-valoare">{acum}</span>
      </div>
      {goale ? (
        <p className="nota grafic-gol">Nicio valoare in ultimele 24 de ore.</p>
      ) : (
        <svg viewBox="0 0 300 100" width="100%" height="100" preserveAspectRatio="none"
          role="img" aria-label={`Grafic ${titlu}, ultimele 24 de ore`}>
          <line x1="0" x2="300" y1={y(limita)} y2={y(limita)} stroke="#DD0000" strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke" />
          {serii.map((s, i) => s.length > 0 && (
            <g key={i} stroke={CULORI[i]} fill={CULORI[i]}>
              <polyline points={s.map((p) => `${x(p.t)},${y(p.v)}`).join(' ')} fill="none" strokeWidth="1.5"
                vectorEffect="non-scaling-stroke" />
              {/* punct pe ultima valoare: se vede si cand seria are o singura masuratoare */}
              <circle cx={x(s.at(-1).t)} cy={y(s.at(-1).v)} r="2.5" />
            </g>
          ))}
        </svg>
      )}
      <span className="ajutor">Linia punctata: limita de alerta</span>
    </div>
  )
}
