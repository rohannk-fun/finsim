import React from 'react';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  unit?: string;
  status?: 'success' | 'warning' | 'danger' | 'info';
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}

export default function MetricCard({
  title,
  value,
  change,
  unit,
  status = 'info',
  icon,
  trend,
}: MetricCardProps) {
  const statusColors = {
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    info: 'badge-info',
  };

  const trendIcon = trend === 'up' ? (
    <TrendingUp className="w-4 h-4" />
  ) : trend === 'down' ? (
    <TrendingDown className="w-4 h-4" />
  ) : null;

  return (
    <div className="card card-hover">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-tertiary text-sm font-medium mb-1">{title}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-base">{value}</span>
            {unit && <span className="text-tertiary text-sm">{unit}</span>}
          </div>
        </div>
        {icon && <div className="text-primary-500">{icon}</div>}
      </div>

      {change !== undefined && (
        <div className={`flex items-center gap-2 text-sm ${statusColors[status]}`}>
          {trendIcon}
          <span>{Math.abs(change)}% {change > 0 ? 'increase' : 'decrease'}</span>
        </div>
      )}
    </div>
  );
}
