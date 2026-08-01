import { useCallback, useRef, useState } from 'react'

interface KnobProps {
  label: string
  size?: number
  // Desenha o arco de marcações em volta do knob, como nos três grandes
  // do deck real. Aumenta a área ocupada em ~40% do diâmetro.
  scale?: boolean
  // Controlado (ex: VOLUME, que precisa afetar o áudio real). Sem essas
  // props, o knob mantém rotação própria — é o caso dos decorativos
  // (PITCH, ENHANCER, BALANCE etc.), que ainda respondem ao arraste
  // como um controle físico responderia (PRD, controles decorativos).
  value?: number
  onChange?: (value: number) => void
}

const MIN_ANGLE = -135
const MAX_ANGLE = 135
const DRAG_SENSITIVITY = 150 // px de arraste vertical para ir de 0 a 1
const SCALE_TICKS = 11

export function Knob({ label, size = 56, scale = false, value, onChange }: KnobProps) {
  const [internalValue, setInternalValue] = useState(0.5)
  const dragStart = useRef<{ y: number; value: number } | null>(null)
  const currentValue = value ?? internalValue

  const commitValue = useCallback(
    (next: number) => {
      const clamped = Math.min(1, Math.max(0, next))
      if (onChange) onChange(clamped)
      else setInternalValue(clamped)
    },
    [onChange],
  )

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      dragStart.current = { y: event.clientY, value: currentValue }
    },
    [currentValue],
  )

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!dragStart.current) return
      const delta = (dragStart.current.y - event.clientY) / DRAG_SENSITIVITY
      commitValue(dragStart.current.value + delta)
    },
    [commitValue],
  )

  const handlePointerUp = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.releasePointerCapture(event.pointerId)
    dragStart.current = null
  }, [])

  const angle = MIN_ANGLE + currentValue * (MAX_ANGLE - MIN_ANGLE)
  const outerSize = scale ? size * 1.45 : size

  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <div className="relative flex items-center justify-center" style={{ width: outerSize, height: outerSize }}>
        {scale && (
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
            {Array.from({ length: SCALE_TICKS }, (_, i) => {
              const t = i / (SCALE_TICKS - 1)
              const rad = (MIN_ANGLE + t * (MAX_ANGLE - MIN_ANGLE)) * (Math.PI / 180)
              const sin = Math.sin(rad)
              const cos = Math.cos(rad)
              const isMajor = i % 5 === 0
              return (
                <line
                  key={i}
                  x1={50 + sin * 40}
                  y1={50 - cos * 40}
                  x2={50 + sin * (isMajor ? 46 : 44)}
                  y2={50 - cos * (isMajor ? 46 : 44)}
                  stroke="#4b5563"
                  strokeWidth={isMajor ? 1.6 : 0.9}
                />
              )
            })}
          </svg>
        )}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{
            width: size,
            height: size,
            borderRadius: '9999px',
            // Aro serrilhado (fluted) simulando o friso metálico dos knobs
            // reais, cabo cromado embaixo (referência da foto do deck).
            background: 'repeating-conic-gradient(from 0deg, #f2f2f4 0deg 6deg, #8d8d92 6deg 12deg)',
            boxShadow: '0 2px 5px rgba(0,0,0,0.6), inset 0 0 2px rgba(0,0,0,0.4)',
            cursor: 'ns-resize',
            touchAction: 'none',
          }}
          className="relative"
        >
          <div
            className="absolute top-[10%] left-[10%] h-[80%] w-[80%] rounded-full"
            style={{
              background: 'radial-gradient(circle at 35% 28%, #ffffff, #d4d4d7 45%, #85858a 85%, #5f5f63 100%)',
              boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.9), inset 0 -2px 3px rgba(0,0,0,0.4)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: '12%',
                left: '50%',
                width: 2,
                height: '32%',
                background: '#1a1a1a',
                transform: `translateX(-50%) rotate(${angle}deg)`,
                transformOrigin: '50% 155%',
              }}
            />
          </div>
        </div>
      </div>
      <span className="text-[10px] tracking-wide text-gray-700">{label}</span>
    </div>
  )
}
