# Show do LLMilhão - Design

## Objetivo
Construir uma demo frontend de 10 minutos, em uma única tela, para avaliar respostas de LLMs com estética retrô de game show e fluxo completo: pergunta -> streaming da candidata -> confirmação -> julgamento de juízas -> resultado final.

## Escopo aprovado
- Interface única com fases visuais e transições animadas.
- Streaming preparado para backend real via proxy, com fallback automático para mock local.
- Sem chamada direta a APIs externas no frontend.
- Contratos tipados para endpoints futuros (`/api/retrieve`, `/api/candidate/stream`, `/api/judges/evaluate`, `/api/score/aggregate`).
- MCP-ready com adapters e marcações explícitas de Resources/Prompts/Tools.
- Dados de 6 rodadas mockadas (2 fáceis, 2 médias, 2 sem resposta).

## Arquitetura
### Estado global da tela
- `App.tsx` coordena a fase da rodada: `idle`, `streaming`, `certainty`, `judging`, `result`, `error`.
- `useGameFlow` controla rodada, pergunta, transições, reset e avanço.
- `useCandidateStream` controla stream incremental com `AbortController`, status e fallback.

### Serviços
- `candidateStreamClient.ts`: cliente para backend proxy de stream (base via fetch stream).
- `judgesClient.ts`: cliente para avaliação das juízas (mock pronto para live).
- `scoreClient.ts`: agrega notas e calcula pior critério/veredito.
- `mcpAdapters.ts`: camada de integração futura com agentes via MCP.

### Componentes
- Painel superior de pergunta/contexto/rodada.
- Painel inferior da candidata com stream de tokens, status e cancelamento.
- Prompt de certeza com botão único `SIM`.
- Overlay de julgamento com cards de juízas e revelação animada.
- Painel de resultado final com métricas e veredito.

## Decisões de UX
- Tema visual azul brilhante + vermelho glossy, com glow/sombras/bordas arredondadas.
- Animações de suspense e revelação via Framer Motion.
- Timer fake, botão de mute e opção de pular animações.
- TTS opcional (Web Speech API) para frases do apresentador.
- Placeholders elegantes para avatares se imagens não existirem.

## Estratégia de qualidade
- Tipagem forte com contratos dedicados.
- Comentários/JSDoc extensivos em serviços críticos e integração futura.
- Testes da lógica crítica (fallback live->mock, cancelamento, agregação/veredito).
- Verificação final com comandos de teste e build.
