import { cn } from '@/lib/utils';
import { getClassificationBg, getClassificationLabel } from '@/lib/utils';

interface ClassificationBadgeProps {
  value: string;
  className?: string;
}

export function ClassificationBadge({ value, className }: ClassificationBadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold uppercase tracking-wider border',
      getClassificationBg(value),
      className
    )}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {getClassificationLabel(value)}
    </span>
  );
}

interface RiskScoreBarProps {
  score: number;
  className?: string;
}

export function RiskScoreBar({ score, className }: RiskScoreBarProps) {
  const clamped = Math.min(100, Math.max(0, score));
  let barColor = 'bg-emerald-500';
  if (clamped >= 75) barColor = 'bg-rose-500';
  else if (clamped >= 50) barColor = 'bg-black';
  else if (clamped >= 25) barColor = 'bg-indigo-500';

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-slate-400 font-medium">Risk Assessment Score</span>
        <span className={cn(
          'text-xs font-bold font-mono',
          clamped >= 75 ? 'text-rose-400' : clamped >= 50 ? 'text-slate-900' : clamped >= 25 ? 'text-indigo-400' : 'text-emerald-400'
        )}>
          {clamped} / 100
        </span>
      </div>
      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', barColor)}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color?: string;
  className?: string;
  description?: string;
}

export function StatCard({ title, value, icon, color = 'text-indigo-400', className, description }: StatCardProps) {
  return (
    <div className={cn('glass-card p-4 hover:border-white/20 transition-all duration-150', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</p>
          <p className={cn('text-2xl font-bold mt-1 font-mono', color)}>{value}</p>
          {description && <p className="text-xs text-slate-500 mt-1">{description}</p>}
        </div>
        <div className={cn('p-2 rounded-lg bg-white/5 border border-white/5', color)}>
          {icon}
        </div>
      </div>
    </div>
  );
}

interface SeverityBadgeProps {
  severity: string;
  className?: string;
}

export function SeverityBadge({ severity, className }: SeverityBadgeProps) {
  const styles = {
    CRITICAL: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
    WARNING: 'bg-black/10 border-black/20 text-slate-900',
    POSITIVE: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
  }[severity.toUpperCase()] ?? 'bg-slate-500/10 border-slate-500/20 text-slate-400';

  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border uppercase tracking-wider',
      styles,
      className
    )}>
      {severity}
    </span>
  );
}

export function LoadingSpinner({ size = 20 }: { size?: number }) {
  return (
    <div
      className="border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"
      style={{ width: size, height: size }}
    />
  );
}

interface InfoRowProps {
  label: string;
  value: string | boolean | number | undefined | null;
  mono?: boolean;
}

export function InfoRow({ label, value, mono = false }: InfoRowProps) {
  const displayValue = value === null || value === undefined
    ? 'N/A'
    : typeof value === 'boolean'
      ? value ? '✓ Yes' : '✗ No'
      : String(value);

  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-white/5 last:border-0 text-xs">
      <span className="text-slate-400 shrink-0 font-medium">{label}</span>
      <span className={cn(
        'text-slate-200 text-right',
        mono ? 'font-mono text-xs text-indigo-300' : ''
      )}>
        {displayValue}
      </span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse bg-white/5 rounded-lg', className)} />
  );
}
