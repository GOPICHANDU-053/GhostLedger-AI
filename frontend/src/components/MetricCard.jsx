import { SkeletonLine } from "./SkeletonLoader";

export default function MetricCard({
  title,
  value,
  detail,
  icon: Icon,
  loading = false
}) {
  return (
    <div className="rounded-xl border border-slate-200/70 bg-white/95 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200/80 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium tracking-wide text-slate-500">
          {title}
        </span>
        {Icon && (
          <div className="grid h-7 w-7 place-items-center rounded-lg border border-blue-100/80 bg-blue-50/60 text-blue-700">
            <Icon size={14} strokeWidth={1.75} />
          </div>
        )}
      </div>

      {loading ? (
        <SkeletonLine className="mt-3.5 mb-2 h-7 w-24" />
      ) : (
        <div className="mt-3 font-mono text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
          {value}
        </div>
      )}

      <p className="mt-1.5 text-xs text-slate-500">{detail}</p>
    </div>
  );
}
