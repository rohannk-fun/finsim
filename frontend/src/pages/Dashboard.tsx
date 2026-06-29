import React, { useState, useEffect } from 'react';
import { BarChart3, Zap } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import MetricCard from '../components/MetricCard';
import ScenarioSelector from '../components/ScenarioSelector';
import StressTestResults from '../components/StressTestResults';
import RiskDashboard from '../components/RiskDashboard';
import CompanyComparison from '../components/CompanyComparison';
import CompanySearch from '../components/CompanySearch';
import axios from 'axios';

interface Scenario {
  id: string;
  name: string;
  description: string;
  icon: 'recession' | 'growth' | 'stable' | 'shock';
}

interface StressResult {
  projections: Array<{
    year: number;
    revenue: number;
    ebitda: number;
    interestCoverage: number;
  }>;
  riskFlags: Array<{
    type: string;
    severity: string;
    message: string;
  }>;
}

// Map scenario names to database IDs
const SCENARIO_MAP: Record<string, number> = {
  'severe-recession': 1,
  'soft-landing': 2,
  'baseline': 3,
  'stagflation': 4,
};

const SCENARIOS: Scenario[] = [
  {
    id: 'severe-recession',
    name: 'Severe Recession',
    description: 'High inflation and negative GDP growth',
    icon: 'recession',
  },
  {
    id: 'soft-landing',
    name: 'Soft Landing',
    description: 'Moderate growth and stabilizing inflation',
    icon: 'growth',
  },
  {
    id: 'baseline',
    name: 'Baseline',
    description: 'Current economic conditions',
    icon: 'stable',
  },
  {
    id: 'stagflation',
    name: 'Stagflation',
    description: 'Stagnant growth with high inflation',
    icon: 'shock',
  },
];

interface Company {
  id: number;
  ticker: string;
  name: string;
}

export default function Dashboard() {
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<string>('severe-recession');
  const [stressResults, setStressResults] = useState<StressResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState(true);

  const runStressTest = async () => {
    if (!selectedCompany) {
      setError('Please select a company first');
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const scenarioId = SCENARIO_MAP[selectedScenario] || 1;
      const response = await axios.post('http://localhost:8000/stress/run', {
        company_id: selectedCompany.id,
        scenario_id: scenarioId,
      });
      setStressResults(response.data);
    } catch (err: any) {
      let errorMessage = 'Failed to run stress test';
      if (err.response?.data?.detail) {
        errorMessage = typeof err.response.data.detail === 'string' 
          ? err.response.data.detail 
          : JSON.stringify(err.response.data.detail);
      }
      setError(errorMessage);
      console.error('Stress test error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCompanySelected = (company: any) => {
    setSelectedCompany({
      id: company.id || 1,
      ticker: company.ticker,
      name: company.name,
    });
    setShowSearch(false);
  };

  const mockCompanies = [
    {
      id: '1',
      ticker: 'AAPL',
      name: 'Apple Inc.',
      sector: 'Technology',
      revenue: 383285000000,
      ebitda: 125820000000,
      debt: 111088000000,
      riskScore: 3.5,
    },
  ];

  const mockRiskMetrics = {
    marginCompression: 8.5,
    interestCoverage: 2.8,
    debtToEbitda: 3.2,
    liquidityRatio: 2.1,
    overallScore: 4.2,
  };

  return (
    <DashboardLayout
      title="Financial Stress Testing"
      subtitle="Real-time analysis and risk assessment"
      onRefresh={runStressTest}
      loading={loading}
    >
      {/* Company Search */}
      {showSearch && (
        <div className="mb-8">
          <CompanySearch
            onCompanySelected={handleCompanySelected}
            onIngestionComplete={() => setShowSearch(false)}
          />
        </div>
      )}

      {/* Selected Company Info */}
      {selectedCompany && (
        <div className="mb-8 p-4 bg-primary-500/10 border border-primary-500/30 rounded-lg flex items-center justify-between">
          <div>
            <p className="text-sm text-tertiary">Selected Company</p>
            <p className="text-lg font-semibold text-base">{selectedCompany.ticker} - {selectedCompany.name}</p>
          </div>
          <button
            onClick={() => setShowSearch(true)}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm hover:bg-primary-600 transition"
          >
            Change Company
          </button>
        </div>
      )}

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard
          title="Companies Analyzed"
          value="1"
          unit="company"
          status="info"
          icon={<BarChart3 className="w-6 h-6" />}
        />
        <MetricCard
          title="Scenarios Tested"
          value="4"
          unit="scenarios"
          status="info"
          icon={<Zap className="w-6 h-6" />}
        />
        <MetricCard
          title="Risk Score"
          value={mockRiskMetrics.overallScore.toFixed(1)}
          unit="/10"
          status={mockRiskMetrics.overallScore > 6 ? 'danger' : 'warning'}
        />
        <MetricCard
          title="Interest Coverage"
          value={mockRiskMetrics.interestCoverage.toFixed(2)}
          unit="x"
          status={mockRiskMetrics.interestCoverage < 2 ? 'danger' : 'success'}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Scenario Selector */}
        <div className="lg:col-span-1">
          <ScenarioSelector
            scenarios={SCENARIOS}
            selectedId={selectedScenario}
            onSelect={setSelectedScenario}
            loading={loading}
          />

          {/* Run Test Button */}
          <button
            onClick={runStressTest}
            disabled={loading}
            className="w-full mt-4 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                Run Stress Test
              </>
            )}
          </button>

          {error && (
            <div className="mt-4 p-4 bg-danger-500/10 border border-danger-500/30 rounded-lg">
              <p className="text-danger-300 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Risk Dashboard */}
        <div className="lg:col-span-2">
          <RiskDashboard
            metrics={mockRiskMetrics}
            scenarioName={SCENARIOS.find(s => s.id === selectedScenario)?.name}
          />
        </div>
      </div>

      {/* Stress Test Results */}
      {stressResults && (
        <div className="mb-8">
          <StressTestResults
            data={stressResults.projections}
            scenarioName={SCENARIOS.find(s => s.id === selectedScenario)?.name || 'Unknown'}
            loading={loading}
          />
        </div>
      )}

      {/* Company Comparison */}
      <div className="mb-8">
        <CompanyComparison companies={mockCompanies} />
      </div>

      {/* Scenario Analysis Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-base mb-4">Scenario Analysis Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-subtle">
                <th className="text-left py-3 px-4 font-semibold text-tertiary">Scenario</th>
                <th className="text-right py-3 px-4 font-semibold text-tertiary">Year 1 Revenue</th>
                <th className="text-right py-3 px-4 font-semibold text-tertiary">Year 3 Revenue</th>
                <th className="text-right py-3 px-4 font-semibold text-tertiary">Risk Level</th>
                <th className="text-center py-3 px-4 font-semibold text-tertiary">Action</th>
              </tr>
            </thead>
            <tbody>
              {SCENARIOS.map((scenario) => (
                <tr key={scenario.id} className="border-b border-subtle/50 hover:bg-surface-light transition">
                  <td className="py-3 px-4">
                    <p className="font-medium text-base">{scenario.name}</p>
                    <p className="text-tertiary text-xs mt-1">{scenario.description}</p>
                  </td>
                  <td className="py-3 px-4 text-right text-secondary">$383.3B</td>
                  <td className="py-3 px-4 text-right text-secondary">$361.2B</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      scenario.id === 'severe-recession' ? 'bg-danger-500/10 text-danger-400' :
                      scenario.id === 'stagflation' ? 'bg-warning-500/10 text-warning-400' :
                      'bg-accent-500/10 text-accent-400'
                    }`}>
                      {scenario.id === 'severe-recession' ? 'High' :
                       scenario.id === 'stagflation' ? 'Medium' : 'Low'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => setSelectedScenario(scenario.id)}
                      className="text-primary-400 hover:text-primary-300 transition text-sm font-medium"
                    >
                      Analyze
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
