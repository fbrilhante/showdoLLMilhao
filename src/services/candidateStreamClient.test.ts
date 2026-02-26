import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockRounds } from '../data/mockRounds';
import { runCandidateLLMStream } from './candidateStreamClient';

describe('runCandidateLLMStream', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('faz fallback para mock quando stream live falha', async () => {
    const onToken = vi.fn();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('backend down')));

    const result = await runCandidateLLMStream({
      input: {
        question: 'Pergunta de teste',
        roundId: mockRounds[0].id,
        chunks: mockRounds[0].contextChunks,
        mockRound: mockRounds[0]
      },
      onToken,
      mode: 'live',
      allowMockFallback: true,
      tokenDelayMs: 0
    });

    expect(result.modeUsed).toBe('mock');
    expect(result.fallbackWarning).toContain('Backend indisponível');
    expect(onToken).toHaveBeenCalled();
  });

  it('interrompe o stream mock quando abortado', async () => {
    const onToken = vi.fn();
    const controller = new AbortController();

    const promise = runCandidateLLMStream({
      input: {
        question: 'Pergunta de teste',
        roundId: mockRounds[1].id,
        chunks: mockRounds[1].contextChunks,
        mockRound: mockRounds[1]
      },
      onToken,
      mode: 'mock',
      signal: controller.signal,
      tokenDelayMs: 10
    });

    controller.abort();

    await expect(promise).rejects.toHaveProperty('name', 'AbortError');
  });
});
