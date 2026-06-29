import React, { useState } from 'react';
import { Menu, X, TrendingUp } from 'lucide-react';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 glass border-b border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">FinSim</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-8">
            <a href="#dashboard" className="text-secondary hover:text-base transition">Dashboard</a>
            <a href="#analysis" className="text-secondary hover:text-base transition">Analysis</a>
            <a href="#scenarios" className="text-secondary hover:text-base transition">Scenarios</a>
            <a href="#reports" className="text-secondary hover:text-base transition">Reports</a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            <button className="px-4 py-2 text-secondary hover:text-base transition">Settings</button>
            <button className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition">
              Export
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 hover:bg-surface-light rounded-lg transition"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 border-t border-subtle">
            <nav className="flex flex-col gap-2 mt-4">
              <a href="#dashboard" className="px-4 py-2 text-secondary hover:text-base transition">Dashboard</a>
              <a href="#analysis" className="px-4 py-2 text-secondary hover:text-base transition">Analysis</a>
              <a href="#scenarios" className="px-4 py-2 text-secondary hover:text-base transition">Scenarios</a>
              <a href="#reports" className="px-4 py-2 text-secondary hover:text-base transition">Reports</a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
