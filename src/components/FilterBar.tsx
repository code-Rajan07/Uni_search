import React from 'react';
import { Search, X, SlidersHorizontal, ArrowUpDown, Filter } from 'lucide-react';
import { Tier, DegreeLevel, Application } from '../types';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedTier: Tier | 'all';
  onTierChange: (tier: Tier | 'all') => void;
  selectedDegree: DegreeLevel | 'all';
  onDegreeChange: (deg: DegreeLevel | 'all') => void;
  selectedCountry: string;
  onCountryChange: (country: string) => void;
  sortBy: 'deadline' | 'name' | 'rank' | 'completion';
  onSortByChange: (sort: 'deadline' | 'name' | 'rank' | 'completion') => void;
  applications: Application[];
  availableCountries: string[];
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedTier,
  onTierChange,
  selectedDegree,
  onDegreeChange,
  selectedCountry,
  onCountryChange,
  sortBy,
  onSortByChange,
  applications,
  availableCountries,
}) => {
  // Counts by tier
  const reachCount = applications.filter((a) => a.tier === 'reach').length;
  const targetCount = applications.filter((a) => a.tier === 'target').length;
  const safetyCount = applications.filter((a) => a.tier === 'safety').length;

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedTier !== 'all' ||
    selectedDegree !== 'all' ||
    selectedCountry !== 'all';

  const handleClearFilters = () => {
    onSearchChange('');
    onTierChange('all');
    onDegreeChange('all');
    onCountryChange('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-[#111114] border border-zinc-800/80 rounded-xl p-3 shadow-xs">
        
        {/* Search Field */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="app-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search universities, programs, countries, notes..."
            className="w-full pl-9 pr-8 py-1.5 bg-zinc-900/80 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-hidden focus:border-indigo-500/80 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="flex items-center flex-wrap gap-2">
          
          {/* Tier Segmented Tabs */}
          <div className="flex items-center p-0.5 bg-zinc-900/90 border border-zinc-800 rounded-lg text-xs">
            <button
              id="filter-tier-all"
              onClick={() => onTierChange('all')}
              className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
                selectedTier === 'all'
                  ? 'bg-zinc-800 text-zinc-100 font-medium'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              All ({applications.length})
            </button>

            <button
              id="filter-tier-reach"
              onClick={() => onTierChange('reach')}
              className={`px-2.5 py-1 rounded-md text-xs transition-colors flex items-center gap-1.5 ${
                selectedTier === 'reach'
                  ? 'bg-rose-950/80 text-rose-300 font-medium border border-rose-800/40'
                  : 'text-zinc-400 hover:text-rose-300'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
              Reach ({reachCount})
            </button>

            <button
              id="filter-tier-target"
              onClick={() => onTierChange('target')}
              className={`px-2.5 py-1 rounded-md text-xs transition-colors flex items-center gap-1.5 ${
                selectedTier === 'target'
                  ? 'bg-sky-950/80 text-sky-300 font-medium border border-sky-800/40'
                  : 'text-zinc-400 hover:text-sky-300'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
              Target ({targetCount})
            </button>

            <button
              id="filter-tier-safety"
              onClick={() => onTierChange('safety')}
              className={`px-2.5 py-1 rounded-md text-xs transition-colors flex items-center gap-1.5 ${
                selectedTier === 'safety'
                  ? 'bg-emerald-950/80 text-emerald-300 font-medium border border-emerald-800/40'
                  : 'text-zinc-400 hover:text-emerald-300'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Safety ({safetyCount})
            </button>
          </div>

          {/* Degree Filter Dropdown */}
          <div className="relative">
            <select
              id="filter-degree-select"
              value={selectedDegree}
              onChange={(e) => onDegreeChange(e.target.value as any)}
              className="px-2.5 py-1.5 bg-zinc-900/90 border border-zinc-800 rounded-lg text-xs text-zinc-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer appearance-none pr-7"
            >
              <option value="all">All Degrees</option>
              <option value="Master's">Master's</option>
              <option value="Ph.D.">Ph.D.</option>
              <option value="Bachelor's">Bachelor's</option>
              <option value="MBA">MBA</option>
            </select>
            <Filter className="w-3 h-3 text-zinc-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Country Filter Dropdown */}
          {availableCountries.length > 1 && (
            <div className="relative">
              <select
                id="filter-country-select"
                value={selectedCountry}
                onChange={(e) => onCountryChange(e.target.value)}
                className="px-2.5 py-1.5 bg-zinc-900/90 border border-zinc-800 rounded-lg text-xs text-zinc-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer appearance-none pr-7"
              >
                <option value="all">All Countries</option>
                {availableCountries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <SlidersHorizontal className="w-3 h-3 text-zinc-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          )}

          {/* Sort By Dropdown */}
          <div className="relative">
            <select
              id="sort-by-select"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as any)}
              className="px-2.5 py-1.5 bg-zinc-900/90 border border-zinc-800 rounded-lg text-xs text-zinc-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer appearance-none pr-7"
            >
              <option value="deadline">Sort by: Deadline</option>
              <option value="name">Sort by: University Name</option>
              <option value="rank">Sort by: Global Rank</option>
              <option value="completion">Sort by: Requirements %</option>
            </select>
            <ArrowUpDown className="w-3 h-3 text-zinc-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="px-2.5 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
