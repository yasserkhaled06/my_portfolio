import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(onClose, 3500)
    return () => clearTimeout(timer)
  }, [toast, onClose])

  if (!toast) return null

  const isError = toast.type === 'error'

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div
        className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-2xl ${
          isError
            ? 'border-red-500/30 bg-[#2a2b38] text-red-300'
            : 'border-[#ffeba7]/40 bg-[#2a2b38] text-[#ffeba7]'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0" />
        )}
        <span className="flex-1">{toast.message}</span>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-0.5 opacity-70 transition hover:opacity-100"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
