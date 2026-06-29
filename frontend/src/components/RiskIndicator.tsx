import React from 'react';
import { AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react';

interface RiskIndicatorProps {
  label: string;
  value: number;
  threshold?: number;
  unit?: string;
  severity?: 'critical' | 'high' | 'medium' | 'low' | 'safe';
}

export default function RiskIndicator({
  label,
  value,
  threshold,
  unit = '',
  severity = 'low',
}: RiskIndicatorProps) {
  const severityConfig = {
    critical: {
      bg: 'bg-danger-500/10',
      border: 'border-danger-500/30',
      text: 'text-danger-400',
      icon: AlertTriangle,
      label: 'Critical',
    },
    high: {
      bg: 'bg-warning-500/10',
      border: 'border-warning-500/30',
      text: 'text-warning-400',
      icon: AlertCircle,
      label: 'High',
    },
    medium: {
      bg: 'bg-warning-500/10',
      border: 'border-warning-500/30',
      text: 'text-warning-300',
      icon: AlertCircle,
      label: 'Medium',
    },
    low: {
      bg: 'bg-accent-500/10',
      border: 'border-accent-500/30',
      text: 'text-accent-400',
      icon: CheckCircle,
      label: 'Low',
    },
    safe: {
      bg: 'bg-accent-500/10',
      border: 'border-accent-500/30',
      text: 'text-accent-400',
      icon: CheckCircle,
      label: 'Safe',
    },
  };

  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <div className={`${config.bg} border ${config.border} rounded-lg p-4`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-tertiary text-sm font-medium">{label}</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-lg font-bold ${config.text}`}>
              {value.toFixed(2)}{unit}
            </span>
            {threshold && (
              <span className="text-tertiary text-xs">
                Threshold: {threshold}{unit}
              </span>
            )}
          </div>
        </div>
        <Icon className={`w-5 h-5 ${config.text}`} />
      </div>
      <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${config.text} ${config.bg} border ${config.border}`}>
        {config.label}
      </div>
    </div>
  );
}
