import { mockRounds } from '../data/mockRounds';
import type { ContextChunk, MockRound } from '../types/game';

export function getMockRound(roundId?: string): MockRound {
  if (!roundId) {
    return mockRounds[0];
  }

  return mockRounds.find((round) => round.id === roundId) ?? mockRounds[0];
}

export function getMockChunks(roundId?: string): ContextChunk[] {
  return getMockRound(roundId).contextChunks;
}
