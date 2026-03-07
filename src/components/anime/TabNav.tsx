'use client';

import { cn } from '@/lib/utils';

export type TabId =
  | 'trending'
  | 'top100'
  | 'popular_season'
  | 'upcoming'
  | 'all_time_popular'
  | 'streaming';

const TABS: { id: TabId; label: string }[] = [
  { id: 'trending', label: 'Trending Now' },
  { id: 'top100', label: 'Top 100' },
  { id: 'popular_season', label: 'Popular This Season' },
  { id: 'upcoming', label: 'Upcoming Next Season' },
  { id: 'all_time_popular', label: 'All Time Popular' },
  { id: 'streaming', label: 'Currently Streaming' },
];

interface TabNavProps {
  active: TabId;
  onChange: (tab: TabId) => void;
}

export default function TabNav({ active, onChange }: TabNavProps) {
  return (
    <div className="flex gap-1 overflow-x-auto scrollbar-hide mb-6 border-b border-gray-800 pb-1">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'whitespace-nowrap px-4 py-2 text-sm font-medium rounded-t-lg transition-colors shrink-0',
            active === tab.id
              ? 'text-white border-b-2 border-purple-500 -mb-px'
              : 'text-gray-400 hover:text-gray-200'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
