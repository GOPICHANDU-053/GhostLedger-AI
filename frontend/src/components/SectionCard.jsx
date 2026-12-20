import clsx from "clsx";

export default function SectionCard({
  title,
  subtitle = null,
  icon: Icon = null,
  headerRight = null,
  children,
  className = ""
}) {
  return (
    <section
      className={clsx(
        "rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/40 p-6 sm:p-7",
        className
      )}
    >
      {(title || headerRight) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/70 pb-4">
          <div className="flex items-start gap-3">
            {Icon && (
              <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-blue-100/90 bg-gradient-to-br from-blue-50/80 to-white text-blue-700">
                <Icon size={16} strokeWidth={1.75} />
              </div>
            )}
            <div>
              {title && (
                <h2 className="font-serif text-xl font-semibold tracking-tight text-slate-950">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
              )}
            </div>
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
