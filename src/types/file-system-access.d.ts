// Ainda não incluído na lib DOM padrão do TypeScript. Cobre só o que o app
// usa: seleção de pasta e de arquivos avulsos, e verificação de permissão
// persistida.
export {}

declare global {
  interface OpenFilePickerOptions {
    multiple?: boolean
    // Cada entrada de accept mapeia um MIME type para as extensões aceitas.
    types?: { description?: string; accept: Record<string, string[]> }[]
  }

  interface FileSystemPermissionDescriptor {
    mode?: 'read' | 'readwrite'
  }

  interface FileSystemHandle {
    queryPermission(descriptor?: FileSystemPermissionDescriptor): Promise<PermissionState>
    requestPermission(descriptor?: FileSystemPermissionDescriptor): Promise<PermissionState>
  }

  interface Window {
    showDirectoryPicker(): Promise<FileSystemDirectoryHandle>
    showOpenFilePicker(options?: OpenFilePickerOptions): Promise<FileSystemFileHandle[]>
  }
}
