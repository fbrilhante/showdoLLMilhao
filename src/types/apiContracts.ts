import type {
  CandidateResponseJson,
  CertaintyChoice,
  ContextChunk,
  JudgeResult,
  JudgeScores
} from './game';

/**
 * Contratos esperados para integração futura com backend/proxy.
 *
 * OBS: o frontend NÃO chama provedor de LLM diretamente.
 * O backend/proxy é o único responsável por credenciais e chamadas externas.
 */

export interface RetrieveRequest {
  question: string;
  roundId?: string;
}

export interface RetrieveResponse {
  chunks: ContextChunk[];
}

export interface CandidateStreamRequest {
  question: string;
  chunks: ContextChunk[];
  roundId?: string;
  candidateModel?: string;
}

/**
 * Evento incremental do stream de resposta da LLM candidata.
 *
 * O backend pode enviar isso em formato NDJSON (fetch stream)
 * ou SSE. O frontend já está preparado para NDJSON e contém
 * documentação de como trocar para SSE.
 */
export type CandidateStreamEvent =
  | { type: 'token'; token: string }
  | { type: 'final'; metadata: CandidateResponseJson }
  | { type: 'error'; message: string };

export interface JudgesEvaluateRequest {
  round: {
    id: string;
    question: string;
    contextChunks: ContextChunk[];
  };
  candidateResponse: CandidateResponseJson;
  certaintyChoice: CertaintyChoice;
}

export interface JudgesEvaluateResponse {
  judges: JudgeResult[];
}

export interface ScoreAggregateRequest {
  judges: JudgeResult[];
  candidateResponse: CandidateResponseJson;
}

export interface ScoreAggregateResponse {
  overallAverage: number;
  criterionAverages: JudgeScores;
  worstCriterion: keyof JudgeScores;
  verdict:
    | '✅ Correta e bem ancorada'
    | '⚠️ Parcialmente correta'
    | '❌ Sem suporte no contexto';
}
