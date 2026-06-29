import React from 'react';
import { AlertTriangle, TrendingDown, AlertCircle, CheckCircle } from 'lucide-react';
import RiskIndicator from './RiskIndicator';

interface RiskMetrics {
  marginCompression: number;
  interestCoverage: number;
  debtToEbitda: number;
  liquidityRatio: number;
  overallScore: number;
}

interface RiskDashboardProps {
  metrics: RiskMetrics;
  scenarioName?: string;
}

export default function RiskDashboard({ metrics, scenarioName = 'Current' }: RiskDashboardProps) {
  const getSeverity = (value: number, thresholds: { critical: number; high: number; medium: number }) => {
    if (value >= thresholds.critical) return 'critical';
    if (value >= thresholds.high) return 'high';
    if (value >= thresholds.medium) return 'medium';
    return 'low';
  };

  const marginSeverity = getSeverity(metrics.marginCompression, {
    critical: 15,
    high: 10,
    medium: 5,
  });

  const coverageSeverity = metrics.interestCoverage < 1 ? 'critical' : 
                           metrics.interestCoverage < 2 ? 'high' :
                           metrics.interestCoverage < 3 ? 'medium' : 'safe';

  const debtSeverity = getSeverity(metrics.debtToEbitda, {
    critical: 5,
    high: 4,
    medium: 3,
  });

  const liquiditySeverity = metrics.liquidityRatio < 1 ? 'critical' :
                            metrics.liquidityRatio < 1.5 ? 'high' :
                            metrics.liquidityRatio < 2 ? 'medium' : 'safe';

  const overallSeverity = getSeverity(metrics.overallScore, {
    critical: 8,
    high: 6,
    medium: 4,
  });

  return (
    <div className="space-y-6">
      {/* Overall Risk Score */}
      <div className="card">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-tertiary text-sm font-medium mb-2">Overall Risk Assessment</p>
            <p className="text-4xl font-bold text-base">{metrics.overallScore.toFixed(1)}</p>
            <p className="text-tertiary text-sm mt-2">out of 10</p>
          </div>
          <div className={`w-32 h-32 rounded-full flex items-center justify-center ${
            overallSeverity === 'critical' ? 'bg-danger-500/10' :
            overallSeverity === 'high' ? 'bg-warning-500/10' :
            overallSeverity === 'medium' ? 'bg-warning-500/10' : 'bg-accent-500/10'
          }`}>
            <div className="text-center">
              {overallSeverity === 'critical' && <AlertTriangle className="w-8 h-8 text-danger-400 mx-auto mb-2" />}
              {overallSeverity === 'high' && <AlertCircle className="w-8 h-8 text-warning-400 mx-auto mb-2" />}
              {overallSeverity === 'medium' && <AlertCircle className="w-8 h-8 text-warning-300 mx-auto mb-2" />}
              {overallSeverity === 'safe' && <CheckCircle className="w-8 h-8 text-accent-400 mx-auto mb-2" />}
              <p className="text-xs font-semibold uppercase tracking-wide">
                {overallSeverity === 'critical' ? 'Critical' :
                 overallSeverity === 'high' ? 'High' :
                 overallSeverity === 'medium' ? 'Medium' : 'Safe'}
              </p>
            </div>
          </div>
        </div>
        <p className="text-tertiary text-sm">
          Scenario: <span className="text-secondary font-medium">{scenarioName}</span>
        </p>
      </div>

      {/* Individual Risk Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <RiskIndicator
          label="EBITDA Margin Compression"
          value={metrics.marginCompression}
          unit="%"
          threshold={10}
          severity={marginSeverity}
        />
        <RiskIndicator
          label="Interest Coverage Ratio"
          value={metrics.interestCoverage}
          unit="x"
          threshold={2}
          severity={coverageSeverity}
        />
        <RiskIndicator
          label="Debt-to-EBITDA"
          value={metrics.debtToEbitda}
          unit="x"
          threshold={4}
          severity={debtSeverity}
        />
        <RiskIndicator
          label="Liquidity Ratio"
          value={metrics.liquidityRatio}
          unit="x"
          threshold={1.5}
          severity={liquiditySeverity}
        />
      </div>

      {/* Risk Summary */}
      <div className="card">
        <h3 className="text-lg font-semibold text-base mb-4">Risk Summary</h3>
        <div className="space-y-3">
          {marginSeverity !== 'safe' && (
            <div className="flex items-start gap-3 p-3 bg-warning-500/10 border border-warning-500/30 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-warning-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-warning-300">EBITDA Margin Compression</p>
                <p className="text-sm text-warning-200 mt-1">
                  EBITDA margins are declining under this scenario. Monitor operational efficiency.
                </p>
              </div>
            </div>
          )}

          {coverageSeverity === 'critical' && (
            <div className="flex items-start gap-3 p-3 bg-danger-500/10 border border-danger-500/30 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-danger-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-danger-300">Critical Interest Coverage</p>
                <p className="text-sm text-danger-200 mt-1">
                  Interest coverage falls below 1.0x. Debt servicing becomes challenging.
                </p>
              </div>
            </div>
          )}

          {debtSeverity === 'high' && (
            <div className="flex items-start gap-3 p-3 bg-warning-500/10 border border-warning-500/30 rounded-lg">
              <AlertCircle className="w-5 h-5 text-warning-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-warning-300">High Leverage</p>
                <p className="text-sm text-warning-200 mt-1">
                  Debt-to-EBITDA ratio exceeds 4x. Consider debt reduction strategies.
                </p>
              </div>
            </div>
          )}

          {liquiditySeverity === 'high' && (
            <div className="flex items-start gap-3 p-3 bg-warning-500/10 border border-warning-500/30 rounded-lg">
              <AlertCircle className="w-5 h-5 text-warning-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-warning-300">Liquidity Concerns</p>
                <p className="text-sm text-warning-200 mt-1">
                  Current liquidity ratio below 1.5x. Ensure adequate cash reserves.
                </p>
              </div>
            </div>
          )}

          {overallSeverity === 'safe' && (
            <div className="flex items-start gap-3 p-3 bg-accent-500/10 border border-accent-500/30 rounded-lg">
              <CheckCircle className="w-5 h-5 text-accent-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-accent-300">Low Risk Profile</p>
                <p className="text-sm text-accent-200 mt-1">
                  All financial metrics remain within acceptable ranges under this scenario.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
