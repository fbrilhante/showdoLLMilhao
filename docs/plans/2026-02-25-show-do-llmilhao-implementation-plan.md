# Show do LLMilhão Frontend Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Entregar um frontend React/TypeScript em tela única com fluxo completo de avaliação de LLMs, streaming real+mock fallback e documentação MCP-ready.

**Architecture:** A UI centraliza fases da rodada em estado explícito, com hooks para orquestração (`useGameFlow`) e streaming (`useCandidateStream`). Serviços tipados abstraem contratos de backend e fornecem fallback mock local. Componentes desacoplados renderizam painéis retrô e transições de suspense.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Vitest, Testing Library.

---

### Task 1: Scaffold base do projeto

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`, `tailwind.config.ts`, `postcss.config.cjs`
- Create: `src/main.tsx`, `src/index.css`, `src/App.tsx`

1. Criar estrutura Vite React TS + Tailwind.
2. Configurar scripts (`dev`, `build`, `test`, `preview`).
3. Garantir build inicial funcional.

### Task 2: Modelagem de domínio e contratos

**Files:**
- Create: `src/types/game.ts`
- Create: `src/types/apiContracts.ts`
- Create: `src/data/mockRounds.ts`

1. Definir tipos para rodadas, resposta candidata, juízas, agregação e fases.
2. Definir contratos dos endpoints futuros.
3. Criar 6 rodadas mockadas com dados coerentes.

### Task 3: Serviços e integração futura

**Files:**
- Create: `src/services/mockGameEngine.ts`
- Create: `src/services/candidateStreamClient.ts`
- Create: `src/services/judgesClient.ts`
- Create: `src/services/scoreClient.ts`
- Create: `src/services/mcpAdapters.ts`

1. Implementar stream callback-based com `onToken` e cancelamento.
2. Implementar estratégia live->mock com aviso de fallback.
3. Preparar adapters MCP com TODOs e marcações Future MCP.

### Task 4: Hooks de orquestração

**Files:**
- Create: `src/hooks/useCandidateStream.ts`
- Create: `src/hooks/useGameFlow.ts`

1. Hook de streaming com estados `idle/streaming/complete/error/canceled`.
2. Hook de fluxo de rodada para transições completas da demo.

### Task 5: UI retrô e componentes

**Files:**
- Create: `src/components/*.tsx`
- Modify: `src/App.tsx`, `src/index.css`

1. Construir layout teatral em 2 painéis com estética game show anos 2000.
2. Implementar overlay de juízas, placares e tela de resultado.
3. Adicionar controles extras (timer fake, mute, pular animação, cancelar geração).

### Task 6: Testes e verificação

**Files:**
- Create: `src/services/*.test.ts`, `src/hooks/*.test.tsx`

1. Testar fallback live->mock.
2. Testar cancelamento de stream.
3. Testar agregação e cálculo de pior critério/veredito.
4. Rodar `npm test` e `npm run build` para evidência final.
