import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useFetch } from '@/hooks/useFetch';
import { usePagination } from '@/hooks/usePagination';
import { bundleService } from '@/services/api';
import { BundleTable } from '@/components/bundle/BundleTable';
import { BundleStatsBar } from '@/components/bundle/BundleStatsBar';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { ErrorState, EmptyState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import type { ApiResponse, PaginatedData, Bundle } from '@/types';

export function BundlesPage() {
  const navigate = useNavigate();
  const { page, setPage, limit } = usePagination(1, 10);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const { data, loading, error, refetch } = useFetch<ApiResponse<PaginatedData<Bundle>>>(
    () => bundleService.getAll(page, limit),
    [page, limit]
  );

  const bundles = data?.data?.data ?? [];
  const totalPages = data?.data?.totalPages ?? 1;
  const total = data?.data?.total ?? 0;

  const handleCreateBundle = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCreateError(null);

    if (!title.trim() || !description.trim()) {
      setCreateError('Debes completar titulo y descripcion.');
      return;
    }

    try {
      setCreating(true);
      const response = await bundleService.create({
        title: title.trim(),
        description: description.trim(),
      });
      setTitle('');
      setDescription('');
      await refetch();
      navigate(`/bundles/${response.data.id}`);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'No se pudo crear el lote.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-7 max-w-7xl mx-auto">
      <div className="flex items-start justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold tracking-tight text-ink-100"
          >
            Lotes
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mt-1 text-sm text-ink-500"
          >
            Crea y monitorea lotes para tu flujo ETL
          </motion.p>
        </div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={refetch}
          className="ui-control flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-ink-300 hover:border-acid-500 hover:text-acid-700 transition-all"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Actualizar
        </motion.button>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleCreateBundle}
        className="ui-panel rounded-2xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink-100">Crear lote</h2>
          <button
            type="submit"
            disabled={creating}
            className="ui-control rounded-lg bg-acid-100 px-4 py-2 text-xs font-semibold text-acid-800 hover:bg-acid-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {creating ? 'Creando...' : 'Crear lote'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Titulo del lote"
            className="ui-control w-full rounded-lg px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descripcion"
            className="ui-control w-full rounded-lg px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500"
          />
        </div>

        {createError && <p className="text-xs text-ember-400">{createError}</p>}
      </motion.form>

      <AnimatePresence mode="wait">
        {!loading && bundles.length > 0 && <BundleStatsBar bundles={bundles} />}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="ui-panel rounded-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-acid-200">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-ink-100">Todos los lotes</span>
            {!loading && (
              <span className="rounded-full bg-acid-100 px-2 py-0.5 font-mono text-[10px] text-acid-800">
                {total}
              </span>
            )}
          </div>
        </div>

        <div className="p-2">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div key="loading" exit={{ opacity: 0 }}>
                <TableSkeleton rows={7} />
              </motion.div>
            ) : error ? (
              <ErrorState message={error} onRetry={refetch} />
            ) : bundles.length === 0 ? (
              <EmptyState message="No hay lotes todavia. Crea el primero para comenzar." />
            ) : (
              <motion.div key="data" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <BundleTable bundles={bundles} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-acid-200 px-5 py-3">
            <span className="font-mono text-[11px] text-ink-500">
              Pagina {page} de {totalPages}
            </span>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </motion.div>
    </div>
  );
}
