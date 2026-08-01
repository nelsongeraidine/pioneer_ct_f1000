import { useState } from 'react'

interface ThreeWaySwitchProps {
  label: string
  // Posições de cima para baixo, como aparecem no PRD (ex: MAIN/OFF/PREF).
  positions: readonly [string, string, string]
}

const LEVER_STYLES = [
  { top: 1 },
  { top: '50%', transform: 'translateY(-50%)' },
  { bottom: 1 },
] as const

// Switch de 3 posições (MENU, TAPE, BIAS no @PRD.md) — puramente
// decorativo: clique cicla a alavanca pelas 3 posições, sem lógica de
// áudio real. Mesma linguagem visual do ToggleSwitch (alavanca numa
// fenda escura), só que numa fenda mais alta para caber a posição do meio.
export function ThreeWaySwitch({ label, positions }: ThreeWaySwitchProps) {
  const [index, setIndex] = useState(1)

  return (
    <div className="flex flex-col items-center gap-1 text-[9px] text-gray-700 select-none">
      <span className="tracking-wide">{label}</span>
      <button
        type="button"
        onClick={() => setIndex((i) => (i + 1) % 3)}
        className="relative h-16 w-4 rounded-[2px] border border-gray-700 bg-gradient-to-b from-[#141414] via-[#242424] to-[#101010] shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)]"
      >
        <span
          className="absolute inset-x-[1px] h-4 rounded-[1px] bg-gradient-to-b from-white via-gray-200 to-gray-400 shadow-[0_1px_2px_rgba(0,0,0,0.7)] transition-all duration-100"
          style={LEVER_STYLES[index]}
        />
      </button>
      <span className="text-[8px] text-gray-600">{positions[index]}</span>
    </div>
  )
}
