import { Loader2 } from 'lucide-react';

export const Loading = ({ fullScreen = false, message = 'Loading...' }) => {
  if (fullScreen) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 shadow-sm">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <p className="text-sm font-medium text-slate-600">{message}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 py-10 text-slate-600">
      <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};

export default Loading;
