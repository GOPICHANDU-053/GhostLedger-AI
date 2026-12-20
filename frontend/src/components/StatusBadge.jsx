import clsx from "clsx";

const TONE_STYLES = {
  connected: {
    pill: "border-emerald-200/80 bg-emerald-50/80 text-emerald-800",
    dot: "bg-emerald-500"
  },
  live: {
    pill: "border-emerald-200/80 bg-emerald-50/80 text-emerald-800",
    dot: "bg-emerald-500"
  },
  demo: {
    pill: "border-amber-200/80 bg-amber-50/80 text-amber-800",
    dot: "bg-amber-500"
  },
  pending: {
    pill: "border-amber-200/80 bg-amber-50/80 text-amber-800",
    dot: "bg-amber-500"
  },
  flagged: {
    pill: "border-amber-200/80 bg-amber-50/80 text-amber-800",
    dot: "bg-amber-500"
  },
  offline: {
    pill: "border-rose-200/80 bg-rose-50/80 text-rose-800",
    dot: "bg-rose-500"
  },
  error: {
    pill: "border-rose-200/80 bg-rose-50/80 text-rose-800",
    dot: "bg-rose-500"
  },
  neutral: {
    pill: "border-slate-200/80 bg-slate-50/90 text-slate-700",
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
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap shadow-2xs",
        styles.pill,
        className
      )}
    >
      {showDot && <span className={clsx("h-1.5 w-1.5 shrink-0 rounded-full", styles.dot)} />}
      {Icon && <Icon size={13} strokeWidth={1.75} className="opacity-75" />}
      <span>{label}</span>
    </span>
  );
}
