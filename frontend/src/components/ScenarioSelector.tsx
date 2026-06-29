import React from 'react';
import { Cloud, TrendingDown, TrendingUp, Zap } from 'lucide-react';

interface Scenario {
  id: string;
  name: string;
  description: string;
  icon: 'recession' | 'growth' | 'stable' | 'shock';
}

interface ScenarioSelectorProps {
  scenarios: Scenario[];
  selectedId?: string;
  onSelect: (id: string) => void;
  loading?: boolean;
}

export default function ScenarioSelector({
  scenarios,
  selectedId,
  onSelect,
  loading = false,
}: ScenarioSelectorProps) {
  const iconMap = {
    recession: TrendingDown,
    growth: TrendingUp,
    stable: Cloud,
    shock: Zap,
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-base mb-4">Select Scenario</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {scenarios.map((scenario) => {
          const Icon = iconMap[scenario.icon];
          const isSelected = selectedId === scenario.id;

          return (
            <button
              key={scenario.id}
              onClick={() => onSelect(scenario.id)}
              disabled={loading}
              className={`p-4 rounded-lg border-2 transition-all text-left ${
                isSelected
                  ? 'border-primary-500 bg-primary-500/10'
                  : 'border-subtle hover:border-primary-500/50 bg-surface-light'
              } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-start gap-3">
                <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                  isSelected ? 'text-primary-400' : 'text-tertiary'
                }`} />
                <div className="flex-1">
                  <p className={`font-semibold ${isSelected ? 'text-primary-300' : 'text-base'}`}>
                    {scenario.name}
                  </p>
                  <p className="text-tertiary text-sm mt-1">{scenario.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
