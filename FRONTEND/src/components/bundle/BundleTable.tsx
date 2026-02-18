import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import type { Bundle } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatRelative } from '@/utils';

interface Props {
  bundles: Bundle[];
}

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.05 },
  },
};

const row = {
  hidden: { opacity: 0, x: -8 },
  show: { opacity: 1, x: 0, transition: { duration: 0.25 } },
};

export function BundleTable({ bundles }: Props) {
  const navigate = useNavigate();

  return (
    <div className="ui-panel w-full overflow-x-auto rounded-xl">
      <table className="w-full min-w-[700px] border-collapse">
        <thead>
          <tr className="border-b border-acid-200 bg-acid-50/70">
            {['Lote', 'Descripcion', 'Estado', 'Progreso', 'Creado', ''].map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-ink-500 first:pl-5 last:pr-5"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <motion.tbody variants={container} initial="hidden" animate="show" className="divide-y divide-acid-100">
          {bundles.map((bundle) => (
            <motion.tr
              key={bundle.id}
              variants={row}
              className="group hover:bg-acid-50 transition-colors cursor-pointer"
              onClick={() => navigate(`/bundles/${bundle.id}`)}
            >
              <td className="px-4 py-3.5 pl-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-acid-400/10 border border-acid-400/20 text-[10px] font-bold text-acid-400 font-mono">
                    {bundle.title.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="font-medium text-ink-100 text-sm leading-tight max-w-[160px] truncate">
                    {bundle.title}
                  </span>
                </div>
              </td>

              <td className="px-4 py-3.5">
                <span className="text-xs text-ink-400 max-w-[200px] truncate block">
                  {bundle.description}
                </span>
              </td>

              <td className="px-4 py-3.5">
                <StatusBadge status={bundle.status} />
              </td>

              <td className="px-4 py-3.5 min-w-[140px]">
                <div className="space-y-1">
                  <ProgressBar
                    value={bundle.progressPercentage}
                    status={bundle.status}
                    size="sm"
                    showLabel
                  />
                  <span className="font-mono text-[10px] text-ink-600">
                    {bundle.processedRecords}/{bundle.totalRecords} filas
                  </span>
                </div>
              </td>

              <td className="px-4 py-3.5">
                <span className="text-xs text-ink-500 font-mono">
                  {formatRelative(bundle.createdAt)}
                </span>
              </td>

              <td className="px-4 py-3.5 pr-5">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="rounded-lg border border-acid-300 bg-white px-3 py-1.5 text-xs font-medium text-ink-300 hover:border-acid-500 hover:text-acid-700 hover:bg-acid-50 transition-all opacity-0 group-hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/bundles/${bundle.id}`);
                  }}
                >
                  Ver detalle
                </motion.button>
              </td>
            </motion.tr>
          ))}
        </motion.tbody>
      </table>
    </div>
  );
}
