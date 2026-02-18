import type { BundleStatus, BundleDetailStatus } from '@/types';

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'ahora';
  if (minutes < 60) return `hace ${minutes} min`;
  if (hours < 24) return `hace ${hours} h`;
  return `hace ${days} d`;
}

export const statusConfig: Record<
  BundleStatus | BundleDetailStatus,
  { label: string; color: string; dot: string; bg: string }
> = {
  PENDING: {
    label: 'Pendiente',
    color: 'text-ink-300',
    dot: 'bg-ink-400',
    bg: 'bg-white border-acid-200',
  },
  PROCESSING: {
    label: 'Procesando',
    color: 'text-sapphire-600',
    dot: 'bg-sapphire-500 animate-pulse',
    bg: 'bg-acid-50 border-acid-300',
  },
  COMPLETED: {
    label: 'Completado',
    color: 'text-acid-800',
    dot: 'bg-acid-600',
    bg: 'bg-acid-100 border-acid-300',
  },
  FAILED: {
    label: 'Fallido',
    color: 'text-ember-600',
    dot: 'bg-ember-600',
    bg: 'bg-acid-100 border-acid-300',
  },
  PROCESSED: {
    label: 'Procesado',
    color: 'text-acid-800',
    dot: 'bg-acid-600',
    bg: 'bg-acid-100 border-acid-300',
  },
};

export function truncate(str: string, maxLen = 60): string {
  return str.length > maxLen ? str.slice(0, maxLen) + '...' : str;
}

export function formatJson(obj: Record<string, unknown> | null): string {
  if (!obj) return '-';
  return JSON.stringify(obj, null, 2);
}

export function getInitials(str: string): string {
  return str
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}
