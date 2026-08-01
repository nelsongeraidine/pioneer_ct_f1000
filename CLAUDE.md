# CLAUDE.md

Data de Atualização: 01-08-2026_Versão 1.07

## Visão geral

App web pessoal que reproduz arquivos de áudio (MP3, WAV, FLAC, M4A/AAC,
OGG) de uma pasta local, com interface skeuomórfica replicando o deck de
cassete Pioneer CT-F1000. Uso próprio, sem backend, sem múltiplos usuários.
Desktop mostra o painel inteiro; abaixo do breakpoint `md` o celular recebe
um recorte (fita, transporte, seleção e os três knobs grandes).

## Arquitetura em uma página

React 19 + Vite + TypeScript + Tailwind v4 (plugin do Vite, sem
`tailwind.config`). `App.tsx` é o único ponto com estado: liga os hooks e
passa tudo por props para `Deck`, que monta o painel, e para `TrackList`,
a coluna de faixas ao lado (que guarda só o texto da busca, estado de UI). Componentes de
apresentação em `src/components`, todos sem estado de áudio: `Deck`,
`TapeCompartment`, `TransportButtons`, `VuMeter`, `Knob`, `ToggleSwitch`,
`ThreeWaySwitch`, `IndicatorLight`, `MemoryCounter`, `TrackDisplay`,
`TrackMarquee`, `SourcePicker`, `TrackList`. Lógica isolada em hooks
(`useAudioPlayer`, `useVuMeter`, `useFolderHandle`, `useTrackMetadata`),
nunca dentro de componentes visuais. Web Audio API para reprodução, efeitos
e VU meters; grafo: `source → gain → eq → enhancer → panner → mixGain →
destination`, com flanger e chorus em paralelo entre o enhancer e o panner,
e `mixGain → splitter → analyserL/R` alimentando os VUs. O `mixGain`
renormaliza a soma seco + efeitos, senão a saída estoura. PITCH é o
`playbackRate` do elemento de áudio, não um nó do grafo. File System Access
API para seleção de pasta (`showDirectoryPicker`) e de arquivos avulsos
(`showOpenFilePicker`), com queda para `<input type="file">` onde ela não
existe (celular, Firefox, Safari) — por isso `Track` expõe um `getFile()` em
vez do handle cru. idb-keyval para persistir o handle da pasta entre
sessões, music-metadata para metadata. Sem gerenciador de estado externo; a
árvore é rasa e props bastam.

## Escopo do projeto

Requisitos completos, referência visual e critérios de sucesso estão em
@PRD.md. O plano de implementação em etapas está em @PLAN.md. Qualquer
mudança de escopo deve ser refletida nos dois arquivos, não só no código.

## Regras de comportamento

1. Antes de qualquer mudança não trivial (que toque mais de um arquivo ou
   altere comportamento existente), proponha um plano antes de executar.
2. Nunca adicione bibliotecas externas, CDNs ou pacotes sem consultar antes.
3. Comentários em português, explicando o porquê do código, não o o quê.
4. Antes de criar arquivo novo além dos três principais (@PRD.md, @PLAN.md,
   CLAUDE.md), justifique por que ele precisa existir.
5. Se uma feature pedida conflitar com @PRD.md, avise antes de implementar.
6. Toda atualização relevante no projeto (código, PRD ou PLAN) deve ser
   documentada com data e versão, formato: Data de Atualização:
   DD-MM-YYYY_Versão X.XX. Incremente a versão a cada atualização registrada.
7. Ao concluir o projeto, gerar um build local (`npm run build && npm run
   preview`) para o usuário testar no navegador antes de subir para o Git e
   antes do deploy no Vercel. Nunca commitar ou dar deploy sem essa aprovação.

## Convenções de código

- Tipagem estrita, sem `any`. Tipos de faixa e metadata em `src/types`
- Sem CSS-in-JS: Tailwind para layout, CSS módulos ou inline para os
  controles skeuomórficos que exigem gradientes, sombras e transformações
- Nomes de componentes em PascalCase, hooks em camelCase prefixados com
  `use`, arquivos de tipo em `kebab-case.types.ts`
- Controles visuais (knobs, switches) em SVG ou CSS customizado, nunca
  `<input type="range">` nativo

## Como rodar

```
npm install
npm run dev                       # desenvolvimento (porta 5173)
npm run build && npm run preview  # build de produção (porta 4173)
npm run lint                      # oxlint
```

Requer navegador baseado em Chromium (Chrome, Edge, Brave) para a seleção de
pasta e de arquivos funcionar (`showDirectoryPicker` e `showOpenFilePicker`).

Ao testar, atenção: dev (5173) e preview (4173) são origens diferentes, e o
handle da pasta fica no IndexedDB por origem — a pasta lembrada em uma não
aparece na outra.
