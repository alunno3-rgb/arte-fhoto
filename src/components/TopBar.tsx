import React from 'react';
import { Download } from 'lucide-react';

interface TopBarProps {
  onSelectSection: (section: 'stage' | 'rooms' | 'variants' | 'guide') => void;
  onExport: () => void;
  isExporting: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  onSelectSection,
  onExport,
  isExporting,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F6F5F2]/95 backdrop-blur-sm border-b border-[#E4E1DA]">
      <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#stage"
          onClick={(e) => {
            e.preventDefault();
            onSelectSection('stage');
          }}
          className="font-display text-2xl font-semibold tracking-tight text-[#141518] whitespace-nowrap shrink-0"
        >
          Atelier Spazio
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52545A]">
          <a
            href="#stage"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection('stage');
            }}
            className="hover:text-[#141518] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Progettazione
          </a>
          <a
            href="#rooms"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection('rooms');
            }}
            className="hover:text-[#141518] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ambienti
          </a>
          <a
            href="#variants"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection('variants');
            }}
            className="hover:text-[#141518] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Varianti
          </a>
          <a
            href="#guide"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection('guide');
            }}
            className="hover:text-[#141518] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Analisi Luce
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExport}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isExporting ? 'Esportazione...' : 'Esporta Tavola'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
