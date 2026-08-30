/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Application, ApplicationStage, DegreeLevel, Tier, UniversalDoc } from './types';
import { INITIAL_APPLICATIONS, INITIAL_UNIVERSAL_DOCS } from './data/seedData';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { KanbanBoard } from './components/KanbanBoard';
import { TableView } from './components/TableView';
import { TimelineView } from './components/TimelineView';
import { AnalyticsView } from './components/AnalyticsView';
import { ApplicationDetailModal } from './components/ApplicationDetailModal';
import { NewApplicationModal } from './components/NewApplicationModal';
import { UniversalDocsModal } from './components/UniversalDocsModal';
import { UniversitySearchModal } from './components/UniversitySearchModal';
import { generateId } from './utils/helpers';
import { CheckCircle2, Sparkles } from 'lucide-react';

const STORAGE_KEY_APPS = 'admittrack_applications_v1';
const STORAGE_KEY_DOCS = 'admittrack_universal_docs_v1';

export default function App() {
  // Load applications from localStorage or use initial seed data
  const [applications, setApplications] = useState<Application[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_APPS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load applications from localStorage', e);
    }
    return INITIAL_APPLICATIONS;
  });

  // Load universal docs
  const [universalDocs, setUniversalDocs] = useState<UniversalDoc[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DOCS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load universal docs from localStorage', e);
    }
    return INITIAL_UNIVERSAL_DOCS;
  });

  // UI state
  const [currentView, setCurrentView] = useState<'kanban' | 'table' | 'timeline' | 'analytics'>('kanban');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);
  const [newModalDefaultStage, setNewModalDefaultStage] = useState<ApplicationStage>('wishlist');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState<Tier | 'all'>('all');
  const [selectedDegree, setSelectedDegree] = useState<DegreeLevel | 'all'>('all');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [sortBy, setSortBy] = useState<'deadline' | 'name' | 'rank' | 'completion'>('deadline');

  // Persist to localStorage whenever applications or docs change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_APPS, JSON.stringify(applications));
    } catch (e) {
      console.error('Failed to save applications to localStorage', e);
    }
  }, [applications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DOCS, JSON.stringify(universalDocs));
    } catch (e) {
      console.error('Failed to save universal docs to localStorage', e);
    }
  }, [universalDocs]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  };

  // Distinct countries available
  const availableCountries = useMemo(() => {
    const set = new Set<string>();
    applications.forEach((a) => {
      if (a.country) set.add(a.country);
    });
    return Array.from(set);
  }, [applications]);

  // Filter and sort applications
  const filteredApplications = useMemo(() => {
    return applications
      .filter((app) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = app.universityName.toLowerCase().includes(q);
          const matchProg = app.programName.toLowerCase().includes(q);
          const matchCountry = app.country.toLowerCase().includes(q);
          const matchNotes = app.notes.toLowerCase().includes(q);
          const matchBadge = app.logoBadgeText.toLowerCase().includes(q);
          if (!matchName && !matchProg && !matchCountry && !matchNotes && !matchBadge) {
            return false;
          }
        }

        // Tier filter
        if (selectedTier !== 'all' && app.tier !== selectedTier) {
          return false;
        }

        // Degree filter
        if (selectedDegree !== 'all' && app.degree !== selectedDegree) {
          return false;
        }

        // Country filter
        if (selectedCountry !== 'all' && app.country !== selectedCountry) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'deadline') {
          return new Date(a.deadlineDate).getTime() - new Date(b.deadlineDate).getTime();
        }
        if (sortBy === 'name') {
          return a.universityName.localeCompare(b.universityName);
        }
        if (sortBy === 'rank') {
          return (a.ranking || 999) - (b.ranking || 999);
        }
        if (sortBy === 'completion') {
          const aDone = a.requirements.filter((r) => r.completed).length / (a.requirements.length || 1);
          const bDone = b.requirements.filter((r) => r.completed).length / (b.requirements.length || 1);
          return bDone - aDone;
        }
        return 0;
      });
  }, [applications, searchQuery, selectedTier, selectedDegree, selectedCountry, sortBy]);

  // Handlers
  const handleMoveStage = (appId: string, targetStage: ApplicationStage) => {
    const targetApp = applications.find((a) => a.id === appId);
    if (!targetApp) return;

    const oldStage = targetApp.stage;
    const updated = applications.map((app) => {
      if (app.id === appId) {
        return {
          ...app,
          stage: targetStage,
          updatedAt: new Date().toISOString().split('T')[0],
          // If moved to decided without decision, set default
          decision: targetStage === 'decided' && !app.decision ? 'accepted' : app.decision,
        };
      }
      return app;
    });

    setApplications(updated);
    if (oldStage !== targetStage) {
      showToast(`Moved ${targetApp.logoBadgeText} to ${targetStage.toUpperCase()}`);
    }
  };

  const handleUpdateApplication = (updatedApp: Application) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === updatedApp.id ? updatedApp : app))
    );
    if (selectedApp && selectedApp.id === updatedApp.id) {
      setSelectedApp(updatedApp);
    }
  };

  const handleDeleteApplication = (appId: string) => {
    const appToDelete = applications.find((a) => a.id === appId);
    setApplications((prev) => prev.filter((a) => a.id !== appId));
    if (selectedApp && selectedApp.id === appId) {
      setSelectedApp(null);
    }
    if (appToDelete) {
      showToast(`Deleted ${appToDelete.universityName}`);
    }
  };

  const handleAddApplication = (newApp: Application) => {
    setApplications((prev) => [newApp, ...prev]);
    showToast(`Added ${newApp.universityName} to application pipeline`);
  };

  const handleQuickToggleRequirement = (appId: string, reqId: string) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === appId) {
          const updatedReqs = app.requirements.map((req) =>
            req.id === reqId ? { ...req, completed: !req.completed } : req
          );
          return { ...app, requirements: updatedReqs };
        }
        return app;
      })
    );
  };

  // Direct file drag-and-drop onto application card
  const handleDirectFileUpload = (appId: string, file: File) => {
    const sizeStr =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    let matched = false;
    let targetUnivName = '';

    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === appId) {
          targetUnivName = app.logoBadgeText;
          // Find first uncompleted requirement to attach to, or create one
          let updatedReqs = [...app.requirements];
          const unattachedIdx = updatedReqs.findIndex((r) => !r.attachment && !r.completed);

          if (unattachedIdx !== -1) {
            updatedReqs[unattachedIdx] = {
              ...updatedReqs[unattachedIdx],
              completed: true,
              attachment: {
                id: generateId('att'),
                name: file.name,
                size: sizeStr,
                uploadedAt: new Date().toISOString().split('T')[0],
                type: file.type || 'application/pdf',
              },
            };
            matched = true;
          } else {
            // Append as new uploaded requirement item
            updatedReqs.push({
              id: generateId('req'),
              title: `Attached: ${file.name}`,
              category: 'custom',
              completed: true,
              attachment: {
                id: generateId('att'),
                name: file.name,
                size: sizeStr,
                uploadedAt: new Date().toISOString().split('T')[0],
                type: file.type || 'application/pdf',
              },
            });
            matched = true;
          }

          return { ...app, requirements: updatedReqs };
        }
        return app;
      })
    );

    if (matched) {
      showToast(`Attached ${file.name} to ${targetUnivName}`);
    }
  };

  // Universal Docs handlers
  const handleAddUniversalDoc = (doc: UniversalDoc) => {
    setUniversalDocs((prev) => [doc, ...prev]);
    showToast(`Added ${doc.name} to Documents Locker`);
  };

  const handleDeleteUniversalDoc = (docId: string) => {
    setUniversalDocs((prev) => prev.filter((d) => d.id !== docId));
  };

  // Reset to seed data
  const handleResetData = () => {
    if (window.confirm('Reset all applications and documents back to sample data?')) {
      setApplications(INITIAL_APPLICATIONS);
      setUniversalDocs(INITIAL_UNIVERSAL_DOCS);
      showToast('Reset data to initial sample profile');
    }
  };

  // Export data as JSON
  const handleExportData = () => {
    const backupData = {
      applications,
      universalDocs,
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `admittrack-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported AdmitTrack backup JSON');
  };

  // Import JSON backup
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.applications && Array.isArray(parsed.applications)) {
          setApplications(parsed.applications);
        }
        if (parsed.universalDocs && Array.isArray(parsed.universalDocs)) {
          setUniversalDocs(parsed.universalDocs);
        }
        showToast('Successfully restored backup data!');
      } catch (err) {
        alert('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col selection:bg-indigo-950 selection:text-indigo-200">
      
      {/* Top Navbar */}
      <Header
        applications={applications}
        universalDocs={universalDocs}
        currentView={currentView}
        onViewChange={setCurrentView}
        onOpenSearchModal={() => setIsSearchModalOpen(true)}
        onOpenNewModal={() => {
          setNewModalDefaultStage('wishlist');
          setIsNewModalOpen(true);
        }}
        onOpenDocsModal={() => setIsDocsModalOpen(true)}
        onResetData={handleResetData}
        onExportData={handleExportData}
        onImportData={handleImportData}
      />

      {/* Global Filter Bar */}
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedTier={selectedTier}
        onTierChange={setSelectedTier}
        selectedDegree={selectedDegree}
        onDegreeChange={setSelectedDegree}
        selectedCountry={selectedCountry}
        onCountryChange={setSelectedCountry}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        applications={applications}
        availableCountries={availableCountries}
      />

      {/* Main Content Views */}
      <main className="flex-1">
        {currentView === 'kanban' && (
          <KanbanBoard
            applications={filteredApplications}
            onSelectApplication={setSelectedApp}
            onMoveStage={handleMoveStage}
            onDeleteApplication={handleDeleteApplication}
            onQuickToggleRequirement={handleQuickToggleRequirement}
            onQuickAddApplication={(stage) => {
              setNewModalDefaultStage(stage);
              setIsNewModalOpen(true);
            }}
            onDirectFileUpload={handleDirectFileUpload}
          />
        )}

        {currentView === 'table' && (
          <TableView
            applications={filteredApplications}
            onSelectApplication={setSelectedApp}
            onMoveStage={handleMoveStage}
            onDeleteApplication={handleDeleteApplication}
          />
        )}

        {currentView === 'timeline' && (
          <TimelineView
            applications={filteredApplications}
            onSelectApplication={setSelectedApp}
          />
        )}

        {currentView === 'analytics' && (
          <AnalyticsView applications={applications} />
        )}
      </main>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-zinc-900/95 border border-zinc-700/80 text-zinc-100 text-xs font-medium shadow-2xl backdrop-blur-md animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Application Inspection & Editing Modal */}
      <ApplicationDetailModal
        application={selectedApp}
        isOpen={!!selectedApp}
        onClose={() => setSelectedApp(null)}
        onUpdateApplication={handleUpdateApplication}
        onDeleteApplication={handleDeleteApplication}
      />

      {/* New Application Creation Modal */}
      <NewApplicationModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onAddApplication={handleAddApplication}
        onOpenSearchExplorer={() => setIsSearchModalOpen(true)}
        defaultStage={newModalDefaultStage}
      />

      {/* University Explorer & AI Intelligence Modal */}
      <UniversitySearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onAddApplication={handleAddApplication}
      />

      {/* Shared Universal Document Locker Modal */}
      <UniversalDocsModal
        isOpen={isDocsModalOpen}
        onClose={() => setIsDocsModalOpen(false)}
        universalDocs={universalDocs}
        onAddDoc={handleAddUniversalDoc}
        onDeleteDoc={handleDeleteUniversalDoc}
      />
    </div>
  );
}
