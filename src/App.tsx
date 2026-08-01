import { useFolderHandle } from './hooks/useFolderHandle'
import { useAudioPlayer } from './hooks/useAudioPlayer'
import { useTrackMetadata } from './hooks/useTrackMetadata'
import { useVuMeter } from './hooks/useVuMeter'
import { Deck } from './components/Deck'
import { TrackList } from './components/TrackList'

const PEAK_THRESHOLD = 0.35

function App() {
  const { sourceName, tracks, error, isSupported, pickFolder, pickFiles, loadFiles } =
    useFolderHandle()
  const player = useAudioPlayer({ tracks })
  const { title, artist, isLoading } = useTrackMetadata(player.currentTrack)
  const levelLeft = useVuMeter(player.analysers?.left ?? null)
  const levelRight = useVuMeter(player.analysers?.right ?? null)

  const trackLabel = player.currentTrack
    ? isLoading
      ? 'Lendo metadata...'
      : `${title}${artist ? ` — ${artist}` : ''}`
    : ''

  return (
    <div className="flex min-h-screen items-start justify-center bg-[#1a1a1a] p-2 md:items-center md:p-4">
      {/* No desktop, deck e lista lado a lado, e o items-stretch faz a lista
          acompanhar a altura real do deck — maior que o aspect-ratio 2.55/1
          sugere, porque o conteúdo do painel não cabe nele e a proporção
          cede. No celular os dois empilham. */}
      <div className="flex w-full flex-col items-stretch gap-4 md:w-auto md:flex-row">
        <Deck
          sourceName={sourceName}
          folderError={error}
          onPickFolder={pickFolder}
          onPickFiles={pickFiles}
          onLoadFiles={loadFiles}
          isFileSystemSupported={isSupported}
          trackCount={tracks.length}
          trackLabel={trackLabel}
          isPlaying={player.isPlaying}
          levelLeft={levelLeft}
          levelRight={levelRight}
          isPeaking={Math.max(levelLeft, levelRight) > PEAK_THRESHOLD}
          isPoweredOn={player.isPoweredOn}
          onTogglePower={player.setPower}
          isPaused={player.isPaused}
          onTogglePause={player.setPaused}
          isLoop={player.isLoop}
          onToggleLoop={player.setLoop}
          isRandom={player.isRandom}
          onToggleRandom={player.setRandom}
          onRew={player.prev}
          onFf={player.next}
          onSeek={player.seekBy}
          onStop={player.stop}
          onPlay={() => void player.play()}
          onReset={player.reset}
          currentTime={player.currentTime}
          duration={player.duration}
          volume={player.volume}
          onVolumeChange={player.setVolume}
          balance={player.balance}
          onBalanceChange={player.setBalance}
          enhancer={player.enhancer}
          onEnhancerChange={player.setEnhancer}
          eq={player.eq}
          onEqChange={player.setEq}
          pitch={player.pitch}
          onPitchChange={player.setPitch}
          flanger={player.flanger}
          onFlangerChange={player.setFlanger}
          chorus={player.chorus}
          onChorusChange={player.setChorus}
        />

        <TrackList
          tracks={tracks}
          currentTrackPath={player.currentTrack?.path ?? null}
          onSelectTrack={player.selectTrack}
          disabled={!player.isPoweredOn}
        />
      </div>
    </div>
  )
}

export default App
