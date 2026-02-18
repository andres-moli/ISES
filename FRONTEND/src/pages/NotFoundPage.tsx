import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="ui-panel text-center rounded-2xl p-10"
      >
        <p className="font-mono text-8xl font-bold text-gradient">404</p>
        <p className="mt-4 text-ink-400">Pagina no encontrada</p>
        <Link
          to="/bundles"
          className="ui-control mt-6 inline-flex items-center gap-2 rounded-lg bg-acid-100 px-4 py-2 text-sm font-medium text-acid-800 hover:bg-acid-200 transition-all"
        >
          Ir a lotes
        </Link>
      </motion.div>
    </div>
  );
}
