import type { BundleStatus, BundleDetailStatus } from '@/types';
import { statusConfig } from '@/utils';

interface Props {
  status: BundleStatus | BundleDetailStatus;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: Props) {
  const cfg = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 font-mono font-medium tracking-tight ${cfg.bg} ${cfg.color} ${
        size === 'sm' ? 'py-0.5 text-[10px]' : 'py-1 text-xs'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot} flex-shrink-0`} />
      {cfg.label}
    </span>
  );
}
