import { useCallback, useEffect, useRef, useState } from 'react'
import type { Track } from '../types/track.types'

interface UseAudioPlayerOptions {
  tracks: Track[]
}

interface StereoAnalysers {
  left: AnalyserNode
  right: AnalyserNode
}

export function useAudioPlayer({ tracks }: UseAudioPlayerOptions) {
  const [currentIndex, setCurrentIndex] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.8)
  const [isPoweredOn, setIsPoweredOn] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const [analysers, setAnalysers] = useState<StereoAnalysers | null>(null)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const objectUrlRef = useRef<string | null>(null)
  const tracksRef = useRef(tracks)
  const nextRef = useRef<() => void>(() => {})
  const prevTracksRef = useRef(tracks)
  const resumeAfterPauseRef = useRef(false)

  useEffect(() => {
    tracksRef.current = tracks
  }, [tracks])

  // Pasta trocou (nova varredura): para a reprodução e limpa a seleção,
  // já que os índices do array antigo não correspondem mais às faixas novas.
  useEffect(() => {
    if (prevTracksRef.current !== tracks) {
      prevTracksRef.current = tracks
      audioRef.current?.pause()
      setCurrentIndex(null)
      setCurrentTime(0)
      setDuration(0)
    }
  }, [tracks])

  // Monta o <audio> e o grafo de Web Audio uma única vez, na montagem do
  // hook: source -> gain -> destination (áudio real), e gain -> splitter ->
  // analyserL/analyserR (ponto onde o useVuMeter da Etapa 5 lê amplitude).
  // Criar o AudioContext não exige gesto do usuário, só resumir/tocar exige.
  useEffect(() => {
    const audio = new Audio()
    const context = new AudioContext()
    const source = context.createMediaElementSource(audio)
    const gain = context.createGain()
    gain.gain.value = volume
    const splitter = context.createChannelSplitter(2)
    const analyserLeft = context.createAnalyser()
    const analyserRight = context.createAnalyser()
    analyserLeft.fftSize = 256
    analyserRight.fftSize = 256

    source.connect(gain)
    gain.connect(context.destination)
    gain.connect(splitter)
    splitter.connect(analyserLeft, 0)
    splitter.connect(analyserRight, 1)

    audio.addEventListener('timeupdate', () => setCurrentTime(audio.currentTime))
    audio.addEventListener('loadedmetadata', () => setDuration(audio.duration))
    audio.addEventListener('play', () => setIsPlaying(true))
    audio.addEventListener('pause', () => setIsPlaying(false))
    audio.addEventListener('ended', () => nextRef.current())

    audioRef.current = audio
    audioContextRef.current = context
    gainNodeRef.current = gain
    setAnalysers({ left: analyserLeft, right: analyserRight })

    return () => {
      audio.pause()
      void context.close()
    }
  }, [])

  const loadTrack = useCallback(async (index: number, autoPlay: boolean) => {
    const track = tracksRef.current[index]
    const audio = audioRef.current
    if (!track || !audio) return
    const file = await track.fileHandle.getFile()
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(file)
    objectUrlRef.current = url
    audio.src = url
    setCurrentIndex(index)
    setCurrentTime(0)
    if (autoPlay) {
      await audioContextRef.current?.resume()
      await audio.play()
    }
  }, [])

  const play = useCallback(async () => {
    if (!isPoweredOn) return
    const audio = audioRef.current
    if (!audio) return
    // PLAY sempre solta o PAUSE, senão o switch ficaria levantado com a
    // faixa tocando.
    setIsPaused(false)
    resumeAfterPauseRef.current = false
    if (currentIndex === null) {
      if (tracksRef.current.length === 0) return
      await loadTrack(0, true)
      return
    }
    await audioContextRef.current?.resume()
    await audio.play()
  }, [isPoweredOn, currentIndex, loadTrack])

  const pause = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  // PAUSE do painel é um switch, não um botão: ao levantar segura a faixa
  // onde está; ao baixar retoma, mas só se estava tocando quando pausou.
  const setPaused = useCallback((paused: boolean) => {
    setIsPaused(paused)
    const audio = audioRef.current
    if (!audio) return
    if (paused) {
      resumeAfterPauseRef.current = !audio.paused
      audio.pause()
      return
    }
    if (resumeAfterPauseRef.current) {
      resumeAfterPauseRef.current = false
      void audioContextRef.current?.resume().then(() => audio.play())
    }
  }, [])

  // STOP interrompe a reprodução mas mantém a posição da faixa, como a
  // fita que para onde está: só o RESET zera o contador.
  const stop = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  // RESET (PRD): reinicia a faixa do zero sem trocar de faixa nem
  // interromper a reprodução se estiver tocando.
  const reset = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = 0
    setCurrentTime(0)
  }, [])

  // Avanço/retrocesso rápido dentro da faixa (FF/REW mantidos apertados).
  const seekBy = useCallback((delta: number) => {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(audio.duration)) return
    const target = Math.min(audio.duration, Math.max(0, audio.currentTime + delta))
    audio.currentTime = target
    setCurrentTime(target)
  }, [])

  // Com uma faixa só não há para onde pular: sem esta guarda, o resto por
  // ciclo cairia na própria faixa e a recarregaria do zero.
  const next = useCallback(() => {
    if (currentIndex === null || tracksRef.current.length <= 1) return
    const nextIndex = (currentIndex + 1) % tracksRef.current.length
    void loadTrack(nextIndex, isPlaying)
  }, [currentIndex, isPlaying, loadTrack])

  const prev = useCallback(() => {
    if (currentIndex === null || tracksRef.current.length <= 1) return
    const prevIndex = (currentIndex - 1 + tracksRef.current.length) % tracksRef.current.length
    void loadTrack(prevIndex, isPlaying)
  }, [currentIndex, isPlaying, loadTrack])

  useEffect(() => {
    nextRef.current = next
  }, [next])

  const selectTrack = useCallback((index: number) => {
    void loadTrack(index, isPlaying)
  }, [isPlaying, loadTrack])

  const setVolume = useCallback((value: number) => {
    setVolumeState(value)
    if (gainNodeRef.current) gainNodeRef.current.gain.value = value
  }, [])

  // POWER (PRD): desliga pausa na hora; religar não retoma a reprodução
  // sozinho, o usuário precisa apertar PLAY de novo.
  const setPower = useCallback((on: boolean) => {
    setIsPoweredOn(on)
    if (!on) audioRef.current?.pause()
  }, [])

  return {
    currentTrack: currentIndex !== null ? (tracks[currentIndex] ?? null) : null,
    isPlaying,
    currentTime,
    duration,
    volume,
    isPoweredOn,
    isPaused,
    analysers,
    play,
    pause,
    setPaused,
    stop,
    reset,
    seekBy,
    next,
    prev,
    selectTrack,
    setVolume,
    setPower,
  }
}
