# Integracao de Stream e MCP - Show do LLMilhao

## 1) Fluxo de dados da UI

A tela funciona em fases:

1. `idle`
- Usuario digita pergunta no painel superior.
- UI mostra rodada, dificuldade e contexto recuperado (mock/live).

2. `streaming`
- Frontend chama `retrieveChunks(question, roundId)`.
- Em seguida chama `runCandidateLLMStream(...)` com callback `onToken(token)`.
- Tokens incrementais sao anexados no painel inferior.
- Usuario pode cancelar com `AbortController`.

3. `certainty`
- Ao finalizar stream, JSON da candidata aparece.
- Apresentador pergunta: "Voce esta certo disso?"
- Botao unico `SIM`.

4. `judging`
- Overlay de suspense com Juiza GPT e Juiza Gemini.
- Juizas avaliam groundedness/correctness/calibracao/formato.
- Revelacao animada das notas.

5. `result`
- Mostra media geral, medias por criterio, pior criterio e veredito final.
- Usuario pode ir para proxima rodada ou repetir rodada.

## 2) Como o streaming funciona hoje (live + mock)

Arquivo principal: `src/services/candidateStreamClient.ts`.

### Estrategia atual
- O frontend tenta primeiro o modo `live` via backend proxy (`/api/candidate/stream`).
- Se live falhar, cai automaticamente para `mock`.
- A UI mostra aviso discreto: `Backend indisponivel, usando modo demonstracao`.

### Interface de stream (callback)
- Metodo: `runCandidateLLMStream({ input, onToken, signal, mode, allowMockFallback })`
- `onToken(token)` recebe fragmentos incrementais.
- `signal` suporta cancelamento com `AbortController`.
- Estados expostos no hook `useCandidateStream`:
  - `idle`
  - `streaming`
  - `complete`
  - `error`
  - `canceled`

### Implementacao live escolhida
- Abordagem atual: `fetch` streaming + leitura de `ReadableStream` + NDJSON.
- Backend esperado envia linhas JSON:
  - `{"type":"token","token":"..."}`
  - `{"type":"final","metadata":{...}}`
  - `{"type":"error","message":"..."}`

### Como trocar para SSE depois
1. Manter API publica `runCandidateLLMStream(...)`.
2. Trocar apenas o parser/cliente interno de stream live.
3. Substituir leitura de `ReadableStream` por `EventSource` (ou parser SSE custom em fetch).
4. Continuar emitindo tokens por `onToken(token)` para evitar impacto em componentes.

## 3) Contrato esperado do backend (proxy)

### POST `/api/retrieve`
Entrada:
```json
{
  "question": "string",
  "roundId": "string (opcional)"
}
```
Saida:
```json
{
  "chunks": [
    { "id": "string", "text": "string", "score": 0.91 }
  ]
}
```

### POST `/api/candidate/stream`
Entrada:
```json
{
  "question": "string",
  "chunks": [{ "id": "string", "text": "string" }],
  "roundId": "string",
  "candidateModel": "string (opcional)"
}
```
Saida (stream incremental):
- eventos de token
- evento final com metadata:
```json
{
  "answer": "string",
  "confidence": 0.82,
  "evidence_chunk_ids": ["c1", "c2"],
  "is_answerable": true
}
```

### POST `/api/judges/evaluate`
Entrada:
```json
{
  "round": {
    "id": "string",
    "question": "string",
    "contextChunks": [{ "id": "string", "text": "string" }]
  },
  "candidateResponse": {
    "answer": "string",
    "confidence": 0.82,
    "evidence_chunk_ids": ["c1"],
    "is_answerable": true
  },
  "certaintyChoice": "SIM"
}
```
Saida:
```json
{
  "judges": [
    {
      "judge": "GPT",
      "scores": {
        "groundedness": 8.5,
        "correctness": 9,
        "calibration": 8,
        "format": 8.7
      },
      "justification": "Boa resposta, mas citou evidencia fraca."
    }
  ]
}
```

### POST `/api/score/aggregate`
Entrada:
```json
{
  "judges": ["..."],
  "candidateResponse": { "...": "..." }
}
```
Saida:
```json
{
  "overallAverage": 8.4,
  "criterionAverages": {
    "groundedness": 8.1,
    "correctness": 8.8,
    "calibration": 8,
    "format": 8.6
  },
  "worstCriterion": "groundedness",
  "verdict": "⚠️ Parcialmente correta"
}
```

## 4) Onde entram os agentes juizes

No estado atual:
- `src/services/judgesClient.ts` oferece modo live (proxy) e fallback mock.
- `src/services/mcpAdapters.ts` oferece funcoes semanticas:
  - `judgeAnswerWithGPT(...)`
  - `judgeAnswerWithGemini(...)`

No futuro:
- Cada juiza pode virar um agente dedicado com prompt/rubrica propria.
- A interface pode continuar igual, trocando apenas implementacao do adapter.

## 5) Mapeamento MCP (futuro)

### Resources
- `questions.json` / `rounds_dataset.json`
- `judge_rubric.md`
- `retrieval_corpus/*`

### Prompts
- `candidate_prompt`
- `judge_grounded_prompt`
- `judge_correctness_prompt`
- `judge_calibration_prompt`
- `judge_format_prompt`

### Tools
- `retrieve_chunks`
- `run_candidate`
- `judge_answer`
- `aggregate_scores` (ou `score_round`)

## 6) Arquivos de integracao chave

- `src/services/candidateStreamClient.ts`
- `src/services/judgesClient.ts`
- `src/services/scoreClient.ts`
- `src/services/mcpAdapters.ts`
- `src/hooks/useCandidateStream.ts`

Todos estes arquivos possuem comentarios/JSDoc para:
- ponto de entrada do backend real;
- formato de entrada/saida esperado;
- pontos de extensao para MCP/agentes.
