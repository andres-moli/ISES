import { motion } from 'framer-motion';
import type { Bundle } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatDate } from '@/utils';

interface Props {
  bundle: Bundle;
}

export function BundleProgressCard({ bundle }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="ui-panel rounded-2xl p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink-100 leading-tight">{bundle.title}</h2>
          <p className="mt-1 text-sm text-ink-400">{bundle.description}</p>
        </div>
        <StatusBadge status={bundle.status} />
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-ink-500">
          <span className="font-medium">Progreso de procesamiento</span>
          <span className="font-mono tabular-nums">
            {bundle.processedRecords} / {bundle.totalRecords} filas
          </span>
        </div>
        <ProgressBar
          value={bundle.progressPercentage}
          status={bundle.status}
          size="md"
          showLabel
        />
      </div>

      {/* Meta */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-1">
        {[
          { label: 'Total', value: bundle.totalRecords.toString() },
          { label: 'Procesadas', value: bundle.processedRecords.toString() },
          {
            label: 'Pendientes',
            value: (bundle.totalRecords - bundle.processedRecords).toString(),
          },
          { label: 'Creado', value: formatDate(bundle.createdAt).split(',')[0] },
        ].map((item) => (
          <div key={item.label} className="ui-panel-soft rounded-lg bg-acid-50 px-3 py-2">
            <p className="text-[10px] font-medium uppercase tracking-widest text-ink-500">
              {item.label}
            </p>
            <p className="mt-0.5 font-mono text-base font-semibold text-ink-200 tabular-nums">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
