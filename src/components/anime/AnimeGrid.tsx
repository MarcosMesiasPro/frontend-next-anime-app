'use client';

import AnimeCard from './AnimeCard';
import type { Anime } from '@/types';

interface AnimeGridProps {
  animes: Anime[];
  loading?: boolean;
}

function SkeletonCard() {
  return (
    <div className="bg-gray-900 rounded-lg overflow-hidden animate-pulse">
      <div className="aspect-[3/4] bg-gray-800" />
      <div className="p-2 space-y-1">
        <div className="h-3 bg-gray-800 rounded w-3/4" />
        <div className="h-3 bg-gray-800 rounded w-1/2" />
      </div>
    </div>
  );
}

export default function AnimeGrid({ animes, loading }: AnimeGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {loading
        ? Array.from({ length: 18 }).map((_, i) => <SkeletonCard key={i} />)
        : animes.map((anime) => <AnimeCard key={anime.id} anime={anime} />)}
    </div>
  );
}
