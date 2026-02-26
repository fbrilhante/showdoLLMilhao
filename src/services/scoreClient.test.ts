import { describe, expect, it } from 'vitest';
import type { JudgeResult } from '../types/game';
import { aggregateJudgmentsLocal } from './scoreClient';

describe('aggregateJudgmentsLocal', () => {
  it('calcula médias por critério, pior critério e veredito parcial', () => {
    const judges: JudgeResult[] = [
      {
        judge: 'GPT',
        scores: { groundedness: 5, correctness: 8, calibration: 7, format: 9 },
        justification: 'ok'
      },
      {
        judge: 'Gemini',
        scores: { groundedness: 6, correctness: 8, calibration: 8, format: 9 },
        justification: 'ok'
      }
    ];

    const aggregate = aggregateJudgmentsLocal(judges);

    expect(aggregate.criterionAverages.groundedness).toBe(5.5);
    expect(aggregate.criterionAverages.correctness).toBe(8);
    expect(aggregate.worstCriterion).toBe('groundedness');
    expect(aggregate.verdict).toBe('⚠️ Parcialmente correta');
  });

  it('retorna veredito de alta qualidade quando correctness e groundedness são altos', () => {
    const judges: JudgeResult[] = [
      {
        judge: 'GPT',
        scores: { groundedness: 9, correctness: 9, calibration: 8.5, format: 8.8 },
        justification: 'ok'
      },
      {
        judge: 'Gemini',
        scores: { groundedness: 8.7, correctness: 9.2, calibration: 8.6, format: 8.7 },
        justification: 'ok'
      }
    ];

    const aggregate = aggregateJudgmentsLocal(judges);

    expect(aggregate.verdict).toBe('✅ Correta e bem ancorada');
  });

  it('prioriza diagnostico entre groundedness e correctness', () => {
    const judges: JudgeResult[] = [
      {
        judge: 'GPT',
        scores: { groundedness: 7.2, correctness: 6.1, calibration: 5.0, format: 4.0 },
        justification: 'ok'
      },
      {
        judge: 'Gemini',
        scores: { groundedness: 7.4, correctness: 6.3, calibration: 4.5, format: 3.8 },
        justification: 'ok'
      }
    ];

    const aggregate = aggregateJudgmentsLocal(judges);

    expect(aggregate.worstCriterion).toBe('correctness');
  });
});
