import { SourcePicker } from './SourcePicker'
import { TapeCompartment } from './TapeCompartment'
import { TransportButtons } from './TransportButtons'
import { ToggleSwitch } from './ToggleSwitch'
import { ThreeWaySwitch } from './ThreeWaySwitch'
import { Knob } from './Knob'
import { VuMeter } from './VuMeter'
import { IndicatorLight } from './IndicatorLight'
import { TrackDisplay } from './TrackDisplay'
import { TrackMarquee } from './TrackMarquee'

// Jaque de áudio 1/4" (PHONES/MIC): anel cromado externo com o furo
// escuro no centro, no tamanho generoso do painel real. Sem arquivo
// próprio por ser usado apenas aqui (regra 4 do CLAUDE.md).
function Jack({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 text-[8px] text-gray-700">
      <span className="block h-8 w-8 rounded-full bg-gradient-to-br from-gray-50 via-gray-300 to-gray-500 p-[3px] shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
        <span className="block h-full w-full rounded-full bg-gradient-to-br from-[#050505] to-[#2b2b2b] shadow-[inset_0_2px_4px_rgba(0,0,0,0.95)]" />
      </span>
      <span className="tracking-wide">{label}</span>
    </div>
  )
}

interface DeckProps {
  sourceName: string | null
  folderError: string | null
  onPickFolder: () => void
  onPickFiles: () => void
  onLoadFiles: (files: FileList | null) => void
  isFileSystemSupported: boolean
  trackCount: number
  trackLabel: string
  isPlaying: boolean
  levelLeft: number
  levelRight: number
  isPeaking: boolean
  isPoweredOn: boolean
  onTogglePower: (on: boolean) => void
  isPaused: boolean
  onTogglePause: (paused: boolean) => void
  isLoop: boolean
  onToggleLoop: (on: boolean) => void
  isRandom: boolean
  onToggleRandom: (on: boolean) => void
  onRew: () => void
  onFf: () => void
  onSeek: (deltaSeconds: number) => void
  onStop: () => void
  onPlay: () => void
  onReset: () => void
  currentTime: number
  duration: number
  volume: number
  onVolumeChange: (value: number) => void
  balance: number
  onBalanceChange: (value: number) => void
  enhancer: number
  onEnhancerChange: (value: number) => void
  eq: number
  onEqChange: (value: number) => void
  pitch: number
  onPitchChange: (value: number) => void
  flanger: number
  onFlangerChange: (value: number) => void
  chorus: number
  onChorusChange: (value: number) => void
}

// Painel principal: layout fiel às duas metades do Pioneer CT-F1000 (PRD,
// referência visual). Escala via aspect-ratio + largura relativa à
// viewport para não ficar pequeno em telas desktop (sem responsividade
// mobile, conforme PRD).
export function Deck({
  sourceName,
  folderError,
  onPickFolder,
  onPickFiles,
  onLoadFiles,
  isFileSystemSupported,
  trackCount,
  trackLabel,
  isPlaying,
  levelLeft,
  levelRight,
  isPeaking,
  isPoweredOn,
  onTogglePower,
  isPaused,
  onTogglePause,
  isLoop,
  onToggleLoop,
  isRandom,
  onToggleRandom,
  onRew,
  onFf,
  onSeek,
  onStop,
  onPlay,
  onReset,
  currentTime,
  duration,
  volume,
  onVolumeChange,
  balance,
  onBalanceChange,
  enhancer,
  onEnhancerChange,
  eq,
  onEqChange,
  pitch,
  onPitchChange,
  flanger,
  onFlangerChange,
  chorus,
  onChorusChange,
}: DeckProps) {
  const controlsDisabled = !isPoweredOn

  // Os três knobs grandes aparecem na metade direita no desktop e sozinhos
  // embaixo da fita no celular, onde o resto da metade direita não cabe. O
  // tamanho é parâmetro porque com a escala cada knob ocupa 1.45x o
  // diâmetro, e três de 92px não cabem na largura de um celular.
  const bigKnobs = (size: number) => (
    <>
      <Knob label="ENHANCER" size={size} scale value={enhancer} onChange={onEnhancerChange} />
      <Knob label="BALANCE" size={size} scale value={balance} onChange={onBalanceChange} />
      <Knob label="VOLUME" size={size} scale value={volume} onChange={onVolumeChange} />
    </>
  )

  return (
    <div className="w-full drop-shadow-[0_25px_35px_rgba(0,0,0,0.7)] md:w-[min(1180px,72vw)]">
      {/* TAMPA SUPERIOR — superfície de cima do gabinete vista em fuga,
          terminando no chanfro claro que marca a aresta frontal */}
      <div
        className="relative h-9 rounded-t-[5px] border border-b-0 border-gray-600"
        style={{
          backgroundImage: [
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, rgba(0,0,0,0.04) 1px, rgba(0,0,0,0.04) 2px)',
            'linear-gradient(to bottom, #71767c 0%, #878d94 40%, #a2a8af 78%, #c4cad0 100%)',
          ].join(','),
        }}
      >
        <span className="absolute inset-x-0 bottom-0 block h-[3px] bg-gradient-to-b from-white/95 via-gray-100 to-gray-400" />
      </div>

      {/* PAINEL FRONTAL — alumínio escovado (estrias horizontais finas)
          com brilho diagonal de luz ambiente */}
      <div
        // A proporção do gabinete real só vale a partir do desktop: no
        // celular a altura é a do conteúdo empilhado.
        className="flex flex-col gap-3 rounded-b-[5px] border border-t-0 border-gray-600 p-3 md:aspect-[2.55/1] md:p-5"
        style={{
          backgroundImage: [
            'linear-gradient(105deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 38%)',
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.055) 0px, rgba(255,255,255,0.055) 1px, rgba(0,0,0,0.032) 1px, rgba(0,0,0,0.032) 2px)',
            'linear-gradient(to bottom, #d7dadf 0%, #c3c7cc 42%, #b7bbc0 62%, #ced2d7 100%)',
          ].join(','),
        }}
      >
      <div className="flex flex-1 flex-col gap-5 md:flex-row">
        {/* METADE ESQUERDA — coluna estreita na borda (PITCH em cima,
            POWER na base) + gaveta de fita no topo e transporte largo
            embaixo, como na foto real do deck. É a única metade que aparece
            no celular. */}
        <div className="flex gap-3 md:flex-[0.92]">
          <div className="flex flex-col justify-between py-1">
            <Knob label="PITCH" size={40} value={pitch} onChange={onPitchChange} />
            <ToggleSwitch label="POWER" checked={isPoweredOn} onChange={onTogglePower} size="lg" />
          </div>

          {/* sem espaçador entre transporte e seletor de pasta: a gaveta
              cresce (flex-1) e empurra o conjunto tampa+teclas para baixo,
              sobrando altura para carretéis maiores */}
          <div className="flex flex-1 flex-col gap-3">
            <div className="flex-1">
              <TapeCompartment isPlaying={isPlaying} />
            </div>

            <TransportButtons
              disabled={controlsDisabled}
              onPrevTrack={onRew}
              onNextTrack={onFf}
              onSeek={onSeek}
              onStop={onStop}
              onPlay={onPlay}
            />

            <SourcePicker
              sourceName={sourceName}
              trackCount={trackCount}
              error={folderError}
              onPickFolder={onPickFolder}
              onPickFiles={onPickFiles}
              onLoadFiles={onLoadFiles}
              isFileSystemSupported={isFileSystemSupported}
              disabled={controlsDisabled}
            />
          </div>
        </div>

        {/* METADE DIREITA — VUs no topo com as luzes na coluna central,
            três knobs grandes com escala (MEMORY à esquerda, jaques MIC à
            direita), fileira de switches embaixo. Escondida no celular: a
            pedido do usuário, a tela pequena mostra só a fita, o transporte
            e os três knobs. */}
        <div className="hidden flex-1 flex-col gap-3 md:flex">
          <div className="flex h-40 items-stretch justify-center gap-2">
            <VuMeter level={levelLeft} />
            <div className="flex flex-col justify-center gap-2">
              <IndicatorLight label="PEAK +5dB" color="red" lit={isPeaking} />
              <IndicatorLight label="REC" color="red" lit={false} />
              <IndicatorLight label="ON TOP" color="green" lit={isPoweredOn} />
              <IndicatorLight label="CrO2" color="green" lit={false} />
            </div>
            <VuMeter level={levelRight} />
          </div>

          {/* espaçadores acima e abaixo deixam o conjunto de knobs flutuar
              no meio da metade direita, afastado dos VUs, como na foto */}
          <div className="flex-1" />

          <div className="flex items-center gap-4">
            <TrackDisplay
              currentTime={currentTime}
              duration={duration}
              onReset={onReset}
              disabled={controlsDisabled}
            />
            <div className="flex flex-1 justify-center gap-8">{bigKnobs(92)}</div>
            <div className="flex flex-col gap-2">
              <Jack label="MIC L" />
              <Jack label="MIC R" />
            </div>
          </div>

          <div className="flex-1" />

          <div className="flex items-end justify-between gap-1.5">
            <ToggleSwitch
              label="PAUSE"
              size="lg"
              checked={isPaused}
              onChange={onTogglePause}
            />
            <ToggleSwitch label="LOOP" size="lg" checked={isLoop} onChange={onToggleLoop} />
            <ToggleSwitch label="RAND" size="lg" checked={isRandom} onChange={onToggleRandom} />
            <ThreeWaySwitch label="MENU" positions={['MAIN', 'OFF', 'PREF']} />
            <ThreeWaySwitch label="TAPE" positions={['Fe-Cr', 'STD', 'CrO2']} />
            <ThreeWaySwitch label="BIAS" positions={['70', '120', '70']} />
            <Knob label="EQ" size={38} value={eq} onChange={onEqChange} />
            <Knob label="FLANGER" size={38} value={flanger} onChange={onFlangerChange} />
            <Knob label="CHORUS" size={38} value={chorus} onChange={onChorusChange} />
            <ToggleSwitch label="MONITOR" size="lg" />
            <Jack label="PHONES" />
          </div>
        </div>
      </div>

      {/* Os três knobs no celular, abaixo da fita e do transporte */}
      <div className="flex justify-center gap-2 pt-1 pb-2 md:hidden">{bigKnobs(64)}</div>

      {/* No celular o rodapé empilha: não há largura para o letreiro, a
          assinatura e os logos na mesma linha */}
      <div className="relative flex flex-col items-center gap-1 border-t border-gray-500 pt-2 text-[10px] text-gray-700 md:flex-row md:justify-between md:gap-0">
        <TrackMarquee label={trackLabel} />

        {/* assinatura do autor, gravada no alumínio como uma marca de
            fabricante: relevo feito com dupla sombra clara/escura */}
        <span
          className="font-serif text-[15px] italic tracking-wide text-gray-600 md:absolute md:left-1/2 md:-translate-x-1/2"
          style={{ textShadow: '0 1px 0 rgba(255,255,255,0.9), 0 -1px 0 rgba(0,0,0,0.28)' }}
        >
          by Nelson Geraidine
        </span>

        <div className="flex items-center gap-2.5">
          {/* logo Dolby: dois "D" espelhados dentro de uma caixa */}
          {/* miudezas do rodapé sobram só no desktop; no celular ficam a
              marca e o modelo, que é o que identifica o aparelho */}
          <span className="hidden items-center gap-px rounded-[1px] border border-gray-600 px-1 py-px text-[9px] leading-none font-bold text-gray-700 md:flex">
            <span className="inline-block scale-x-[-1]">D</span>
            <span>D</span>
          </span>
          <span className="hidden text-[7px] tracking-[0.1em] text-gray-600 md:inline">
            DOLBY SYSTEM
          </span>
          <span className="text-[13px] font-bold tracking-[0.12em] text-gray-800">◈ PIONEER</span>
          <span className="hidden text-[7px] tracking-[0.18em] text-gray-600 md:inline">
            STEREO CASSETTE TAPE DECK
          </span>
          <span className="ml-1 text-[15px] font-semibold tracking-[0.05em] text-gray-800">
            CT-F1000
          </span>
        </div>
      </div>
      </div>
    </div>
  )
}
