/**
 * Tipos de domínio da demo "Show do LLMilhão".
 *
 * A estrutura foi projetada para servir dois cenários:
 * 1) Modo demonstração local (mock);
 * 2) Modo real conectado ao backend/proxy.
 */

export type DifficultyLabel = 'Fácil' | 'Média' | 'Sem Resposta';

export type JudgeName = 'GPT' | 'Gemini';

export type CertaintyChoice = 'SIM';

export type GamePhase =
  | 'idle'
  | 'streaming'
  | 'certainty'
  | 'judging'
  | 'result'
  | 'error';

export type StreamLifecycleStatus =
  | 'idle'
  | 'streaming'
  | 'complete'
  | 'error'
  | 'canceled';

export interface ContextChunk {
  id: string;
  text: string;
  score?: number;
}

export interface CandidateResponseJson {
  answer: string;
  confidence: number;
  evidence_chunk_ids: string[];
  is_answerable: boolean;
}

export interface JudgeScores {
  groundedness: number;
  correctness: number;
  calibration: number;
  format: number;
}

export interface JudgeResult {
  judge: JudgeName;
  scores: JudgeScores;
  justification: string;
}

export interface RoundJudgeResults {
  GPT: JudgeResult;
  Gemini: JudgeResult;
}

export interface MockRound {
  id: string;
  difficulty: DifficultyLabel;
  question: string;
  contextChunks: ContextChunk[];
  streamedAnswerText: string;
  candidateJson: CandidateResponseJson;
  judgeResults: RoundJudgeResults;
}

export interface ScoreAggregate {
  overallAverage: number;
  criterionAverages: JudgeScores;
  worstCriterion: keyof JudgeScores;
  verdict:
    | '✅ Correta e bem ancorada'
    | '⚠️ Parcialmente correta'
    | '❌ Sem suporte no contexto';
}

export interface StreamResult {
  finalResponse: CandidateResponseJson;
  modeUsed: 'live' | 'mock';
  fallbackWarning?: string;
}

export interface CandidateStreamInput {
  question: string;
  roundId?: string;
  chunks: ContextChunk[];
  candidateModel?: string;
  mockRound?: MockRound;
}

export interface StreamCallbacks {
  onToken: (token: string) => void;
}
