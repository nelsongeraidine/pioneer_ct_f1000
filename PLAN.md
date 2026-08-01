# PLAN.md

Data de Atualização: 01-08-2026_Versão 1.25

Plano de implementação do player MP3 estilo Pioneer CT-F1000. Referência de
requisitos: @PRD.md. Referência de regras e arquitetura: @CLAUDE.md.

## Etapas

1. **Setup do projeto**: Vite + React + TypeScript + Tailwind, estrutura de
   pastas (`src/components`, `src/hooks`, `src/types`).
2. **Seleção de faixas**: componente SourcePicker com dois botões —
   "Selecionar pasta" (`showDirectoryPicker`, varredura recursiva de arquivos
   de áudio suportados `.mp3`, `.wav`, `.flac`, `.m4a`, `.aac`, `.ogg`,
   handle persistido via idb-keyval) e "Selecionar música"
   (`showOpenFilePicker`, seleção múltipla, sem persistência). ✅ Concluída.
3. **Leitura de metadata**: integração com music-metadata, fallback para
   nome do arquivo quando não houver metadata. ✅ Concluída (hook
   `useTrackMetadata`, leitura sob demanda por faixa, testada com arquivo
   real).
4. **Motor de áudio**: hook `useAudioPlayer` com AudioContext, play, pause,
   stop, avançar e voltar faixa, controle de volume. ✅ Concluída (POWER e
   RESET incluídos, testada com áudio real).
5. **VU meters**: hook `useVuMeter` lendo AnalyserNode, componente VuMeter em
   SVG com ponteiro animado via requestAnimationFrame. ✅ Concluída (RMS por
   canal L/R, testada com áudio real). Gauge ainda simples — fidelidade
   visual ao mostrador -40/+5dB do Pioneer entra na Etapa 6.
6. **Interface do painel**: componentes visuais do deck (compartimento de
   fita, transporte, knobs, switches, luzes indicadoras), fiéis à referência
   visual do PRD. Painel deve escalar para ocupar boa parte da viewport em
   telas desktop, sem ficar pequeno (o suporte a celular veio depois, na
   versão 1.25 deste plano, com um recorte do painel — ver PRD).
7. **Indicador de faixa atual e barra de progresso**: TrackDisplay reaproveitando
   a área do MEMORY STOP/PLAY. ✅ Concluída (título/artista, barra de
   progresso e contador MMSS, todos ligados ao player real).
8. **Controles decorativos**: interação visual sem lógica de áudio real
   (ENHANCER, DSP MANAGER, BIAS, TAPE, MENU, RAND, LOOP, MIC, PHONES). ✅
   Concluída. Knob/ToggleSwitch já respondiam a clique/arraste por serem
   genéricos; criado ThreeWaySwitch para MENU/TAPE/BIAS, que o PRD define
   como controles de 3 posições (estavam simplificados para 2).
9. **Verificação final**: checklist de critérios de sucesso do @PRD.md. ✅
   Concluída — 10 critérios conferidos, build e lint limpos.
10. **Entrega**: build local (`npm run build && npm run preview`) para o
    usuário testar no navegador e aprovar. Só depois da aprovação: `git init`
    / commit, e então deploy no Vercel. Não é gerado como Claude Artifact —
    o app usa File System Access API e é multi-arquivo, incompatível com o
    sandbox de Artifact (HTML único, CSP restrita).

## Status atual

Etapas 1 a 9 concluídas. Etapa 10 em andamento: build de produção rodando
e aprovado visualmente pelo usuário, **falta a bateria final de testes
manuais antes do Git e do Vercel**.

### Retomar daqui (sessão de 01-08-2026)

Rodar `npm run build && npm run preview` (porta 4173) e pedir ao usuário
para validar, com uma pasta contendo **duas ou mais faixas**:

1. FF/REW — clique curto pula de faixa, segurar avança/retrocede dentro
   da faixa (implementado, ainda **não testado com áudio real**)
2. Letreiro do nome da faixa correndo no rodapé
3. Barra de progresso enchendo e contador MMSS subindo
4. STOP mantendo a posição; RESET zerando sem trocar de faixa
5. PAUSE (switch) segurando e retomando
6. POWER desligando/religando os controles
7. Switches de 3 posições (MENU/TAPE/BIAS)

Repositório Git criado em 01-08-2026:
https://github.com/nelsongeraidine/pioneer_ct_f1000.

Deploy feito em 01-08-2026: https://pioneer-ct-f1000.vercel.app. O projeto
foi importado na Vercel a partir do repositório, então todo push na `main`
republica sozinho — não há etapa manual de deploy.

## Histórico de atualizações

- 01-08-2026_Versão 1.25: Suporte a celular, mudança de escopo pedida pelo usuário (o PRD dizia "sem adaptação para mobile"). Duas frentes: (1) a File System Access API não existe em nenhum navegador de celular — verificado na tabela de compatibilidade —, então entrou uma queda para `<input type="file">`, e `Track.fileHandle` virou `Track.getFile()` para abstrair a origem; isso também destrava Firefox e Safari no desktop; (2) layout responsivo por breakpoint `md`, com o celular mostrando o recorte definido pelo usuário: fita, transporte, seleção e os três knobs grandes (reduzidos de 92px para 64px, já que três knobs com escala não cabem em 390px). Medido: sem rolagem horizontal em 390px, e desktop inalterado.
- 01-08-2026_Versão 1.24: Deploy em produção na Vercel (https://pioneer-ct-f1000.vercel.app), importado a partir do repositório, com republicação automática a cada push na `main`. Conferido no ar: layout idêntico ao local e nenhum erro de console (os dois avisos de AudioContext são a política de autoplay do Chrome, já tratada pelo `resume()` no play).
- 01-08-2026_Versão 1.23: CLAUDE.md e README sincronizados com o dia: grafo de áudio atualizado (eq, enhancer, panner, flanger, chorus e o mixGain de renormalização), PITCH documentado como `playbackRate` fora do grafo, duas origens de faixas, TrackList e SourcePicker na estrutura. Removida do README a menção de que não havia equalizador funcional, que deixou de ser verdade. Tudo aprovado pelo usuário e subido para o GitHub.
- 01-08-2026_Versão 1.22: PITCH deixou de ser decorativo: varia `playbackRate` em ±6%, com `preservesPitch = false` para a afinação acompanhar a velocidade como na fita. Verificado no navegador que trocar o `src` zera o `playbackRate` (mas mantém o `preservesPitch`), então a taxa é reaplicada a cada faixa carregada — sem isso o PITCH se perderia ao trocar de música, com o knob ainda fora do centro.
- 01-08-2026_Versão 1.21: LOOP e RAND deixaram de ser decorativos. O handler de fim de faixa saiu do `nextRef` para um `endedRef` próprio, onde LOOP tem precedência sobre RAND. Sorteio exclui a faixa atual, validado com 200 mil tiragens por posição (distribuição uniforme, nunca repete a atual, bordas corretas). TAPE, BIAS e MENU seguem decorativos por decisão do usuário: são controles de gravação ou sem original a imitar, e forçar função neles seria enfeite disfarçado de recurso.
- 01-08-2026_Versão 1.20: DSP MANAGER (EQ, FLANGER, CHORUS) deixou de ser decorativo. EQ virou lowshelf em 120 Hz (par grave do ENHANCER); flanger e chorus viraram atrasos modulados em paralelo, gerados por um helper único (`createModulatedDelay`) que só muda os números. Medição em OfflineAudioContext mostrou pico de 2.44 com os efeitos no máximo, o que distorceria: entrou um ganho de mistura renormalizando pelo total de sinais (pico voltou a ~1.0), com os analisadores dos VUs movidos para depois dele.
- 01-08-2026_Versão 1.19: BALANCE e ENHANCER deixaram de ser decorativos, a pedido do usuário. Grafo de áudio passou a ser source → gain → enhancer (highshelf 3.5 kHz, ±12 dB) → panner (StereoPannerNode) → destination, com os analisadores dos VUs pendurados no panner para que os ponteiros reajam ao BALANCE. PRD atualizado: os dois saíram da lista de controles decorativos.
- 01-08-2026_Versão 1.18: Letreiro do rodapé teve a largura máxima reduzida de 46% para 36%, pois com o painel mais estreito (1180px) o texto corrido passava por cima da assinatura "by Nelson Geraidine".
- 01-08-2026_Versão 1.17: Lista limitada a 16 faixas visíveis, com o restante na rolagem interna. Motivo: com 222 faixas a coluna crescia junto com o conteúdo e a página inteira passava a rolar. Linha virou altura fixa (24px, nome truncado com tooltip) para o teto ser previsível. Medido no navegador: coluna e deck com 578px, lista com 414px e nenhuma rolagem de página.
- 01-08-2026_Versão 1.16: Lista de faixas saiu do rodapé do painel e virou coluna vertical à direita do deck (novo componente TrackList), com rolagem própria e campo de busca por nome. Motivo: a tirinha horizontal de chips virava um paredão ilegível já com 16 faixas, e não havia como achar uma música específica. O deck encolheu de `min(1500px, 94vw)` para `min(1180px, 72vw)` para abrir espaço.
- 01-08-2026_Versão 1.15: Projeto subido para o GitHub (nelsongeraidine/pioneer_ct_f1000). Segunda origem de faixas adicionada a pedido do usuário: FolderPicker virou SourcePicker, com "Selecionar música" usando `showOpenFilePicker`. Motivo: o diálogo nativo de diretório lista apenas subpastas, nunca arquivos, então não havia como escolher uma música específica — o usuário via "Nenhum item corresponde à pesquisa" numa pasta cheia de MP3. Ao trocar de origem, a primeira faixa da nova lista passa a ficar carregada sem tocar.
- 27-07-2026_Versão 1.00: criação inicial do plano.
- 27-07-2026_Versão 1.01: PRD atualizado para tornar POWER e RESET funcionais (POWER pausa e desabilita controles ao desligar; RESET reinicia a faixa atual do zero). Etapa 4 (motor de áudio) passa a incluir essa lógica.
- 31-07-2026_Versão 1.02: adicionada Etapa 10 (Entrega) — build local para teste do usuário antes de subir para o Git e fazer deploy no Vercel.
- 31-07-2026_Versão 1.03: escopo ampliado de MP3-only para múltiplos formatos de áudio (MP3, WAV, FLAC, M4A/AAC, OGG); troca de music-metadata-browser (deprecated, com vulnerabilidades) por music-metadata.
- 31-07-2026_Versão 1.04: Etapa 2 concluída. Varredura de pasta passou a ser recursiva (inclui subpastas) após teste real do usuário mostrar faixas organizadas em subpastas — decisão que fecha a questão em aberto do PRD.
- 31-07-2026_Versão 1.05: Etapa 3 implementada (hook useTrackMetadata). Usuário pediu que o painel (Etapa 6) não fique pequeno em telas desktop — confirmado que o escopo mobile continua fora (ver PRD), só reforça tamanho/escala em desktop.
- 31-07-2026_Versão 1.06: Etapa 4 concluída (hook useAudioPlayer: play/pause/stop/FF/REW/reset/volume/power), testada com áudio real pelo usuário.
- 31-07-2026_Versão 1.07: Etapa 5 concluída (hook useVuMeter com AnalyserNode L/R, componente VuMeter em SVG), testada com áudio real pelo usuário.
- 31-07-2026_Versão 1.14: Feedback da seleção de pasta reforçado — FolderPicker passou a mostrar nome da pasta + contagem de faixas (ou "nenhuma faixa encontrada"), e a lista de faixas virou botões legíveis com destaque na faixa atual. Motivo: após o nome da faixa migrar para o letreiro do rodapé, escolher a pasta deixou de dar sinal visível de que os arquivos foram lidos, e parecia que o mp3 não era reconhecido. Investigado e descartado bug de varredura ou de layout (medido: a lista cabe dentro do painel).
- 31-07-2026_Versão 1.13: Novo componente TrackMarquee — nome da faixa virou letreiro corrido no rodapé (da borda esquerda até antes da assinatura), a pedido do usuário. TrackDisplay (perto dos knobs) manteve só a barra de progresso e o contador MEMORY.
- 31-07-2026_Versão 1.12: Etapa 9 concluída — checklist dos 10 critérios de sucesso do PRD conferido, build e lint limpos.
- 31-07-2026_Versão 1.11: Etapa 8 concluída (controles decorativos). Novo componente ThreeWaySwitch para MENU/TAPE/BIAS, que o PRD define como 3 posições.
- 31-07-2026_Versão 1.10: Etapa 7 concluída. Novo componente TrackDisplay (título/artista + barra de progresso), reaproveitando a área do MEMORY STOP/PLAY. Removida a duplicação do rótulo da faixa no rodapé.
- 31-07-2026_Versão 1.09: FF e REW ganharam duplo comportamento (clique pula faixa, segurar avança/retrocede dentro da faixa). Corrigido o caso da pasta com faixa única, em que o salto por ciclo caía na própria faixa e a reiniciava.
- 31-07-2026_Versão 1.08: Etapa 6 (painel) concluída, redesenhada a partir de fotos reais do deck enviadas pelo usuário. Contador MEMORY ligado ao tempo real (parte da Etapa 7). Correção de bug: STOP zerava a posição da faixa, invadindo a função do RESET — agora mantém a posição. PAUSE deixou de ser decorativo e passou a ser funcional, como o PRD já exigia.
