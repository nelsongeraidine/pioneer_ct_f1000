import { useCallback, useEffect, useRef, useState } from 'react'
import type { Track } from '../types/track.types'

interface UseAudioPlayerOptions {
  tracks: Track[]
}

// Variação máxima de velocidade do PITCH, para cada lado. ±6% é o alcance
// dos decks da época, incluindo o CT-F1000.
const PITCH_RANGE = 0.06

interface ModulatedDelayOptions {
  // Atraso central, em segundos: curto (milésimos) dá flanger, longo (dezenas
  // de milésimos) dá chorus.
  baseDelay: number
  // Quanto o oscilador varre em torno do atraso central.
  depth: number
  // Velocidade da varredura, em Hz.
  rate: number
  // Quanto do sinal atrasado volta para a própria entrada. Realimentação é o
  // que dá ao flanger o assobio metálico; o chorus dispensa.
  feedback: number
}

// Flanger e chorus são o mesmo circuito, com números diferentes: uma cópia
// atrasada do som, com o atraso balançando devagar, misturada de volta ao
// original. O ganho `wet` devolvido é o que o knob controla — em zero, o
// efeito some do caminho.
function createModulatedDelay(
  context: AudioContext,
  { baseDelay, depth, rate, feedback }: ModulatedDelayOptions,
): { input: DelayNode; wet: GainNode } {
  const delay = context.createDelay()
  delay.delayTime.value = baseDelay

  const lfo = context.createOscillator()
  lfo.frequency.value = rate
  const lfoDepth = context.createGain()
  lfoDepth.gain.value = depth
  lfo.connect(lfoDepth)
  lfoDepth.connect(delay.delayTime)
  lfo.start()

  if (feedback > 0) {
    const feedbackGain = context.createGain()
    feedbackGain.gain.value = feedback
    delay.connect(feedbackGain)
    feedbackGain.connect(delay)
  }

  const wet = context.createGain()
  wet.gain.value = 0
  delay.connect(wet)

  return { input: delay, wet }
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
  // 0.5 é o centro dos knobs que cortam ou reforçam: pan equilibrado, realce
  // de agudos e de graves neutros.
  const [balance, setBalanceState] = useState(0.5)
  const [enhancer, setEnhancerState] = useState(0.5)
  const [eq, setEqState] = useState(0.5)
  const [pitch, setPitchState] = useState(0.5)
  // Flanger e chorus abrem fechados (knob no mínimo), como um envio de efeito
  // desligado: no centro já estariam colorindo o som sem ninguém pedir.
  const [flanger, setFlangerState] = useState(0)
  const [chorus, setChorusState] = useState(0)
  const [isPoweredOn, setIsPoweredOn] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const [isLoop, setIsLoop] = useState(false)
  const [isRandom, setIsRandom] = useState(false)
  const [analysers, setAnalysers] = useState<StereoAnalysers | null>(null)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const pannerNodeRef = useRef<StereoPannerNode | null>(null)
  const enhancerNodeRef = useRef<BiquadFilterNode | null>(null)
  const eqNodeRef = useRef<BiquadFilterNode | null>(null)
  const flangerWetRef = useRef<GainNode | null>(null)
  const chorusWetRef = useRef<GainNode | null>(null)
  const mixGainRef = useRef<GainNode | null>(null)
  // Dosagem atual de cada efeito, para recalcular a compensação de mistura
  // sem depender do estado do React dentro dos callbacks.
  const wetLevelsRef = useRef({ flanger: 0, chorus: 0 })
  const objectUrlRef = useRef<string | null>(null)
  const tracksRef = useRef(tracks)
  const nextRef = useRef<() => void>(() => {})
  // Lidos dentro de callbacks estáveis (o handler de 'ended' é registrado uma
  // vez só, na montagem), então precisam de ref e não do estado.
  const isRandomRef = useRef(false)
  const endedRef = useRef<() => void>(() => {})
  const prevTracksRef = useRef(tracks)
  const resumeAfterPauseRef = useRef(false)
  // Trocar o src zera o playbackRate do elemento (verificado no navegador),
  // então a taxa atual precisa ser reaplicada a cada faixa carregada.
  const playbackRateRef = useRef(1)

  useEffect(() => {
    tracksRef.current = tracks
  }, [tracks])

  // Monta o <audio> e o grafo de Web Audio uma única vez, na montagem do
  // hook: source -> gain -> enhancer -> panner -> destination (áudio real), e
  // panner -> splitter -> analyserL/analyserR (ponto onde o useVuMeter lê
  // amplitude). Os analisadores ficam depois do panner de propósito: assim os
  // ponteiros dos VUs reagem ao BALANCE, como no deck real.
  // Criar o AudioContext não exige gesto do usuário, só resumir/tocar exige.
  useEffect(() => {
    const audio = new Audio()
    // Sem isso o navegador corrige a afinação ao mudar a velocidade (o modo
    // "assistir em 1.5x"), e o PITCH só aceleraria a música. Fita puxa os dois
    // juntos, que é o efeito que o controle do deck tinha.
    audio.preservesPitch = false
    const context = new AudioContext()
    const source = context.createMediaElementSource(audio)
    const gain = context.createGain()
    gain.gain.value = volume
    // Prateleira de graves: abaixo de 120 Hz o EQ reforça ou alivia o corpo.
    const eqFilter = context.createBiquadFilter()
    eqFilter.type = 'lowshelf'
    eqFilter.frequency.value = 120
    eqFilter.gain.value = 0
    // Prateleira de agudos: acima de 3.5 kHz o ENHANCER realça ou abafa.
    const enhancerFilter = context.createBiquadFilter()
    enhancerFilter.type = 'highshelf'
    enhancerFilter.frequency.value = 3500
    enhancerFilter.gain.value = 0
    const panner = context.createStereoPanner()
    const splitter = context.createChannelSplitter(2)
    const analyserLeft = context.createAnalyser()
    const analyserRight = context.createAnalyser()
    analyserLeft.fftSize = 256
    analyserRight.fftSize = 256

    // Atraso curto e realimentado: o assobio varrendo o som.
    const flangerFx = createModulatedDelay(context, {
      baseDelay: 0.003,
      depth: 0.002,
      rate: 0.25,
      feedback: 0.45,
    })
    // Atraso longo, varredura mais rápida e sem realimentação: engrossa em vez
    // de assobiar.
    const chorusFx = createModulatedDelay(context, {
      baseDelay: 0.025,
      depth: 0.005,
      rate: 1.5,
      feedback: 0,
    })

    source.connect(gain)
    gain.connect(eqFilter)
    eqFilter.connect(enhancerFilter)
    // O som seco segue direto, e os dois efeitos correm em paralelo: é a
    // mistura no panner que faz o knob soar como dosagem do efeito.
    enhancerFilter.connect(panner)
    enhancerFilter.connect(flangerFx.input)
    enhancerFilter.connect(chorusFx.input)
    flangerFx.wet.connect(panner)
    chorusFx.wet.connect(panner)
    // Compensação de mistura: seco + efeitos somam amplitude e estourariam a
    // saída (medido: pico 2.44 com os dois no máximo). Dividir pelo total de
    // sinais mantém o nível no lugar. Os VUs leem depois daqui, para mostrar
    // o que realmente sai.
    const mixGain = context.createGain()
    panner.connect(mixGain)
    mixGain.connect(context.destination)
    mixGain.connect(splitter)
    splitter.connect(analyserLeft, 0)
    splitter.connect(analyserRight, 1)

    audio.addEventListener('timeupdate', () => setCurrentTime(audio.currentTime))
    audio.addEventListener('loadedmetadata', () => setDuration(audio.duration))
    audio.addEventListener('play', () => setIsPlaying(true))
    audio.addEventListener('pause', () => setIsPlaying(false))
    audio.addEventListener('ended', () => endedRef.current())

    audioRef.current = audio
    audioContextRef.current = context
    gainNodeRef.current = gain
    pannerNodeRef.current = panner
    enhancerNodeRef.current = enhancerFilter
    eqNodeRef.current = eqFilter
    flangerWetRef.current = flangerFx.wet
    chorusWetRef.current = chorusFx.wet
    mixGainRef.current = mixGain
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
    audio.playbackRate = playbackRateRef.current
    setCurrentIndex(index)
    setCurrentTime(0)
    if (autoPlay) {
      await audioContextRef.current?.resume()
      await audio.play()
    }
  }, [])

  // Origem trocou (nova varredura ou seleção de arquivos): para a reprodução,
  // já que os índices do array antigo não correspondem mais às faixas novas.
  // A primeira faixa da lista nova fica carregada sem tocar, para o display
  // mostrar de cara o que o PLAY vai reproduzir — importante quando o usuário
  // escolheu uma música específica no diálogo de arquivo. Declarado depois do
  // loadTrack por depender dele.
  useEffect(() => {
    if (prevTracksRef.current !== tracks) {
      prevTracksRef.current = tracks
      audioRef.current?.pause()
      setCurrentTime(0)
      setDuration(0)
      if (tracks.length === 0) setCurrentIndex(null)
      else void loadTrack(0, false)
    }
  }, [tracks, loadTrack])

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
  // Com RAND ligado, "próxima" vira sorteio — e o sorteio exclui a faixa
  // atual, senão repetir a mesma pareceria um travamento.
  const next = useCallback(() => {
    const total = tracksRef.current.length
    if (currentIndex === null || total <= 1) return
    let nextIndex = (currentIndex + 1) % total
    if (isRandomRef.current) {
      const draw = Math.floor(Math.random() * (total - 1))
      nextIndex = draw >= currentIndex ? draw + 1 : draw
    }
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

  // Fim da faixa: LOOP tem precedência sobre RAND, repetindo a mesma faixa em
  // vez de sortear. Com uma faixa só, sem LOOP, não há próxima e o áudio
  // simplesmente para.
  useEffect(() => {
    endedRef.current = () => {
      if (isLoop && currentIndex !== null) {
        void loadTrack(currentIndex, true)
        return
      }
      next()
    }
  }, [isLoop, currentIndex, loadTrack, next])

  const selectTrack = useCallback((index: number) => {
    void loadTrack(index, isPlaying)
  }, [isPlaying, loadTrack])

  const setLoop = useCallback((on: boolean) => {
    setIsLoop(on)
  }, [])

  const setRandom = useCallback((on: boolean) => {
    setIsRandom(on)
    isRandomRef.current = on
  }, [])

  const setVolume = useCallback((value: number) => {
    setVolumeState(value)
    if (gainNodeRef.current) gainNodeRef.current.gain.value = value
  }, [])

  // Knob de 0 a 1 vira pan de -1 (só esquerda) a +1 (só direita), com 0.5
  // no centro.
  const setBalance = useCallback((value: number) => {
    setBalanceState(value)
    if (pannerNodeRef.current) pannerNodeRef.current.pan.value = value * 2 - 1
  }, [])

  // Mesma escala centrada, agora em dB: 0.5 é neutro, e os extremos abafam
  // ou realçam os agudos em 12 dB.
  const setEnhancer = useCallback((value: number) => {
    setEnhancerState(value)
    if (enhancerNodeRef.current) enhancerNodeRef.current.gain.value = (value * 2 - 1) * 12
  }, [])

  // Knob de 0 a 1 vira velocidade de 0.94 a 1.06 — o ±6% dos decks da época.
  // Velocidade e afinação sobem juntas, como na fita real.
  const setPitch = useCallback((value: number) => {
    setPitchState(value)
    const rate = 1 + (value * 2 - 1) * PITCH_RANGE
    playbackRateRef.current = rate
    if (audioRef.current) audioRef.current.playbackRate = rate
  }, [])

  const setEq = useCallback((value: number) => {
    setEqState(value)
    if (eqNodeRef.current) eqNodeRef.current.gain.value = (value * 2 - 1) * 12
  }, [])

  // Renormaliza a saída pelo total de sinais somados (seco = 1 + as dosagens),
  // senão ligar os efeitos aumenta o volume e estoura o pico.
  const applyMixCompensation = useCallback(() => {
    const { flanger: wetFlanger, chorus: wetChorus } = wetLevelsRef.current
    if (mixGainRef.current) {
      mixGainRef.current.gain.value = 1 / (1 + wetFlanger + wetChorus)
    }
  }, [])

  // Aqui o knob é dosagem, não corte/reforço: 0 é o efeito fora do caminho.
  // O teto fica abaixo de 1 para o efeito somar ao som seco sem encobri-lo.
  const setFlanger = useCallback(
    (value: number) => {
      setFlangerState(value)
      const wet = value * 0.7
      wetLevelsRef.current.flanger = wet
      if (flangerWetRef.current) flangerWetRef.current.gain.value = wet
      applyMixCompensation()
    },
    [applyMixCompensation],
  )

  const setChorus = useCallback(
    (value: number) => {
      setChorusState(value)
      const wet = value * 0.6
      wetLevelsRef.current.chorus = wet
      if (chorusWetRef.current) chorusWetRef.current.gain.value = wet
      applyMixCompensation()
    },
    [applyMixCompensation],
  )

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
    balance,
    enhancer,
    eq,
    pitch,
    flanger,
    chorus,
    isPoweredOn,
    isPaused,
    isLoop,
    isRandom,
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
    setBalance,
    setEnhancer,
    setEq,
    setPitch,
    setFlanger,
    setChorus,
    setLoop,
    setRandom,
    setPower,
  }
}
