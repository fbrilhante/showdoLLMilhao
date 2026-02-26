import { motion } from 'framer-motion';
import type { CandidateResponseJson, StreamLifecycleStatus } from '../types/game';
import { CandidateJsonCard } from './CandidateJsonCard';
import { CertaintyPrompt } from './CertaintyPrompt';
import { RetroButton } from './RetroButton';
import { StreamStatusBadge } from './StreamStatusBadge';

interface BottomAnswerPanelProps {
  streamedText: string;
  status: StreamLifecycleStatus;
  errorMessage: string | null;
  fallbackWarning: string | null;
  modeUsed: 'live' | 'mock' | null;
  onCancelStream: () => void;
  candidateJson: CandidateResponseJson | null;
  showCertaintyPrompt: boolean;
  onConfirmCertainty: () => void;
}

export function BottomAnswerPanel({
  streamedText,
  status,
  errorMessage,
  fallbackWarning,
  modeUsed,
  onCancelStream,
  candidateJson,
  showCertaintyPrompt,
  onConfirmCertainty
}: BottomAnswerPanelProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[1.75rem] border-2 border-[#ff8a84]/75 bg-[linear-gradient(168deg,#d7171b_0%,#b40f14_44%,#05195d_100%)] p-6 shadow-stage"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-3xl uppercase text-[#ffe873] [text-shadow:0_2px_0_rgba(0,0,0,0.35)]">LLM Candidata</h2>
        <StreamStatusBadge status={status} />
      </div>

      <div className="rounded-2xl border border-[#6ccfff]/40 bg-[#02144d]/80 p-4 text-[#def4ff]">
        <p className="text-xs uppercase tracking-[0.16em] text-[#a8deff]">Resposta em streaming</p>
        <p className="mt-2 min-h-24 whitespace-pre-wrap text-lg leading-relaxed">
          {streamedText || 'Aguardando geração...'}
          {status === 'streaming' && <span className="cursor-blink ml-1 text-[#ffe873]">▌</span>}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em]">
        {modeUsed && (
          <span className="rounded-full border border-[#6bcfff]/40 bg-[#06256f]/85 px-2 py-1 text-[#d8f2ff]">
            Modo: {modeUsed === 'live' ? 'live' : 'mock'}
          </span>
        )}
        {fallbackWarning && (
          <span className="rounded-full border border-[#ffdd8c]/60 bg-[#7a5310]/75 px-2 py-1 text-[#fff3c5]">{fallbackWarning}</span>
        )}
        {errorMessage && (
          <span className="rounded-full border border-[#ff9d9f]/70 bg-[#7d1114]/80 px-2 py-1 text-[#ffe3e6]">{errorMessage}</span>
        )}
      </div>

      {status === 'streaming' && (
        <div className="mt-4">
          <RetroButton variant="blue" onClick={onCancelStream}>
            Cancelar geração
          </RetroButton>
        </div>
      )}

      {status === 'canceled' && (
        <p className="mt-4 rounded-xl border border-[#ffd978]/65 bg-[#835b11]/75 p-3 text-sm text-[#fff4c9]">
          Geração cancelada. Você pode editar a pergunta e tentar novamente.
        </p>
      )}

      {candidateJson && (
        <div className="mt-5">
          <CandidateJsonCard data={candidateJson} />
        </div>
      )}

      {showCertaintyPrompt && (
        <div className="mt-5">
          <CertaintyPrompt onConfirm={onConfirmCertainty} />
        </div>
      )}
    </motion.section>
  );
}
