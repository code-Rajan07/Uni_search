import React from 'react';
import {
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Application } from '../types';
import {
  calculateDaysRemaining,
  formatDate,
  getTierBadgeStyle,
  getDecisionBadgeStyle,
} from '../utils/helpers';

interface TimelineViewProps {
  applications: Application[];
  onSelectApplication: (app: Application) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  applications,
  onSelectApplication,
}) => {
  // Sort all applications by deadline date
  const sortedApps = [...applications].sort(
    (a, b) => new Date(a.deadlineDate).getTime() - new Date(b.deadlineDate).getTime()
  );

  // Group by timeframe
  const overdueApps = sortedApps.filter((a) => {
    const diff = calculateDaysRemaining(a.deadlineDate);
    return diff.urgency === 'overdue' && a.stage !== 'decided' && a.stage !== 'submitted';
  });

  const urgentApps = sortedApps.filter((a) => {
    const diff = calculateDaysRemaining(a.deadlineDate);
    return diff.urgency === 'critical' && a.stage !== 'decided';
  });

  const monthApps = sortedApps.filter((a) => {
    const diff = calculateDaysRemaining(a.deadlineDate);
    return diff.urgency === 'warning' && a.stage !== 'decided';
  });

  const futureApps = sortedApps.filter((a) => {
    const diff = calculateDaysRemaining(a.deadlineDate);
    return (diff.urgency === 'normal' || diff.urgency === 'future') && a.stage !== 'decided';
  });

  const submittedOrDecided = sortedApps.filter(
    (a) => a.stage === 'submitted' || a.stage === 'interview' || a.stage === 'decided'
  );

  const renderTimelineSection = (
    title: string,
    apps: Application[],
    badgeColor: string,
    description: string
  ) => {
    if (apps.length === 0) return null;

    return (
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${badgeColor}`}></span>
            <h3 className="text-sm font-semibold text-zinc-200">{title}</h3>
            <span className="font-mono text-xs text-zinc-500">({apps.length})</span>
          </div>
          <span className="text-xs text-zinc-500">{description}</span>
        </div>

        <div className="space-y-3 relative pl-6 border-l border-zinc-800">
          {apps.map((app) => {
            const deadlineInfo = calculateDaysRemaining(app.deadlineDate);
            const tierStyle = getTierBadgeStyle(app.tier);
            const completedReqs = app.requirements.filter((r) => r.completed).length;
            const totalReqs = app.requirements.length;

            return (
              <div
                key={app.id}
                onClick={() => onSelectApplication(app)}
                className="relative bg-[#121216] hover:bg-[#18181d] border border-zinc-800/90 rounded-xl p-4 transition-all cursor-pointer group shadow-xs"
              >
                {/* Connector Dot */}
                <div
                  className="absolute -left-[31px] top-6 w-3 h-3 rounded-full border-2 border-[#09090b]"
                  style={{ backgroundColor: app.logoBadgeColor }}
                />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0 border border-white/10"
                      style={{
                        backgroundColor: `${app.logoBadgeColor}25`,
                        color: app.logoBadgeColor,
                        borderColor: `${app.logoBadgeColor}40`,
                      }}
                    >
                      {app.logoBadgeText}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-semibold text-zinc-100 group-hover:text-indigo-300 transition-colors">
                          {app.universityName}
                        </h4>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-medium border ${tierStyle.bg} ${tierStyle.text} ${tierStyle.border}`}
                        >
                          {tierStyle.label}
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] capitalize bg-zinc-800 text-zinc-300 font-medium">
                          {app.stage}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-400 mt-0.5">
                        {app.programName} • {app.degree} ({app.round})
                      </p>

                      {app.requirements.length > 0 && (
                        <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400" />
                          <span>
                            {completedReqs} of {totalReqs} requirements complete
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Deadline & Action */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-800">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="font-mono text-xs text-zinc-200">
                        {formatDate(app.deadlineDate)}
                      </span>
                    </div>

                    <span
                      className={`font-mono text-xs px-2 py-0.5 rounded font-medium ${
                        deadlineInfo.urgency === 'critical'
                          ? 'bg-rose-950/80 text-rose-300 border border-rose-800/40'
                          : deadlineInfo.urgency === 'warning'
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-800/40'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {deadlineInfo.text}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-12">
      <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span>Application Deadline Timeline</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Chronological schedule of early action, regular decision, and testing deadlines
          </p>
        </div>

        {applications.length === 0 ? (
          <div className="py-12 text-center text-zinc-500 text-xs">
            No applications found to display on timeline.
          </div>
        ) : (
          <>
            {renderTimelineSection(
              'Critical / Imminent (≤ 7 Days)',
              urgentApps,
              'bg-rose-400',
              'Immediate priority'
            )}

            {renderTimelineSection(
              'Approaching This Month (≤ 30 Days)',
              monthApps,
              'bg-amber-400',
              'Prepare essays & recommendations'
            )}

            {renderTimelineSection(
              'Winter / Spring Upcoming Deadlines',
              futureApps,
              'bg-indigo-400',
              'On track'
            )}

            {renderTimelineSection(
              'Submitted & Decision Phase',
              submittedOrDecided,
              'bg-emerald-400',
              'Portals lodged / Decision tracking'
            )}
          </>
        )}
      </div>
    </div>
  );
};
