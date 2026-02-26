import { useCallback, useRef, useState } from 'react';
import type { CandidateStreamInput, StreamLifecycleStatus, StreamResult } from '../types/game';
import { runCandidateLLMStream } from '../services/candidateStreamClient';

export interface UseCandidateStreamState {
  streamedText: string;
  status: StreamLifecycleStatus;
  errorMessage: string | null;
  fallbackWarning: string | null;
  finalResponse: StreamResult['finalResponse'] | null;
  modeUsed: StreamResult['modeUsed'] | null;
  startStream: (input: CandidateStreamInput) => Promise<StreamResult | null>;
  cancelStream: () => void;
  resetStream: () => void;
}

/**
 * Hook de streaming da candidata.
 *
 * Responsabilidades:
 * - Gerenciar estados `idle/streaming/complete/error/canceled`;
 * - Fazer append incremental de tokens via callback `onToken(token)`;
 * - Suportar cancelamento com AbortController;
 * - Expor warning amigável quando fallback live->mock acontecer.
 */
export function useCandidateStream(): UseCandidateStreamState {
  const [streamedText, setStreamedText] = useState('');
  const [status, setStatus] = useState<StreamLifecycleStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fallbackWarning, setFallbackWarning] = useState<string | null>(null);
  const [finalResponse, setFinalResponse] = useState<StreamResult['finalResponse'] | null>(null);
  const [modeUsed, setModeUsed] = useState<StreamResult['modeUsed'] | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const resetStream = useCallback(() => {
    abortControllerRef.current = null;
    setStreamedText('');
    setStatus('idle');
    setErrorMessage(null);
    setFallbackWarning(null);
    setFinalResponse(null);
    setModeUsed(null);
  }, []);

  const cancelStream = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const startStream = useCallback(async (input: CandidateStreamInput): Promise<StreamResult | null> => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStreamedText('');
    setErrorMessage(null);
    setFallbackWarning(null);
    setFinalResponse(null);
    setModeUsed(null);
    setStatus('streaming');

    try {
      const result = await runCandidateLLMStream({
        input,
        signal: controller.signal,
        onToken: (token) => {
          setStreamedText((previous) => previous + token);
        },
        mode: 'live',
        allowMockFallback: true
      });

      setFinalResponse(result.finalResponse);
      setModeUsed(result.modeUsed);
      setFallbackWarning(result.fallbackWarning ?? null);
      setStatus('complete');
      return result;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        setStatus('canceled');
        return null;
      }

      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Falha inesperada no stream');
      return null;
    } finally {
      abortControllerRef.current = null;
    }
  }, []);

  return {
    streamedText,
    status,
    errorMessage,
    fallbackWarning,
    finalResponse,
    modeUsed,
    startStream,
    cancelStream,
    resetStream
  };
}
