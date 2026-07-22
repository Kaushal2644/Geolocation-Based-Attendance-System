export function AuthCard({ title, subtitle, children }) {
  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-white/30 bg-white/60 p-6 shadow-xl backdrop-blur">
      <div className="mb-4 h-1 w-full rounded-t-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-400" />
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">{subtitle}</p>
      {children}
    </div>
  );
}

