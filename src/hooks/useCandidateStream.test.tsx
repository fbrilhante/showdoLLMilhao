import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useCandidateStream } from './useCandidateStream';

const runCandidateLLMStreamMock = vi.hoisted(() => vi.fn());

vi.mock('../services/candidateStreamClient', () => ({
  runCandidateLLMStream: runCandidateLLMStreamMock
}));

describe('useCandidateStream', () => {
  it('atualiza estado para complete e concatena tokens', async () => {
    runCandidateLLMStreamMock.mockImplementation(async ({ onToken }: { onToken: (token: string) => void }) => {
      onToken('Resposta');
      onToken(' ');
      onToken('final');
      return {
        finalResponse: {
          answer: 'Resposta final',
          confidence: 0.85,
          evidence_chunk_ids: ['c1'],
          is_answerable: true
        },
        modeUsed: 'mock',
        fallbackWarning: 'Backend indisponível, usando modo demonstração'
      };
    });

    const { result } = renderHook(() => useCandidateStream());

    await act(async () => {
      await result.current.startStream({
        question: 'Pergunta',
        roundId: 'round-1',
        chunks: []
      });
    });

    expect(result.current.status).toBe('complete');
    expect(result.current.streamedText).toBe('Resposta final');
    expect(result.current.fallbackWarning).toContain('Backend indisponível');
  });
});
