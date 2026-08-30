import React, { useState, useMemo } from 'react';
import {
  Search,
  X,
  Building,
  GraduationCap,
  Calendar,
  DollarSign,
  Award,
  FileCheck,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Percent,
  Compass,
  Briefcase,
  Layers,
  BookOpen,
  ArrowRight,
  Check,
  AlertCircle,
  Clock,
  Globe2,
  Users,
} from 'lucide-react';
import {
  Application,
  ApplicationStage,
  DegreeLevel,
  RoundType,
  TermIntake,
  Tier,
  UniversityProfile,
  UniversityProgramDetail,
  RequirementItem,
} from '../types';
import { COMPREHENSIVE_UNIVERSITY_PROFILES } from '../data/universityDirectory';
import { calculateDaysRemaining, formatCurrency, generateId } from '../utils/helpers';

interface UniversitySearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddApplication: (app: Application) => void;
}

export const UniversitySearchModal: React.FC<UniversitySearchModalProps> = ({
  isOpen,
  onClose,
  onAddApplication,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUniversity, setSelectedUniversity] = useState<UniversityProfile>(
    COMPREHENSIVE_UNIVERSITY_PROFILES[0]
  );
  const [selectedProgram, setSelectedProgram] = useState<UniversityProgramDetail>(
    COMPREHENSIVE_UNIVERSITY_PROFILES[0].programs[0]
  );
  const [selectedDegreeFilter, setSelectedDegreeFilter] = useState<DegreeLevel | 'all'>('all');

  // AI search state
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [customAiProfiles, setCustomAiProfiles] = useState<UniversityProfile[]>([]);

  // Add configuration options
  const [targetIntake, setTargetIntake] = useState<TermIntake>('Fall 2026');
  const [targetRound, setTargetRound] = useState<RoundType>('Regular Decision');
  const [targetStage, setTargetStage] = useState<ApplicationStage>('wishlist');
  const [targetTier, setTargetTier] = useState<Tier>('target');
  const [isAddedSuccess, setIsAddedSuccess] = useState(false);

  // Update selected program when selected university changes
  const handleSelectUniversity = (univ: UniversityProfile) => {
    setSelectedUniversity(univ);
    if (univ.programs && univ.programs.length > 0) {
      setSelectedProgram(univ.programs[0]);
      setTargetRound(univ.programs[0].round || 'Regular Decision');
      setTargetTier(univ.programs[0].recommendedTier || 'target');
    }
  };

  const handleSelectProgram = (prog: UniversityProgramDetail) => {
    setSelectedProgram(prog);
    setTargetRound(prog.round || 'Regular Decision');
    setTargetTier(prog.recommendedTier || 'target');
  };

  // Combine curated + AI fetched universities
  const allProfiles = useMemo(() => {
    const map = new Map<string, UniversityProfile>();
    // custom AI profiles first so they appear prominently
    customAiProfiles.forEach((p) => map.set(p.name.toLowerCase(), p));
    COMPREHENSIVE_UNIVERSITY_PROFILES.forEach((p) => {
      if (!map.has(p.name.toLowerCase())) {
        map.set(p.name.toLowerCase(), p);
      }
    });
    return Array.from(map.values());
  }, [customAiProfiles]);

  // Filtered universities based on search query
  const filteredUniversities = useMemo(() => {
    if (!searchQuery.trim()) return allProfiles;
    const q = searchQuery.toLowerCase().trim();
    return allProfiles.filter((u) => {
      const matchName = u.name.toLowerCase().includes(q);
      const matchShort = u.short.toLowerCase().includes(q);
      const matchCountry = u.country.toLowerCase().includes(q);
      const matchCampus = u.campus.toLowerCase().includes(q);
      const matchProgram = u.programs.some(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q) ||
          p.degree.toLowerCase().includes(q)
      );
      return matchName || matchShort || matchCountry || matchCampus || matchProgram;
    });
  }, [allProfiles, searchQuery]);

  // Filtered programs for selected university
  const filteredPrograms = useMemo(() => {
    if (!selectedUniversity || !selectedUniversity.programs) return [];
    if (selectedDegreeFilter === 'all') return selectedUniversity.programs;
    return selectedUniversity.programs.filter((p) => p.degree === selectedDegreeFilter);
  }, [selectedUniversity, selectedDegreeFilter]);

  // Live AI Search for any university
  const handleAiLookup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsAiSearching(true);
    setAiError(null);

    try {
      const response = await fetch('/api/university/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery.trim() }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || 'Could not fetch university details');
      }

      if (data.profile && data.profile.name) {
        const fetchedProfile: UniversityProfile = data.profile;
        setCustomAiProfiles((prev) => [fetchedProfile, ...prev]);
        setSelectedUniversity(fetchedProfile);
        if (fetchedProfile.programs && fetchedProfile.programs.length > 0) {
          setSelectedProgram(fetchedProfile.programs[0]);
          setTargetRound(fetchedProfile.programs[0].round || 'Regular Decision');
          setTargetTier(fetchedProfile.programs[0].recommendedTier || 'target');
        }
      }
    } catch (err: any) {
      console.warn('AI lookup error:', err);
      // If server error or no key, filter local profiles or inform user
      const matched = allProfiles.find((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
      );
      if (matched) {
        handleSelectUniversity(matched);
      } else {
        setAiError(
          err?.message ||
            'Unable to query live AI database. You can pick from the top global universities catalog below or customize details.'
        );
      }
    } finally {
      setIsAiSearching(false);
    }
  };

  // Add to user application pipeline
  const handleAddToApplications = () => {
    if (!selectedUniversity || !selectedProgram) return;

    // Convert program requirements into application checklist items
    const generatedRequirements: RequirementItem[] = selectedProgram.requirements.map(
      (req, index) => {
        return {
          id: generateId('req'),
          title: req.title,
          category: req.category,
          completed: false,
          notes: req.description + (req.minScoreOrGpa ? ` (Min: ${req.minScoreOrGpa})` : ''),
          dueDate: selectedProgram.deadlineDate,
        };
      }
    );

    // If no requirements were defined, add standard defaults
    if (generatedRequirements.length === 0) {
      generatedRequirements.push(
        {
          id: generateId('req'),
          title: 'Official Transcripts',
          category: 'transcript',
          completed: false,
        },
        {
          id: generateId('req'),
          title: 'Statement of Purpose (SOP)',
          category: 'essay',
          completed: false,
        },
        {
          id: generateId('req'),
          title: 'Letters of Recommendation',
          category: 'lor',
          completed: false,
        }
      );
    }

    const newApplication: Application = {
      id: generateId('app'),
      universityName: selectedUniversity.name,
      campus: selectedUniversity.campus,
      country: selectedUniversity.country,
      logoBadgeText: selectedUniversity.short || selectedUniversity.name.substring(0, 4).toUpperCase(),
      logoBadgeColor: selectedUniversity.badgeColor || '#6366f1',
      programName: selectedProgram.name,
      department: selectedProgram.department,
      degree: selectedProgram.degree,
      intake: targetIntake,
      round: targetRound,
      deadlineDate: selectedProgram.deadlineDate || '2026-12-15',
      stage: targetStage,
      tier: targetTier,
      ranking: selectedUniversity.globalRanking,
      portalUrl: selectedUniversity.portalUrl,
      requirements: generatedRequirements,
      financials: {
        appFee: selectedProgram.appFee || 0,
        appFeePaid: false,
        tuitionPerYear: selectedProgram.tuitionPerYear || 0,
        currency: selectedProgram.currency || 'USD',
        scholarshipApplied:
          selectedProgram.scholarships && selectedProgram.scholarships.length > 0 ? 15000 : 0,
        financialAidStatus: 'in_progress',
      },
      notes: `${selectedProgram.overview}\n\nAcceptance Rate: ${selectedProgram.acceptanceRate}% (${selectedProgram.acceptanceRateLevel})\n\nTop Scholarships: ${selectedProgram.scholarships.map((s) => s.name).join(', ')}`,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      orderIndex: 0,
    };

    onAddApplication(newApplication);
    setIsAddedSuccess(true);
    setTimeout(() => {
      setIsAddedSuccess(false);
      onClose();
    }, 1200);
  };

  if (!isOpen) return null;

  const deadlineInfo = selectedProgram?.deadlineDate
    ? calculateDaysRemaining(selectedProgram.deadlineDate)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md">
      <div className="bg-[#0f0f12] border border-zinc-800/90 rounded-2xl w-full max-w-6xl h-[94vh] flex flex-col shadow-2xl overflow-hidden animate-fade-in">
        
        {/* Top Header Bar */}
        <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between bg-[#0b0b0e]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-950/80 border border-indigo-700/50 flex items-center justify-center text-indigo-400 shadow-inner">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-zinc-100">
                  University Explorer & Program Intelligence
                </h2>
                <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md bg-zinc-800 text-indigo-300 border border-zinc-700">
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  Live AI Database
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Search any university worldwide for acceptance rates, programs, deadlines, fees, scholarships & requirements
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

        {/* Search & AI Query Bar */}
        <div className="p-4 border-b border-zinc-800 bg-[#121216]">
          <form onSubmit={handleAiLookup} className="flex flex-col sm:flex-row items-center gap-2.5">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any university globally (e.g., Stanford, Oxford, ETH Zurich, TU Munich, NUS, Toronto, Berkeley...)"
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-900/90 border border-zinc-700/80 rounded-xl text-xs text-zinc-100 placeholder-zinc-400 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40"
              />
            </div>

            <button
              type="submit"
              disabled={isAiSearching || !searchQuery.trim()}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold text-white flex items-center justify-center gap-2 shadow-sm transition-all whitespace-nowrap"
            >
              {isAiSearching ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Searching AI Intelligence...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Lookup University</span>
                </>
              )}
            </button>
          </form>

          {/* Quick preset university pills */}
          <div className="flex items-center gap-2 overflow-x-auto pt-3 pb-1 scrollbar-none">
            <span className="text-[11px] text-zinc-500 font-mono whitespace-nowrap uppercase tracking-wider">
              Suggested:
            </span>
            {COMPREHENSIVE_UNIVERSITY_PROFILES.map((p) => {
              const isSelected = selectedUniversity?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelectUniversity(p)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs font-medium'
                      : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: p.badgeColor || '#6366f1' }}
                  />
                  <span>{p.short}</span>
                  <span className="text-[10px] text-zinc-400">#{p.globalRanking}</span>
                </button>
              );
            })}
          </div>

          {aiError && (
            <div className="mt-2.5 px-3 py-2 rounded-lg bg-rose-950/40 border border-rose-800/50 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
              <span>{aiError}</span>
            </div>
          )}
        </div>

        {/* 2-Column Main Workspace */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* Left Column: University & Program Navigator */}
          <div className="w-full lg:w-96 border-r border-zinc-800 flex flex-col bg-[#0e0e11] overflow-hidden">
            
            {/* University Profile Card */}
            {selectedUniversity && (
              <div className="p-4 border-b border-zinc-800 bg-zinc-900/40">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold text-white font-mono shadow-md"
                      style={{ backgroundColor: selectedUniversity.badgeColor || '#6366f1' }}
                    >
                      {selectedUniversity.short}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-100 leading-tight">
                        {selectedUniversity.name}
                      </h3>
                      <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
                        <Globe2 className="w-3 h-3 text-zinc-500" />
                        {selectedUniversity.campus || selectedUniversity.country}
                      </p>
                    </div>
                  </div>
                  
                  <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 font-mono text-[11px] font-medium border border-zinc-700 shrink-0">
                    Rank #{selectedUniversity.globalRanking}
                  </span>
                </div>

                {/* Acceptance Rate Badge */}
                <div className="mt-3 p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Percent className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="text-[10px] uppercase font-mono text-zinc-400">
                        Overall Acceptance Rate
                      </div>
                      <div className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5">
                        <span>{selectedUniversity.overallAcceptanceRate}%</span>
                        <span className="text-[10px] text-amber-400 font-normal">
                          ({selectedUniversity.acceptanceRateLabel})
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedUniversity.portalUrl && (
                    <a
                      href={selectedUniversity.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                      title="Open Official Admissions Portal"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Program Degree Filter */}
            <div className="p-3 border-b border-zinc-800 flex items-center gap-1 overflow-x-auto bg-[#0a0a0d] scrollbar-none">
              {(['all', "Master's", 'Ph.D.', "Bachelor's", 'MBA'] as const).map((deg) => (
                <button
                  key={deg}
                  onClick={() => setSelectedDegreeFilter(deg)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                    selectedDegreeFilter === deg
                      ? 'bg-zinc-800 text-zinc-100 border border-zinc-700'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850'
                  }`}
                >
                  {deg === 'all' ? 'All Degrees' : deg}
                </button>
              ))}
            </div>

            {/* Available Programs List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 px-1 mb-1">
                Available Programs ({filteredPrograms.length})
              </div>

              {filteredPrograms.map((prog) => {
                const isSelected = selectedProgram?.id === prog.id;
                return (
                  <div
                    key={prog.id}
                    onClick={() => handleSelectProgram(prog)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-950/40 border-indigo-600/80 shadow-md ring-1 ring-indigo-500/20'
                        : 'bg-zinc-900/60 border-zinc-800/80 hover:bg-zinc-850 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <span className="inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 mb-1">
                          {prog.degree}
                        </span>
                        <h4
                          className={`text-xs font-semibold leading-snug line-clamp-2 ${
                            isSelected ? 'text-indigo-200' : 'text-zinc-200'
                          }`}
                        >
                          {prog.name}
                        </h4>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isSelected ? 'text-indigo-400 translate-x-0.5' : 'text-zinc-600'
                        }`}
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-400 pt-2 border-t border-zinc-800/60">
                      <span className="text-amber-400 font-mono font-medium">
                        {prog.acceptanceRate}% accept
                      </span>
                      <span className="font-mono text-zinc-400 font-medium">
                        Due: {prog.deadlineDate.substring(5)}
                      </span>
                    </div>
                  </div>
                );
              })}

              {filteredPrograms.length === 0 && (
                <div className="p-6 text-center text-xs text-zinc-400">
                  No programs found matching this degree filter.
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Selected Program Deep-Dive & Action Console */}
          <div className="flex-1 flex flex-col bg-[#111114] overflow-hidden">
            {selectedProgram ? (
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                
                {/* Program Header */}
                <div className="pb-4 border-b border-zinc-800">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 font-mono text-xs font-medium">
                      {selectedProgram.degree}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-medium">
                      {selectedProgram.department}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-zinc-850 border border-zinc-750 text-zinc-400 text-xs font-mono">
                      {selectedProgram.duration}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-zinc-100 tracking-tight">
                    {selectedProgram.name}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    {selectedUniversity.name} • {selectedUniversity.campus}
                  </p>
                </div>

                {/* Key Admissions Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {/* Metric 1: Acceptance Rate */}
                  <div className="p-3.5 rounded-xl bg-zinc-900/90 border border-zinc-800">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono text-zinc-400 mb-1">
                      <Percent className="w-3.5 h-3.5 text-amber-400" />
                      <span>Acceptance Rate</span>
                    </div>
                    <div className="text-base font-bold font-mono text-amber-400">
                      {selectedProgram.acceptanceRate}%
                    </div>
                    <div className="text-[10px] text-zinc-400 mt-0.5 truncate">
                      {selectedProgram.acceptanceRateLevel}
                    </div>
                  </div>

                  {/* Metric 2: Application Deadline */}
                  <div className="p-3.5 rounded-xl bg-zinc-900/90 border border-zinc-800">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono text-zinc-400 mb-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Deadline ({selectedProgram.round})</span>
                    </div>
                    <div className="text-base font-bold font-mono text-zinc-100">
                      {selectedProgram.deadlineDate}
                    </div>
                    <div className="text-[10px] text-indigo-300 mt-0.5 font-medium">
                      {deadlineInfo?.text || 'Upcoming Round'}
                    </div>
                  </div>

                  {/* Metric 3: Application Fee */}
                  <div className="p-3.5 rounded-xl bg-zinc-900/90 border border-zinc-800">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono text-zinc-400 mb-1">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Application Fee</span>
                    </div>
                    <div className="text-base font-bold font-mono text-zinc-100">
                      {formatCurrency(selectedProgram.appFee, selectedProgram.currency)}
                    </div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">
                      Est. Tuition: {formatCurrency(selectedProgram.tuitionPerYear, selectedProgram.currency)}/yr
                    </div>
                  </div>

                  {/* Metric 4: Recommended Tier */}
                  <div className="p-3.5 rounded-xl bg-zinc-900/90 border border-zinc-800">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono text-zinc-400 mb-1">
                      <Award className="w-3.5 h-3.5 text-purple-400" />
                      <span>Suggested Tier</span>
                    </div>
                    <div className="text-base font-bold capitalize font-mono text-purple-300">
                      {selectedProgram.recommendedTier}
                    </div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">
                      {selectedProgram.recommendedTier === 'reach'
                        ? 'High competition'
                        : selectedProgram.recommendedTier === 'target'
                        ? 'Competitive match'
                        : 'High admit probability'}
                    </div>
                  </div>
                </div>

                {/* Program Overview */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 font-mono flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                    Program Overview & Highlights
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-900/50 p-3.5 rounded-xl border border-zinc-800/80">
                    {selectedProgram.overview}
                  </p>

                  {selectedProgram.curriculumHighlights && selectedProgram.curriculumHighlights.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {selectedProgram.curriculumHighlights.map((highlight, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 p-2.5 rounded-lg bg-zinc-900/40 border border-zinc-800 text-xs text-zinc-300"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{highlight}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Scholarships & Financial Aid */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 font-mono flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    Scholarships & Financial Aid Available ({selectedProgram.scholarships.length})
                  </h3>

                  <div className="space-y-2">
                    {selectedProgram.scholarships.map((sch, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-amber-950/20 border border-amber-800/40 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-amber-200">{sch.name}</span>
                          <span className="font-mono text-amber-300 font-bold px-2 py-0.5 rounded bg-amber-900/40 border border-amber-700/50">
                            {sch.amount}
                          </span>
                        </div>
                        <p className="text-zinc-400 text-[11px] leading-relaxed">
                          {sch.eligibility}
                        </p>
                        {sch.deadline && (
                          <div className="mt-1 text-[10px] text-amber-400/80 font-mono">
                            Priority Deadline: {sch.deadline}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Admissions Requirements Checklist */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 font-mono flex items-center gap-2">
                    <FileCheck className="w-3.5 h-3.5 text-indigo-400" />
                    Admissions Requirements ({selectedProgram.requirements.length})
                  </h3>

                  <div className="space-y-2">
                    {selectedProgram.requirements.map((req, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 text-xs flex items-start justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-zinc-200">{req.title}</span>
                            <span
                              className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                                req.mandatory
                                  ? 'bg-rose-950/60 text-rose-300 border border-rose-800/40'
                                  : 'bg-zinc-800 text-zinc-400'
                              }`}
                            >
                              {req.mandatory ? 'Required' : 'Optional / Recommended'}
                            </span>
                          </div>
                          <p className="text-zinc-400 text-[11px]">{req.description}</p>
                        </div>

                        {req.minScoreOrGpa && (
                          <span className="shrink-0 font-mono text-[11px] text-indigo-300 bg-indigo-950/50 border border-indigo-800/40 px-2 py-0.5 rounded">
                            {req.minScoreOrGpa}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Career Outcomes & Placements */}
                {selectedProgram.careerOutcomes && (
                  <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
                      <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Career Outcomes & Graduate Placement</span>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {selectedProgram.careerOutcomes}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-center text-zinc-400">
                Select a program on the left to view comprehensive admissions intelligence.
              </div>
            )}

            {/* Bottom Sticky Action Bar: Move Forward & Add to Application List */}
            {selectedProgram && (
              <div className="p-4 border-t border-zinc-800 bg-[#0c0c0f] flex flex-col sm:flex-row items-center justify-between gap-4">
                
                {/* Configuration Dropdowns */}
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  {/* Intake */}
                  <div>
                    <select
                      value={targetIntake}
                      onChange={(e) => setTargetIntake(e.target.value as TermIntake)}
                      className="px-2.5 py-1.5 bg-zinc-900 border border-zinc-700/80 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500"
                    >
                      <option value="Fall 2026">Fall 2026</option>
                      <option value="Spring 2027">Spring 2027</option>
                      <option value="Fall 2027">Fall 2027</option>
                    </select>
                  </div>

                  {/* Round */}
                  <div>
                    <select
                      value={targetRound}
                      onChange={(e) => setTargetRound(e.target.value as RoundType)}
                      className="px-2.5 py-1.5 bg-zinc-900 border border-zinc-700/80 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500"
                    >
                      <option value="Regular Decision">Regular Decision</option>
                      <option value="Early Action">Early Action</option>
                      <option value="Early Decision I">Early Decision I</option>
                      <option value="Rolling">Rolling</option>
                    </select>
                  </div>

                  {/* Stage */}
                  <div>
                    <select
                      value={targetStage}
                      onChange={(e) => setTargetStage(e.target.value as ApplicationStage)}
                      className="px-2.5 py-1.5 bg-zinc-900 border border-zinc-700/80 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500 capitalize"
                    >
                      <option value="wishlist">Stage: Wishlist</option>
                      <option value="drafting">Stage: Drafting</option>
                      <option value="submitted">Stage: Submitted</option>
                    </select>
                  </div>

                  {/* Tier */}
                  <div>
                    <select
                      value={targetTier}
                      onChange={(e) => setTargetTier(e.target.value as Tier)}
                      className="px-2.5 py-1.5 bg-zinc-900 border border-zinc-700/80 rounded-lg text-xs text-zinc-200 focus:outline-hidden focus:border-indigo-500 capitalize"
                    >
                      <option value="reach">Tier: Reach</option>
                      <option value="target">Tier: Target</option>
                      <option value="safety">Tier: Safety</option>
                    </select>
                  </div>
                </div>

                {/* Add to Applications Button */}
                <button
                  id="add-to-my-applications-btn"
                  onClick={handleAddToApplications}
                  disabled={isAddedSuccess}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition-all ${
                    isAddedSuccess
                      ? 'bg-emerald-600 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white'
                  }`}
                >
                  {isAddedSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Added to Application List!</span>
                    </>
                  ) : (
                    <>
                      <span>Add to My Applications</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
