import { motion } from 'framer-motion';
import type { JudgeResult } from '../types/game';

interface JudgeCardProps {
  name: 'GPT' | 'Gemini';
  result?: JudgeResult;
  loading: boolean;
}

function scoreRow(label: string, score: number) {
  return (
    <div key={label} className="grid grid-cols-[1fr_auto] items-center gap-2 text-sm">
      <span className="text-[#d8eeff]">{label}</span>
      <span className="rounded-md border border-[#5ec7ff]/45 bg-[#03205d]/90 px-2 py-1 font-bold text-[#d2f0ff]">
        {score.toFixed(1)}
      </span>
    </div>
  );
}

export function JudgeCard({ name, result, loading }: JudgeCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="rounded-[1.5rem] border-2 border-[#4ebfff]/50 bg-[linear-gradient(160deg,#122d82_0%,#0b2062_65%,#081a4f_100%)] p-6 shadow-stage"
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#7ad3ff]/60 bg-[#032668]/90 font-display text-lg text-[#dff5ff]">
          {name === 'GPT' ? 'G' : 'GM'}
        </div>
        <div>
          <p className="font-display text-lg text-[#f6fbff]">Juíza {name}</p>
          <p className="text-xs uppercase tracking-[0.2em] text-[#bee5ff]">Painel de avaliação</p>
        </div>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-[#d5eeff]">
          <span className="h-2 w-2 animate-bounce rounded-full bg-[#ffdb67]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-[#ffdb67] [animation-delay:120ms]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-[#ffdb67] [animation-delay:240ms]" />
          <p className="ml-2 text-sm">Pensando...</p>
        </div>
      )}

      {!loading && result && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
          {scoreRow('Groundedness', result.scores.groundedness)}
          {scoreRow('Correctness', result.scores.correctness)}
          {scoreRow('Calibração', result.scores.calibration)}
          {scoreRow('Formato', result.scores.format)}
          <p className="mt-3 rounded-lg border border-[#5ec7ff]/35 bg-[#041341]/80 p-2 text-xs text-[#d3f1ff]">
            {result.justification}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
