import { useMemo, useState } from 'react'
import type { Track } from '../types/track.types'

// Altura fixa da linha: com nomes em uma linha só, 16 faixas cabem numa
// altura previsível e o resto fica na rolagem.
const ROW_HEIGHT_PX = 24

interface TrackListProps {
  tracks: Track[]
  currentTrackPath: string | null
  onSelectTrack: (index: number) => void
  disabled?: boolean
}

// Coluna vertical ao lado do deck, como um acessório de rack em alumínio
// escovado. Substituiu a tirinha horizontal de chips no rodapé, que virava
// um paredão ilegível com dezenas de faixas.
//
// O filtro de busca é estado local de UI, não de áudio: manter em App.tsx
// só espalharia a digitação por toda a árvore a cada tecla.
export function TrackList({
  tracks,
  currentTrackPath,
  onSelectTrack,
  disabled,
}: TrackListProps) {
  const [query, setQuery] = useState('')

  // O índice original precisa sobreviver ao filtro: é ele que o player usa
  // para localizar a faixa na lista completa.
  const visibleTracks = useMemo(() => {
    const indexed = tracks.map((track, index) => ({ track, index }))
    const term = query.trim().toLowerCase()
    if (!term) return indexed
    return indexed.filter(({ track }) => track.name.toLowerCase().includes(term))
  }, [tracks, query])

  return (
    // No desktop, self-stretch iguala a altura à do deck. O teto de 16 linhas
    // no ul é o que impede a coluna de crescer com as 222 faixas e fazer a
    // página inteira rolar, em vez de rolar só a lista. No celular a lista
    // ocupa a largura toda, abaixo do painel.
    <aside
      className="flex w-full flex-col rounded-[5px] border border-gray-600 p-2.5 drop-shadow-[0_25px_35px_rgba(0,0,0,0.7)] md:w-[300px] md:shrink-0 md:self-stretch"
      style={{
        backgroundImage: [
          'linear-gradient(105deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 38%)',
          'repeating-linear-gradient(0deg, rgba(255,255,255,0.055) 0px, rgba(255,255,255,0.055) 1px, rgba(0,0,0,0.032) 1px, rgba(0,0,0,0.032) 2px)',
          'linear-gradient(to bottom, #d7dadf 0%, #c3c7cc 42%, #b7bbc0 62%, #ced2d7 100%)',
        ].join(','),
      }}
    >
      <div className="flex items-baseline justify-between border-b border-gray-500 pb-1.5">
        <span className="text-[10px] font-semibold tracking-[0.18em] text-gray-700">FAIXAS</span>
        <span className="text-[10px] text-gray-600">
          {query.trim() && visibleTracks.length !== tracks.length
            ? `${visibleTracks.length} / ${tracks.length}`
            : tracks.length}
        </span>
      </div>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        disabled={disabled || tracks.length === 0}
        placeholder="Buscar faixa..."
        className="my-2 rounded-sm border border-gray-500 bg-gray-100/80 px-2 py-1 text-[11px] text-gray-800 shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)] placeholder:text-gray-500 focus:outline-none disabled:opacity-40"
      />

      {/* Teto de 16 faixas visíveis, o resto no scroll: linha de altura fixa
          (daí o truncate, com o nome completo no title) para a conta fechar.
          min-h-0 é o que permite o overflow rolar dentro de um flex column;
          sem ele o ul cresce e empurra a altura da coluna. */}
      {visibleTracks.length > 0 ? (
        <ul
          className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto pr-1"
          style={{ maxHeight: `calc(16 * ${ROW_HEIGHT_PX}px + 15 * 2px)` }}
        >
          {visibleTracks.map(({ track, index }) => (
            <li key={track.path}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSelectTrack(index)}
                title={track.path}
                style={{ height: ROW_HEIGHT_PX }}
                className={`block w-full truncate rounded-[2px] border px-1.5 text-left text-[11px] leading-[22px] disabled:opacity-40 ${
                  currentTrackPath === track.path
                    ? 'border-gray-600 bg-gray-700 text-gray-100'
                    : 'border-gray-500 bg-gray-200/70 text-gray-800 hover:bg-gray-100'
                }`}
              >
                {track.name}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="flex flex-1 items-center justify-center px-2 text-center text-[11px] text-gray-600">
          {tracks.length === 0
            ? 'Selecione uma pasta ou uma música no painel.'
            : 'Nenhuma faixa com esse nome.'}
        </p>
      )}
    </aside>
  )
}
