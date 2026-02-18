import { motion } from 'framer-motion';

interface Props {
  value: number; // 0-100
  showLabel?: boolean;
  size?: 'sm' | 'md';
  status?: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

const colorMap = {
  PENDING: 'bg-ink-500',
  PROCESSING: 'bg-sapphire-500',
  COMPLETED: 'bg-acid-400',
  FAILED: 'bg-ember-500',
};

export function ProgressBar({ value, showLabel = true, size = 'md', status = 'PROCESSING' }: Props) {
  const clampedValue = Math.min(100, Math.max(0, value));
  const barColor = colorMap[status];

  return (
    <div className="flex items-center gap-3 w-full">
      <div
        className={`relative w-full overflow-hidden rounded-full bg-acid-100 ${
          size === 'sm' ? 'h-1.5' : 'h-2'
        }`}
      >
        <motion.div
          className={`h-full rounded-full ${barColor} relative`}
          initial={{ width: 0 }}
          animate={{ width: `${clampedValue}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {status === 'PROCESSING' && clampedValue < 100 && (
            <span className="absolute inset-0 shimmer" />
          )}
        </motion.div>
      </div>
      {showLabel && (
        <span className="font-mono text-xs text-ink-400 tabular-nums w-9 text-right flex-shrink-0">
          {clampedValue}%
        </span>
      )}
    </div>
  );
}
