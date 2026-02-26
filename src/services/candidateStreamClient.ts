import type { CandidateStreamEvent, CandidateStreamRequest } from '../types/apiContracts';
import type {
  CandidateResponseJson,
  CandidateStreamInput,
  StreamResult
} from '../types/game';
import { getMockRound } from './mockGameEngine';

export interface RunCandidateStreamConfig {
  input: CandidateStreamInput;
  onToken: (token: string) => void;
  signal?: AbortSignal;
  mode?: 'live' | 'mock';
  allowMockFallback?: boolean;
  tokenDelayMs?: number;
}

const DEFAULT_MOCK_TOKEN_DELAY = 40;

/**
 * Executa o stream da candidata com fallback automático.
 *
 * Fluxo padrão para demo:
 * 1) Tenta modo live (`/api/candidate/stream` via backend/proxy);
 * 2) Se falhar e `allowMockFallback === true`, cai em modo mock local.
 *
 * Importante:
 * - O frontend nunca chama provedor de LLM direto;
 * - O backend/proxy deve encapsular credenciais e provider SDKs.
 *
 * Future MCP Tool: run_candidate
 * Future MCP Prompt: candidate_prompt
 * TODO: trocar fetch local por cliente MCP quando o backend/agentes estiverem ativos.
 */
export async function runCandidateLLMStream(
  config: RunCandidateStreamConfig
): Promise<StreamResult> {
  const {
    input,
    onToken,
    mode = 'live',
    allowMockFallback = true,
    signal,
    tokenDelayMs = DEFAULT_MOCK_TOKEN_DELAY
  } = config;

  if (mode === 'mock') {
    return streamMockCandidate(input, onToken, signal, tokenDelayMs);
  }

  try {
    return await streamLiveCandidate(input, onToken, signal);
  } catch (error) {
    if (isAbortError(error) || !allowMockFallback) {
      throw error;
    }

    const mockResult = await streamMockCandidate(input, onToken, signal, tokenDelayMs);
    return {
      ...mockResult,
      fallbackWarning: 'Backend indisponível, usando modo demonstração'
    };
  }
}

/**
 * Implementação live usando fetch streaming + NDJSON.
 *
 * Contrato esperado do backend (NDJSON):
 * - {"type":"token","token":"..."}
 * - {"type":"final","metadata":{...CandidateResponseJson}}
 * - {"type":"error","message":"..."}
 *
 * Como trocar para SSE depois:
 * - Substituir esta função por EventSource/SSE parser;
 * - Manter a assinatura pública de `runCandidateLLMStream` inalterada;
 * - Continuar emitindo tokens via callback `onToken`.
 * TODO: implementar caminho SSE nativo para backends `text/event-stream`.
 */
async function streamLiveCandidate(
  input: CandidateStreamInput,
  onToken: (token: string) => void,
  signal?: AbortSignal
): Promise<StreamResult> {
  const payload: CandidateStreamRequest = {
    question: input.question,
    chunks: input.chunks,
    roundId: input.roundId,
    candidateModel: input.candidateModel
  };

  const response = await fetch('/api/candidate/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload),
    signal
  });

  if (!response.ok) {
    throw new Error(`Falha no stream live: HTTP ${response.status}`);
  }

  if (!response.body) {
    throw new Error('Backend retornou resposta sem corpo de stream');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finalMetadata: CandidateResponseJson | null = null;

  while (true) {
    if (signal?.aborted) {
      throw createAbortError();
    }

    const { value, done } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        continue;
      }

      const event = JSON.parse(trimmed) as CandidateStreamEvent;
      if (event.type === 'token') {
        onToken(event.token);
      }

      if (event.type === 'final') {
        finalMetadata = event.metadata;
      }

      if (event.type === 'error') {
        throw new Error(event.message);
      }
    }
  }

  const finalLine = buffer.trim();
  if (finalLine) {
    const event = JSON.parse(finalLine) as CandidateStreamEvent;
    if (event.type === 'token') {
      onToken(event.token);
    }
    if (event.type === 'final') {
      finalMetadata = event.metadata;
    }
    if (event.type === 'error') {
      throw new Error(event.message);
    }
  }

  if (!finalMetadata) {
    throw new Error('Stream live concluído sem metadata final');
  }

  return {
    finalResponse: finalMetadata,
    modeUsed: 'live'
  };
}

/**
 * Stream mock local usado como fallback confiável de demo.
 *
 * Mesmo sem backend, mantém UX realista de geração token-a-token.
 */
async function streamMockCandidate(
  input: CandidateStreamInput,
  onToken: (token: string) => void,
  signal?: AbortSignal,
  tokenDelayMs = DEFAULT_MOCK_TOKEN_DELAY
): Promise<StreamResult> {
  const round = input.mockRound ?? getMockRound(input.roundId);
  const sourceText = round.streamedAnswerText;
  const tokens = sourceText.split(/(\s+)/).filter(Boolean);

  for (const token of tokens) {
    if (signal?.aborted) {
      throw createAbortError();
    }

    onToken(token);
    await wait(tokenDelayMs);
  }

  return {
    finalResponse: {
      ...round.candidateJson,
      answer: sourceText
    },
    modeUsed: 'mock'
  };
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createAbortError(): Error {
  const error = new Error('Stream cancelado pelo usuário');
  error.name = 'AbortError';
  return error;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}
