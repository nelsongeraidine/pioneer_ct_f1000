import { useCallback, useEffect, useRef } from 'react'

interface TransportButtonsProps {
  disabled: boolean
  onPrevTrack: () => void
  onNextTrack: () => void
  onSeek: (deltaSeconds: number) => void
  onStop: () => void
  onPlay: () => void
}

// Tempo até o clique virar "segurar", e o passo do avanço rápido.
const HOLD_DELAY_MS = 320
const SCRUB_INTERVAL_MS = 120
const SCRUB_STEP_SECONDS = 3

// Distingue clique curto (pular faixa) de botão mantido apertado (avanço
// ou retrocesso rápido dentro da faixa), como no deck real.
function useHoldOrClick(onClick: () => void, onHoldTick: () => void, disabled: boolean) {
  const holdTimer = useRef<number | null>(null)
  const scrubTimer = useRef<number | null>(null)
  const didScrub = useRef(false)

  const clearTimers = useCallback(() => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current)
    if (scrubTimer.current !== null) window.clearInterval(scrubTimer.current)
    holdTimer.current = null
    scrubTimer.current = null
  }, [])

  // Timers pendentes viram vazamento se o componente sair antes do release.
  useEffect(() => clearTimers, [clearTimers])

  const handlePointerDown = useCallback(() => {
    if (disabled) return
    didScrub.current = false
    holdTimer.current = window.setTimeout(() => {
      didScrub.current = true
      onHoldTick()
      scrubTimer.current = window.setInterval(onHoldTick, SCRUB_INTERVAL_MS)
    }, HOLD_DELAY_MS)
  }, [disabled, onHoldTick])

  const handleRelease = useCallback(
    (fired: boolean) => {
      if (disabled) return
      const scrubbed = didScrub.current
      clearTimers()
      // Só conta como clique se soltou dentro do botão e nunca chegou a
      // acelerar — assim arrastar para fora cancela sem pular faixa.
      if (fired && !scrubbed) onClick()
    },
    [disabled, onClick, clearTimers],
  )

  return {
    onPointerDown: handlePointerDown,
    onPointerUp: () => handleRelease(true),
    onPointerLeave: () => handleRelease(false),
    onPointerCancel: () => handleRelease(false),
  }
}

const buttonClass =
  'flex h-12 flex-1 flex-col items-center justify-center gap-1.5 rounded-[3px] border border-gray-500 bg-gradient-to-b from-gray-100 via-gray-200 to-gray-400 shadow-[0_2px_3px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.9)] disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-95 active:translate-y-px active:brightness-90'

// Triângulos via CSS (border trick) em vez de glifos Unicode: fontes de
// emoji do sistema ignoram a cor do texto e renderizam sempre coloridas.
function TriangleIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <span
      className="inline-block"
      style={{
        width: 0,
        height: 0,
        borderTop: '5px solid transparent',
        borderBottom: '5px solid transparent',
        ...(direction === 'right'
          ? { borderLeft: '8px solid #1f2937' }
          : { borderRight: '8px solid #1f2937' }),
      }}
    />
  )
}

export function TransportButtons({
  disabled,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onStop,
  onPlay,
}: TransportButtonsProps) {
  const rewHandlers = useHoldOrClick(
    onPrevTrack,
    useCallback(() => onSeek(-SCRUB_STEP_SECONDS), [onSeek]),
    disabled,
  )
  const ffHandlers = useHoldOrClick(
    onNextTrack,
    useCallback(() => onSeek(SCRUB_STEP_SECONDS), [onSeek]),
    disabled,
  )

  return (
    <div className="flex w-full gap-1.5">
      <button
        type="button"
        disabled={disabled}
        {...rewHandlers}
        className={buttonClass}
        style={{ touchAction: 'none' }}
      >
        <span className="flex gap-px">
          <TriangleIcon direction="left" />
          <TriangleIcon direction="left" />
        </span>
        <span className="text-[8px] tracking-widest text-gray-600">REW</span>
      </button>
      <button
        type="button"
        disabled={disabled}
        {...ffHandlers}
        className={buttonClass}
        style={{ touchAction: 'none' }}
      >
        <span className="flex gap-px">
          <TriangleIcon direction="right" />
          <TriangleIcon direction="right" />
        </span>
        <span className="text-[8px] tracking-widest text-gray-600">FF</span>
      </button>
      <button type="button" disabled={disabled} onClick={onStop} className={buttonClass}>
        <span className="block h-2.5 w-2.5 bg-gray-800" />
        <span className="text-[8px] tracking-widest text-gray-600">STOP</span>
      </button>
      <button type="button" disabled={disabled} onClick={onPlay} className={buttonClass}>
        <TriangleIcon direction="right" />
        <span className="text-[8px] tracking-widest text-gray-600">PLAY</span>
      </button>
      {/* REC é só visual: o app não grava áudio (fora de escopo do PRD) */}
      <button type="button" disabled className={buttonClass}>
        <span className="block h-2.5 w-2.5 rounded-full bg-red-700" />
        <span className="text-[8px] tracking-widest text-gray-600">REC</span>
      </button>
    </div>
  )
}
