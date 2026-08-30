import React from 'react';
import {
  GraduationCap,
  Plus,
  FolderOpen,
  LayoutGrid,
  List,
  Calendar,
  BarChart3,
  RotateCcw,
  Sparkles,
  Download,
  Upload,
} from 'lucide-react';
import { Application, UniversalDoc } from '../types';
import { calculateDaysRemaining, formatCurrency } from '../utils/helpers';

interface HeaderProps {
  applications: Application[];
  universalDocs: UniversalDoc[];
  currentView: 'kanban' | 'table' | 'timeline' | 'analytics';
  onViewChange: (view: 'kanban' | 'table' | 'timeline' | 'analytics') => void;
  onOpenSearchModal: () => void;
  onOpenNewModal: () => void;
  onOpenDocsModal: () => void;
  onResetData: () => void;
  onExportData: () => void;
  onImportData: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Header: React.FC<HeaderProps> = ({
  applications,
  universalDocs,
  currentView,
  onViewChange,
  onOpenSearchModal,
  onOpenNewModal,
  onOpenDocsModal,
  onResetData,
  onExportData,
  onImportData,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Calculate quick metrics
  const totalApps = applications.length;
  const acceptedCount = applications.filter(
    (a) => a.stage === 'decided' && a.decision === 'accepted'
  ).length;
  const submittedCount = applications.filter((a) => a.stage === 'submitted' || a.stage === 'interview' || a.stage === 'decided').length;
  
  // Find closest upcoming deadline
  const upcomingApps = applications
    .filter((a) => a.stage !== 'decided')
    .sort((a, b) => new Date(a.deadlineDate).getTime() - new Date(b.deadlineDate).getTime());
  
  const nextApp = upcomingApps[0];
  const nextDeadlineInfo = nextApp ? calculateDaysRemaining(nextApp.deadlineDate) : null;

  const totalFeesPaid = applications.reduce((acc, app) => {
    return app.financials.appFeePaid ? acc + (app.financials.appFee || 0) : acc;
  }, 0);

  return (
    <header className="border-b border-zinc-800/80 bg-[#0c0c0e]/95 backdrop-blur sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand & Cycle Info */}
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-700/60 flex items-center justify-center shadow-inner">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold tracking-tight text-zinc-100 flex items-center gap-2">
                  AdmitTrack
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-md bg-indigo-950/60 border border-indigo-800/50 text-indigo-300">
                    Fall 2026 Cycle
                  </span>
                </h1>
              </div>
              <p className="text-xs text-zinc-400">
                University application command center & pipeline
              </p>
            </div>
          </div>

          {/* Quick Stat Pill Highlights */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800/80 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-zinc-400">Applications:</span>
              <span className="font-mono font-medium text-zinc-200">{totalApps}</span>
              <span className="text-zinc-600">|</span>
              <span className="text-emerald-400 font-medium">{acceptedCount} Admitted</span>
            </div>

            {nextApp && nextDeadlineInfo && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800/80 text-xs">
                <span className="text-zinc-400">Next Due:</span>
                <span className="font-medium text-zinc-200 truncate max-w-[120px]">{nextApp.logoBadgeText}</span>
                <span className={`font-mono font-medium px-1.5 py-0.5 rounded text-[11px] ${
                  nextDeadlineInfo.urgency === 'critical' ? 'bg-rose-950/70 text-rose-300 border border-rose-800/50' : 'bg-amber-950/70 text-amber-300 border border-amber-800/50'
                }`}>
                  {nextDeadlineInfo.text}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800/80 text-xs">
              <span className="text-zinc-400">Fees Paid:</span>
              <span className="font-mono font-medium text-zinc-200">{formatCurrency(totalFeesPaid, 'USD')}</span>
            </div>
          </div>

          {/* Action Controls & Navigation Switcher */}
          <div className="flex items-center flex-wrap gap-2.5">
            {/* View Switcher Buttons */}
            <div className="flex items-center p-1 bg-zinc-900/90 border border-zinc-800 rounded-lg">
              <button
                id="view-kanban-btn"
                onClick={() => onViewChange('kanban')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  currentView === 'kanban'
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
                title="Kanban Drag & Drop Pipeline"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Pipeline</span>
              </button>

              <button
                id="view-table-btn"
                onClick={() => onViewChange('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  currentView === 'table'
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
                title="Matrix Table View"
              >
                <List className="w-3.5 h-3.5" />
                <span>Table</span>
              </button>

              <button
                id="view-timeline-btn"
                onClick={() => onViewChange('timeline')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  currentView === 'timeline'
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
                title="Deadlines & Calendar Timeline"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Deadlines</span>
              </button>

              <button
                id="view-analytics-btn"
                onClick={() => onViewChange('analytics')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  currentView === 'analytics'
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
                title="Analytics & Financials"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Stats</span>
              </button>
            </div>

            {/* University Explorer Trigger */}
            <button
              id="open-university-search-btn"
              onClick={onOpenSearchModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950/70 hover:bg-indigo-900/80 border border-indigo-700/60 text-xs font-medium text-indigo-200 transition-colors shadow-xs"
              title="Search Universities & Program Intelligence"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Search Universities</span>
            </button>

            {/* Document Locker Trigger */}
            <button
              id="open-docs-locker-btn"
              onClick={onOpenDocsModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 transition-colors"
              title="Shared Document Locker (Transcripts, CV, Scores, SOPs)"
            >
              <FolderOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>Docs ({universalDocs.length})</span>
            </button>

            {/* More options menu */}
            <div className="relative group">
              <button
                id="data-options-btn"
                className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
                title="Data Options"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              
              <div className="absolute right-0 mt-1.5 w-44 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl py-1 hidden group-hover:block z-50">
                <button
                  onClick={onExportData}
                  className="w-full px-3 py-1.5 text-left text-xs text-zinc-300 hover:bg-zinc-800 flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5 text-zinc-400" />
                  Export Data (JSON)
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-3 py-1.5 text-left text-xs text-zinc-300 hover:bg-zinc-800 flex items-center gap-2"
                >
                  <Upload className="w-3.5 h-3.5 text-zinc-400" />
                  Import Backup
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={onImportData}
                />
                <div className="my-1 border-t border-zinc-800" />
                <button
                  onClick={onResetData}
                  className="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-zinc-800/80 flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Sample Data
                </button>
              </div>
            </div>

            {/* Add Application Primary Button */}
            <button
              id="new-application-btn"
              onClick={onOpenNewModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-xs font-semibold text-white shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Application</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
