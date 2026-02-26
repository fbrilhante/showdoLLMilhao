import type { StreamLifecycleStatus } from '../types/game';

interface StreamStatusBadgeProps {
  status: StreamLifecycleStatus;
}

const statusMap: Record<StreamLifecycleStatus, { label: string; style: string }> = {
  idle: { label: 'Pronto', style: 'border border-[#6bcfff]/55 bg-[#0d2a75]/90 text-[#d9f2ff]' },
  streaming: {
    label: 'Gerando resposta...',
    style: 'border border-[#ffd878]/65 bg-[#84590f]/90 text-[#fff3c8] animate-pulse'
  },
  complete: { label: 'Resposta concluída', style: 'border border-[#86e8a8]/65 bg-[#1f7f45]/90 text-[#e6ffef]' },
  error: { label: 'Erro no stream', style: 'border border-[#ff9ba0]/70 bg-[#8a1015]/90 text-[#ffe8ea]' },
  canceled: { label: 'Geração cancelada', style: 'border border-[#ffd878]/65 bg-[#84590f]/90 text-[#fff3c8]' }
};

export function StreamStatusBadge({ status }: StreamStatusBadgeProps) {
  const current = statusMap[status];

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${current.style}`}>
      {current.label}
    </span>
  );
}
