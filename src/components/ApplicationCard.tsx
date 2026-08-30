import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  GripVertical,
  MoreVertical,
  DollarSign,
  AlertCircle,
  Paperclip,
  Trash2,
  Check,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Application, ApplicationStage } from '../types';
import {
  calculateDaysRemaining,
  formatDate,
  formatCurrency,
  getTierBadgeStyle,
  getDecisionBadgeStyle,
} from '../utils/helpers';

interface ApplicationCardProps {
  application: Application;
  onSelect: (app: Application) => void;
  onMoveStage: (appId: string, newStage: ApplicationStage) => void;
  onDelete: (appId: string) => void;
  onQuickToggleRequirement: (appId: string, reqId: string) => void;
  onDirectFileUpload?: (appId: string, file: File) => void;
  isDragged?: boolean;
}

export const ApplicationCard: React.FC<ApplicationCardProps> = ({
  application,
  onSelect,
  onMoveStage,
  onDelete,
  onQuickToggleRequirement,
  onDirectFileUpload,
  isDragged,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFileDragOver, setIsFileDragOver] = useState(false);

  const completedReqs = application.requirements.filter((r) => r.completed).length;
  const totalReqs = application.requirements.length;
  const reqPercentage = totalReqs > 0 ? Math.round((completedReqs / totalReqs) * 100) : 100;
  
  const attachmentsCount = application.requirements.filter((r) => r.attachment).length;
  const deadlineInfo = calculateDaysRemaining(application.deadlineDate);
  const tierStyle = getTierBadgeStyle(application.tier);
  const decisionStyle = getDecisionBadgeStyle(application.decision);

  // Handle native drag start for card
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', application.id);
    e.dataTransfer.setData('application/json', JSON.stringify({ id: application.id, sourceStage: application.stage }));
    e.dataTransfer.effectAllowed = 'move';
  };

  // Handle file drop on card
  const handleCardFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFileDragOver(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (onDirectFileUpload) {
        onDirectFileUpload(application.id, file);
      }
    }
  };

  const handleCardFileDragOver = (e: React.DragEvent) => {
    if (e.dataTransfer.types.includes('Files')) {
      e.preventDefault();
      e.stopPropagation();
      setIsFileDragOver(true);
    }
  };

  const handleCardFileDragLeave = () => {
    setIsFileDragOver(false);
  };

  return (
    <div
      id={`app-card-${application.id}`}
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleCardFileDragOver}
      onDragLeave={handleCardFileDragLeave}
      onDrop={handleCardFileDrop}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowMenu(false);
      }}
      onClick={() => onSelect(application)}
      className={`group relative bg-[#131317] hover:bg-[#18181d] border rounded-xl p-3.5 transition-all duration-150 cursor-pointer select-none ${
        isDragged ? 'opacity-40 scale-95 border-indigo-500/80 shadow-2xl' : 'border-zinc-800/90 hover:border-zinc-700'
      } ${
        isFileDragOver
          ? 'ring-2 ring-indigo-500 border-indigo-500 bg-indigo-950/20'
          : 'hover:shadow-lg hover:shadow-black/40'
      }`}
    >
      {/* File Drop Overlay Indicator */}
      {isFileDragOver && (
        <div className="absolute inset-0 bg-indigo-950/80 backdrop-blur-xs rounded-xl z-20 flex flex-col items-center justify-center border-2 border-dashed border-indigo-400 p-4 pointer-events-none">
          <Paperclip className="w-6 h-6 text-indigo-300 animate-bounce mb-1" />
          <span className="text-xs font-medium text-indigo-100">Drop file to attach to {application.logoBadgeText}</span>
        </div>
      )}

      {/* Card Header: Logo Badge, Names, and Grip / Actions */}
      <div className="flex items-start justify-between gap-2.5 mb-2.5">
        <div className="flex items-start gap-2.5 flex-1 min-w-0">
          {/* University Crest / Abbreviation Badge */}
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-[11px] shrink-0 shadow-xs border border-white/10"
            style={{
              backgroundColor: `${application.logoBadgeColor}25`,
              color: application.logoBadgeColor,
              borderColor: `${application.logoBadgeColor}40`,
            }}
          >
            {application.logoBadgeText}
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-semibold text-zinc-100 truncate group-hover:text-white transition-colors">
              {application.universityName}
            </h4>
            <p className="text-[11px] text-zinc-400 truncate mt-0.5">
              {application.programName}
            </p>
          </div>
        </div>

        {/* Drag Grip & Quick Menu */}
        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          <div className="text-zinc-600 group-hover:text-zinc-400 cursor-grab active:cursor-grabbing p-0.5">
            <GripVertical className="w-3.5 h-3.5" />
          </div>

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-md text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
              title="Card options"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-1 w-44 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl py-1 z-30">
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onSelect(application);
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs text-zinc-200 hover:bg-zinc-800 flex items-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5 text-zinc-400" />
                  View & Edit Details
                </button>

                {application.portalUrl && (
                  <a
                    href={application.portalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full px-3 py-1.5 text-left text-xs text-zinc-200 hover:bg-zinc-800 flex items-center gap-2"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                    Open Application Portal
                  </a>
                )}

                <div className="my-1 border-t border-zinc-800" />
                <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Move to Stage:
                </div>
                {(['wishlist', 'drafting', 'submitted', 'interview', 'decided'] as ApplicationStage[]).map(
                  (stage) => (
                    <button
                      key={stage}
                      disabled={stage === application.stage}
                      onClick={() => {
                        setShowMenu(false);
                        onMoveStage(application.id, stage);
                      }}
                      className={`w-full px-3 py-1 text-left text-xs capitalize flex items-center justify-between ${
                        stage === application.stage
                          ? 'text-zinc-600 bg-zinc-900'
                          : 'text-zinc-300 hover:bg-zinc-800'
                      }`}
                    >
                      <span>{stage}</span>
                      {stage === application.stage && <Check className="w-3 h-3 text-indigo-400" />}
                    </button>
                  )
                )}

                <div className="my-1 border-t border-zinc-800" />
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onDelete(application.id);
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-zinc-800 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Application
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Meta Pills: Tier, Degree, Round */}
      <div className="flex items-center flex-wrap gap-1.5 mb-3">
        <span
          className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${tierStyle.bg} ${tierStyle.text} ${tierStyle.border}`}
        >
          {tierStyle.label}
        </span>

        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-800/80 text-zinc-300 border border-zinc-700/50">
          {application.degree}
        </span>

        <span className="px-1.5 py-0.5 rounded text-[10px] text-zinc-400 bg-zinc-900 border border-zinc-800">
          {application.round}
        </span>

        {application.ranking && (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800/80">
            #{application.ranking} World
          </span>
        )}
      </div>

      {/* Requirements Micro-Checklist Progress Bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-zinc-500" />
            <span>Checklist</span>
          </span>
          <span className="font-mono text-zinc-300">
            {completedReqs}/{totalReqs} ({reqPercentage}%)
          </span>
        </div>
        <div className="w-full h-1.5 bg-zinc-800/90 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              reqPercentage === 100
                ? 'bg-emerald-500'
                : reqPercentage > 50
                ? 'bg-indigo-500'
                : 'bg-zinc-600'
            }`}
            style={{ width: `${reqPercentage}%` }}
          />
        </div>
      </div>

      {/* Stage Specific Highlights: Interview, Decision, or Deadline */}
      {application.stage === 'decided' ? (
        <div className="mb-2.5 p-2 rounded-lg bg-zinc-900/90 border border-zinc-800 flex items-center justify-between">
          <span className="text-[11px] text-zinc-400">Result:</span>
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-medium border capitalize ${decisionStyle.bg} ${decisionStyle.text} ${decisionStyle.border}`}
          >
            {decisionStyle.label}
          </span>
        </div>
      ) : application.stage === 'interview' && application.interviewDate ? (
        <div className="mb-2.5 p-2 rounded-lg bg-purple-950/40 border border-purple-800/50 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-purple-200">
            <Clock className="w-3.5 h-3.5 text-purple-400" />
            <span className="font-medium">Interview:</span>
          </div>
          <span className="font-mono text-[11px] text-purple-300 font-medium">
            {application.interviewDate.split(' ')[0]}
          </span>
        </div>
      ) : null}

      {/* Card Footer: Deadline countdown & Attachments count & Fee Status */}
      <div className="pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-xs">
        {/* Deadline */}
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-zinc-500" />
          <span className="text-[11px] text-zinc-400">{formatDate(application.deadlineDate)}</span>
          <span
            className={`font-mono text-[10px] px-1.5 py-0.2 rounded font-medium ${
              deadlineInfo.urgency === 'critical'
                ? 'bg-rose-950/80 text-rose-300 border border-rose-800/40'
                : deadlineInfo.urgency === 'warning'
                ? 'bg-amber-950/80 text-amber-300 border border-amber-800/40'
                : 'bg-zinc-800/80 text-zinc-400'
            }`}
          >
            {deadlineInfo.text}
          </span>
        </div>

        {/* Attachments / Fee Badge */}
        <div className="flex items-center gap-2">
          {attachmentsCount > 0 && (
            <span
              className="flex items-center gap-1 text-[11px] text-zinc-400"
              title={`${attachmentsCount} files attached`}
            >
              <Paperclip className="w-3 h-3 text-zinc-500" />
              <span className="font-mono">{attachmentsCount}</span>
            </span>
          )}

          {application.financials.appFee > 0 && (
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                application.financials.appFeePaid
                  ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-800/40'
                  : 'bg-zinc-800 text-zinc-400'
              }`}
              title={`Application Fee: ${formatCurrency(
                application.financials.appFee,
                application.financials.currency
              )} (${application.financials.appFeePaid ? 'Paid' : 'Unpaid'})`}
            >
              {application.financials.appFeePaid ? 'Paid' : `$${application.financials.appFee}`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
