import { ToggleSwitch } from './ToggleSwitch'

interface MemoryCounterProps {
  currentTime: number
  onReset: () => void
  disabled: boolean
}

// Contador de 4 dígitos no formato MMSS, como o odômetro mecânico do deck.
// Satura em 9959 para nunca estourar as quatro casas.
export function formatCounter(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0000'
  const total = Math.floor(seconds)
  const minutes = Math.min(99, Math.floor(total / 60))
  const secs = minutes === 99 ? 59 : total % 60
  return `${String(minutes).padStart(2, '0')}${String(secs).padStart(2, '0')}`
}

export function MemoryCounter({ currentTime, onReset, disabled }: MemoryCounterProps) {
  const digits = formatCounter(currentTime)

  return (
    <div className="flex flex-col items-start gap-1">
      <span className="text-[7px] tracking-[0.15em] text-gray-600">MEMORY STOP/PLAY</span>
      <div className="flex items-center gap-2">
        <div className="rounded-[2px] border border-gray-500 bg-gradient-to-b from-gray-300 to-gray-400 p-[3px]">
          {/* cada dígito numa "roda" própria, como o odômetro original */}
          <div className="flex gap-px rounded-[1px] bg-[#141414] px-1 py-0.5">
            {digits.split('').map((digit, index) => (
              <span
                key={index}
                className="bg-gradient-to-b from-[#2a2a2a] via-[#141414] to-[#2a2a2a] px-[3px] font-mono text-sm text-orange-400 tabular-nums"
              >
                {digit}
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={onReset}
          className="rounded-[2px] border border-gray-500 bg-gradient-to-b from-gray-100 to-gray-400 px-2 py-1 text-[8px] tracking-wider text-gray-700 shadow disabled:opacity-40 hover:brightness-95 active:translate-y-px"
        >
          RESET
        </button>
        <ToggleSwitch label="" onLabel="ON" offLabel="OFF" />
      </div>
    </div>
  )
}
