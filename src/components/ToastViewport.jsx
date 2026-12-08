import { Button } from '@heroui/react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useUI } from '../context/UIContext';

export default function ToastViewport() {
  const { toasts, dismissToast } = useUI();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)]"
    >
      {toasts.map((toast) => {
        const isDanger = toast.tone === 'danger';
        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-center gap-3 rounded-xl px-4 py-3 shadow-lg border backdrop-blur-md ${
              isDanger
                ? 'bg-danger-50/95 dark:bg-danger-950/90 border-danger-200 dark:border-danger-800 text-danger-800 dark:text-danger-200'
                : 'bg-content1/95 border-divider text-foreground'
            }`}
          >
            {isDanger ? (
              <AlertCircle className="w-4 h-4 text-danger shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
            )}
            <span className="text-sm font-medium flex-1">{toast.message}</span>
            <Button
              isIconOnly
              size="sm"
              variant="light"
              radius="full"
              aria-label="Dismiss notification"
              onPress={() => dismissToast(toast.id)}
              className="h-6 w-6 min-w-6"
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
