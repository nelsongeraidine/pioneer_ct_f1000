// Representa uma faixa escolhida pelo usuário, seja pela varredura de uma
// pasta, seja por seleção avulsa de arquivos.
// A metadata (título/artista) é preenchida depois, na Etapa 3.
export interface Track {
  name: string
  // Caminho relativo à pasta raiz selecionada (ex: "MP3/faixa01.mp3").
  // Usado como chave única, já que a varredura é recursiva e nomes podem
  // se repetir em subpastas diferentes.
  path: string
  // Abstrai a origem do arquivo: handle da File System Access API no
  // desktop, ou o próprio File do <input type="file"> onde essa API não
  // existe (todos os navegadores de celular).
  getFile: () => Promise<File>
}
