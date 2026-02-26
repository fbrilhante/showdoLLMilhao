import { motion } from 'framer-motion';
import type { ContextChunk, DifficultyLabel } from '../types/game';
import { RetroButton } from './RetroButton';

interface TopQuestionPanelProps {
  question: string;
  onQuestionChange: (value: string) => void;
  onSubmit: () => void;
  isStreaming: boolean;
  roundLabel: string;
  difficulty: DifficultyLabel;
  chunks: ContextChunk[];
  timerSeconds: number;
  muted: boolean;
  onToggleMute: () => void;
  ttsEnabled: boolean;
  onToggleTts: () => void;
}

const difficultyStyle: Record<DifficultyLabel, string> = {
  Fácil: 'bg-[#1e8d47] text-[#f2fff5] border border-[#81df9a]/70',
  Média: 'bg-[#b18412] text-[#fff9e2] border border-[#ffe38c]/80',
  'Sem Resposta': 'bg-[#9a1320] text-[#ffecef] border border-[#ff7a83]/80'
};

export function TopQuestionPanel({
  question,
  onQuestionChange,
  onSubmit,
  isStreaming,
  roundLabel,
  difficulty,
  chunks,
  timerSeconds,
  muted,
  onToggleMute,
  ttsEnabled,
  onToggleTts
}: TopQuestionPanelProps) {
  const timerPercent = Math.max(0, Math.min(100, (timerSeconds / 30) * 100));

  return (
    <motion.section
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[1.75rem] border-2 border-[#2cb5ff]/60 bg-[linear-gradient(160deg,#1e4ac4_0%,#13318f_55%,#0a1c59_100%)] p-6 shadow-stage"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl uppercase tracking-wide text-[#ffe76f] [text-shadow:0_2px_0_rgba(0,0,0,0.35)]">
          Show do LLMilhão
        </h1>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-md border border-[#52c6ff]/70 bg-[#092867]/85 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#dcf4ff]">
            {roundLabel}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] ${difficultyStyle[difficulty]}`}>
            {difficulty}
          </span>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#ff857f]/70 bg-[linear-gradient(160deg,#df1010_0%,#b00f11_55%,#7b0709_100%)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
        <label className="mb-2 block text-sm font-bold uppercase tracking-[0.15em] text-[#fff4ea]">
          Sua pergunta
        </label>
        <textarea
          className="min-h-24 w-full resize-y rounded-xl border-2 border-[#63c9ff]/55 bg-[#031955] p-3 text-base text-white outline-none transition focus:border-[#c8e9ff]"
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          placeholder="Digite a pergunta da rodada..."
        />

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <RetroButton onClick={onSubmit} disabled={isStreaming || !question.trim()} variant="red">
            Responder
          </RetroButton>
          <button
            type="button"
            onClick={onToggleMute}
            className="rounded-full border border-[#79d0ff]/60 bg-[#092867]/95 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#d9f2ff]"
          >
            {muted ? 'Som: Mutado' : 'Som: Ligado'}
          </button>
          <button
            type="button"
            onClick={onToggleTts}
            className="rounded-full border border-[#79d0ff]/60 bg-[#092867]/95 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#d9f2ff]"
          >
            {ttsEnabled ? 'TTS: Ativo' : 'TTS: Desligado'}
          </button>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#d2ecff]">
          <span>Timer visual</span>
          <span>{timerSeconds}s</span>
        </div>
        <div className="h-3 rounded-full border border-[#63c9ff]/40 bg-[#00144f]">
          <div
            className="h-3 rounded-full bg-gradient-to-r from-[#ffe874] via-[#ffbd37] to-[#ff5b21] transition-[width] duration-500"
            style={{ width: `${timerPercent}%` }}
          />
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#3ec0ff]/55 bg-[#04195e]/85 p-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d6edff]">Contexto recuperado (mock/live)</p>
        <div className="mt-3 grid gap-2">
          {chunks.slice(0, 2).map((chunk) => (
            <div key={chunk.id} className="rounded-xl border border-[#6ccfff]/35 bg-[#031347]/75 p-3 text-sm text-[#def4ff]">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#a6dcff]">Chunk {chunk.id}</p>
              <p className="mt-1 leading-relaxed">{chunk.text}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
