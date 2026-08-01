interface IndicatorLightProps {
  label: string
  color: 'red' | 'green'
  lit: boolean
}

const COLORS = {
  red: { on: '#ff3b30', bright: '#ff8a80', off: '#5a1a15' },
  green: { on: '#34d058', bright: '#96f7a8', off: '#17482a' },
}

// Lâmpada redonda embutida no painel, com anel escuro em volta e brilho
// real quando acesa — proporção do close-up de referência do usuário.
export function IndicatorLight({ label, color, lit }: IndicatorLightProps) {
  const { on, bright, off } = COLORS[color]
  return (
    <div className="flex flex-col items-center gap-0.5 text-[7px] leading-tight text-gray-700">
      <span className="block rounded-full bg-gradient-to-br from-gray-500 to-gray-700 p-[1.5px] shadow-inner">
        <span
          className="block h-3 w-3 rounded-full"
          style={{
            background: lit
              ? `radial-gradient(circle at 35% 30%, ${bright}, ${on} 65%)`
              : `radial-gradient(circle at 35% 30%, ${off}, #1a1a1a 80%)`,
            boxShadow: lit ? `0 0 6px 2px ${on}` : 'inset 0 1px 2px rgba(0,0,0,0.8)',
          }}
        />
      </span>
      <span className="text-center tracking-wide">{label}</span>
    </div>
  )
}
