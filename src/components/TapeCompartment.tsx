interface TapeCompartmentProps {
  isPlaying: boolean
}

interface ReelProps {
  spinning: boolean
  idSuffix: string
}

const RAD = Math.PI / 180

// Setor anular (uma "janela" do carretel), em coordenadas locais (centro
// em 0,0) — as 3 janelas são a mesma forma, só rotacionada 0/120/240°.
function wedgePath(innerR: number, outerR: number, halfAngleDeg: number): string {
  const p1 = [innerR * Math.cos(-halfAngleDeg * RAD), innerR * Math.sin(-halfAngleDeg * RAD)]
  const p2 = [outerR * Math.cos(-halfAngleDeg * RAD), outerR * Math.sin(-halfAngleDeg * RAD)]
  const p3 = [outerR * Math.cos(halfAngleDeg * RAD), outerR * Math.sin(halfAngleDeg * RAD)]
  const p4 = [innerR * Math.cos(halfAngleDeg * RAD), innerR * Math.sin(halfAngleDeg * RAD)]
  return `M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} A ${outerR} ${outerR} 0 0 1 ${p3[0]} ${p3[1]} L ${p4[0]} ${p4[1]} A ${innerR} ${innerR} 0 0 0 ${p1[0]} ${p1[1]} Z`
}

const WINDOW_PATH = wedgePath(16, 37, 26)
const TEETH_COUNT = 8

// Carretel visto pela janela redonda da tampa fechada, como na foto real
// do deck. Gira de verdade durante a reprodução.
function Reel({ spinning, idSuffix }: ReelProps) {
  const goldId = `reelGold-${idSuffix}`
  const hubId = `reelHub-${idSuffix}`
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Carretel">
      <circle cx="50" cy="50" r="48" fill="#12100e" />
      <circle cx="50" cy="50" r="43" fill={`url(#${goldId})`} />
      {/* grupo estático posiciona no centro; a rotação (CSS) fica no grupo
          filho, senão o transform CSS sobrescreveria o translate */}
      <g transform="translate(50 50)">
        <g className={spinning ? 'animate-spin' : ''}>
          {[0, 120, 240].map((rot) => (
            <path key={rot} d={WINDOW_PATH} fill="#f4edd8" transform={`rotate(${rot})`} />
          ))}
          <circle r="15" fill={`url(#${hubId})`} />
          {Array.from({ length: TEETH_COUNT }, (_, i) => (360 / TEETH_COUNT) * i).map((rot) => (
            <rect key={rot} x="-1.4" y="-15" width="2.8" height="4" fill="#2b2b2b" transform={`rotate(${rot})`} />
          ))}
          <circle r="4" fill="#1a1a1a" />
        </g>
      </g>
      <defs>
        <radialGradient id={goldId} cx="35%" cy="30%">
          <stop offset="0%" stopColor="#f4dd8f" />
          <stop offset="60%" stopColor="#caa53d" />
          <stop offset="100%" stopColor="#8a6d1f" />
        </radialGradient>
        <radialGradient id={hubId} cx="35%" cy="30%">
          <stop offset="0%" stopColor="#f2f2f2" />
          <stop offset="70%" stopColor="#b5b5b8" />
          <stop offset="100%" stopColor="#7d7d80" />
        </radialGradient>
      </defs>
    </svg>
  )
}

function ScrewHead({ className }: { className: string }) {
  return (
    <span
      className={`absolute h-2.5 w-2.5 rounded-full bg-gradient-to-br from-gray-100 to-gray-500 shadow ${className}`}
    >
      <span className="absolute top-1/2 left-1/2 h-px w-1.5 -translate-x-1/2 -translate-y-1/2 bg-gray-700" />
    </span>
  )
}

// Decorativo (não há fita nem gravação real — fora de escopo do @PRD.md).
// Reproduz a gaveta FECHADA da foto real do deck, em três faixas: barra
// do seletor de fita, janela oval com os carretéis à vista, e a tampa
// prateada do mecanismo.
export function TapeCompartment({ isPlaying }: TapeCompartmentProps) {
  return (
    <div className="flex h-full flex-col gap-2">
      {/* 1. barra superior do seletor automático, com parafusos nas pontas */}
      <div className="relative shrink-0 rounded-sm border border-gray-500 bg-gradient-to-b from-gray-100 via-gray-300 to-gray-400 py-1.5 shadow">
        <ScrewHead className="top-1/2 left-2 -translate-y-1/2" />
        <p className="text-center text-[8px] font-medium tracking-[0.2em] text-gray-600">
          AUTOMATIC CrO2 TAPE SELECTOR
        </p>
        <ScrewHead className="top-1/2 right-2 -translate-y-1/2" />
      </div>

      {/* 2. compartimento (poço) onde a fita é inserida: cavidade escura
             recessada no painel, com a fita assentada dentro dela */}
      <div className="flex flex-1 items-center justify-center py-1">
        <div
          className="flex h-full w-[74%] items-center justify-center rounded-[5px] border border-gray-600 px-4 py-3"
          style={{
            backgroundImage: 'linear-gradient(to bottom, #24262a 0%, #34373d 45%, #1b1d20 100%)',
            // sombra funda no topo (luz vem de cima) + lábio claro na
            // aresta inferior, para o poço afundar de verdade no painel
            boxShadow:
              'inset 0 6px 14px rgba(0,0,0,0.95), inset 0 -2px 6px rgba(0,0,0,0.6), 0 1px 0 rgba(255,255,255,0.65)',
          }}
        >
          {/* a fita K7 dentro do compartimento. max-h limita o crescimento:
              sem isso os carretéis ficariam maiores que os da referência */}
          <div className="flex h-full max-h-32 items-center gap-3 rounded-full border-2 border-gray-400 bg-gradient-to-b from-gray-300 via-gray-400 to-gray-500 px-4 py-2.5 shadow-[0_3px_8px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.7)]">
            <div className="aspect-square h-full rounded-full bg-[#0d0d0d] p-[4px]">
              <Reel spinning={isPlaying} idSuffix="left" />
            </div>
            <div className="h-[42%] w-24 rounded-[2px] bg-gradient-to-b from-[#e8a06a] to-[#c9793f] shadow-inner" />
            <div className="aspect-square h-full rounded-full bg-[#0d0d0d] p-[4px]">
              <Reel spinning={isPlaying} idSuffix="right" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. tampa prateada do mecanismo, com a janela escura do transporte */}
      <div className="relative h-24 shrink-0 rounded-sm border border-gray-500 bg-gradient-to-b from-gray-200 via-gray-300 to-gray-400 p-2 shadow">
        <ScrewHead className="top-1.5 left-1.5" />
        <ScrewHead className="top-1.5 right-1.5" />
        <div className="mx-auto h-[62%] w-[82%] rounded-sm border border-gray-600 bg-gradient-to-b from-[#2a2d33] to-[#15171b] shadow-inner" />
        <p className="mt-1 text-center text-[7px] tracking-[0.15em] text-gray-600">
          4-HEADS SEMICONDUCTOR · DUAL CAPSTAN
        </p>
        <ScrewHead className="bottom-1.5 left-1.5" />
        <ScrewHead className="right-1.5 bottom-1.5" />
      </div>
    </div>
  )
}
