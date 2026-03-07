'use client';

import { useState } from 'react';
import { Filter, X, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AnimeFilters } from '@/types';

interface FiltersProps {
  filters: AnimeFilters;
  onChange: (filters: AnimeFilters) => void;
}

const GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Ecchi', 'Fantasy',
  'Horror', 'Mecha', 'Music', 'Mystery', 'Psychological', 'Romance',
  'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller',
];

const YEARS = Array.from({ length: 40 }, (_, i) => new Date().getFullYear() - i);

const SEASONS = [
  { value: 'WINTER', label: 'Winter' },
  { value: 'SPRING', label: 'Spring' },
  { value: 'SUMMER', label: 'Summer' },
  { value: 'FALL', label: 'Fall' },
];

const FORMATS = [
  { value: 'TV', label: 'TV' },
  { value: 'TV_SHORT', label: 'TV Short' },
  { value: 'MOVIE', label: 'Movie' },
  { value: 'OVA', label: 'OVA' },
  { value: 'ONA', label: 'ONA' },
  { value: 'SPECIAL', label: 'Special' },
];

const STATUSES = [
  { value: 'FINISHED', label: 'Finished' },
  { value: 'RELEASING', label: 'Releasing' },
  { value: 'NOT_YET_RELEASED', label: 'Not Yet Released' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'HIATUS', label: 'Hiatus' },
];

const SOURCES = [
  { value: 'MANGA', label: 'Manga' },
  { value: 'LIGHT_NOVEL', label: 'Light Novel' },
  { value: 'VISUAL_NOVEL', label: 'Visual Novel' },
  { value: 'VIDEO_GAME', label: 'Video Game' },
  { value: 'ORIGINAL', label: 'Original' },
  { value: 'OTHER', label: 'Other' },
];

const COUNTRIES = [
  { value: 'JP', label: 'Japan' },
  { value: 'CN', label: 'China' },
  { value: 'KR', label: 'Korea' },
  { value: 'TW', label: 'Taiwan' },
];

const SORTS = [
  { value: 'TRENDING_DESC', label: 'Trending' },
  { value: 'POPULARITY_DESC', label: 'Most Popular' },
  { value: 'SCORE_DESC', label: 'Highest Rated' },
  { value: 'UPDATED_AT_DESC', label: 'Recently Updated' },
  { value: 'START_DATE_DESC', label: 'Newest' },
  { value: 'TITLE_ROMAJI', label: 'Title (A-Z)' },
  { value: 'EPISODES_DESC', label: 'Most Episodes' },
];

function SelectFilter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string | undefined;
  options: { value: string; label: string }[];
  onChange: (val: string | undefined) => void;
}) {
  return (
    <div className="relative">
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value || undefined)}
        className={cn(
          'appearance-none w-full bg-gray-800 border rounded-lg px-3 py-2 text-sm pr-8 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors cursor-pointer',
          value ? 'border-purple-500 text-white' : 'border-gray-700 text-gray-400'
        )}
      >
        <option value="">{label}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
    </div>
  );
}

export default function AnimeFiltersPanel({ filters, onChange }: FiltersProps) {
  const [expanded, setExpanded] = useState(false);

  const activeCount = Object.values(filters).filter(
    (v) => v !== undefined && v !== ''
  ).length;

  const clearAll = () => onChange({});

  return (
    <div className="mb-6">
      {/* Toggle Row */}
      <div className="flex items-center gap-3 mb-3">
        <button
          onClick={() => setExpanded(!expanded)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors',
            expanded
              ? 'bg-purple-600 border-purple-500 text-white'
              : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600'
          )}
        >
          <Filter className="w-4 h-4" />
          Filters
          {activeCount > 0 && (
            <span className="bg-purple-400 text-purple-900 text-xs px-1.5 py-0.5 rounded-full font-bold">
              {activeCount}
            </span>
          )}
        </button>
        {activeCount > 0 && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-sm text-gray-400 hover:text-red-400 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Clear all
          </button>
        )}
      </div>

      {/* Filter Grid */}
      {expanded && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 p-4 bg-gray-900 rounded-xl border border-gray-800">
          {/* Genre */}
          <SelectFilter
            label="Genre"
            value={filters.genre}
            options={GENRES.map((g) => ({ value: g, label: g }))}
            onChange={(val) => onChange({ ...filters, genre: val })}
          />
          {/* Year */}
          <SelectFilter
            label="Year"
            value={filters.year?.toString()}
            options={YEARS.map((y) => ({ value: y.toString(), label: y.toString() }))}
            onChange={(val) => onChange({ ...filters, year: val ? Number(val) : undefined })}
          />
          {/* Season */}
          <SelectFilter
            label="Season"
            value={filters.season}
            options={SEASONS}
            onChange={(val) => onChange({ ...filters, season: val as AnimeFilters['season'] })}
          />
          {/* Format */}
          <SelectFilter
            label="Format"
            value={filters.format}
            options={FORMATS}
            onChange={(val) => onChange({ ...filters, format: val })}
          />
          {/* Status */}
          <SelectFilter
            label="Status"
            value={filters.status}
            options={STATUSES}
            onChange={(val) => onChange({ ...filters, status: val })}
          />
          {/* Source */}
          <SelectFilter
            label="Source"
            value={filters.source}
            options={SOURCES}
            onChange={(val) => onChange({ ...filters, source: val })}
          />
          {/* Country */}
          <SelectFilter
            label="Country"
            value={filters.countryOfOrigin}
            options={COUNTRIES}
            onChange={(val) => onChange({ ...filters, countryOfOrigin: val })}
          />
          {/* Sort */}
          <SelectFilter
            label="Sort By"
            value={filters.sort?.[0]}
            options={SORTS}
            onChange={(val) => onChange({ ...filters, sort: val ? [val] : undefined })}
          />
        </div>
      )}
    </div>
  );
}
