import { useFolderHandle } from './hooks/useFolderHandle'
import { useAudioPlayer } from './hooks/useAudioPlayer'
import { useTrackMetadata } from './hooks/useTrackMetadata'
import { useVuMeter } from './hooks/useVuMeter'
import { Deck } from './components/Deck'

const PEAK_THRESHOLD = 0.35

function App() {
  const { folderName, tracks, error, pickFolder } = useFolderHandle()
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
    <div className="flex min-h-screen items-center justify-center bg-[#1a1a1a]">
      <Deck
        folderName={folderName}
        folderError={error}
        onPickFolder={pickFolder}
        tracks={tracks}
        onSelectTrack={player.selectTrack}
        trackLabel={trackLabel}
        currentTrackPath={player.currentTrack?.path ?? null}
        isPlaying={player.isPlaying}
        levelLeft={levelLeft}
        levelRight={levelRight}
        isPeaking={Math.max(levelLeft, levelRight) > PEAK_THRESHOLD}
        isPoweredOn={player.isPoweredOn}
        onTogglePower={player.setPower}
        isPaused={player.isPaused}
        onTogglePause={player.setPaused}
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
      />
    </div>
  )
}

export default App
