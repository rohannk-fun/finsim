import React, { useState } from 'react';
import { BarChart3, Settings, Download, RefreshCw } from 'lucide-react';
import Header from './Header';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  onRefresh?: () => void;
  loading?: boolean;
}

export default function DashboardLayout({
  children,
  title = 'Financial Stress Testing',
  subtitle = 'Real-time analysis and risk assessment',
  onRefresh,
  loading = false,
}: DashboardLayoutProps) {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="min-h-screen bg-dark-950">
      <Header />

      {/* Hero Section */}
      <div className="border-b border-subtle bg-gradient-to-b from-surface to-dark-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary-500/10 rounded-lg">
                  <BarChart3 className="w-6 h-6 text-primary-400" />
                </div>
                <h1 className="text-3xl font-bold text-base">{title}</h1>
              </div>
              <p className="text-tertiary">{subtitle}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onRefresh}
                disabled={loading}
                className="p-2 hover:bg-surface-light rounded-lg transition disabled:opacity-50"
                title="Refresh data"
              >
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                className="p-2 hover:bg-surface-light rounded-lg transition"
                title="Download report"
              >
                <Download className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 hover:bg-surface-light rounded-lg transition"
                title="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-subtle bg-surface mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-base mb-4">Product</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-tertiary hover:text-secondary transition">Features</a></li>
                <li><a href="#" className="text-tertiary hover:text-secondary transition">Pricing</a></li>
                <li><a href="#" className="text-tertiary hover:text-secondary transition">Documentation</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-base mb-4">Company</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-tertiary hover:text-secondary transition">About</a></li>
                <li><a href="#" className="text-tertiary hover:text-secondary transition">Blog</a></li>
                <li><a href="#" className="text-tertiary hover:text-secondary transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-base mb-4">Legal</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-tertiary hover:text-secondary transition">Privacy</a></li>
                <li><a href="#" className="text-tertiary hover:text-secondary transition">Terms</a></li>
                <li><a href="#" className="text-tertiary hover:text-secondary transition">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-base mb-4">Connect</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-tertiary hover:text-secondary transition">Twitter</a></li>
                <li><a href="#" className="text-tertiary hover:text-secondary transition">LinkedIn</a></li>
                <li><a href="#" className="text-tertiary hover:text-secondary transition">GitHub</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-subtle pt-8 flex items-center justify-between">
            <p className="text-tertiary text-sm">© 2026 FinSim. All rights reserved.</p>
            <p className="text-tertiary text-sm">v1.0.0</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
