'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Search, X } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import AnimeGrid from '@/components/anime/AnimeGrid';
import AnimeFiltersPanel from '@/components/anime/AnimeFilters';
import TabNav, { type TabId } from '@/components/anime/TabNav';
import { anilistFetch, getCurrentSeason, getNextSeason } from '@/lib/anilist';
import {
  TRENDING_QUERY,
  TOP_100_QUERY,
  POPULAR_SEASON_QUERY,
  UPCOMING_QUERY,
  ALL_TIME_POPULAR_QUERY,
  CURRENTLY_STREAMING_QUERY,
  SEARCH_QUERY,
} from '@/lib/anilist';
import type { Anime, AnimeFilters } from '@/types';
import { useDebounce } from '@/hooks/useDebounce';

interface PageData {
  Page: {
    pageInfo: { hasNextPage: boolean; currentPage: number };
    media: Anime[];
  };
}

const PER_PAGE = 24;

function getQueryForTab(tab: TabId, filters: AnimeFilters, search: string) {
  const { season, year } = getCurrentSeason();
  const next = getNextSeason();

  if (search || Object.keys(filters).some((k) => filters[k as keyof AnimeFilters])) {
    return {
      query: SEARCH_QUERY,
      variables: (page: number) => ({
        page,
        perPage: PER_PAGE,
        search: search || undefined,
        ...filters,
        sort: filters.sort || ['POPULARITY_DESC'],
      }),
    };
  }

  switch (tab) {
    case 'top100':
      return { query: TOP_100_QUERY, variables: (page: number) => ({ page, perPage: PER_PAGE }) };
    case 'popular_season':
      return {
        query: POPULAR_SEASON_QUERY,
        variables: (page: number) => ({ page, perPage: PER_PAGE, season, seasonYear: year }),
      };
    case 'upcoming':
      return {
        query: UPCOMING_QUERY,
        variables: (page: number) => ({ page, perPage: PER_PAGE, season: next.season, seasonYear: next.year }),
      };
    case 'all_time_popular':
      return { query: ALL_TIME_POPULAR_QUERY, variables: (page: number) => ({ page, perPage: PER_PAGE }) };
    case 'streaming':
      return { query: CURRENTLY_STREAMING_QUERY, variables: (page: number) => ({ page, perPage: PER_PAGE }) };
    default:
      return { query: TRENDING_QUERY, variables: (page: number) => ({ page, perPage: PER_PAGE }) };
  }
}

export default function AnimePage() {
  const [activeTab, setActiveTab] = useState<TabId>('trending');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<AnimeFilters>({});
  const debouncedSearch = useDebounce(search, 500);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const { query, variables } = getQueryForTab(activeTab, filters, debouncedSearch);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isFetching,
  } = useInfiniteQuery({
    queryKey: ['anime', activeTab, filters, debouncedSearch],
    queryFn: ({ pageParam }) =>
      anilistFetch<PageData>(query, variables(pageParam as number)),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.Page.pageInfo.hasNextPage ? last.Page.pageInfo.currentPage + 1 : undefined,
  });

  // Infinite scroll observer
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const animes = data?.pages.flatMap((p) => p.Page.media) ?? [];

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    setFilters({});
    setSearch('');
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search anime..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-500"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        {!search && Object.keys(filters).length === 0 && (
          <TabNav active={activeTab} onChange={handleTabChange} />
        )}

        {/* Filters */}
        <AnimeFiltersPanel filters={filters} onChange={setFilters} />

        {/* Results count */}
        {(debouncedSearch || Object.keys(filters).length > 0) && (
          <p className="text-sm text-gray-400 mb-4">
            {isFetching ? 'Searching...' : `${animes.length}+ results`}
          </p>
        )}

        {/* Grid */}
        <AnimeGrid animes={animes} loading={isLoading} />

        {/* Infinite scroll trigger */}
        <div ref={loadMoreRef} className="h-10 mt-8 flex items-center justify-center">
          {isFetchingNextPage && (
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          )}
          {!hasNextPage && animes.length > 0 && (
            <p className="text-gray-500 text-sm">No more results</p>
          )}
        </div>
      </main>
    </div>
  );
}
