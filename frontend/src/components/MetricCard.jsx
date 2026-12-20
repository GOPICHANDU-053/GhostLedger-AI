import { SkeletonLine } from "./SkeletonLoader";

export default function MetricCard({
  title,
  value,
  detail,
  icon: Icon,
  loading = false
}) {
  return (
    <div className="rounded-lg border border-[#E4E4E7] bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#71717A]">{title}</span>
        {Icon && <Icon size={16} strokeWidth={1.75} className="text-[#71717A]" />}
      </div>

      {loading ? (
        <SkeletonLine className="mt-3 mb-2 h-7 w-24" />
      ) : (
        <div className="mt-2.5 font-mono text-2xl font-semibold tracking-tight text-[#09090B] tabular-nums">
          {value}
        </div>
      )}

      <p className="mt-1 text-xs text-[#71717A]">{detail}</p>
    </div>
  );
}
