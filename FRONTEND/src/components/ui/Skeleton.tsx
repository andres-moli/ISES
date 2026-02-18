interface Props {
  className?: string;
  rows?: number;
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded bg-acid-100 shimmer ${className}`} />
  );
}

export function TableSkeleton({ rows = 6 }: Props) {
  return (
    <div className="space-y-1">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 px-4 py-3.5 rounded-lg bg-white border border-acid-200"
        >
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-2 w-24" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-7 w-20 rounded-md" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="ui-panel-soft rounded-xl p-5 space-y-3">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-4 w-64" />
      <Skeleton className="h-2 w-full" />
    </div>
  );
}
