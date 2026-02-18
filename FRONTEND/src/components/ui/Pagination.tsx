import { motion } from 'framer-motion';

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
    if (totalPages <= 7) return i + 1;
    if (page <= 4) return i + 1;
    if (page >= totalPages - 3) return totalPages - 6 + i;
    return page - 3 + i;
  });

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="h-8 w-8 rounded-md flex items-center justify-center text-ink-400 hover:text-ink-100 hover:bg-acid-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        {'<'}
      </button>

      {pages.map((p) => (
        <motion.button
          key={p}
          onClick={() => onPageChange(p)}
          whileTap={{ scale: 0.92 }}
          className={`h-8 w-8 rounded-md text-sm font-mono font-medium transition-all ${
            p === page
              ? 'bg-acid-200 text-acid-800 border border-acid-400'
              : 'text-ink-400 hover:text-ink-100 hover:bg-acid-100'
          }`}
        >
          {p}
        </motion.button>
      ))}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="h-8 w-8 rounded-md flex items-center justify-center text-ink-400 hover:text-ink-100 hover:bg-acid-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        {'>'}
      </button>
    </div>
  );
}
