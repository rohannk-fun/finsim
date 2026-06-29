import React, { useState } from 'react';
import { Search, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import axios from 'axios';

interface SearchResult {
  ticker: string;
  name: string;
  exchange: string;
  sector: string;
}

interface CompanySearchProps {
  onCompanySelected: (company: SearchResult) => void;
  onIngestionComplete?: (company: any) => void;
}

export default function CompanySearch({
  onCompanySelected,
  onIngestionComplete
}: CompanySearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);
  const [ingestionStatus, setIngestionStatus] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    setError(null);
    setResults([]);

    try {
     const response = await axios.get(
  "http://localhost:8000/ingestion/companies"
);
setResults(response.data);

      if (response.data.results?.length > 0) {
        setResults(response.data.results);
      } else {
        setError('No companies found. Try a different search term.');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Search failed. Please try again.');
      console.error('Search error:', err);
    } finally {
      setSearching(false);
    }
  };

  const handleIngestCompany = async (ticker: string) => {
  setSelectedTicker(ticker);
  setIngestionStatus('Ingesting data...');
  setError(null);

  try {
    const response = await axios.post(
      "http://localhost:8000/ingestion/financials",
      {
        ticker,
        auto_train: true,
      }
    );

    setIngestionStatus('Data ingested successfully!');

    const company = results.find(r => r.ticker === ticker);

    if (company) {
      onCompanySelected(company);
      onIngestionComplete?.(response.data);
    }

    setTimeout(() => {
      setIngestionStatus(null);
      setQuery('');
      setResults([]);
      setSelectedTicker(null);
    }, 2000);

  } catch (err: any) {
    setError(err.response?.data?.detail || 'Ingestion failed. Please try again.');
    setIngestionStatus(null);
  }
};

  return (
    <div className="card space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-base mb-2">Search Companies</h3>
        <p className="text-tertiary text-sm mb-4">
          Search for a company by name or ticker symbol to ingest financial data
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-tertiary pointer-events-none" />
          <input
            type="text"
            placeholder="e.g., Apple, AAPL, Microsoft..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface border border-subtle rounded-lg text-base focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50"
            disabled={searching || loading}
          />
        </div>

        <button
          type="submit"
          disabled={searching || loading || !query.trim()}
          className="px-6 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {searching ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="flex gap-3 p-3 bg-danger-500/10 border border-danger-500/30 rounded-lg">
          <AlertCircle className="w-5 h-5 text-danger-400 mt-0.5" />
          <p className="text-danger-400 text-sm">{error}</p>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-tertiary font-medium">
            Found {results.length} result{results.length !== 1 ? 's' : ''}
          </p>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {results.map((result) => (
              <div
                key={result.ticker}
                className="flex items-center justify-between p-3 bg-surface-light border border-subtle rounded-lg hover:border-primary-500/50 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{result.ticker}</p>
                    <span className="text-xs px-2 py-1 bg-primary-500/10 text-primary-400 rounded">
                      {result.exchange}
                    </span>
                  </div>
                  <p className="text-sm text-secondary">{result.name}</p>
                  <p className="text-xs text-tertiary">{result.sector}</p>
                </div>

                <button
                  onClick={() => handleIngestCompany(result.ticker)}
                  disabled={selectedTicker === result.ticker}
                  className="px-4 py-2 bg-accent-500 text-white rounded-lg hover:bg-accent-600 disabled:opacity-50 transition"
                >
                  {selectedTicker === result.ticker && ingestionStatus ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Ingest'
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status */}
      {ingestionStatus && (
        <div className="flex gap-3 p-3 bg-accent-500/10 border border-accent-500/30 rounded-lg">
          {ingestionStatus.includes('success') ? (
            <CheckCircle className="w-5 h-5 text-accent-400 mt-0.5" />
          ) : (
            <Loader2 className="w-5 h-5 text-accent-400 animate-spin mt-0.5" />
          )}
          <p className="text-accent-400 text-sm">{ingestionStatus}</p>
        </div>
      )}
    </div>
  );
}