import { useEffect, useRef, useState } from 'react'

// Amplitude RMS (0 a 1) do canal, atualizada quadro a quadro via
// requestAnimationFrame — é o valor que move o ponteiro do VuMeter.
export function useVuMeter(analyser: AnalyserNode | null): number {
  const [level, setLevel] = useState(0)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (!analyser) {
      setLevel(0)
      return
    }

    const dataArray = new Uint8Array(analyser.fftSize)

    function tick() {
      analyser!.getByteTimeDomainData(dataArray)
      let sumSquares = 0
      for (let i = 0; i < dataArray.length; i++) {
        const normalized = (dataArray[i] - 128) / 128
        sumSquares += normalized * normalized
      }
      setLevel(Math.sqrt(sumSquares / dataArray.length))
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [analyser])

  return level
}
