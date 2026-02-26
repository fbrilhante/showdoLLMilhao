import { motion } from 'framer-motion';
import type { JudgeScores, ScoreAggregate } from '../types/game';
import { RetroButton } from './RetroButton';

interface FinalVerdictPanelProps {
  aggregate: ScoreAggregate;
  onNextRound: () => void;
  onRepeatRound: () => void;
}

const criterionLabel: Record<keyof JudgeScores, string> = {
  groundedness: 'Groundedness',
  correctness: 'Correctness',
  calibration: 'Calibração',
  format: 'Formato'
};

export function FinalVerdictPanel({ aggregate, onNextRound, onRepeatRound }: FinalVerdictPanelProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[1.75rem] border-2 border-[#55c7ff]/60 bg-[linear-gradient(165deg,#133188_0%,#0c215f_60%,#06153d_100%)] p-6 shadow-stage"
    >
      <h2 className="font-display text-3xl uppercase text-[#ffe873] [text-shadow:0_2px_0_rgba(0,0,0,0.35)]">Resultado da rodada</h2>
      <p className="mt-2 text-[#d6eeff]">
        Média geral: <span className="font-bold text-[#fff5bf]">{aggregate.overallAverage.toFixed(1)}</span>
      </p>
      <p className="text-[#d6eeff]">
        Falhou mais em: <span className="font-bold text-[#ff9393]">{criterionLabel[aggregate.worstCriterion]}</span>
      </p>
      <p className="mt-2 text-lg font-bold text-white">{aggregate.verdict}</p>

      <div className="mt-5 space-y-3">
        {(Object.entries(aggregate.criterionAverages) as Array<[keyof JudgeScores, number]>).map(
          ([key, value]) => (
            <div key={key}>
              <div className="mb-1 flex items-center justify-between text-sm text-[#d5edff]">
                <span>{criterionLabel[key]}</span>
                <span className="font-bold">{value.toFixed(1)}</span>
              </div>
              <div className="h-3 rounded-full border border-[#4cc1ff]/40 bg-[#03144a]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(0, Math.min(100, value * 10))}%` }}
                  transition={{ duration: 0.6 }}
                  className="h-3 rounded-full bg-gradient-to-r from-[#ffe874] via-[#ffbb38] to-[#ff5924]"
                />
              </div>
            </div>
          )
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <RetroButton variant="blue" onClick={onNextRound}>
          Passar de fase
        </RetroButton>
        <RetroButton variant="red" onClick={onRepeatRound}>
          Repetir rodada
        </RetroButton>
      </div>
    </motion.section>
  );
}
