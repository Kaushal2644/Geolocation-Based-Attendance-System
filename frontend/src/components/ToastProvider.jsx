import { createContext, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  function push({ type = "success", message }) {
    const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }

  const api = useMemo(
    () => ({
      success: (message) => push({ type: "success", message }),
      error: (message) => push({ type: "error", message }),
      info: (message) => push({ type: "info", message }),
    }),
    []
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={[
              "pointer-events-auto rounded-xl px-4 py-3 text-sm shadow-lg ring-1",
              t.type === "success" && "bg-emerald-50 text-emerald-800 ring-emerald-200",
              t.type === "error" && "bg-rose-50 text-rose-800 ring-rose-200",
              t.type === "info" && "bg-indigo-50 text-indigo-800 ring-indigo-200",
            ].join(" ")}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}

