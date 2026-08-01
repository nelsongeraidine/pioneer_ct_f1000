# Pioneer CT-F1000 — Player de áudio skeuomórfico

No ar em **https://pioneer-ct-f1000.vercel.app** (Chrome, Edge ou Brave).

Um player de música local que não é um player genérico com casca vintage: é
uma réplica do painel do **Pioneer CT-F1000**, o deck de cassete stereo da
Pioneer de 1977, desenhado inteiro em CSS e SVG — sem uma única imagem.

Você aponta para uma pasta do seu computador — ou escolhe músicas uma a uma —
e ele toca os arquivos de áudio de lá, com os VU meters analógicos reagindo à
amplitude real do som e os carretéis da fita girando enquanto a música roda.
Os controles do painel não são enfeite: BALANCE, EQ, ENHANCER, FLANGER,
CHORUS e PITCH processam o áudio de verdade.

## Como é

Alumínio escovado, gaveta de fita com os carretéis à vista, dois VU meters
de ponteiro com escala de -40 a +5 dB, teclas de transporte com relevo,
knobs cromados de aro serrilhado e alavancas correndo em fendas recessadas.
Tudo desenhado com gradientes, sombras e SVG.

## O que funciona de verdade

- **Reprodução** de MP3, WAV, FLAC, M4A/AAC e OGG a partir de uma pasta local
  ou de músicas escolhidas uma a uma
- **Transporte completo**: PLAY, PAUSE (switch), STOP, FF e REW
  - Clique curto em FF/REW pula de faixa
  - Manter apertado avança ou retrocede dentro da faixa atual
  - STOP mantém a posição da fita; só o RESET zera
- **LOOP** repete a faixa e **RAND** sorteia a próxima (LOOP tem precedência)
- **VU meters** por canal (L/R), lendo a amplitude RMS do áudio em tempo real
  via `AnalyserNode`, com a curva de escala não-linear de um VU real
- **Carretéis giram** enquanto a faixa toca
- **VOLUME** controla o ganho real do áudio
- **BALANCE** controla o pan estéreo real, e os VU meters acompanham
- **ENHANCER** realça ou abafa os agudos (filtro highshelf em 3.5 kHz)
- **EQ** faz o mesmo com os graves (lowshelf em 120 Hz)
- **PITCH** varia a velocidade em ±6%, puxando a afinação junto, como a fita
- **FLANGER** e **CHORUS** são efeitos reais (atraso modulado), com o knob
  dosando quanto entra na mistura
- **POWER** pausa a reprodução e desabilita os demais controles
- **Contador MEMORY** de 4 dígitos (MMSS) e barra de progresso
- **Letreiro corrido** com título e artista lidos da metadata (ID3, Vorbis
  Comment etc.), com fallback para o nome do arquivo
- **Lista de faixas** em coluna ao lado do deck: 16 por vez, resto na rolagem,
  com busca por nome
- **A pasta é lembrada** entre sessões, via handle persistido no IndexedDB
- Luz **PEAK** acende acima de um limiar; **ON TOP** reflete o POWER

Os demais controles do painel (MENU, TAPE, BIAS, MONITOR, MIC, PHONES) são
decorativos, mas respondem ao clique e ao arraste como um controle físico
responderia. TAPE e BIAS ficaram assim de propósito: são ajustes de
gravação, sem função na reprodução nem no aparelho original.

## Requisitos

**Navegador baseado em Chromium** (Chrome, Edge, Brave, Opera) para a
experiência completa. O app usa a
[File System Access API](https://developer.mozilla.org/docs/Web/API/File_System_API)
para ler a pasta local e lembrá-la entre sessões.

Onde a File System Access API não existe — **todos os navegadores de
celular**, além de Firefox e Safari no desktop — o app cai para um
`<input type="file">` com seleção múltipla. Funciona, mas sem varredura de
subpastas e sem lembrar a seleção entre sessões.

**No celular** o painel mostra um recorte: fita, transporte, seleção de
faixas e os três knobs grandes. VU meters, contador e a fileira de switches
ficam para o desktop, onde há largura para eles.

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

Ao abrir, há duas formas de carregar faixas:

- **Selecionar pasta** — escolhe um diretório inteiro. A varredura é
  recursiva, então subpastas também entram, e a pasta é lembrada na próxima
  sessão.
- **Selecionar música** — abre o diálogo de arquivos com as músicas listadas,
  para escolher uma faixa específica ou várias de uma vez. Não entra em
  subpastas e não é lembrado entre sessões.

## Stack

|          |                                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------------- |
| UI       | React 19 + TypeScript + Vite                                                                              |
| Estilo   | Tailwind CSS v4 (plugin do Vite) + CSS inline para os controles                                           |
| Áudio   | Web Audio API (`GainNode`, `BiquadFilterNode`, `StereoPannerNode`, `DelayNode`, `AnalyserNode`) |
| Arquivos | File System Access API +`idb-keyval` para persistir o handle                                            |
| Metadata | `music-metadata`                                                                                        |

## Estrutura

```
src/
├── App.tsx              # único ponto com estado: liga os hooks e passa props
├── components/          # apresentação pura, sem lógica de áudio
│   ├── Deck.tsx         # monta o painel inteiro
│   ├── TapeCompartment.tsx
│   ├── VuMeter.tsx
│   ├── TransportButtons.tsx
│   ├── TrackList.tsx    # coluna de faixas com busca, ao lado do deck
│   ├── SourcePicker.tsx # botões de selecionar pasta / música
│   ├── Knob.tsx  ToggleSwitch.tsx  ThreeWaySwitch.tsx
│   └── ...
├── hooks/
│   ├── useAudioPlayer.ts    # motor de áudio, efeitos e grafo Web Audio
│   ├── useVuMeter.ts        # amplitude RMS por canal
│   ├── useFolderHandle.ts   # seleção de pasta/arquivos e persistência
│   └── useTrackMetadata.ts  # leitura de metadata com fallback
└── types/
```

O grafo de áudio é:

```
source → gain → eq → enhancer ─┬─────────────────┬→ panner → mixGain → destination
                               ├→ flanger (wet) ─┤                └→ splitter → analyserL/R
                               └→ chorus  (wet) ─┘
```

O `mixGain` renormaliza a soma do som seco com os efeitos — sem ele, abrir
flanger e chorus levava o pico de 1.0 para 2.44 e distorcia. Os analisadores
dos VU meters ficam depois dele, para os ponteiros mostrarem o que sai de
fato. O PITCH não é um nó do grafo: é o `playbackRate` do elemento de áudio,
com `preservesPitch` desligado para a afinação acompanhar a velocidade.

## Fora de escopo

Sem backend, sem contas, sem sincronização em nuvem. Não grava áudio (a
tecla REC é decorativa). No celular funciona, mas com um recorte do painel —
o aparelho inteiro é uma experiência de desktop.

## Licença

Uso pessoal. Pioneer e CT-F1000 são marcas da Pioneer Corporation; este é um
projeto independente, feito por admiração ao design do aparelho original.

by Nelson Geraidine
