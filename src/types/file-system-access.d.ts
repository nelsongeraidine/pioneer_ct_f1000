// Ainda não incluído na lib DOM padrão do TypeScript. Cobre só o que o app
// usa: seleção de pasta e verificação de permissão persistida.
export {}

declare global {
  interface FileSystemPermissionDescriptor {
    mode?: 'read' | 'readwrite'
  }

  interface FileSystemHandle {
    queryPermission(descriptor?: FileSystemPermissionDescriptor): Promise<PermissionState>
    requestPermission(descriptor?: FileSystemPermissionDescriptor): Promise<PermissionState>
  }

  interface Window {
    showDirectoryPicker(): Promise<FileSystemDirectoryHandle>
  }
}
