interface SourcePickerProps {
  sourceName: string | null
  trackCount: number
  error: string | null
  onPickFolder: () => void
  onPickFiles: () => void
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
  disabled,
}: SourcePickerProps) {
  const buttonClass =
    'shrink-0 rounded-sm border border-gray-500 bg-gray-200 px-2 py-1 text-gray-800 hover:bg-gray-100 disabled:opacity-40'

  return (
    <div className="flex items-center gap-2 text-xs text-gray-700">
      <button type="button" onClick={onPickFolder} disabled={disabled} className={buttonClass}>
        Selecionar pasta
      </button>
      <button type="button" onClick={onPickFiles} disabled={disabled} className={buttonClass}>
        Selecionar música
      </button>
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
