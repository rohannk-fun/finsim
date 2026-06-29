import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
} from 'recharts';
import { AlertTriangle, TrendingDown, DollarSign } from 'lucide-react';

interface ProjectionData {
  year: number;
  revenue: number;
  ebitda: number;
  interestCoverage: number;
  baselineRevenue?: number;
  baselineEbitda?: number;
}

interface StressTestResultsProps {
  data: ProjectionData[];
  scenarioName: string;
  loading?: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface-light border border-subtle rounded-lg p-3 shadow-lg">
        <p className="text-secondary font-medium">Year {label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {entry.name}: ${(entry.value / 1e9).toFixed(2)}B
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function StressTestResults({
  data,
  scenarioName,
  loading = false,
}: StressTestResultsProps) {
  if (loading) {
    return (
      <div className="card flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin mb-4">
            <div className="w-8 h-8 border-4 border-primary-500/30 border-t-primary-500 rounded-full" />
          </div>
          <p className="text-tertiary">Running stress test...</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="card flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-warning-400 mx-auto mb-4" />
          <p className="text-secondary font-medium">No data available</p>
          <p className="text-tertiary text-sm">Run a stress test to see projections</p>
        </div>
      </div>
    );
  }

  const maxRevenue = Math.max(...data.map(d => d.revenue));
  const minRevenue = Math.min(...data.map(d => d.revenue));
  const revenueChange = ((data[data.length - 1].revenue - data[0].revenue) / data[0].revenue * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-tertiary text-sm font-medium mb-1">Scenario</p>
              <p className="text-xl font-bold text-base">{scenarioName}</p>
            </div>
            <div className="p-2 bg-primary-500/10 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-primary-400" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-tertiary text-sm font-medium mb-1">3-Year Revenue Change</p>
              <p className={`text-xl font-bold ${parseFloat(revenueChange) < 0 ? 'text-danger-400' : 'text-accent-400'}`}>
                {revenueChange}%
              </p>
            </div>
            <div className={`p-2 rounded-lg ${parseFloat(revenueChange) < 0 ? 'bg-danger-500/10' : 'bg-accent-500/10'}`}>
              <TrendingDown className={`w-5 h-5 ${parseFloat(revenueChange) < 0 ? 'text-danger-400' : 'text-accent-400'}`} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-tertiary text-sm font-medium mb-1">Final Year EBITDA</p>
              <p className="text-xl font-bold text-base">
                ${(data[data.length - 1].ebitda / 1e9).toFixed(2)}B
              </p>
            </div>
            <div className="p-2 bg-primary-500/10 rounded-lg">
              <DollarSign className="w-5 h-5 text-primary-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Projection Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold text-base mb-4">Revenue Projection</h3>
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="year" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#0ea5e9"
              strokeWidth={3}
              dot={{ fill: '#0ea5e9', r: 5 }}
              activeDot={{ r: 7 }}
              name="Projected Revenue"
            />
            {data[0].baselineRevenue && (
              <Line
                type="monotone"
                dataKey="baselineRevenue"
                stroke="#6b7280"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name="Baseline"
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* EBITDA & Interest Coverage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* EBITDA Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-base mb-4">EBITDA Margin</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="year" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="ebitda" fill="#22c55e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Interest Coverage Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-base mb-4">Interest Coverage Ratio</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="year" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="interestCoverage"
                stroke="#f59e0b"
                strokeWidth={3}
                dot={{ fill: '#f59e0b', r: 5 }}
              />
              <Line
                type="monotone"
                dataKey={() => 2}
                stroke="#ef4444"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name="Risk Threshold"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Metrics Table */}
      <div className="card overflow-x-auto">
        <h3 className="text-lg font-semibold text-base mb-4">Detailed Projections</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-subtle">
              <th className="text-left py-3 px-4 font-semibold text-tertiary">Year</th>
              <th className="text-right py-3 px-4 font-semibold text-tertiary">Revenue</th>
              <th className="text-right py-3 px-4 font-semibold text-tertiary">EBITDA</th>
              <th className="text-right py-3 px-4 font-semibold text-tertiary">Interest Coverage</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={idx} className="border-b border-subtle/50 hover:bg-surface-light transition">
                <td className="py-3 px-4 text-base font-medium">Year {row.year}</td>
                <td className="py-3 px-4 text-right text-secondary">
                  ${(row.revenue / 1e9).toFixed(2)}B
                </td>
                <td className="py-3 px-4 text-right text-secondary">
                  ${(row.ebitda / 1e9).toFixed(2)}B
                </td>
                <td className={`py-3 px-4 text-right font-medium ${
                  row.interestCoverage !== undefined && row.interestCoverage < 2 ? 'text-danger-400' : 'text-accent-400'
                }`}>
                  {row.interestCoverage !== undefined ? row.interestCoverage.toFixed(2) : 'N/A'}x
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
