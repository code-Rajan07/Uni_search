import React from 'react';
import {
  ExternalLink,
  Trash2,
  Calendar,
  CheckCircle2,
  Paperclip,
  Clock,
  ArrowUpDown,
} from 'lucide-react';
import { Application, ApplicationStage } from '../types';
import {
  formatDate,
  formatCurrency,
  calculateDaysRemaining,
  getTierBadgeStyle,
  getDecisionBadgeStyle,
} from '../utils/helpers';

interface TableViewProps {
  applications: Application[];
  onSelectApplication: (app: Application) => void;
  onMoveStage: (appId: string, stage: ApplicationStage) => void;
  onDeleteApplication: (appId: string) => void;
}

export const TableView: React.FC<TableViewProps> = ({
  applications,
  onSelectApplication,
  onMoveStage,
  onDeleteApplication,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
      <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 bg-[#0e0e11] text-zinc-400 font-medium">
                <th className="py-3 px-4">University & Program</th>
                <th className="py-3 px-3">Stage</th>
                <th className="py-3 px-3">Tier</th>
                <th className="py-3 px-3">Degree</th>
                <th className="py-3 px-3">Deadline</th>
                <th className="py-3 px-3">Requirements</th>
                <th className="py-3 px-3">App Fee</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500">
                    No applications match the current filter criteria.
                  </td>
                </tr>
              ) : (
                applications.map((app) => {
                  const deadlineInfo = calculateDaysRemaining(app.deadlineDate);
                  const tierStyle = getTierBadgeStyle(app.tier);
                  const decisionStyle = getDecisionBadgeStyle(app.decision);
                  const completedReqs = app.requirements.filter((r) => r.completed).length;
                  const totalReqs = app.requirements.length;
                  const percentage = totalReqs > 0 ? Math.round((completedReqs / totalReqs) * 100) : 100;
                  const filesCount = app.requirements.filter((r) => r.attachment).length;

                  return (
                    <tr
                      key={app.id}
                      onClick={() => onSelectApplication(app)}
                      className="hover:bg-zinc-850/60 transition-colors cursor-pointer group"
                    >
                      {/* University & Program */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-[10px] shrink-0 border border-white/10"
                            style={{
                              backgroundColor: `${app.logoBadgeColor}25`,
                              color: app.logoBadgeColor,
                              borderColor: `${app.logoBadgeColor}40`,
                            }}
                          >
                            {app.logoBadgeText}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-zinc-100 group-hover:text-indigo-300 transition-colors truncate max-w-xs">
                              {app.universityName}
                            </div>
                            <div className="text-zinc-400 text-[11px] truncate max-w-xs">
                              {app.programName}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Stage Selector */}
                      <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={app.stage}
                          onChange={(e) => onMoveStage(app.id, e.target.value as ApplicationStage)}
                          className="bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1 text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500 cursor-pointer capitalize font-medium"
                        >
                          <option value="wishlist">Wishlist</option>
                          <option value="drafting">Drafting</option>
                          <option value="submitted">Submitted</option>
                          <option value="interview">Interview</option>
                          <option value="decided">Decided</option>
                        </select>
                      </td>

                      {/* Tier Badge */}
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-medium border ${tierStyle.bg} ${tierStyle.text} ${tierStyle.border}`}
                        >
                          {tierStyle.label}
                        </span>
                      </td>

                      {/* Degree Level */}
                      <td className="py-3 px-3">
                        <span className="text-zinc-300">{app.degree}</span>
                        <div className="text-[10px] text-zinc-500">{app.round}</div>
                      </td>

                      {/* Deadline Countdown */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-zinc-300 font-mono text-[11px]">
                            {formatDate(app.deadlineDate)}
                          </span>
                        </div>
                        <span
                          className={`inline-block font-mono text-[10px] px-1.5 py-0.2 rounded font-medium mt-0.5 ${
                            deadlineInfo.urgency === 'critical'
                              ? 'bg-rose-950/80 text-rose-300 border border-rose-800/40'
                              : deadlineInfo.urgency === 'warning'
                              ? 'bg-amber-950/80 text-amber-300 border border-amber-800/40'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {deadlineInfo.text}
                        </span>
                      </td>

                      {/* Checklist Progress */}
                      <td className="py-3 px-3 min-w-[140px]">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-mono text-zinc-300">
                            {completedReqs}/{totalReqs}
                          </span>
                          <span className="text-zinc-500 font-mono text-[10px]">
                            {percentage}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              percentage === 100
                                ? 'bg-emerald-500'
                                : percentage > 50
                                ? 'bg-indigo-500'
                                : 'bg-zinc-600'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </td>

                      {/* App Fee Status */}
                      <td className="py-3 px-3">
                        <div className="font-mono text-zinc-200">
                          {formatCurrency(app.financials.appFee, app.financials.currency)}
                        </div>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                            app.financials.appFeePaid
                              ? 'text-emerald-400 bg-emerald-950/50'
                              : 'text-zinc-500 bg-zinc-800'
                          }`}
                        >
                          {app.financials.appFeePaid ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>

                      {/* Action Buttons */}
                      <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {app.portalUrl && (
                            <a
                              href={app.portalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
                              title="Open Portal"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            onClick={() => onDeleteApplication(app.id)}
                            className="p-1.5 rounded-md text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
