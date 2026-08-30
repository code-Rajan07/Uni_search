import React, { useState } from 'react';
import { Plus, HelpCircle, Layers, CheckCircle2, ArrowRight } from 'lucide-react';
import { Application, ApplicationStage, StageColumnConfig } from '../types';
import { STAGE_CONFIGS } from '../data/seedData';
import { ApplicationCard } from './ApplicationCard';

interface KanbanBoardProps {
  applications: Application[];
  onSelectApplication: (app: Application) => void;
  onMoveStage: (appId: string, targetStage: ApplicationStage, targetIndex?: number) => void;
  onDeleteApplication: (appId: string) => void;
  onQuickToggleRequirement: (appId: string, reqId: string) => void;
  onQuickAddApplication: (stage: ApplicationStage) => void;
  onDirectFileUpload?: (appId: string, file: File) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  applications,
  onSelectApplication,
  onMoveStage,
  onDeleteApplication,
  onQuickToggleRequirement,
  onQuickAddApplication,
  onDirectFileUpload,
}) => {
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ApplicationStage | null>(null);

  // Group applications by stage
  const getApplicationsForStage = (stage: ApplicationStage) => {
    return applications
      .filter((app) => app.stage === stage)
      .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  };

  const handleDragOverColumn = (e: React.DragEvent, stageId: ApplicationStage) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== stageId) {
      setDragOverColumn(stageId);
    }
  };

  const handleDragLeaveColumn = (e: React.DragEvent, stageId: ApplicationStage) => {
    // Only clear if leaving the column element itself
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    if (dragOverColumn === stageId) {
      setDragOverColumn(null);
    }
  };

  const handleDropOnColumn = (e: React.DragEvent, stageId: ApplicationStage) => {
    e.preventDefault();
    setDragOverColumn(null);
    setDraggedAppId(null);

    const appId = e.dataTransfer.getData('text/plain');
    if (!appId) return;

    onMoveStage(appId, stageId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
      {/* Visual Workflow Stage Guide */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none text-xs text-zinc-500">
        <div className="flex items-center gap-1.5 shrink-0">
          <Layers className="w-3.5 h-3.5 text-zinc-400" />
          <span className="font-medium text-zinc-300">Application Pipeline:</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-zinc-400">1. Shortlist</span>
          <ArrowRight className="w-3 h-3 text-zinc-600" />
          <span className="text-zinc-400">2. Prepare Docs</span>
          <ArrowRight className="w-3 h-3 text-zinc-600" />
          <span className="text-zinc-400">3. Submit Portal</span>
          <ArrowRight className="w-3 h-3 text-zinc-600" />
          <span className="text-zinc-400">4. Interview</span>
          <ArrowRight className="w-3 h-3 text-zinc-600" />
          <span className="text-emerald-400 font-medium">5. Offers & Admits</span>
        </div>
      </div>

      {/* 5 Column Responsive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
        {STAGE_CONFIGS.map((config) => {
          const stageApps = getApplicationsForStage(config.id);
          const isColumnHovered = dragOverColumn === config.id;

          return (
            <div
              key={config.id}
              id={`stage-column-${config.id}`}
              onDragOver={(e) => handleDragOverColumn(e, config.id)}
              onDragLeave={(e) => handleDragLeaveColumn(e, config.id)}
              onDrop={(e) => handleDropOnColumn(e, config.id)}
              className={`flex flex-col rounded-2xl bg-[#0e0e11] border transition-all duration-200 min-h-[460px] max-h-[calc(100vh-230px)] ${
                isColumnHovered
                  ? 'border-indigo-500/80 bg-[#121218] ring-2 ring-indigo-500/20 shadow-xl'
                  : 'border-zinc-800/80'
              }`}
            >
              {/* Column Header */}
              <div className="p-3.5 border-b border-zinc-800/80 flex items-center justify-between sticky top-0 bg-[#0e0e11]/90 backdrop-blur-md rounded-t-2xl z-10">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${config.dotColor}`}></span>
                  <h3 className="text-xs font-semibold text-zinc-200 tracking-tight">
                    {config.title}
                  </h3>
                  <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-md bg-zinc-800 text-zinc-400">
                    {stageApps.length}
                  </span>
                </div>

                <button
                  onClick={() => onQuickAddApplication(config.id)}
                  className="p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
                  title={`Add application to ${config.title}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Column Description Subtext */}
              <div className="px-3.5 py-1.5 text-[11px] text-zinc-500 border-b border-zinc-900 line-clamp-1">
                {config.description}
              </div>

              {/* Cards Container with Drag Targets */}
              <div className="flex-1 p-2.5 space-y-2.5 overflow-y-auto">
                {stageApps.length === 0 ? (
                  <div
                    className={`h-40 rounded-xl border border-dashed flex flex-col items-center justify-center p-4 text-center transition-all ${
                      isColumnHovered
                        ? 'border-indigo-400 bg-indigo-950/20 text-indigo-300'
                        : 'border-zinc-800/60 text-zinc-600'
                    }`}
                  >
                    <p className="text-xs font-medium mb-1">No applications</p>
                    <p className="text-[11px] text-zinc-500 mb-2">
                      Drag cards here or create a new one
                    </p>
                    <button
                      onClick={() => onQuickAddApplication(config.id)}
                      className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
                    >
                      + Add University
                    </button>
                  </div>
                ) : (
                  stageApps.map((app) => (
                    <ApplicationCard
                      key={app.id}
                      application={app}
                      onSelect={onSelectApplication}
                      onMoveStage={onMoveStage}
                      onDelete={onDeleteApplication}
                      onQuickToggleRequirement={onQuickToggleRequirement}
                      onDirectFileUpload={onDirectFileUpload}
                      isDragged={draggedAppId === app.id}
                    />
                  ))
                )}

                {/* Drop Indicator Placeholder if Dragging over this column */}
                {isColumnHovered && stageApps.length > 0 && (
                  <div className="h-14 rounded-xl border-2 border-dashed border-indigo-500/80 bg-indigo-950/20 flex items-center justify-center text-xs text-indigo-300 font-medium">
                    Drop to move to {config.title}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
