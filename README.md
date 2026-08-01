# Pioneer CT-F1000 — Player de áudio skeuomórfico

Um player de música local que não é um player genérico com casca vintage: é
uma réplica do painel do **Pioneer CT-F1000**, o deck de cassete stereo da
Pioneer de 1977, desenhado inteiro em CSS e SVG — sem uma única imagem.

Você aponta para uma pasta do seu computador e ele toca os arquivos de áudio
de lá, com os VU meters analógicos reagindo à amplitude real do som e os
carretéis da fita girando enquanto a música roda.

## Como é

Alumínio escovado, gaveta de fita com os carretéis à vista, dois VU meters
de ponteiro com escala de -40 a +5 dB, teclas de transporte com relevo,
knobs cromados de aro serrilhado e alavancas correndo em fendas recessadas.
Tudo desenhado com gradientes, sombras e SVG.

## O que funciona de verdade

- **Reprodução** de MP3, WAV, FLAC, M4A/AAC e OGG a partir de uma pasta local
- **Transporte completo**: PLAY, PAUSE (switch), STOP, FF e REW
  - Clique curto em FF/REW pula de faixa
  - Manter apertado avança ou retrocede dentro da faixa atual
  - STOP mantém a posição da fita; só o RESET zera
- **VU meters** por canal (L/R), lendo a amplitude RMS do áudio em tempo real
  via `AnalyserNode`, com a curva de escala não-linear de um VU real
- **Carretéis giram** enquanto a faixa toca
- **VOLUME** controla o ganho real do áudio
- **POWER** pausa a reprodução e desabilita os demais controles
- **Contador MEMORY** de 4 dígitos (MMSS) e barra de progresso
- **Letreiro corrido** com título e artista lidos da metadata (ID3, Vorbis
  Comment etc.), com fallback para o nome do arquivo
- **A pasta é lembrada** entre sessões, via handle persistido no IndexedDB
- Luz **PEAK** acende acima de um limiar; **ON TOP** reflete o POWER

Os demais controles do painel (PITCH, ENHANCER, BALANCE, DSP MANAGER,
MENU/TAPE/BIAS, LOOP, RAND, MONITOR) são decorativos, mas respondem ao
clique e ao arraste como um controle físico responderia.

## Requisitos

**Navegador baseado em Chromium** (Chrome, Edge, Brave, Opera). O app usa a
[File System Access API](https://developer.mozilla.org/docs/Web/API/File_System_API)
para ler a pasta local, e Firefox e Safari não a suportam — nesses o app
avisa em vez de quebrar.

Desktop apenas: não há adaptação para telas de celular.

## Rodando

```bash
npm install
npm run dev      # http://localhost:5173
```

Build de produção:

```bash
npm run build
npm run preview  # http://localhost:4173
```

Ao abrir, clique em **Selecionar pasta** e escolha um diretório com músicas.
A varredura é recursiva, então subpastas também entram.

## Stack

|          |                                                                  |
| -------- | ---------------------------------------------------------------- |
| UI       | React 19 + TypeScript + Vite                                     |
| Estilo   | Tailwind CSS v4 (plugin do Vite) + CSS inline para os controles  |
| Áudio   | Web Audio API (`AudioContext`, `GainNode`, `AnalyserNode`) |
| Arquivos | File System Access API +`idb-keyval` para persistir o handle   |
| Metadata | `music-metadata`                                               |

## Estrutura

```
src/
├── App.tsx              # único ponto com estado: liga os hooks e passa props
├── components/          # apresentação pura, sem lógica de áudio
│   ├── Deck.tsx         # monta o painel inteiro
│   ├── TapeCompartment.tsx
│   ├── VuMeter.tsx
│   ├── TransportButtons.tsx
│   ├── Knob.tsx  ToggleSwitch.tsx  ThreeWaySwitch.tsx
│   └── ...
├── hooks/
│   ├── useAudioPlayer.ts    # motor de áudio e grafo Web Audio
│   ├── useVuMeter.ts        # amplitude RMS por canal
│   ├── useFolderHandle.ts   # seleção, varredura e persistência da pasta
│   └── useTrackMetadata.ts  # leitura de metadata com fallback
└── types/
```

O grafo de áudio é `source → gain → destination` para o som, com um ramo
`gain → splitter → analyserL/analyserR` alimentando os VU meters.

## Fora de escopo

Sem backend, sem contas, sem sincronização em nuvem. Não grava áudio (a
tecla REC é decorativa), não tem equalizador funcional e não roda em mobile.

## Licença

Uso pessoal. Pioneer e CT-F1000 são marcas da Pioneer Corporation; este é um
projeto independente, feito por admiração ao design do aparelho original.

---

by Nelson Geraidine
