import clsx from "clsx";

export function SkeletonLine({ className = "h-4 w-full" }) {
  return (
    <div
      className={clsx("animate-pulse rounded-md bg-slate-200/75", className)}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard({ lines = 3, className = "" }) {
  return (
    <div
      className={clsx(
        "rounded-xl border border-slate-200/80 bg-white/90 p-5 space-y-3 shadow-2xs",
        className
      )}
      aria-hidden="true"
    >
      <SkeletonLine className="h-3.5 w-28" />
      <SkeletonLine className="h-7 w-24" />
      {lines > 2 && <SkeletonLine className="h-3 w-40" />}
    </div>
  );
}

export function SkeletonList({ rows = 3 }) {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs"
        >
          <SkeletonLine className="h-8 w-8 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-2">
            <SkeletonLine className="h-4 w-1/3" />
            <SkeletonLine className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
