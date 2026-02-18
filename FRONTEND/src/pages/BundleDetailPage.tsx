import { useState, useCallback, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useFetch } from '@/hooks/useFetch';
import { usePagination } from '@/hooks/usePagination';
import { useBundleProgress } from '@/hooks/useBundleProgress';
import { bundleService } from '@/services/api';
import { BundleProgressCard } from '@/components/bundle/BundleProgressCard';
import { BundleDetailTable } from '@/components/bundle/BundleDetailTable';
import { TableSkeleton, CardSkeleton } from '@/components/ui/Skeleton';
import { ErrorState, EmptyState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import type { ApiResponse, Bundle, BundleDetail, WsProgressEvent } from '@/types';

export function BundleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { page, setPage, limit } = usePagination(1, 20);
  const [liveBundle, setLiveBundle] = useState<Bundle | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'PROCESSED' | 'FAILED'>('ALL');
  const [searchFilter, setSearchFilter] = useState('');

  const bundleFetch = useFetch<ApiResponse<Bundle>>(
    () => bundleService.getById(id!),
    [id]
  );

  const detailsFetch = useFetch<ApiResponse<BundleDetail[]>>(
    () =>
      bundleService.getDetails(id!, page, limit, {
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        search: searchFilter.trim() || undefined,
      }),
    [id, page, limit, statusFilter, searchFilter]
  );

  const bundle = liveBundle ?? bundleFetch.data?.data ?? null;
  const details = detailsFetch.data?.data ?? [];
  const hasActiveFilters = statusFilter !== 'ALL' || searchFilter.trim().length > 0;
  const websocketEnabled = Boolean(id) && processing;

  const handleUpload = async () => {
    if (!id || !selectedFile) return;
    setActionError(null);
    setActionMessage(null);

    try {
      setUploading(true);
      const response = await bundleService.uploadFile(id, selectedFile);
      setLiveBundle(response.data);
      setActionMessage('Archivo cargado correctamente. Ahora puedes procesar el lote.');
      await bundleFetch.refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No se pudo subir el archivo.');
    } finally {
      setUploading(false);
    }
  };

  const handleProcess = async () => {
    if (!id) return;
    setActionError(null);
    setActionMessage(null);

    try {
      setProcessing(true);
      setLiveBundle((prev) => (prev ? { ...prev, status: 'PROCESSING' } : prev));
      await bundleService.triggerEtl(id);
      await Promise.all([bundleFetch.refetch(), detailsFetch.refetch()]);
      setActionMessage('Procesamiento completado.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No se pudo procesar el lote.');
    } finally {
      setProcessing(false);
    }
  };

  const handleProgress = useCallback((data: WsProgressEvent) => {
    setLiveBundle((prev) => {
      if (!prev && !bundleFetch.data?.data) return null;
      const base = prev ?? bundleFetch.data!.data;
      return {
        ...base,
        status: data.status,
        totalRecords: data.totalRecords,
        processedRecords: data.processedRecords,
        progressPercentage: data.progressPercentage,
      };
    });
  }, [bundleFetch.data]);

  const handleCompleted = useCallback((data: WsProgressEvent) => {
    handleProgress(data);
    void detailsFetch.refetch();
  }, [handleProgress, detailsFetch]);

  const { connected } = useBundleProgress(websocketEnabled ? id! : null, handleProgress, handleCompleted);

  useEffect(() => {
    if (!processing) return;
    const interval = setInterval(() => {
      void bundleService.getProgress(id!).then((res) => {
        const p = res.data;
        setLiveBundle((prev) => {
          const base = prev ?? bundle;
          return base ? { ...base, ...p, progressPercentage: p.progressPercentage } : null;
        });
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [id, processing, bundle]);

  const canProcess = Boolean(bundle?.filePath) && bundle?.status === 'PENDING';

  return (
    <div className="space-y-7 max-w-7xl mx-auto">
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate('/bundles')}
          className="flex items-center gap-1.5 text-xs text-ink-400 hover:text-acid-700 transition-colors"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Lotes
        </button>
        <span className="text-ink-700">/</span>
        <span className="font-mono text-[11px] text-ink-600 truncate max-w-[200px]">{id}</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="ui-panel rounded-2xl p-5 space-y-4"
      >
        <h2 className="text-sm font-semibold text-ink-100">Flujo del lote</h2>
        <p className="text-[11px] text-ink-400">
          Tiempo real: {!websocketEnabled
            ? 'WebSocket inactivo (se activa al procesar)'
            : connected
              ? 'WebSocket conectado'
              : 'WebSocket no conectado (polling activo)'}
        </p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            className="ui-control rounded-lg px-3 py-2 text-xs text-ink-200 file:mr-3 file:rounded-md file:border-0 file:bg-acid-100 file:px-3 file:py-1.5 file:text-xs file:text-acid-800"
          />
          <button
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
            className="ui-control rounded-lg bg-acid-100 px-4 py-2 text-xs font-semibold text-acid-800 hover:bg-acid-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {uploading ? 'Subiendo...' : 'Subir archivo'}
          </button>
          <button
            onClick={handleProcess}
            disabled={!canProcess || processing}
            className="ui-control rounded-lg bg-acid-200 px-4 py-2 text-xs font-semibold text-acid-900 hover:bg-acid-300 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {processing ? 'Procesando...' : 'Procesar lote'}
          </button>
        </div>
        {bundle && !bundle.filePath && (
          <p className="text-xs text-ink-400">Primero sube un archivo Excel para habilitar el procesamiento.</p>
        )}
        {actionError && <p className="text-xs text-ember-500">{actionError}</p>}
        {actionMessage && <p className="text-xs text-acid-700">{actionMessage}</p>}
      </motion.div>

      <AnimatePresence mode="wait">
        {bundleFetch.loading && !bundle ? (
          <CardSkeleton />
        ) : bundleFetch.error && !bundle ? (
          <ErrorState message={bundleFetch.error} onRetry={bundleFetch.refetch} />
        ) : bundle ? (
          <BundleProgressCard bundle={bundle} />
        ) : null}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="ui-panel rounded-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-acid-200">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-ink-100">Detalle de filas</span>
            <span className="rounded-full bg-acid-100 px-2 py-0.5 font-mono text-[10px] text-acid-800">
              {bundle?.totalRecords ?? 0}
            </span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value as 'ALL' | 'PENDING' | 'PROCESSED' | 'FAILED');
              }}
              className="ui-control ml-2 rounded-md px-2 py-1 text-[11px] text-ink-200"
            >
              <option value="ALL">Todos</option>
              <option value="PENDING">Pendientes</option>
              <option value="PROCESSED">Procesados</option>
              <option value="FAILED">Fallidos</option>
            </select>
            <input
              value={searchFilter}
              onChange={(e) => {
                setPage(1);
                setSearchFilter(e.target.value);
              }}
              placeholder="Buscar texto en fila"
              className="ui-control rounded-md px-2 py-1 text-[11px] text-ink-200 placeholder:text-ink-500"
            />
          </div>
          <button
            onClick={detailsFetch.refetch}
            className="flex items-center gap-1.5 text-xs text-ink-400 hover:text-acid-700 transition-colors"
          >
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualizar
          </button>
        </div>

        <div className="p-2">
          <AnimatePresence mode="wait">
            {detailsFetch.loading ? (
              <motion.div key="loading" exit={{ opacity: 0 }}>
                <TableSkeleton rows={8} />
              </motion.div>
            ) : detailsFetch.error ? (
              <ErrorState message={detailsFetch.error} onRetry={detailsFetch.refetch} />
            ) : details.length === 0 ? (
              <EmptyState
                message={
                  hasActiveFilters
                    ? 'No hay filas que coincidan con los filtros.'
                    : 'Aun no hay filas procesadas para este lote.'
                }
              />
            ) : (
              <motion.div key="data" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <BundleDetailTable details={details} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!detailsFetch.loading && bundle && bundle.totalRecords > limit && !hasActiveFilters && (
          <div className="flex items-center justify-between border-t border-acid-200 px-5 py-3">
            <span className="font-mono text-[11px] text-ink-500">Pagina {page}</span>
            <Pagination
              page={page}
              totalPages={Math.ceil((bundle.totalRecords ?? 0) / limit)}
              onPageChange={setPage}
            />
          </div>
        )}
      </motion.div>
    </div>
  );
}
