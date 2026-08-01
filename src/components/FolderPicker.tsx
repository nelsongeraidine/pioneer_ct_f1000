interface FolderPickerProps {
  folderName: string | null
  trackCount: number
  error: string | null
  onPick: () => void
  disabled?: boolean
}

// Botão de seleção de pasta com confirmação explícita do resultado da
// varredura: sem o contador, a única pista de que os arquivos foram lidos
// era a lista minúscula no rodapé, e a pasta parecia não ter sido
// reconhecida.
export function FolderPicker({
  folderName,
  trackCount,
  error,
  onPick,
  disabled,
}: FolderPickerProps) {
  return (
    <div className="flex items-center gap-2 text-xs text-gray-700">
      <button
        type="button"
        onClick={onPick}
        disabled={disabled}
        className="shrink-0 rounded-sm border border-gray-500 bg-gray-200 px-2 py-1 text-gray-800 hover:bg-gray-100 disabled:opacity-40"
      >
        Selecionar pasta
      </button>
      {error ? (
        <span className="text-red-700">{error}</span>
      ) : (
        folderName && (
          <span className="truncate text-[11px] text-gray-600">
            <span className="font-semibold">{folderName}</span>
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
