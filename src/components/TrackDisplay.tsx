import { MemoryCounter } from './MemoryCounter'

interface TrackDisplayProps {
  currentTime: number
  duration: number
  onReset: () => void
  disabled: boolean
}

// Reaproveita a área do MEMORY STOP/PLAY (PRD): barra de progresso
// discreta e o contador/reset. O nome da faixa corre como letreiro no
// rodapé (TrackMarquee), a pedido do usuário.
export function TrackDisplay({ currentTime, duration, onReset, disabled }: TrackDisplayProps) {
  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0

  return (
    <div className="flex flex-col gap-1.5">
      <div className="h-1 max-w-[230px] rounded-full bg-gray-500/40">
        <div
          className="h-full rounded-full bg-gray-600"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <MemoryCounter currentTime={currentTime} onReset={onReset} disabled={disabled} />
    </div>
  )
}
