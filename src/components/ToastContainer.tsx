import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 start-4 end-4 sm:start-6 sm:end-auto sm:w-[380px] z-50 flex flex-col gap-3 pointer-events-none"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        return (
          <div
            key={toast.id}
            role={isSuccess ? 'status' : 'alert'}
            className="pointer-events-auto bg-white border-2 border-[#141414] rounded-2xl shadow-[0_4px_0_#141414] p-3.5 flex items-center gap-3"
          >
            <div
              className={`w-9 h-9 rounded-xl border-2 border-[#141414] flex items-center justify-center shrink-0 ${
                isSuccess ? 'bg-[#005AD2] text-white' : 'bg-[#BD0000] text-white'
              }`}
              aria-hidden="true"
            >
              {isSuccess ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            </div>
            <p className="text-sm font-semibold text-[#141414] flex-1 leading-snug">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="إغلاق الإشعار"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A5A5A] hover:text-[#141414] hover:bg-[#F3F3F3] shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
