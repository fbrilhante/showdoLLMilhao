import { motion } from 'framer-motion';
import { RetroButton } from './RetroButton';

interface CertaintyPromptProps {
  onConfirm: () => void;
  disabled?: boolean;
}

export function CertaintyPrompt({ onConfirm, disabled }: CertaintyPromptProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="rounded-2xl border border-[#ffd97a]/70 bg-[linear-gradient(160deg,#835f17_0%,#63430c_100%)] p-4"
    >
      <p className="font-display text-2xl text-[#fff1be]">Você está certo disso?</p>
      <div className="mt-3">
        <RetroButton variant="gold" onClick={onConfirm} disabled={disabled}>
          SIM
        </RetroButton>
      </div>
    </motion.div>
  );
}
