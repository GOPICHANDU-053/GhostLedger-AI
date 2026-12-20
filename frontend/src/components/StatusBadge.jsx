import clsx from "clsx";

const TONE_STYLES = {
  connected: {
    pill: "border-emerald-200/70 bg-emerald-50/50 text-emerald-700",
    dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]"
  },
  live: {
    pill: "border-emerald-200/70 bg-emerald-50/50 text-emerald-700",
    dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]"
  },
  demo: {
    pill: "border-amber-200/70 bg-amber-50/50 text-amber-700",
    dot: "bg-amber-500"
  },
  pending: {
    pill: "border-amber-200/70 bg-amber-50/50 text-amber-700",
    dot: "bg-amber-500"
  },
  flagged: {
    pill: "border-amber-200/70 bg-amber-50/50 text-amber-700",
    dot: "bg-amber-500"
  },
  offline: {
    pill: "border-rose-200/70 bg-rose-50/50 text-rose-700",
    dot: "bg-rose-500"
  },
  error: {
    pill: "border-rose-200/70 bg-rose-50/50 text-rose-700",
    dot: "bg-rose-500"
  },
  neutral: {
    pill: "border-slate-200/70 bg-slate-100/60 text-slate-600",
    dot: "bg-slate-400"
  }
};

export default function StatusBadge({
  label,
  tone = "neutral",
  showDot = true,
  icon: Icon = null,
  className = ""
}) {
  const styles = TONE_STYLES[tone] || TONE_STYLES.neutral;

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-tight whitespace-nowrap backdrop-blur-xs",
        styles.pill,
        className
      )}
    >
      {showDot && (
        <span className={clsx("h-1.5 w-1.5 shrink-0 rounded-full", styles.dot)} />
      )}
      {Icon && <Icon size={12} strokeWidth={1.75} className="opacity-75" />}
      <span>{label}</span>
    </span>
  );
}
