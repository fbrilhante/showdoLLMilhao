import { useCallback, useMemo, useState } from 'react';
import { mockRounds } from '../data/mockRounds';
import type { GamePhase, MockRound } from '../types/game';

export interface UseGameFlowState {
  rounds: MockRound[];
  currentRound: MockRound;
  roundIndex: number;
  totalRounds: number;
  questionInput: string;
  phase: GamePhase;
  setQuestionInput: (value: string) => void;
  setPhase: (phase: GamePhase) => void;
  nextRound: () => void;
  repeatRound: () => void;
}

export function useGameFlow(): UseGameFlowState {
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [questionInput, setQuestionInput] = useState(mockRounds[0].question);

  const currentRound = useMemo(() => mockRounds[roundIndex], [roundIndex]);

  const nextRound = useCallback(() => {
    setRoundIndex((previous) => {
      const nextIndex = (previous + 1) % mockRounds.length;
      setQuestionInput(mockRounds[nextIndex].question);
      return nextIndex;
    });
    setPhase('idle');
  }, []);

  const repeatRound = useCallback(() => {
    setQuestionInput(currentRound.question);
    setPhase('idle');
  }, [currentRound.question]);

  return {
    rounds: mockRounds,
    currentRound,
    roundIndex,
    totalRounds: mockRounds.length,
    questionInput,
    phase,
    setQuestionInput,
    setPhase,
    nextRound,
    repeatRound
  };
}
