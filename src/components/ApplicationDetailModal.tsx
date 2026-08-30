import React, { useState, useRef } from 'react';
import {
  X,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  DollarSign,
  ExternalLink,
  FileText,
  Paperclip,
  Plus,
  Trash2,
  Upload,
  UserCheck,
  Award,
  Sparkles,
  Edit3,
  Check,
  AlertCircle,
  FileSpreadsheet,
  Download,
  Building,
  GraduationCap,
} from 'lucide-react';
import {
  Application,
  ApplicationStage,
  DecisionStatus,
  RequirementItem,
  RequirementCategory,
  Tier,
  DegreeLevel,
} from '../types';
import {
  calculateDaysRemaining,
  formatDate,
  formatCurrency,
  getTierBadgeStyle,
  getDecisionBadgeStyle,
  generateId,
} from '../utils/helpers';

interface ApplicationDetailModalProps {
  application: Application | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateApplication: (updatedApp: Application) => void;
  onDeleteApplication: (appId: string) => void;
}

export const ApplicationDetailModal: React.FC<ApplicationDetailModalProps> = ({
  application,
  isOpen,
  onClose,
  onUpdateApplication,
  onDeleteApplication,
}) => {
  const [activeTab, setActiveTab] = useState<
    'requirements' | 'essays' | 'financials' | 'interview' | 'portal'
  >('requirements');

  const [newReqTitle, setNewReqTitle] = useState('');
  const [newReqCategory, setNewReqCategory] = useState<RequirementCategory>('custom');
  const [showAddReq, setShowAddReq] = useState(false);
  const [dragOverReqId, setDragOverReqId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [targetUploadReqId, setTargetUploadReqId] = useState<string | null>(null);

  if (!isOpen || !application) return null;

  const deadlineInfo = calculateDaysRemaining(application.deadlineDate);
  const tierStyle = getTierBadgeStyle(application.tier);
  const decisionStyle = getDecisionBadgeStyle(application.decision);

  const completedCount = application.requirements.filter((r) => r.completed).length;
  const totalCount = application.requirements.length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100;

  // Toggle requirement completion
  const handleToggleReq = (reqId: string) => {
    const updatedReqs = application.requirements.map((req) => {
      if (req.id === reqId) {
        return { ...req, completed: !req.completed };
      }
      return req;
    });
    onUpdateApplication({ ...application, requirements: updatedReqs });
  };

  // Add a new custom requirement
  const handleAddRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReqTitle.trim()) return;

    const newReq: RequirementItem = {
      id: generateId('req'),
      title: newReqTitle.trim(),
      category: newReqCategory,
      completed: false,
    };

    onUpdateApplication({
      ...application,
      requirements: [...application.requirements, newReq],
    });

    setNewReqTitle('');
    setShowAddReq(false);
  };

  // Delete requirement
  const handleDeleteRequirement = (reqId: string) => {
    const updatedReqs = application.requirements.filter((r) => r.id !== reqId);
    onUpdateApplication({ ...application, requirements: updatedReqs });
  };

  // Attach a file to a specific requirement
  const handleAttachFile = (reqId: string, file: File) => {
    const sizeStr =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    const updatedReqs = application.requirements.map((req) => {
      if (req.id === reqId) {
        return {
          ...req,
          completed: true, // auto-mark complete upon file attachment
          attachment: {
            id: generateId('att'),
            name: file.name,
            size: sizeStr,
            uploadedAt: new Date().toISOString().split('T')[0],
            type: file.type || 'application/pdf',
          },
        };
      }
      return req;
    });

    onUpdateApplication({ ...application, requirements: updatedReqs });
  };

  // Remove attachment
  const handleRemoveAttachment = (reqId: string) => {
    const updatedReqs = application.requirements.map((req) => {
      if (req.id === reqId) {
        const { attachment, ...rest } = req;
        return rest;
      }
      return req;
    });
    onUpdateApplication({ ...application, requirements: updatedReqs });
  };

  // Drag & drop file onto requirement item
  const handleReqFileDrop = (e: React.DragEvent, reqId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverReqId(null);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleAttachFile(reqId, e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-[#111114] border border-zinc-800 rounded-2xl w-full max-w-4xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Top Banner & University Crest Header */}
        <div className="p-4 sm:p-6 border-b border-zinc-800 bg-[#0c0c0e]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            {/* Logo, Title & Program */}
            <div className="flex items-start gap-3.5">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center font-mono font-bold text-sm shrink-0 border border-white/10 shadow-sm"
                style={{
                  backgroundColor: `${application.logoBadgeColor}25`,
                  color: application.logoBadgeColor,
                  borderColor: `${application.logoBadgeColor}40`,
                }}
              >
                {application.logoBadgeText}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base sm:text-lg font-bold text-zinc-100">
                    {application.universityName}
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium border ${tierStyle.bg} ${tierStyle.text} ${tierStyle.border}`}
                  >
                    {tierStyle.label}
                  </span>
                  {application.ranking && (
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-zinc-850 text-zinc-400 border border-zinc-800">
                      Rank #{application.ranking}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                  {application.programName} • {application.degree} ({application.intake})
                </p>

                <div className="flex items-center gap-3 text-xs text-zinc-500 mt-1.5 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Due: {formatDate(application.deadlineDate)}</span>
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.2 rounded font-medium ml-1 ${
                        deadlineInfo.urgency === 'critical'
                          ? 'bg-rose-950/80 text-rose-300 border border-rose-800/40'
                          : deadlineInfo.urgency === 'warning'
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-800/40'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {deadlineInfo.text}
                    </span>
                  </span>

                  {application.portalUrl && (
                    <a
                      href={application.portalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 underline underline-offset-2"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Portal Link</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Status Stage Switcher and Close */}
            <div className="flex items-center gap-2 self-end sm:self-start">
              <select
                value={application.stage}
                onChange={(e) =>
                  onUpdateApplication({
                    ...application,
                    stage: e.target.value as ApplicationStage,
                  })
                }
                className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500 cursor-pointer capitalize font-semibold"
              >
                <option value="wishlist">Stage: Wishlist</option>
                <option value="drafting">Stage: Drafting</option>
                <option value="submitted">Stage: Submitted</option>
                <option value="interview">Stage: Interview</option>
                <option value="decided">Stage: Decided</option>
              </select>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 mt-5 border-t border-zinc-800/80 pt-3 overflow-x-auto scrollbar-none text-xs">
            <button
              onClick={() => setActiveTab('requirements')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'requirements'
                  ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Checklist & Documents ({completedCount}/{totalCount})</span>
            </button>

            <button
              onClick={() => setActiveTab('essays')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'essays'
                  ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Essays & SOP Notes</span>
            </button>

            <button
              onClick={() => setActiveTab('financials')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'financials'
                  ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <span>Financials & Fees</span>
            </button>

            <button
              onClick={() => setActiveTab('interview')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'interview'
                  ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-purple-400" />
              <span>Interview & Decisions</span>
            </button>

            <button
              onClick={() => setActiveTab('portal')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'portal'
                  ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Building className="w-3.5 h-3.5 text-zinc-400" />
              <span>School & Portal Details</span>
            </button>
          </div>
        </div>

        {/* Modal Main Content Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          
          {/* TAB 1: REQUIREMENTS & DOCUMENTS CHECKLIST */}
          {activeTab === 'requirements' && (
            <div className="space-y-4">
              {/* Progress Summary Bar */}
              <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-zinc-200">
                    Application Readiness Checklist
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    Drag and drop transcripts, essays, or score PDFs directly onto each item
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        completionPct === 100
                          ? 'bg-emerald-500'
                          : completionPct > 50
                          ? 'bg-indigo-500'
                          : 'bg-zinc-600'
                      }`}
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-semibold text-zinc-200">
                    {completionPct}%
                  </span>
                </div>
              </div>

              {/* Requirement Items List */}
              <div className="space-y-2.5">
                {application.requirements.map((req) => {
                  const isDragTarget = dragOverReqId === req.id;

                  return (
                    <div
                      key={req.id}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverReqId(req.id);
                      }}
                      onDragLeave={() => setDragOverReqId(null)}
                      onDrop={(e) => handleReqFileDrop(e, req.id)}
                      className={`p-3 rounded-xl border transition-all duration-150 ${
                        isDragTarget
                          ? 'border-indigo-400 bg-indigo-950/40 ring-2 ring-indigo-500/20'
                          : req.completed
                          ? 'bg-zinc-900/60 border-zinc-800/80'
                          : 'bg-zinc-900 border-zinc-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        
                        {/* Checkbox and Title */}
                        <div className="flex items-start gap-2.5 flex-1 min-w-0">
                          <button
                            onClick={() => handleToggleReq(req.id)}
                            className={`mt-0.5 p-0.5 rounded-md transition-colors ${
                              req.completed
                                ? 'text-emerald-400 hover:text-emerald-300'
                                : 'text-zinc-500 hover:text-zinc-300'
                            }`}
                          >
                            {req.completed ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <Circle className="w-4 h-4" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-xs font-medium ${
                                  req.completed
                                    ? 'text-zinc-400 line-through'
                                    : 'text-zinc-200'
                                }`}
                              >
                                {req.title}
                              </span>
                              <span className="px-1.5 py-0.2 rounded text-[10px] uppercase font-mono bg-zinc-800 text-zinc-400 border border-zinc-700/50">
                                {req.category}
                              </span>
                            </div>

                            {req.notes && (
                              <p className="text-[11px] text-zinc-400 mt-1">{req.notes}</p>
                            )}

                            {/* LOR Referee Status details if present */}
                            {req.category === 'lor' && req.refereeName && (
                              <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-1.5 p-1.5 rounded-md bg-zinc-850 border border-zinc-800">
                                <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                                <span>Referee: {req.refereeName}</span>
                                {req.refereeEmail && (
                                  <span className="text-zinc-500 font-mono">({req.refereeEmail})</span>
                                )}
                                <span
                                  className={`ml-auto font-mono text-[10px] px-1.5 py-0.2 rounded capitalize ${
                                    req.refereeStatus === 'submitted'
                                      ? 'bg-emerald-950 text-emerald-300'
                                      : 'bg-amber-950 text-amber-300'
                                  }`}
                                >
                                  {req.refereeStatus || 'Requested'}
                                </span>
                              </div>
                            )}

                            {/* File Attachment Chip */}
                            {req.attachment && (
                              <div className="flex items-center justify-between gap-2 mt-2 p-2 rounded-lg bg-zinc-850 border border-zinc-750 text-xs">
                                <div className="flex items-center gap-2 min-w-0">
                                  <FileText className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                  <span className="text-zinc-200 font-mono text-[11px] truncate">
                                    {req.attachment.name}
                                  </span>
                                  <span className="text-zinc-500 font-mono text-[10px]">
                                    ({req.attachment.size})
                                  </span>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => handleRemoveAttachment(req.id)}
                                    className="p-1 rounded text-zinc-500 hover:text-rose-400 transition-colors"
                                    title="Remove attachment"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions: Attach File / Delete Req */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => {
                              setTargetUploadReqId(req.id);
                              fileInputRef.current?.click();
                            }}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors text-xs flex items-center gap-1"
                            title="Attach File"
                          >
                            <Paperclip className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteRequirement(req.id)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition-colors"
                            title="Delete Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Hidden File Input for Requirement Attachment */}
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  if (
                    e.target.files &&
                    e.target.files.length > 0 &&
                    targetUploadReqId
                  ) {
                    handleAttachFile(targetUploadReqId, e.target.files[0]);
                    setTargetUploadReqId(null);
                  }
                }}
              />

              {/* Add Custom Requirement Form */}
              {showAddReq ? (
                <form
                  onSubmit={handleAddRequirement}
                  className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3"
                >
                  <div className="text-xs font-semibold text-zinc-200">
                    Add New Requirement / Task
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      value={newReqTitle}
                      onChange={(e) => setNewReqTitle(e.target.value)}
                      placeholder="e.g. Portfolio PDF or Diversity Statement"
                      className="sm:col-span-2 px-3 py-1.5 bg-zinc-850 border border-zinc-750 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-hidden focus:border-indigo-500"
                    />

                    <select
                      value={newReqCategory}
                      onChange={(e) =>
                        setNewReqCategory(e.target.value as RequirementCategory)
                      }
                      className="px-3 py-1.5 bg-zinc-850 border border-zinc-750 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500"
                    >
                      <option value="transcript">Transcript</option>
                      <option value="essay">Essay / SOP</option>
                      <option value="lor">Recommendation</option>
                      <option value="scores">Test Scores</option>
                      <option value="portfolio">Portfolio</option>
                      <option value="fee">Fee Payment</option>
                      <option value="custom">Custom Milestone</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddReq(false)}
                      className="px-3 py-1 rounded-lg text-xs text-zinc-400 hover:text-zinc-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg"
                    >
                      Save Task
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setShowAddReq(true)}
                  className="w-full py-2.5 rounded-xl border border-dashed border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Custom Requirement / Task</span>
                </button>
              )}
            </div>
          )}

          {/* TAB 2: ESSAYS & SOP PROMPTS */}
          {activeTab === 'essays' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Statement of Purpose / Essay Strategy & Prompts:
                </label>
                <textarea
                  rows={8}
                  value={application.notes}
                  onChange={(e) =>
                    onUpdateApplication({ ...application, notes: e.target.value })
                  }
                  placeholder="Record essay prompts, word count limits, specific faculty labs or research alignment, and drafting links..."
                  className="w-full p-3.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-hidden focus:border-indigo-500 leading-relaxed font-mono"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-400 space-y-2">
                <div className="font-semibold text-zinc-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Application Essay Best Practices</span>
                </div>
                <ul className="list-disc pl-4 space-y-1 text-[11px] text-zinc-400">
                  <li>Directly mention 2-3 specific faculty members whose research matches your goals.</li>
                  <li>Address the specific program curriculum structure and capstone requirements.</li>
                  <li>Keep within the designated word / character count limits specified in the portal.</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 3: FINANCIALS & AID */}
          {activeTab === 'financials' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* App Fee Paid Toggle */}
                <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-zinc-200">
                      Application Processing Fee
                    </div>
                    <div className="text-xs font-mono text-zinc-400 mt-0.5">
                      {formatCurrency(application.financials.appFee, application.financials.currency)}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onUpdateApplication({
                        ...application,
                        financials: {
                          ...application.financials,
                          appFeePaid: !application.financials.appFeePaid,
                        },
                      });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      application.financials.appFeePaid
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                        : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {application.financials.appFeePaid ? 'Paid ✓' : 'Mark as Paid'}
                  </button>
                </div>

                {/* Financial Aid Status */}
                <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
                  <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                    Financial Aid / Fellowship Status
                  </label>
                  <select
                    value={application.financials.financialAidStatus || 'not_applying'}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...application,
                        financials: {
                          ...application.financials,
                          financialAidStatus: e.target.value as any,
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-zinc-850 border border-zinc-750 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500"
                  >
                    <option value="not_applying">Not Applying</option>
                    <option value="in_progress">In Progress / CSS Profile</option>
                    <option value="submitted">FAFSA / CSS Submitted</option>
                    <option value="awarded">Fellowship / Aid Awarded</option>
                    <option value="denied">Aid Denied</option>
                  </select>
                </div>

                {/* Estimated Tuition */}
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Annual Tuition ({application.financials.currency})
                  </label>
                  <input
                    type="number"
                    value={application.financials.tuitionPerYear || ''}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...application,
                        financials: {
                          ...application.financials,
                          tuitionPerYear: Number(e.target.value),
                        },
                      })
                    }
                    placeholder="e.g. 58000"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 font-mono focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                {/* Scholarship Awarded */}
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Scholarships / Grants Secured ({application.financials.currency})
                  </label>
                  <input
                    type="number"
                    value={application.financials.scholarshipAwarded || ''}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...application,
                        financials: {
                          ...application.financials,
                          scholarshipAwarded: Number(e.target.value),
                        },
                      })
                    }
                    placeholder="e.g. 20000"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 font-mono focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: INTERVIEWS & DECISION RELEASE */}
          {activeTab === 'interview' && (
            <div className="space-y-4">
              
              {/* Decision Status Selector */}
              <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
                <label className="block text-xs font-semibold text-zinc-200 mb-2">
                  Admissions Decision Outcome
                </label>
                <div className="flex items-center flex-wrap gap-2">
                  {[
                    { id: 'pending', label: 'Pending / Awaiting Review' },
                    { id: 'accepted', label: 'Accepted / Admitted 🎉' },
                    { id: 'waitlisted', label: 'Waitlisted' },
                    { id: 'deferred', label: 'Deferred to Next Round' },
                    { id: 'rejected', label: 'Rejected' },
                  ].map((dec) => (
                    <button
                      key={dec.id}
                      type="button"
                      onClick={() =>
                        onUpdateApplication({
                          ...application,
                          decision: dec.id as DecisionStatus,
                          stage: dec.id !== 'pending' ? 'decided' : application.stage,
                        })
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        application.decision === dec.id
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-zinc-850 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {dec.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interview Logistics */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Interview Scheduled Date & Time
                  </label>
                  <input
                    type="text"
                    value={application.interviewDate || ''}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...application,
                        interviewDate: e.target.value,
                      })
                    }
                    placeholder="e.g. 2026-09-12 14:00 CET (Zoom with Prof. Smith)"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Interview Preparation & Debrief Notes
                  </label>
                  <textarea
                    rows={4}
                    value={application.interviewNotes || ''}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...application,
                        interviewNotes: e.target.value,
                      })
                    }
                    placeholder="Key questions asked, research presentation topics, follow-up thank you notes sent..."
                    className="w-full p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SCHOOL & PORTAL DETAILS */}
          {activeTab === 'portal' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Application ID / Student ID
                  </label>
                  <input
                    type="text"
                    value={application.applicationId || ''}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...application,
                        applicationId: e.target.value,
                      })
                    }
                    placeholder="e.g. STAN-2026-9921"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 font-mono focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Application Portal URL
                  </label>
                  <input
                    type="url"
                    value={application.portalUrl || ''}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...application,
                        portalUrl: e.target.value,
                      })
                    }
                    placeholder="https://portal.university.edu"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Campus Location
                  </label>
                  <input
                    type="text"
                    value={application.campus || ''}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...application,
                        campus: e.target.value,
                      })
                    }
                    placeholder="e.g. Cambridge, MA"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={application.country || ''}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...application,
                        country: e.target.value,
                      })
                    }
                    placeholder="e.g. United States"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-zinc-800 bg-[#0e0e11] flex items-center justify-between">
          <button
            onClick={() => {
              if (window.confirm(`Delete application for ${application.universityName}?`)) {
                onDeleteApplication(application.id);
                onClose();
              }
            }}
            className="px-3 py-1.5 rounded-lg text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Application</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-lg text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
