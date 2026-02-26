import type { CandidateResponseJson } from '../types/game';

interface CandidateJsonCardProps {
  data: CandidateResponseJson;
}

export function CandidateJsonCard({ data }: CandidateJsonCardProps) {
  return (
    <div className="rounded-2xl border border-[#69cfff]/45 bg-[#031650]/85 p-4 text-sm text-[#d8f2ff] shadow-inner shadow-[#45bfff]/20">
      <p className="mb-2 font-display text-xs uppercase tracking-[0.18em] text-[#afe0ff]">JSON da candidata</p>
      <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words text-xs leading-relaxed">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}
