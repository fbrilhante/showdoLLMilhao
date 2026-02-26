import { mockRounds } from '../data/mockRounds';
import type {
  CandidateResponseJson,
  CandidateStreamInput,
  ContextChunk,
  JudgeResult,
  MockRound,
  ScoreAggregate
} from '../types/game';
import { runCandidateLLMStream } from './candidateStreamClient';
import { evaluateJudges } from './judgesClient';
import { getMockRound } from './mockGameEngine';
import { aggregateJudgmentsLocal } from './scoreClient';

/**
 * Future MCP Resource: questions.json / rounds_dataset.json
 * Future MCP Resource: judge_rubric.md
 * TODO: migrar estas funções para chamar diretamente Resource/Prompt/Tool do MCP SDK.
 */

/**
 * Busca rodada por id.
 *
 * Atualmente: fonte local mock.
 * Futuro MCP: recuperar de Resource versionado.
 */
export function getRound(roundId: string): MockRound {
  return mockRounds.find((round) => round.id === roundId) ?? getMockRound(roundId);
}

/**
 * Future MCP Tool: retrieve_chunks
 *
 * Hoje: retorna chunks da rodada mockada.
 * Futuro: tool RAG real (retriever do backend ou agente).
 */
export async function retrieveChunks(
  question: string,
  roundId?: string
): Promise<{ chunks: ContextChunk[]; modeUsed: 'live' | 'mock'; fallbackWarning?: string }> {
  try {
    const response = await fetch('/api/retrieve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, roundId })
    });

    if (!response.ok) {
      throw new Error(`Falha em /api/retrieve: HTTP ${response.status}`);
    }

    const payload = (await response.json()) as { chunks: ContextChunk[] };
    return {
      chunks: payload.chunks,
      modeUsed: 'live'
    };
  } catch {
    return {
      chunks: getMockRound(roundId).contextChunks,
      modeUsed: 'mock',
      fallbackWarning: 'Recuperação live indisponível, usando contexto de demonstração'
    };
  }
}

/**
 * Future MCP Prompt: candidate_prompt
 * Future MCP Tool: run_candidate
 */
export async function runCandidateAdapter(
  input: CandidateStreamInput,
  onToken: (token: string) => void,
  signal?: AbortSignal
) {
  return runCandidateLLMStream({
    input,
    onToken,
    signal,
    mode: 'live',
    allowMockFallback: true
  });
}

/**
 * Future MCP Prompt: judge_grounded_prompt
 * Future MCP Tool: judge_answer
 */
export async function judgeAnswerWithGPT(
  round: MockRound,
  candidateResponse: CandidateResponseJson
): Promise<JudgeResult> {
  const result = await evaluateJudges({
    request: {
      round: {
        id: round.id,
        question: round.question,
        contextChunks: round.contextChunks
      },
      candidateResponse,
      certaintyChoice: 'SIM'
    },
    mockRound: round
  });

  return result.judges.find((judge) => judge.judge === 'GPT') ?? round.judgeResults.GPT;
}

/**
 * Future MCP Prompt: judge_correctness_prompt
 * Future MCP Tool: judge_answer
 */
export async function judgeAnswerWithGemini(
  round: MockRound,
  candidateResponse: CandidateResponseJson
): Promise<JudgeResult> {
  const result = await evaluateJudges({
    request: {
      round: {
        id: round.id,
        question: round.question,
        contextChunks: round.contextChunks
      },
      candidateResponse,
      certaintyChoice: 'SIM'
    },
    mockRound: round
  });

  return result.judges.find((judge) => judge.judge === 'Gemini') ?? round.judgeResults.Gemini;
}

/**
 * Future MCP Tool: score_round
 */
export async function aggregateJudgments(judgments: JudgeResult[]): Promise<ScoreAggregate> {
  return aggregateJudgmentsLocal(judgments);
}
