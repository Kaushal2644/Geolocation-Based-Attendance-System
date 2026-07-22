export function Card({ title, subtitle, children, className = "" }) {
  return (
    <section
      className={[
        "relative rounded-2xl border border-white/30 bg-white/60 backdrop-blur",
        "shadow-lg",
        className,
      ].join(" ")}
    >
      <div className="pointer-events-none absolute left-0 top-0 h-1 w-full rounded-t-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-400" />
      <div className="relative p-5">
        {title && (
          <header className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}

