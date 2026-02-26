import type { JudgesEvaluateRequest, JudgesEvaluateResponse } from '../types/apiContracts';
import type { JudgeResult, MockRound } from '../types/game';

export interface EvaluateJudgesConfig {
  request: JudgesEvaluateRequest;
  mockRound: MockRound;
  mode?: 'live' | 'mock';
}

/**
 * Executa avaliação de juízas com backend/proxy quando disponível.
 * Em caso de falha no live, usa fallback local.
 *
 * Future MCP Prompt: judge_grounded_prompt
 * Future MCP Prompt: judge_correctness_prompt
 * Future MCP Tool: judge_answer
 * TODO: substituir fallback fixo por orquestração de agentes juízes reais.
 */
export async function evaluateJudges(
  config: EvaluateJudgesConfig
): Promise<{ judges: JudgeResult[]; modeUsed: 'live' | 'mock'; fallbackWarning?: string }> {
  const { request, mockRound, mode = 'live' } = config;

  if (mode === 'mock') {
    return {
      judges: [mockRound.judgeResults.GPT, mockRound.judgeResults.Gemini],
      modeUsed: 'mock'
    };
  }

  try {
    const response = await fetch('/api/judges/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      throw new Error(`Falha em /api/judges/evaluate: HTTP ${response.status}`);
    }

    const payload = (await response.json()) as JudgesEvaluateResponse;
    return {
      judges: payload.judges,
      modeUsed: 'live'
    };
  } catch {
    return {
      judges: [mockRound.judgeResults.GPT, mockRound.judgeResults.Gemini],
      modeUsed: 'mock',
      fallbackWarning: 'Avaliação live indisponível, usando juízas mockadas'
    };
  }
}
