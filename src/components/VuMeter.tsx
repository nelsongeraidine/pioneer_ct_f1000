interface VuMeterProps {
  level: number // 0 a 1 (RMS do canal)
}

// Pivô bem abaixo da face (fora do viewBox) com raio grande: é o que
// deixa o arco raso e largo, atravessando o mostrador de ponta a ponta a
// partir da esquerda, como no VU real. Com pivô perto da base o arco
// ficaria espremido no centro.
const MIN_ANGLE = -38
const MAX_ANGLE = 38
const PIVOT_X = 100
const PIVOT_Y = 147
const TICK_INNER = 112
const TICK_OUTER = 122
const LABEL_RADIUS = 131

// Posição de cada marca ao longo do arco (0 a 1). A escala de um VU real
// não é linear: comprime o grave (-40 a -20) e abre o trecho útil
// (-10 a +5), que é onde o ponteiro trabalha.
const TICKS: { db: number; pos: number; label?: string }[] = [
  { db: -40, pos: 0.0, label: '-40' },
  { db: -30, pos: 0.09 },
  { db: -20, pos: 0.2, label: '-20' },
  { db: -10, pos: 0.42, label: '-10' },
  { db: -7, pos: 0.52 },
  { db: -5, pos: 0.6, label: '-5' },
  { db: -3, pos: 0.69 },
  { db: -2, pos: 0.74 },
  { db: -1, pos: 0.79 },
  { db: 0, pos: 0.84, label: '0' },
  { db: 1, pos: 0.89 },
  { db: 2, pos: 0.93 },
  { db: 3, pos: 0.97, label: '+3' },
  { db: 5, pos: 1.0 },
]

const ZERO_POS = 0.84

function angleForPos(pos: number): number {
  return MIN_ANGLE + pos * (MAX_ANGLE - MIN_ANGLE)
}

function polar(pos: number, radius: number): [number, number] {
  const rad = angleForPos(pos) * (Math.PI / 180)
  return [PIVOT_X + Math.sin(rad) * radius, PIVOT_Y - Math.cos(rad) * radius]
}

// Converte a amplitude RMS em posição no arco, passando pelo valor em dB
// e interpolando na mesma curva usada para desenhar as marcas.
function levelToPos(level: number): number {
  if (level <= 0) return 0
  const db = 20 * Math.log10(level)
  if (db <= TICKS[0].db) return 0
  const last = TICKS[TICKS.length - 1]
  if (db >= last.db) return 1
  for (let i = 0; i < TICKS.length - 1; i++) {
    const a = TICKS[i]
    const b = TICKS[i + 1]
    if (db >= a.db && db <= b.db) {
      const t = (db - a.db) / (b.db - a.db)
      return a.pos + t * (b.pos - a.pos)
    }
  }
  return 0
}

export function VuMeter({ level }: VuMeterProps) {
  const needleAngle = angleForPos(levelToPos(level))
  const [redStartX, redStartY] = polar(ZERO_POS, TICK_OUTER + 4)
  const [redEndX, redEndY] = polar(1, TICK_OUTER + 4)

  return (
    // aro de alumínio escovado em volta do mostrador, como no deck real
    <div className="rounded-[4px] border border-gray-400 bg-gradient-to-b from-gray-100 via-gray-300 to-gray-400 p-2 shadow-[0_1px_3px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.9)]">
      <svg viewBox="0 0 200 100" className="h-full w-auto" role="img" aria-label="VU meter">
        <rect x="0" y="0" width="200" height="100" rx="2" fill="url(#vuFace)" />

        {TICKS.map(({ db, pos, label }) => {
          const [x1, y1] = polar(pos, TICK_INNER)
          const [x2, y2] = polar(pos, TICK_OUTER)
          const [tx, ty] = polar(pos, LABEL_RADIUS)
          const isRed = db > 0
          return (
            <g key={db}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isRed ? '#b02818' : '#2a2a2a'}
                strokeWidth={db === 0 ? 1.6 : 1}
              />
              {label && (
                <text
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="7"
                  fill={isRed ? '#b02818' : '#2a2a2a'}
                >
                  {label}
                </text>
              )}
            </g>
          )
        })}

        {/* arco vermelho de sobrecarga, do 0 dB até o fim da escala */}
        <path
          d={`M ${redStartX} ${redStartY} A ${TICK_OUTER + 3} ${TICK_OUTER + 3} 0 0 1 ${redEndX} ${redEndY}`}
          fill="none"
          stroke="#b02818"
          strokeWidth="2"
        />

        {/* o ponteiro nasce no pivô fora do viewBox e é cortado pela borda
            inferior da face, como no medidor real */}
        <g transform={`rotate(${needleAngle} ${PIVOT_X} ${PIVOT_Y})`}>
          <line
            x1={PIVOT_X}
            y1={PIVOT_Y}
            x2={PIVOT_X}
            y2={PIVOT_Y - TICK_INNER - 4}
            stroke="#1a1a1a"
            strokeWidth="1.2"
          />
        </g>

        <text x={PIVOT_X} y="76" textAnchor="middle" fontSize="9" fill="#2a2a2a">
          dB
        </text>
        <text x={PIVOT_X} y="95" textAnchor="middle" fontSize="5" fill="#6a5a3a" letterSpacing="0.5">
          PIONEER ELECTRONIC CORP.
        </text>

        <defs>
          <linearGradient id="vuFace" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f6ecc9" />
            <stop offset="55%" stopColor="#f0e0ae" />
            <stop offset="100%" stopColor="#e2c987" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}
