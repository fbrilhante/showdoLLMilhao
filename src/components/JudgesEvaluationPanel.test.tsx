import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { JudgesEvaluationPanel } from './JudgesEvaluationPanel';
import type { JudgeResult } from '../types/game';

const gptResult: JudgeResult = {
  judge: 'GPT',
  scores: {
    groundedness: 8,
    correctness: 8.5,
    calibration: 7.5,
    format: 8.2
  },
  justification: 'Boa ancoragem.'
};

const geminiResult: JudgeResult = {
  judge: 'Gemini',
  scores: {
    groundedness: 7.8,
    correctness: 8.4,
    calibration: 7.1,
    format: 8
  },
  justification: 'Resposta consistente.'
};

describe('JudgesEvaluationPanel', () => {
  it('only advances after explicit click when judgments are ready', () => {
    const onProceed = vi.fn();

    render(
      <JudgesEvaluationPanel
        open
        loading={false}
        gptResult={gptResult}
        geminiResult={geminiResult}
        onSkipAnimation={vi.fn()}
        onProceed={onProceed}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /ver resultado da rodada/i }));

    expect(onProceed).toHaveBeenCalledTimes(1);
  });
});
