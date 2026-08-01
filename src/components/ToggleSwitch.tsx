import { useState } from 'react'

interface ToggleSwitchProps {
  label: string
  // Controlado (ex: POWER). Sem essas props, mantém estado próprio — os
  // switches decorativos (PAUSE, LOOP, RAND, MONITOR etc.) ainda respondem
  // ao clique como um controle físico responderia (PRD, controles
  // decorativos), só não afetam áudio real.
  checked?: boolean
  onChange?: (checked: boolean) => void
  onLabel?: string
  offLabel?: string
  size?: 'md' | 'lg'
}

const SIZES = {
  md: { slot: 'h-9 w-3.5', lever: 'h-3.5', text: 'text-[9px]', subtext: 'text-[8px]' },
  lg: { slot: 'h-11 w-4', lever: 'h-4', text: 'text-[9px]', subtext: 'text-[8px]' },
}

// Alavanca cromada correndo dentro de uma fenda escura recessada, como os
// switches do painel real (close-up de referência do usuário) — nada de
// setas desenhadas, o que indica o estado é a posição da alavanca.
export function ToggleSwitch({
  label,
  checked,
  onChange,
  onLabel = 'ON',
  offLabel = 'OFF',
  size = 'md',
}: ToggleSwitchProps) {
  const [internalChecked, setInternalChecked] = useState(false)
  const isChecked = checked ?? internalChecked
  const dims = SIZES[size]

  function toggle() {
    const next = !isChecked
    if (onChange) onChange(next)
    else setInternalChecked(next)
  }

  return (
    <div className={`flex flex-col items-center gap-1 ${dims.text} text-gray-700 select-none`}>
      <span className="tracking-wide">{label}</span>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={isChecked}
        className={`relative ${dims.slot} rounded-[2px] border border-gray-700 bg-gradient-to-b from-[#141414] via-[#242424] to-[#101010] shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)]`}
      >
        <span
          className={`absolute inset-x-[1px] ${dims.lever} rounded-[1px] bg-gradient-to-b from-white via-gray-200 to-gray-400 shadow-[0_1px_2px_rgba(0,0,0,0.7)] transition-all duration-100`}
          style={isChecked ? { top: 1 } : { bottom: 1 }}
        />
      </button>
      <span className={`${dims.subtext} text-gray-600`}>{isChecked ? onLabel : offLabel}</span>
    </div>
  )
}
