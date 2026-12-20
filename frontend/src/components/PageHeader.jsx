export default function PageHeader({ title, description, badge = null, action = null }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-slate-950">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-sm text-slate-500">{description}</p>
        )}
      </div>
      {(badge || action) && (
        <div className="flex items-center gap-2.5">
          {badge}
          {action}
        </div>
      )}
    </div>
  );
}
