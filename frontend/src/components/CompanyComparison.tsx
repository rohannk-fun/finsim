import React, { useState } from 'react';
import { ChevronDown, Plus, X } from 'lucide-react';

interface CompanyData {
  id: string;
  ticker: string;
  name: string;
  sector: string;
  revenue: number;
  ebitda: number;
  debt: number;
  riskScore: number;
}

interface CompanyComparisonProps {
  companies: CompanyData[];
  onAddCompany?: () => void;
  onRemoveCompany?: (id: string) => void;
}

export default function CompanyComparison({
  companies,
  onAddCompany,
  onRemoveCompany,
}: CompanyComparisonProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getRiskColor = (score: number) => {
    if (score >= 8) return 'text-danger-400';
    if (score >= 6) return 'text-warning-400';
    if (score >= 4) return 'text-warning-300';
    return 'text-accent-400';
  };

  const getRiskBg = (score: number) => {
    if (score >= 8) return 'bg-danger-500/10';
    if (score >= 6) return 'bg-warning-500/10';
    if (score >= 4) return 'bg-warning-500/10';
    return 'bg-accent-500/10';
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-base">Company Comparison</h3>
        {onAddCompany && (
          <button
            onClick={onAddCompany}
            className="flex items-center gap-2 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Company
          </button>
        )}
      </div>

      {companies.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-tertiary">No companies added yet</p>
          <p className="text-secondary text-sm mt-1">Add companies to compare their financial metrics</p>
        </div>
      ) : (
        <div className="space-y-3">
          {companies.map((company) => (
            <div key={company.id} className="border border-subtle rounded-lg overflow-hidden">
              {/* Company Header */}
              <button
                onClick={() => setExpandedId(expandedId === company.id ? null : company.id)}
                className="w-full p-4 hover:bg-surface-light transition flex items-center justify-between"
              >
                <div className="flex items-center gap-4 flex-1 text-left">
                  <div>
                    <p className="font-semibold text-base">{company.name}</p>
                    <p className="text-tertiary text-sm">{company.sector}</p>
                  </div>
                  <div className="hidden md:flex items-center gap-6 flex-1">
                    <div>
                      <p className="text-tertiary text-xs mb-1">Revenue</p>
                      <p className="font-semibold text-base">
                        ${(company.revenue / 1e9).toFixed(2)}B
                      </p>
                    </div>
                    <div>
                      <p className="text-tertiary text-xs mb-1">EBITDA</p>
                      <p className="font-semibold text-base">
                        ${(company.ebitda / 1e9).toFixed(2)}B
                      </p>
                    </div>
                    <div>
                      <p className="text-tertiary text-xs mb-1">Debt</p>
                      <p className="font-semibold text-base">
                        ${(company.debt / 1e9).toFixed(2)}B
                      </p>
                    </div>
                    <div className={`px-3 py-1 rounded-lg ${getRiskBg(company.riskScore)}`}>
                      <p className={`text-sm font-semibold ${getRiskColor(company.riskScore)}`}>
                        Risk: {company.riskScore.toFixed(1)}/10
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <ChevronDown
                    className={`w-5 h-5 text-tertiary transition ${
                      expandedId === company.id ? 'rotate-180' : ''
                    }`}
                  />
                  {onRemoveCompany && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveCompany(company.id);
                      }}
                      className="p-1 hover:bg-danger-500/10 rounded transition"
                    >
                      <X className="w-4 h-4 text-danger-400" />
                    </button>
                  )}
                </div>
              </button>

              {/* Expanded Details */}
              {expandedId === company.id && (
                <div className="border-t border-subtle bg-surface-light p-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-tertiary text-sm mb-2">Ticker</p>
                      <p className="font-semibold text-base">{company.ticker}</p>
                    </div>
                    <div>
                      <p className="text-tertiary text-sm mb-2">Revenue</p>
                      <p className="font-semibold text-base">
                        ${(company.revenue / 1e9).toFixed(2)}B
                      </p>
                    </div>
                    <div>
                      <p className="text-tertiary text-sm mb-2">EBITDA</p>
                      <p className="font-semibold text-base">
                        ${(company.ebitda / 1e9).toFixed(2)}B
                      </p>
                    </div>
                    <div>
                      <p className="text-tertiary text-sm mb-2">Debt</p>
                      <p className="font-semibold text-base">
                        ${(company.debt / 1e9).toFixed(2)}B
                      </p>
                    </div>
                    <div>
                      <p className="text-tertiary text-sm mb-2">EBITDA Margin</p>
                      <p className={`font-semibold text-base ${
                        (company.ebitda / company.revenue) > 0.2 ? 'text-accent-400' : 'text-warning-400'
                      }`}>
                        {((company.ebitda / company.revenue) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-tertiary text-sm mb-2">Debt/EBITDA</p>
                      <p className={`font-semibold text-base ${
                        (company.debt / company.ebitda) < 3 ? 'text-accent-400' : 'text-danger-400'
                      }`}>
                        {(company.debt / company.ebitda).toFixed(2)}x
                      </p>
                    </div>
                    <div>
                      <p className="text-tertiary text-sm mb-2">Risk Score</p>
                      <p className={`font-semibold text-base ${getRiskColor(company.riskScore)}`}>
                        {company.riskScore.toFixed(1)}/10
                      </p>
                    </div>
                    <div>
                      <p className="text-tertiary text-sm mb-2">Sector</p>
                      <p className="font-semibold text-base">{company.sector}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
