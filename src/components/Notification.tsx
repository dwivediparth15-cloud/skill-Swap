import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useMember } from '../context/MemberContext.tsx';

export default function Notification() {
  const { notifications, dismissNotification } = useMember();

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-md w-full px-4 sm:px-0 pointer-events-none"
    >
      {notifications.map((item) => {
        const isSuccess = item.type === 'success';
        const isError = item.type === 'error';

        const containerClasses = isSuccess
          ? 'bg-white border-emerald-200 text-slate-900'
          : isError
            ? 'bg-white border-rose-200 text-slate-900'
            : 'bg-white border-indigo-200 text-slate-900';

        const Icon = isSuccess ? CheckCircle2 : isError ? AlertCircle : Info;
        const iconColor = isSuccess
          ? 'text-emerald-600'
          : isError
            ? 'text-rose-600'
            : 'text-indigo-600';

        return (
          <div
            key={item.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-sm ${containerClasses}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">{item.title}</p>
              <p className="mt-0.5 text-sm text-slate-600 leading-snug">{item.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissNotification(item.id)}
              aria-label="Dismiss notification"
              className="p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
