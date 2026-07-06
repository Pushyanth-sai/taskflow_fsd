import { AlertTriangle } from "lucide-react";

function ConfirmModal({
  isOpen,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-xl bg-slate-800 p-6 shadow-2xl border border-slate-700">

        <div className="flex items-start gap-3">
          <div className="rounded-full bg-red-500/20 p-2">
            <AlertTriangle size={22} className="text-red-400" />
          </div>

          <div className="flex-1">
            <h2 className="text-lg font-semibold text-white">
              {title}
            </h2>

            <p className="mt-2 text-sm text-slate-300">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">

          <button
            onClick={onCancel}
            className="rounded-lg bg-slate-700 px-4 py-2 text-white transition hover:bg-slate-600"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-white transition hover:bg-red-500"
          >
            Delete
          </button>

        </div>

      </div>
    </div>
  );
}

export default ConfirmModal;