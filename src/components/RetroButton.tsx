import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'blue' | 'red' | 'gold';

interface RetroButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: Variant;
  fullWidth?: boolean;
}

const variantClasses: Record<Variant, string> = {
  blue:
    'from-[#6aceff] via-[#1c90d8] to-[#084f99] border-[#c8ecff] text-white shadow-glossy hover:brightness-110',
  red: 'from-[#ff8a8d] via-[#e1363a] to-[#8d090f] border-[#ffd0d2] text-white shadow-glossy hover:brightness-110',
  gold:
    'from-[#fff2a1] via-[#ffd041] to-[#c07a0c] border-[#fff0be] text-[#182f6f] shadow-glossy hover:brightness-105'
};

export function RetroButton({ children, variant = 'blue', fullWidth, className, ...props }: RetroButtonProps) {
  return (
    <button
      {...props}
      className={[
        'relative overflow-hidden rounded-full border-2 px-6 py-2 font-display text-lg font-bold tracking-wide transition disabled:cursor-not-allowed disabled:opacity-40',
        'before:absolute before:inset-x-3 before:top-1 before:h-1/3 before:rounded-full before:bg-white/40 before:blur-[1px]',
        variantClasses[variant],
        fullWidth ? 'w-full' : '',
        className ?? ''
      ].join(' ')}
    >
      {children}
    </button>
  );
}
