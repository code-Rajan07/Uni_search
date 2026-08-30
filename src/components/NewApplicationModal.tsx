import React, { useState } from 'react';
import {
  X,
  Plus,
  Building,
  GraduationCap,
  Calendar,
  DollarSign,
  FileCheck,
  Sparkles,
  Search,
  Check,
} from 'lucide-react';
import {
  Application,
  ApplicationStage,
  DegreeLevel,
  RoundType,
  TermIntake,
  Tier,
  RequirementItem,
} from '../types';
import { PRESET_UNIVERSITIES } from '../data/seedData';
import { generateId } from '../utils/helpers';

interface NewApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddApplication: (app: Application) => void;
  onOpenSearchExplorer?: () => void;
  defaultStage?: ApplicationStage;
}

export const NewApplicationModal: React.FC<NewApplicationModalProps> = ({
  isOpen,
  onClose,
  onAddApplication,
  onOpenSearchExplorer,
  defaultStage = 'wishlist',
}) => {
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [presetSearch, setPresetSearch] = useState('');

  // Form states
  const [universityName, setUniversityName] = useState('');
  const [campus, setCampus] = useState('');
  const [country, setCountry] = useState('United States');
  const [logoBadgeText, setLogoBadgeText] = useState('UNI');
  const [logoBadgeColor, setLogoBadgeColor] = useState('#6366f1');
  const [programName, setProgramName] = useState('');
  const [degree, setDegree] = useState<DegreeLevel>("Master's");
  const [intake, setIntake] = useState<TermIntake>('Fall 2026');
  const [round, setRound] = useState<RoundType>('Regular Decision');
  const [deadlineDate, setDeadlineDate] = useState('2026-12-15');
  const [stage, setStage] = useState<ApplicationStage>(defaultStage);
  const [tier, setTier] = useState<Tier>('target');
  const [ranking, setRanking] = useState<number | undefined>(10);
  const [portalUrl, setPortalUrl] = useState('');
  const [appFee, setAppFee] = useState(100);
  const [currency, setCurrency] = useState('USD');
  const [notes, setNotes] = useState('');

  // Standard checklist toggles
  const [includeTranscript, setIncludeTranscript] = useState(true);
  const [includeSOP, setIncludeSOP] = useState(true);
  const [includeLOR, setIncludeLOR] = useState(true);
  const [includeScores, setIncludeScores] = useState(true);
  const [includeResume, setIncludeResume] = useState(true);

  if (!isOpen) return null;

  // Handle choosing a preset university
  const handleSelectPreset = (preset: (typeof PRESET_UNIVERSITIES)[0]) => {
    setSelectedPreset(preset.name);
    setUniversityName(preset.name);
    setLogoBadgeText(preset.short);
    setCountry(preset.country);
    setRanking(preset.ranking);
    setAppFee(preset.appFee);
    setPortalUrl(preset.portalUrl);

    // Pick badge color
    const colorMap: Record<string, string> = {
      rose: '#f43f5e',
      red: '#ef4444',
      sky: '#0284c7',
      cyan: '#06b6d4',
      blue: '#3b82f6',
      amber: '#f59e0b',
      orange: '#f97316',
      indigo: '#6366f1',
    };
    setLogoBadgeColor(colorMap[preset.badgeColor] || '#6366f1');

    if (preset.defaultPrograms && preset.defaultPrograms.length > 0) {
      setProgramName(preset.defaultPrograms[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!universityName.trim() || !programName.trim()) return;

    // Generate requirement checklist based on user selections
    const requirements: RequirementItem[] = [];

    if (includeTranscript) {
      requirements.push({
        id: generateId('req'),
        title: 'Official Academic Transcripts (Undergraduate)',
        category: 'transcript',
        completed: false,
      });
    }

    if (includeSOP) {
      requirements.push({
        id: generateId('req'),
        title: `Statement of Purpose / Personal Statement (${programName})`,
        category: 'essay',
        completed: false,
        dueDate: deadlineDate,
      });
    }

    if (includeLOR) {
      requirements.push({
        id: generateId('req'),
        title: '3 Letters of Recommendation (Faculty / Industry)',
        category: 'lor',
        completed: false,
        refereeStatus: 'requested',
      });
    }

    if (includeScores) {
      requirements.push({
        id: generateId('req'),
        title: 'Standardized Test Scores (GRE / TOEFL / IELTS)',
        category: 'scores',
        completed: false,
      });
    }

    if (includeResume) {
      requirements.push({
        id: generateId('req'),
        title: 'Updated Academic Curriculum Vitae (CV)',
        category: 'portfolio',
        completed: false,
      });
    }

    const newApp: Application = {
      id: generateId('app'),
      universityName: universityName.trim(),
      campus: campus.trim() || undefined,
      country: country.trim() || 'United States',
      logoBadgeText: (logoBadgeText.trim() || universityName.substring(0, 3)).toUpperCase(),
      logoBadgeColor: logoBadgeColor || '#6366f1',
      programName: programName.trim(),
      degree: degree,
      intake: intake,
      round: round,
      deadlineDate: deadlineDate,
      stage: stage,
      tier: tier,
      ranking: ranking,
      portalUrl: portalUrl.trim() || undefined,
      requirements: requirements,
      financials: {
        appFee: Number(appFee) || 0,
        appFeePaid: false,
        currency: currency,
        financialAidStatus: 'in_progress',
      },
      notes: notes.trim(),
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      orderIndex: 0,
    };

    onAddApplication(newApp);
    onClose();
  };

  const filteredPresets = PRESET_UNIVERSITIES.filter(
    (p) =>
      p.name.toLowerCase().includes(presetSearch.toLowerCase()) ||
      p.short.toLowerCase().includes(presetSearch.toLowerCase()) ||
      p.country.toLowerCase().includes(presetSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-[#111114] border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 sm:px-6 border-b border-zinc-800 flex items-center justify-between bg-[#0e0e11]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-950/80 border border-indigo-800/60 flex items-center justify-center text-indigo-400">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">Add University Application</h2>
              <p className="text-xs text-zinc-400">
                Track a new target institution, deadlines, and requirements
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          
          {/* Global Explorer Banner */}
          {onOpenSearchExplorer && (
            <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-950/70 to-purple-950/40 border border-indigo-700/50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-indigo-200">
                    Looking for live university details & requirements?
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    Search acceptance rates, programs, scholarships, and checklist requirements
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSearchExplorer();
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shrink-0 flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
              >
                <span>Open Explorer</span>
                <Sparkles className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Quick Preset Selector */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Quick Autofill from Top Universities
            </label>
            
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={presetSearch}
                onChange={(e) => setPresetSearch(e.target.value)}
                placeholder="Search global top universities (MIT, Stanford, Oxford, Cambridge, ETH...)"
                className="w-full pl-8 pr-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-hidden focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none">
              {filteredPresets.slice(0, 7).map((p) => {
                const isSelected = selectedPreset === p.name;
                return (
                  <button
                    type="button"
                    key={p.name}
                    onClick={() => handleSelectPreset(p)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                    }`}
                  >
                    <span>{p.short}</span>
                    {isSelected && <Check className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* University Name */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                University Name *
              </label>
              <input
                type="text"
                required
                value={universityName}
                onChange={(e) => {
                  setUniversityName(e.target.value);
                  if (!logoBadgeText || logoBadgeText === 'UNI') {
                    setLogoBadgeText(e.target.value.substring(0, 4).toUpperCase());
                  }
                }}
                placeholder="e.g. Stanford University"
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-hidden focus:border-indigo-500"
              />
            </div>

            {/* Program / Major */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Program / Degree Major *
              </label>
              <input
                type="text"
                required
                value={programName}
                onChange={(e) => setProgramName(e.target.value)}
                placeholder="e.g. M.S. in Computer Science (Artificial Intelligence)"
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-hidden focus:border-indigo-500"
              />
            </div>

            {/* Degree Level */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Degree Level</label>
              <select
                value={degree}
                onChange={(e) => setDegree(e.target.value as DegreeLevel)}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500"
              >
                <option value="Master's">Master's</option>
                <option value="Ph.D.">Ph.D.</option>
                <option value="Bachelor's">Bachelor's</option>
                <option value="MBA">MBA</option>
                <option value="Postdoc">Postdoc</option>
              </select>
            </div>

            {/* Target Tier */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Admissions Tier
              </label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as Tier)}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500"
              >
                <option value="reach">Reach (Ambitious / Low Acceptance)</option>
                <option value="target">Target (Solid Fit / Competitive)</option>
                <option value="safety">Safety (High Probability / Reliable)</option>
              </select>
            </div>

            {/* Intake Term */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Intake Term</label>
              <select
                value={intake}
                onChange={(e) => setIntake(e.target.value as TermIntake)}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500"
              >
                <option value="Fall 2026">Fall 2026</option>
                <option value="Spring 2027">Spring 2027</option>
                <option value="Fall 2027">Fall 2027</option>
                <option value="Winter 2027">Winter 2027</option>
              </select>
            </div>

            {/* Round */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Application Round
              </label>
              <select
                value={round}
                onChange={(e) => setRound(e.target.value as RoundType)}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500"
              >
                <option value="Regular Decision">Regular Decision</option>
                <option value="Early Action">Early Action</option>
                <option value="Early Decision I">Early Decision I</option>
                <option value="Early Decision II">Early Decision II</option>
                <option value="Rolling">Rolling</option>
                <option value="Priority">Priority</option>
              </select>
            </div>

            {/* Deadline Date */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Deadline Date *
              </label>
              <input
                type="date"
                required
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-hidden focus:border-indigo-500 font-mono"
              />
            </div>

            {/* Initial Stage */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Initial Pipeline Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as ApplicationStage)}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500 capitalize"
              >
                <option value="wishlist">Wishlist & Shortlist</option>
                <option value="drafting">Drafting & Docs</option>
                <option value="submitted">Submitted / In Review</option>
                <option value="interview">Interview & Tests</option>
                <option value="decided">Decisions & Offers</option>
              </select>
            </div>

            {/* Application Fee */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Application Fee ($)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  value={appFee}
                  onChange={(e) => setAppFee(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 focus:outline-hidden focus:border-indigo-500 font-mono"
                />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="px-2 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="CHF">CHF</option>
                  <option value="CAD">CAD</option>
                </select>
              </div>
            </div>

            {/* Portal URL */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Admissions Portal Link (Optional)
              </label>
              <input
                type="url"
                value={portalUrl}
                onChange={(e) => setPortalUrl(e.target.value)}
                placeholder="https://apply.university.edu"
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-hidden focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Preset Requirements Checklist Generator */}
          <div className="pt-2 border-t border-zinc-800">
            <label className="block text-xs font-semibold text-zinc-300 mb-2">
              Generate Standard Requirements Checklist:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
              <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80 cursor-pointer hover:bg-zinc-850">
                <input
                  type="checkbox"
                  checked={includeTranscript}
                  onChange={(e) => setIncludeTranscript(e.target.checked)}
                  className="rounded border-zinc-700 text-indigo-500 focus:ring-0"
                />
                <span>Academic Transcripts</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80 cursor-pointer hover:bg-zinc-850">
                <input
                  type="checkbox"
                  checked={includeSOP}
                  onChange={(e) => setIncludeSOP(e.target.checked)}
                  className="rounded border-zinc-700 text-indigo-500 focus:ring-0"
                />
                <span>Statement of Purpose (SOP)</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80 cursor-pointer hover:bg-zinc-850">
                <input
                  type="checkbox"
                  checked={includeLOR}
                  onChange={(e) => setIncludeLOR(e.target.checked)}
                  className="rounded border-zinc-700 text-indigo-500 focus:ring-0"
                />
                <span>3 Letters of Recommendation</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80 cursor-pointer hover:bg-zinc-850">
                <input
                  type="checkbox"
                  checked={includeScores}
                  onChange={(e) => setIncludeScores(e.target.checked)}
                  className="rounded border-zinc-700 text-indigo-500 focus:ring-0"
                />
                <span>Test Scores (GRE / TOEFL / IELTS)</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80 cursor-pointer hover:bg-zinc-850">
                <input
                  type="checkbox"
                  checked={includeResume}
                  onChange={(e) => setIncludeResume(e.target.checked)}
                  className="rounded border-zinc-700 text-indigo-500 focus:ring-0"
                />
                <span>Academic CV / Resume</span>
              </label>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
            >
              Add Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
