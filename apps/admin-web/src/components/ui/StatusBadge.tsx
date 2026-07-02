interface Props {
  status: string;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'md' }: Props) {
  const baseClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';
  
  const statusClasses: Record<string, string> = {
    approved: 'bg-emerald-100 text-emerald-700',
    draft: 'bg-slate-100 text-slate-700',
    review: 'bg-amber-100 text-amber-700',
    archived: 'bg-gray-200 text-gray-700',
    valid: 'bg-emerald-100 text-emerald-700',
    invalid: 'bg-red-100 text-red-700',
    success: 'bg-emerald-100 text-emerald-700',
    error: 'bg-red-100 text-red-700',
    warning: 'bg-amber-100 text-amber-700',
  };

  const classes = `${baseClasses} rounded-full font-semibold capitalize ${statusClasses[status.toLowerCase()] || 'bg-slate-100 text-slate-700'}`;

  return <span className={classes}>{status}</span>;
}
