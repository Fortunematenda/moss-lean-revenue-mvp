interface Props {
  title: string;
  value: string | number;
  trend?: string;
  color?: 'blue' | 'green' | 'amber' | 'red' | 'gray';
}

export default function StatCard({ title, value, trend, color = 'blue' }: Props) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-200 text-blue-900',
    green: 'bg-green-50 border-green-200 text-green-900',
    amber: 'bg-amber-50 border-amber-200 text-amber-900',
    red: 'bg-red-50 border-red-200 text-red-900',
    gray: 'bg-gray-50 border-gray-200 text-gray-900',
  };

  return (
    <div className={`rounded-lg border p-4 ${colorClasses[color]}`}>
      <div className="text-sm font-medium opacity-80">{title}</div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
      {trend && <div className="mt-1 text-xs opacity-70">{trend}</div>}
    </div>
  );
}
