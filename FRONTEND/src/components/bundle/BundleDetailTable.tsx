import { motion } from 'framer-motion';
import type { BundleDetail } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface Props {
  details: BundleDetail[];
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

const rowAnim = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

const preferredExcelColumns = [
  'COT',
  'Año',
  'Nivel',
  'Periodo',
  'CU Total',
  'Cfm,j ($/fact.)',
  'Operador de red',
  'Restricciones (Rm)',
  'Costo Compra (Gm,i)',
  'Cargo Transporte STN (Tm)',
  'Cargo Transporte SDL (Dn,m)',
  'Costo G, T, Pérdidas (PRn,m)',
  'Margen Comercialización (CVm,i,j)',
];

function getExcelColumns(details: BundleDetail[]): string[] {
  const seen = new Set<string>();
  const discovered: string[] = [];

  for (const detail of details) {
    for (const key of Object.keys(detail.excelRawData ?? {})) {
      if (!seen.has(key)) {
        seen.add(key);
        discovered.push(key);
      }
    }
  }

  const orderedPreferred = preferredExcelColumns.filter((key) => seen.has(key));
  const remaining = discovered.filter((key) => !preferredExcelColumns.includes(key));
  return [...orderedPreferred, ...remaining];
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined || value === '') return '-';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(value);
}

export function BundleDetailTable({ details }: Props) {
  const excelColumns = getExcelColumns(details);

  return (
    <div className="ui-panel w-full overflow-x-auto rounded-xl">
      <table className="w-full min-w-[1400px] border-collapse">
        <thead>
          <tr className="border-b border-acid-200 bg-acid-50/70">
            {['Fila', 'Estado', ...excelColumns, 'Error'].map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-ink-500 first:pl-5"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <motion.tbody
          variants={container}
          initial="hidden"
          animate="show"
          className="divide-y divide-acid-100"
        >
          {details.map((detail) => (
            <motion.tr
              key={detail.id}
              variants={rowAnim}
              className="hover:bg-acid-50 transition-colors align-top"
            >
              <td className="px-4 py-3 pl-5">
                <span className="font-mono text-xs text-ink-400 tabular-nums">
                  #{detail.rowNumber.toString().padStart(3, '0')}
                </span>
              </td>

              <td className="px-4 py-3">
                <StatusBadge status={detail.status} size="sm" />
              </td>

              {excelColumns.map((column) => (
                <td key={`${detail.id}-${column}`} className="px-4 py-3">
                  <span className="text-xs text-ink-300 whitespace-nowrap">
                    {formatCell(detail.excelRawData?.[column])}
                  </span>
                </td>
              ))}

              <td className="px-4 py-3 max-w-[260px]">
                {detail.errorMessage ? (
                  <span className="font-mono text-[10px] text-ember-400 leading-relaxed">
                    {detail.errorMessage}
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-ink-700">-</span>
                )}
              </td>
            </motion.tr>
          ))}
        </motion.tbody>
      </table>
    </div>
  );
}
