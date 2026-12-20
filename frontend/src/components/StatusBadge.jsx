import clsx from "clsx";

const DOT_COLORS = {
  connected: "bg-[#10B981]",
  live: "bg-[#10B981]",
  demo: "bg-[#D97706]",
  pending: "bg-[#D97706]",
  flagged: "bg-[#D97706]",
  offline: "bg-[#DC2626]",
  error: "bg-[#DC2626]",
  neutral: "bg-[#71717A]"
};

export default function StatusBadge({
  label,
  tone = "neutral",
  showDot = true,
  icon: Icon = null,
  className = ""
}) {
  const dotColor = DOT_COLORS[tone] || DOT_COLORS.neutral;

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-1 text-xs font-medium text-[#09090B] whitespace-nowrap",
        className
      )}
    >
      {showDot && <span className={clsx("h-1.5 w-1.5 shrink-0 rounded-full", dotColor)} />}
      {Icon && <Icon size={14} strokeWidth={1.75} className="text-[#71717A]" />}
      <span>{label}</span>
    </span>
  );
}
