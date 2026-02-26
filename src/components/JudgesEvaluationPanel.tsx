import { AnimatePresence, motion } from 'framer-motion';
import type { JudgeResult } from '../types/game';
import { RetroButton } from './RetroButton';
import { JudgeCard } from './JudgeCard';

interface JudgesEvaluationPanelProps {
  open: boolean;
  loading: boolean;
  gptResult?: JudgeResult;
  geminiResult?: JudgeResult;
  onSkipAnimation: () => void;
  onProceed: () => void;
}

export function JudgesEvaluationPanel({
  open,
  loading,
  gptResult,
  geminiResult,
  onSkipAnimation,
  onProceed
}: JudgesEvaluationPanelProps) {
  const canProceed = !loading && Boolean(gptResult) && Boolean(geminiResult);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#010723]/88 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.94, y: 18 }}
            animate={{ scale: 1, y: 0 }}
            className="w-full max-w-5xl rounded-[1.75rem] border-2 border-[#2fb4ff]/50 bg-gradient-to-b from-[#18389f] via-[#0f2478] to-[#08154a] p-6 shadow-stage"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-3xl text-[#ffe26f]">
                  {loading ? 'Aguarde... as juízas estão avaliando' : 'Avaliação concluída'}
                </p>
                <p className="mt-1 text-sm uppercase tracking-[0.15em] text-[#d5e7ff]">
                  {loading ? 'Suspense de auditoria em andamento' : 'Clique para ver o resultado da rodada'}
                </p>
              </div>
              <div className="flex gap-2">
                {loading && (
                  <RetroButton variant="gold" onClick={onSkipAnimation}>
                    Pular espera
                  </RetroButton>
                )}
                <RetroButton variant="red" onClick={onProceed} disabled={!canProceed}>
                  Ver resultado da rodada
                </RetroButton>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <JudgeCard name="GPT" result={gptResult} loading={loading} />
              <JudgeCard name="Gemini" result={geminiResult} loading={loading} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
