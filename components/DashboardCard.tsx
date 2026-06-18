// components/DashboardCard.tsx

import type { LucideIcon } from 'lucide-react';

type Props = {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'jade' | 'terra' | 'blue' | 'amber' | 'purple';
};

const colorMap = {
  jade: {
    bg: 'bg-jade-50',
    icon: 'bg-jade text-white',
    value: 'text-jade-dark',
  },
  terra: {
    bg: 'bg-terra-50',
    icon: 'bg-terra text-white',
    value: 'text-terra-dark',
  },
  blue: {
    bg: 'bg-blue-50',
    icon: 'bg-blue-500 text-white',
    value: 'text-blue-700',
  },
  amber: {
    bg: 'bg-amber-50',
    icon: 'bg-amber-500 text-white',
    value: 'text-amber-700',
  },
  purple: {
    bg: 'bg-purple-50',
    icon: 'bg-purple-500 text-white',
    value: 'text-purple-700',
  },
};

export default function DashboardCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'jade',
}: Props) {
  const colors = colorMap[color];

  return (
    <div className={`card p-5 ${colors.bg}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 mb-2">
            {title}
          </p>
          <p className={`text-3xl font-serif font-bold ${colors.value}`}>{value}</p>
          {subtitle && (
            <p className="text-xs text-charcoal-400 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors.icon}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}
