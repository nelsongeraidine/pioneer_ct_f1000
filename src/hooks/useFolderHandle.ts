import { useCallback, useEffect, useState } from 'react'
import { get, set } from 'idb-keyval'
import type { Track } from '../types/track.types'

const HANDLE_KEY = 'pionerr-folder-handle'
const SUPPORTED_EXTENSIONS = ['.mp3', '.wav', '.flac', '.m4a', '.aac', '.ogg']

function isSupportedAudioFile(name: string): boolean {
  const lower = name.toLowerCase()
  return SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext))
}

// Varredura recursiva: PRD decidiu incluir subpastas, já que faixas costumam
// estar organizadas em subdiretórios (ex: "04 Mídia/MP3").
async function scanFolder(dirHandle: FileSystemDirectoryHandle, parentPath = ''): Promise<Track[]> {
  const tracks: Track[] = []
  for await (const entry of dirHandle.values()) {
    const path = parentPath ? `${parentPath}/${entry.name}` : entry.name
    if (entry.kind === 'file' && isSupportedAudioFile(entry.name)) {
      tracks.push({ name: entry.name, path, getFile: () => entry.getFile() })
    } else if (entry.kind === 'directory') {
      tracks.push(...(await scanFolder(entry, path)))
    }
  }
  return tracks.sort((a, b) => a.path.localeCompare(b.path))
}

// Sem showDirectoryPicker no window, o navegador não suporta File System
// Access API (caso do Firefox e Safari, ver PRD.md).
function isFileSystemAccessSupported(): boolean {
  return 'showDirectoryPicker' in window
}

export function useFolderHandle() {
  const [sourceName, setSourceName] = useState<string | null>(null)
  const [tracks, setTracks] = useState<Track[]>([])
  const [error, setError] = useState<string | null>(null)
  const isSupported = isFileSystemAccessSupported()

  const loadFromHandle = useCallback(async (dirHandle: FileSystemDirectoryHandle) => {
    const foundTracks = await scanFolder(dirHandle)
    setSourceName(dirHandle.name)
    setTracks(foundTracks)
    setError(null)
  }, [])

  // Ao abrir o app, tenta reaproveitar o handle persistido (PRD: pasta
  // lembrada entre sessões). Permissão de diretório não é persistida pelo
  // navegador, então é preciso confirmar de novo via queryPermission.
  useEffect(() => {
    if (!isSupported) return
    ;(async () => {
      const storedHandle = await get<FileSystemDirectoryHandle>(HANDLE_KEY)
      if (!storedHandle) return
      const permission = await storedHandle.queryPermission({ mode: 'read' })
      if (permission === 'granted') {
        await loadFromHandle(storedHandle)
      }
    })()
  }, [isSupported, loadFromHandle])

  const pickFolder = useCallback(async () => {
    if (!isSupported) {
      setError('Este navegador não suporta seleção de pasta (use Chrome, Edge ou Brave).')
      return
    }
    try {
      const dirHandle = await window.showDirectoryPicker()
      await set(HANDLE_KEY, dirHandle)
      await loadFromHandle(dirHandle)
    } catch (err) {
      // Cancelamento do diálogo nativo não é um erro a reportar.
      if (err instanceof DOMException && err.name === 'AbortError') return
      console.error('[pickFolder] falha ao ler a pasta:', err)
      setError(`Falha ao ler a pasta: ${err instanceof Error ? err.message : String(err)}`)
    }
  }, [isSupported, loadFromHandle])

  // O seletor de pasta do sistema lista apenas subpastas, nunca arquivos: para
  // escolher uma faixa específica é preciso o diálogo de abrir arquivo, que
  // mostra as músicas e aceita seleção múltipla (Ctrl+clique / Ctrl+A).
  // A seleção não é persistida no IndexedDB — guardar centenas de handles
  // avulsos custa caro e a permissão teria de ser reconcedida do mesmo jeito.
  const pickFiles = useCallback(async () => {
    if (!isSupported) {
      setError('Este navegador não suporta seleção de arquivos (use Chrome, Edge ou Brave).')
      return
    }
    try {
      const fileHandles = await window.showOpenFilePicker({
        multiple: true,
        types: [{ description: 'Áudio', accept: { 'audio/*': SUPPORTED_EXTENSIONS } }],
      })
      // Sem pasta raiz, o nome do arquivo é a própria chave: uma seleção
      // múltipla vem sempre de um único diretório, então não há colisão.
      const pickedTracks: Track[] = fileHandles.map((fileHandle) => ({
        name: fileHandle.name,
        path: fileHandle.name,
        getFile: () => fileHandle.getFile(),
      }))
      setSourceName('Seleção avulsa')
      setTracks(pickedTracks)
      setError(null)
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      console.error('[pickFiles] falha ao ler os arquivos:', err)
      setError(`Falha ao ler os arquivos: ${err instanceof Error ? err.message : String(err)}`)
    }
  }, [isSupported])

  // Caminho para onde a File System Access API não existe — o caso de todos
  // os navegadores de celular. O <input type="file"> entrega objetos File
  // prontos, sem handle e portanto sem persistência entre sessões.
  const loadFiles = useCallback((fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const pickedTracks: Track[] = Array.from(fileList)
      .filter((file) => isSupportedAudioFile(file.name))
      .map((file) => ({
        name: file.name,
        path: file.name,
        getFile: () => Promise.resolve(file),
      }))
    if (pickedTracks.length === 0) {
      setError('Nenhum arquivo de áudio suportado na seleção.')
      return
    }
    setSourceName('Seleção avulsa')
    setTracks(pickedTracks)
    setError(null)
  }, [])

  return { sourceName, tracks, error, isSupported, pickFolder, pickFiles, loadFiles }
}
