import { useRef } from 'react'

interface SourcePickerProps {
  sourceName: string | null
  trackCount: number
  error: string | null
  onPickFolder: () => void
  onPickFiles: () => void
  // Caminho alternativo para onde a File System Access API não existe.
  onLoadFiles: (files: FileList | null) => void
  isFileSystemSupported: boolean
  disabled?: boolean
}

// Duas origens de faixas, porque os diálogos nativos servem a propósitos
// diferentes: o de pasta carrega a biblioteca inteira (e é o único que o
// navegador lembra entre sessões), o de arquivo lista as músicas na tela e
// permite escolher uma faixa específica. O contador confirma o resultado da
// leitura: sem ele, a única pista era a lista minúscula no rodapé, e a pasta
// parecia não ter sido reconhecida.
export function SourcePicker({
  sourceName,
  trackCount,
  error,
  onPickFolder,
  onPickFiles,
  onLoadFiles,
  isFileSystemSupported,
  disabled,
}: SourcePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const buttonClass =
    'shrink-0 rounded-sm border border-gray-500 bg-gray-200 px-2 py-1 text-gray-800 hover:bg-gray-100 disabled:opacity-40'

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-700">
      {isFileSystemSupported ? (
        <>
          <button type="button" onClick={onPickFolder} disabled={disabled} className={buttonClass}>
            Selecionar pasta
          </button>
          <button type="button" onClick={onPickFiles} disabled={disabled} className={buttonClass}>
            Selecionar música
          </button>
        </>
      ) : (
        // Celular (e Firefox/Safari no desktop): sem File System Access API,
        // o input de arquivo é o único caminho — e funciona em todo lugar.
        <>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            className={buttonClass}
          >
            Selecionar músicas
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="audio/*,.mp3,.wav,.flac,.m4a,.aac,.ogg"
            className="hidden"
            onChange={(event) => {
              onLoadFiles(event.target.files)
              // Zera o valor para que reescolher os mesmos arquivos dispare
              // o onChange de novo.
              event.target.value = ''
            }}
          />
        </>
      )}
      {error ? (
        <span className="text-red-700">{error}</span>
      ) : (
        sourceName && (
          <span className="truncate text-[11px] text-gray-600">
            <span className="font-semibold">{sourceName}</span>
            {' · '}
            {trackCount === 0
              ? 'nenhuma faixa encontrada'
              : `${trackCount} ${trackCount === 1 ? 'faixa' : 'faixas'}`}
          </span>
        )
      )}
    </div>
  )
}
