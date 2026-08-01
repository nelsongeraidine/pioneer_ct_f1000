interface TrackMarqueeProps {
  label: string
}

// Letreiro corrido com o nome da faixa (título — artista), da esquerda
// para a direita, numa velocidade legível. Texto duplicado + translateX
// de 0 a -50% cria o loop contínuo sem salto perceptível.
export function TrackMarquee({ label }: TrackMarqueeProps) {
  if (!label) {
    return <span className="text-[13px] text-gray-500">— · —</span>
  }

  return (
    // O teto de largura precisa parar antes da assinatura centralizada no
    // rodapé, senão o texto corrido passa por cima dela.
    <div className="w-full max-w-[36%] overflow-hidden">
      <div
        className="flex w-max gap-20 whitespace-nowrap text-[13px] tracking-wide text-gray-700"
        style={{ animation: 'track-marquee 14s linear infinite' }}
      >
        <span>{label}</span>
        <span>{label}</span>
      </div>
    </div>
  )
}
