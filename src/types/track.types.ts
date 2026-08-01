// Representa uma faixa encontrada na pasta selecionada pelo usuário.
// A metadata (título/artista) é preenchida depois, na Etapa 3.
export interface Track {
  name: string
  // Caminho relativo à pasta raiz selecionada (ex: "MP3/faixa01.mp3").
  // Usado como chave única, já que a varredura é recursiva e nomes podem
  // se repetir em subpastas diferentes.
  path: string
  fileHandle: FileSystemFileHandle
}
