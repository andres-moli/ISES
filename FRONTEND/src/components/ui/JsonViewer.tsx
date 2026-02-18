import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  data: Record<string, unknown> | null;
  label: string;
  defaultOpen?: boolean;
}

export function JsonViewer({ data, label, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  if (!data) {
    return <span className="text-ink-600 font-mono text-xs">null</span>;
  }

  const preview = Object.keys(data).slice(0, 3).join(', ');

  return (
    <div className="ui-panel-soft rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-acid-50 transition-colors"
      >
        <span className="font-mono text-[10px] text-ink-400 truncate max-w-[200px]">
          {open ? label : `{ ${preview}… }`}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-ink-600 text-xs ml-2 flex-shrink-0"
        >
          ▼
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <pre className="px-3 pb-3 pt-1 font-mono text-[10px] leading-relaxed text-acid-300/80 overflow-x-auto max-h-48">
              {JSON.stringify(data, null, 2)}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
