import { motion } from 'framer-motion';
import type { Bundle } from '@/types';

interface Props {
  bundles: Bundle[];
}

export function BundleStatsBar({ bundles }: Props) {
  const total = bundles.length;
  const pending = bundles.filter((b) => b.status === 'PENDING').length;
  const processing = bundles.filter((b) => b.status === 'PROCESSING').length;
  const completed = bundles.filter((b) => b.status === 'COMPLETED').length;
  const failed = bundles.filter((b) => b.status === 'FAILED').length;

  const stats = [
    { label: 'Total', value: total, color: 'text-ink-100', border: 'border-acid-200' },
    { label: 'Pendientes', value: pending, color: 'text-ink-300', border: 'border-acid-200' },
    { label: 'En proceso', value: processing, color: 'text-sapphire-600', border: 'border-acid-300' },
    { label: 'Completados', value: completed, color: 'text-acid-700', border: 'border-acid-300' },
    { label: 'Fallidos', value: failed, color: 'text-ember-600', border: 'border-acid-200' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className={`ui-panel-soft rounded-xl border ${stat.border} bg-white px-4 py-3`}
        >
          <p className="text-[10px] font-medium uppercase tracking-widest text-ink-500">
            {stat.label}
          </p>
          <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${stat.color}`}>
            {stat.value}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
