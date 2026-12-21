import React from 'react';
import { cn } from '../../utils/cn';
import { Difficulty } from '../../types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'cyan' | 'purple' | 'blue' | 'emerald' | 'amber' | 'rose';
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-bg-tertiary text-txt-secondary border-border',
  cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/25',
  purple: 'bg-purple-500/10 text-purple-400 border-purple-500/25',
  blue: 'bg-blue-500/10 text-blue-400 border-blue-500/25',
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
  amber: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
  rose: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
};

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const variant =
    difficulty === 'Beginner' ? 'emerald' : difficulty === 'Intermediate' ? 'amber' : 'rose';
  return <Badge variant={variant}>{difficulty}</Badge>;
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm hover:brightness-110 border border-cyan-400/30',
    secondary:
      'bg-bg-tertiary text-txt-primary border border-border hover:border-border-strong hover:bg-bg-elevated',
    ghost: 'text-txt-secondary hover:text-txt-primary hover:bg-bg-tertiary border border-transparent',
    danger: 'bg-rose-500/10 text-rose-400 border border-rose-500/25 hover:bg-rose-500/20',
  };
  const sizes = {
    sm: 'px-2.5 py-1.5 text-xs gap-1.5 rounded-lg',
    md: 'px-3.5 py-2 text-sm gap-2 rounded-lg',
    lg: 'px-5 py-2.5 text-sm gap-2 rounded-xl',
  };
  return (
    <button
      type={props.type ?? 'button'}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap font-medium transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  format?: (value: number) => string;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  format,
}: SliderProps) {
  const display = format ? format(value) : `${value}${unit}`;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-txt-secondary font-medium">{label}</span>
        <span className="font-mono text-cyan-400 tabular-nums">{display}</span>
      </div>
      <input
        type="range"
        className="lab-slider w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
}

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-bg-tertiary/60 px-3 py-2 text-xs transition hover:border-border-strong"
    >
      <span className="text-txt-secondary font-medium">{label}</span>
      <span
        className={cn(
          'relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors',
          checked ? 'bg-cyan-500' : 'bg-slate-600/60'
        )}
      >
        <span
          className={cn(
            'inline-block h-3 w-3 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-3.5' : 'translate-x-0.5'
          )}
        />
      </span>
    </button>
  );
}
