# PRD: Player de áudio estilo Pioneer CT-F1000

Data de Atualização: 31-07-2026_Versão 1.09

## Visão geral

App web pessoal de reprodução de áudio local, com interface skeuomórfica que replica o painel do deck de cassete Pioneer CT-F1000 (referência visual anexa). O objetivo é ter uma experiência de reprodução de música local com estética retrô fiel, não um player genérico com casca vintage.

## Objetivo

Reproduzir arquivos de áudio armazenados em uma pasta local do usuário (MP3,
WAV, FLAC, M4A/AAC, OGG), com controles de transporte funcionais e indicação
visual de qual faixa está tocando, tudo dentro de uma interface que reproduz
fielmente o layout, proporções e cores do deck de referência.

## Usuário

Uso pessoal, um único usuário, sem necessidade de contas, login ou sincronização entre dispositivos.

## Referência visual

Pioneer CT-F1000, deck de cassete stereo dos anos 80, acabamento em alumínio escovado prateado.

**Metade esquerda do painel:** compartimento de fita com tampa articulada rotulada "AUTOMATIC CrO2 TAPE SELECTOR". Abaixo, PITCH CONTROL (knob pequeno à esquerda) e botões de transporte em fileira: REW, FF, STOP, PLAY, REC. Switch de POWER (ON/OFF) no canto inferior esquerdo.

**Metade direita do painel:** dois VU meters analógicos lado a lado, escala em dB de -40 a +5, ponteiro em arco. Luzes indicadoras acima de cada meter: PEAK +5dB (vermelho), REC (vermelho), ON TOP (verde), CrO2 (verde). Abaixo dos VU meters, três knobs grandes: ENHANCER, BALANCE, VOLUME. Contador MEMORY STOP/PLAY (display numérico estilo odômetro) com switches RESET e ON/OFF. Switches menores: PAUSE, LOOP, RAND, MENU (MAIN/OFF/PREF), TAPE (Fe-Cr/STD/CrO2), BIAS (70/120/70), DSP MANAGER com EQ, FLANGER e CHORUS (knobs pequenos), MONITOR (ON/OFF), jaques PHONES e MIC (L/R).

**Rodapé:** logo DOLBY SYSTEM, logo PIONEER, texto "STEREO CASSETTE TAPE DECK", modelo "CT-F1000".

**Paleta:** tons de prata e cinza metálico, texto preto, vermelho nos indicadores REC/PEAK, verde nos indicadores de status, fundo bege/creme nos mostradores dos VU meters.

## Requisitos funcionais

### Seleção de pasta

- Botão próprio e visível no painel (posição discreta, ex: perto do compartimento de fita) que abre o seletor nativo de diretório do sistema operacional ao ser clicado
- Ao selecionar, o app varre a pasta e suas subpastas (recursivo) em busca de
  arquivos de áudio suportados (`.mp3`, `.wav`, `.flac`, `.m4a`, `.aac`,
  `.ogg`) e monta a lista de faixas
- Nome da pasta selecionada fica visível ao lado do botão, junto com a
  contagem de faixas encontradas (ou aviso de que nenhuma foi encontrada),
  para confirmar que a varredura funcionou
- As faixas encontradas aparecem como uma lista clicável no rodapé do
  painel; clicar carrega a faixa, e a que está tocando fica destacada
- A pasta escolhida é lembrada entre sessões, sem precisar ser selecionada novamente a cada abertura do app

### Transporte e reprodução

- PLAY, PAUSE, STOP, FF e REW, todos funcionais
- FF e REW têm duplo comportamento, como no deck real: clique curto pula
  para a próxima faixa / faixa anterior; manter apertado avança ou
  retrocede dentro da faixa atual, em passos contínuos. Com uma única
  faixa na pasta, o clique não faz nada (não há para onde pular)
- VOLUME controla o volume real do áudio
- Indicador de faixa atual: nome do arquivo, ou título e artista quando a
  metadata estiver disponível, exibido como letreiro corrido (esquerda
  para direita, velocidade legível) numa faixa no rodapé do painel — vai
  da borda esquerda (altura do botão de seleção de pasta) até pouco antes
  da assinatura central. Decisão do usuário que substitui o display
  estático inicialmente previsto na área do MEMORY STOP/PLAY, que manteve
  ali apenas o contador de tempo e a barra de progresso
- VU meters animados, refletindo em tempo real a amplitude do áudio tocando, um meter por canal
- Barra de progresso da faixa, discreta, sem quebrar o visual retrô
- RESET é funcional: reinicia a faixa atual do zero (0:00), sem trocar de faixa nem interromper a reprodução se estiver tocando
- STOP interrompe a reprodução mas mantém a posição da faixa, como uma fita
  que para onde está. Zerar a posição é exclusividade do RESET
- PAUSE é um switch: levantado segura a faixa onde está; baixado retoma a
  reprodução, mas só se estava tocando no momento em que foi pausada.
  Apertar PLAY solta o PAUSE
- Contador MEMORY STOP/PLAY exibe o tempo decorrido da faixa em quatro
  dígitos no formato MMSS (ex: 3:42 = `0342`), saturando em `9959`

### Energia (POWER)

- Switch POWER é funcional: alterna entre estado ligado e desligado
- Ao desligar: pausa a reprodução imediatamente, apaga a luz ON TOP, e desabilita a interação com os demais controles (transporte, volume, seleção de pasta) até religar
- Ao religar: reativa os controles e a luz ON TOP, mas não retoma a reprodução sozinho, o usuário precisa apertar PLAY novamente
- Estado do POWER não é persistido entre sessões, o app sempre abre ligado

### Controles decorativos

PITCH CONTROL, ENHANCER, BALANCE, DSP MANAGER (EQ/FLANGER/CHORUS), MENU, TAPE, BIAS, RAND, LOOP, MONITOR, MIC, PHONES: fazem parte do visual e respondem à interação (clique, arraste) como um controle físico responderia, sem necessidade de lógica de áudio real.

Luzes indicadoras: REC nunca acende (não há função de gravação), ON TOP reflete o estado real do POWER, PEAK acende quando o volume do áudio ultrapassa um limiar definido.

Melhoria opcional, não obrigatória: BALANCE controlando o pan estéreo real via Web Audio API.

## Requisitos técnicos

- React 18, Vite, TypeScript, Tailwind CSS
- File System Access API (`showDirectoryPicker`) para seleção de pasta, com aviso claro caso o navegador não suporte (Firefox e Safari não suportam)
- Persistência do handle de diretório via IndexedDB (idb-keyval)
- Web Audio API para reprodução, análise de amplitude (VU meters) e, opcionalmente, pan estéreo
- music-metadata para leitura de metadata (ID3, Vorbis Comment, etc. conforme
  o formato), com fallback para nome do arquivo. Substitui
  music-metadata-browser (deprecated pelo autor, com vulnerabilidades
  conhecidas sem correção não-breaking)
- Formatos de áudio suportados: MP3, WAV, FLAC, M4A/AAC, OGG — os mais
  comuns tocados nativamente pelo elemento `<audio>` em navegadores
  Chromium, sem necessidade de decoder externo
- Controles visuais (knobs, switches) em SVG ou CSS customizado, sem `<input type="range">` nativo
- Sem necessidade de responsividade mobile

## Fora de escopo

- Backend, autenticação, múltiplos usuários
- Sincronização em nuvem ou entre dispositivos
- Equalizador gráfico funcional real
- Gravação de áudio
- Suporte a formatos além dos listados em Requisitos técnicos
- Adaptação para mobile

## Critérios de sucesso

1. O app roda localmente com `npm run dev`
2. O botão de seleção de pasta abre o diálogo nativo do sistema operacional
3. A pasta escolhida é lembrada nas próximas aberturas do app, sem nova seleção manual
4. A lista de arquivos de áudio suportados é montada corretamente a partir da pasta selecionada
5. Os controles de transporte (play, pause, stop, avançar, voltar) funcionam com arquivos reais
6. O nome da faixa atual aparece em destaque, atualizado a cada troca de música
7. Os VU meters se movem de forma visivelmente correlacionada ao áudio tocando
8. O visual geral é reconhecível como o deck de referência, em proporções, cores e disposição dos elementos, não uma interface genérica de player com aparência retrô solta
9. O switch POWER pausa a reprodução e desabilita os demais controles quando desligado, e os reativa quando ligado
10. O botão RESET reinicia a faixa atual do zero sem trocar de faixa

## Fluxo de publicação

Ao final da implementação, o app deve ser testado localmente pelo usuário
(`npm run build && npm run preview`, no navegador) antes de qualquer commit
no Git e antes do deploy no Vercel. Aprovação do usuário é obrigatória antes
de cada uma dessas duas etapas (Git, depois Vercel).

## Questões em aberto

Nenhuma no momento. Decisão registrada: a varredura de pasta é recursiva
(inclui subpastas), decidido na Etapa 2 após teste real do usuário mostrar
faixas organizadas em subpastas (ex: "04 Mídia/MP3").
