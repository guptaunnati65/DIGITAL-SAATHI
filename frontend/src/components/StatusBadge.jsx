const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Accepted: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  'In Progress': 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Cancelled: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

const PRIORITY_STYLES = {
  Low: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  Medium: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  High: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  Urgent: 'bg-red-50 text-red-700 ring-red-600/20',
};

export const StatusBadge = ({ status, priority }) => {
  if (priority) {
    const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}
      >
        {priority}
      </span>
    );
  }

  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-500/20';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
};

export default StatusBadge;
