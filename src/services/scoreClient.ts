import type { ScoreAggregateRequest, ScoreAggregateResponse } from '../types/apiContracts';
import type { JudgeResult, JudgeScores, ScoreAggregate } from '../types/game';

export interface AggregateScoreConfig {
  request: ScoreAggregateRequest;
  mode?: 'live' | 'mock';
}

/**
 * Calcula agregação final da rodada.
 *
 * Tenta backend live para manter contrato futuro pronto; em caso de
 * indisponibilidade usa cálculo local determinístico.
 *
 * Future MCP Tool: score_round
 * TODO: delegar agregação para tool MCP quando rubric versionada estiver disponível.
 */
export async function aggregateRoundScore(
  config: AggregateScoreConfig
): Promise<{ aggregate: ScoreAggregate; modeUsed: 'live' | 'mock'; fallbackWarning?: string }> {
  const { request, mode = 'live' } = config;

  if (mode === 'mock') {
    return {
      aggregate: aggregateJudgmentsLocal(request.judges),
      modeUsed: 'mock'
    };
  }

  try {
    const response = await fetch('/api/score/aggregate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      throw new Error(`Falha em /api/score/aggregate: HTTP ${response.status}`);
    }

    const payload = (await response.json()) as ScoreAggregateResponse;
    return {
      aggregate: payload,
      modeUsed: 'live'
    };
  } catch {
    return {
      aggregate: aggregateJudgmentsLocal(request.judges),
      modeUsed: 'mock',
      fallbackWarning: 'Agregação live indisponível, usando score local'
    };
  }
}

/**
 * Agregador local usado por testes e fallback.
 */
export function aggregateJudgmentsLocal(judges: JudgeResult[]): ScoreAggregate {
  const total = judges.length || 1;

  const criterionAverages: JudgeScores = {
    groundedness: roundOneDecimal(
      judges.reduce((acc, value) => acc + value.scores.groundedness, 0) / total
    ),
    correctness: roundOneDecimal(
      judges.reduce((acc, value) => acc + value.scores.correctness, 0) / total
    ),
    calibration: roundOneDecimal(
      judges.reduce((acc, value) => acc + value.scores.calibration, 0) / total
    ),
    format: roundOneDecimal(judges.reduce((acc, value) => acc + value.scores.format, 0) / total)
  };

  const overallAverage = roundOneDecimal(
    (criterionAverages.groundedness +
      criterionAverages.correctness +
      criterionAverages.calibration +
      criterionAverages.format) /
      4
  );

  // Diagnostico principal da demo: priorizar groundedness vs correctness.
  const worstCriterion: keyof JudgeScores =
    criterionAverages.groundedness <= criterionAverages.correctness ? 'groundedness' : 'correctness';

  let verdict: ScoreAggregate['verdict'] = '⚠️ Parcialmente correta';

  if (criterionAverages.correctness >= 8 && criterionAverages.groundedness >= 8 && overallAverage >= 8) {
    verdict = '✅ Correta e bem ancorada';
  } else if (criterionAverages.correctness < 5 || criterionAverages.groundedness < 5) {
    verdict = '❌ Sem suporte no contexto';
  }

  return {
    overallAverage,
    criterionAverages,
    worstCriterion,
    verdict
  };
}

function roundOneDecimal(value: number): number {
  return Number(value.toFixed(1));
}
