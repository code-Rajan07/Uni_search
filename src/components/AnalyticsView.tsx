import React from 'react';
import {
  PieChart,
  BarChart2,
  DollarSign,
  TrendingUp,
  Award,
  CheckCircle2,
  AlertCircle,
  Compass,
} from 'lucide-react';
import { Application } from '../types';
import { formatCurrency } from '../utils/helpers';

interface AnalyticsViewProps {
  applications: Application[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ applications }) => {
  const total = applications.length;
  if (total === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-center text-zinc-500">
        No applications available for analytics.
      </div>
    );
  }

  // Tier counts
  const reach = applications.filter((a) => a.tier === 'reach').length;
  const target = applications.filter((a) => a.tier === 'target').length;
  const safety = applications.filter((a) => a.tier === 'safety').length;

  const reachPct = Math.round((reach / total) * 100);
  const targetPct = Math.round((target / total) * 100);
  const safetyPct = Math.round((safety / total) * 100);

  // Stage counts
  const wishlist = applications.filter((a) => a.stage === 'wishlist').length;
  const drafting = applications.filter((a) => a.stage === 'drafting').length;
  const submitted = applications.filter((a) => a.stage === 'submitted').length;
  const interview = applications.filter((a) => a.stage === 'interview').length;
  const decided = applications.filter((a) => a.stage === 'decided').length;
  const admitted = applications.filter(
    (a) => a.stage === 'decided' && a.decision === 'accepted'
  ).length;

  // Financial calculations
  const totalFees = applications.reduce((acc, a) => acc + (a.financials.appFee || 0), 0);
  const feesPaid = applications.reduce(
    (acc, a) => (a.financials.appFeePaid ? acc + (a.financials.appFee || 0) : acc),
    0
  );
  const feesPending = totalFees - feesPaid;

  const scholarshipsAwarded = applications.reduce(
    (acc, a) => acc + (a.financials.scholarshipAwarded || 0),
    0
  );

  // Checklist completion
  let allReqsCount = 0;
  let allDoneCount = 0;
  applications.forEach((a) => {
    allReqsCount += a.requirements.length;
    allDoneCount += a.requirements.filter((r) => r.completed).length;
  });
  const overallChecklistPct =
    allReqsCount > 0 ? Math.round((allDoneCount / allReqsCount) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 space-y-6">
      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111114] border border-zinc-800/80 rounded-xl p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Portfolio Size</span>
            <Compass className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-zinc-100">{total}</div>
          <div className="text-[11px] text-zinc-500 mt-1">
            {admitted > 0 ? `${admitted} Admitted so far!` : 'Across 3 admissions tiers'}
          </div>
        </div>

        <div className="bg-[#111114] border border-zinc-800/80 rounded-xl p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Application Fees</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-zinc-100">
            {formatCurrency(feesPaid, 'USD')}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            {formatCurrency(feesPending, 'USD')} pending / unpaid
          </div>
        </div>

        <div className="bg-[#111114] border border-zinc-800/80 rounded-xl p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Overall Readiness</span>
            <CheckCircle2 className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-zinc-100">{overallChecklistPct}%</div>
          <div className="text-[11px] text-zinc-500 mt-1">
            {allDoneCount} of {allReqsCount} tasks checked
          </div>
        </div>

        <div className="bg-[#111114] border border-zinc-800/80 rounded-xl p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Scholarships Awarded</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {formatCurrency(scholarshipsAwarded, 'USD')}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">Secured institutional aid</div>
        </div>
      </div>

      {/* Grid of Analytical Breakdown Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Tier Strategy Balance Card */}
        <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-indigo-400" />
              <span>Admissions Portfolio Balance</span>
            </h3>
            <span className="text-xs text-zinc-500 font-mono">{total} Schools</span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-rose-400 font-medium flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                  Reach Schools ({reach})
                </span>
                <span className="font-mono text-zinc-300">{reachPct}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${reachPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-sky-400 font-medium flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                  Target Schools ({target})
                </span>
                <span className="font-mono text-zinc-300">{targetPct}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-sky-500 rounded-full" style={{ width: `${targetPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-emerald-400 font-medium flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  Safety Schools ({safety})
                </span>
                <span className="font-mono text-zinc-300">{safetyPct}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${safetyPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 p-3 rounded-xl bg-zinc-900/90 border border-zinc-800/80 text-xs text-zinc-400">
            <p className="font-medium text-zinc-300 mb-1">Advisor Recommendation:</p>
            {safety === 0 ? (
              <p className="text-amber-300/90">
                Consider adding at least 1-2 Safety programs with rolling or high acceptance rates to safeguard your cycle.
              </p>
            ) : reachPct > 60 ? (
              <p className="text-zinc-400">
                Your portfolio is heavily weighted towards Reach schools ({reachPct}%). Ensure ample time for bespoke essays.
              </p>
            ) : (
              <p className="text-emerald-400/90">
                Well balanced distribution between ambitious reach targets and dependable safeties.
              </p>
            )}
          </div>
        </div>

        {/* Funnel Pipeline Progress Card */}
        <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-indigo-400" />
              <span>Pipeline Stage Conversion</span>
            </h3>
            <span className="text-xs text-zinc-500">Flow</span>
          </div>

          <div className="space-y-3">
            {[
              { label: 'Wishlist & Shortlist', count: wishlist, color: 'bg-zinc-500' },
              { label: 'Drafting & Docs', count: drafting, color: 'bg-indigo-500' },
              { label: 'Submitted to Portal', count: submitted, color: 'bg-amber-500' },
              { label: 'Interview Scheduled', count: interview, color: 'bg-purple-500' },
              { label: 'Decision Released', count: decided, color: 'bg-emerald-500' },
            ].map((st, i) => {
              const pct = total > 0 ? Math.round((st.count / total) * 100) : 0;
              return (
                <div key={st.label} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 w-44">
                    <span className="font-mono text-zinc-600 text-[10px] w-4">{i + 1}.</span>
                    <span className="text-zinc-300">{st.label}</span>
                  </div>
                  <div className="flex-1 mx-3 h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div className={`h-full ${st.color} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="font-mono text-zinc-400 text-[11px] w-12 text-right">
                    {st.count} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-5 p-3 rounded-xl bg-zinc-900/90 border border-zinc-800/80 flex items-center justify-between text-xs">
            <span className="text-zinc-400">Lodged Application Rate:</span>
            <span className="font-mono font-semibold text-emerald-400">
              {Math.round(((submitted + interview + decided) / total) * 100)}% Complete
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
