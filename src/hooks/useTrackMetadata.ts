import { useEffect, useState } from 'react'
import { parseBlob } from 'music-metadata'
import type { Track } from '../types/track.types'

interface TrackMetadata {
  title: string
  artist: string | null
  isLoading: boolean
}

// Fallback do PRD: sem metadata disponível, usa o nome do arquivo sem extensão.
function fallbackTitle(name: string): string {
  return name.replace(/\.[^./]+$/, '')
}

export function useTrackMetadata(track: Track | null): TrackMetadata {
  const [metadata, setMetadata] = useState<TrackMetadata>({
    title: track ? fallbackTitle(track.name) : '',
    artist: null,
    isLoading: false,
  })

  useEffect(() => {
    if (!track) {
      setMetadata({ title: '', artist: null, isLoading: false })
      return
    }

    let cancelled = false
    setMetadata({ title: fallbackTitle(track.name), artist: null, isLoading: true })

    void (async () => {
      try {
        const file = await track.fileHandle.getFile()
        const { common } = await parseBlob(file)
        if (cancelled) return
        setMetadata({
          title: common.title ?? fallbackTitle(track.name),
          artist: common.artist ?? null,
          isLoading: false,
        })
      } catch (err) {
        // Arquivo sem metadata legível (ID3 ausente ou corrompido): fallback,
        // não é um erro para o usuário ver.
        console.error('[useTrackMetadata] falha ao ler metadata:', err)
        if (!cancelled) {
          setMetadata({ title: fallbackTitle(track.name), artist: null, isLoading: false })
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [track])

  return metadata
}
