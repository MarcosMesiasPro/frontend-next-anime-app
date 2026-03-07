'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart } from 'lucide-react';
import { cn, getAnimeTitle, formatScore } from '@/lib/utils';
import type { Anime } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { favoriteApi } from '@/lib/api';
import toast from 'react-hot-toast';

interface AnimeCardProps {
  anime: Anime;
}

const FORMAT_LABELS: Record<string, string> = {
  TV: 'TV',
  TV_SHORT: 'TV Short',
  MOVIE: 'Movie',
  OVA: 'OVA',
  ONA: 'ONA',
  SPECIAL: 'Special',
};

const STATUS_COLORS: Record<string, string> = {
  RELEASING: 'text-green-400',
  FINISHED: 'text-gray-400',
  NOT_YET_RELEASED: 'text-blue-400',
  CANCELLED: 'text-red-400',
  HIATUS: 'text-yellow-400',
};

export default function AnimeCard({ anime }: AnimeCardProps) {
  const { isAuthenticated, user } = useAuthStore();
  const queryClient = useQueryClient();

  const isFav = user?.favoriteAnimes?.some((f) => f.animeId === anime.id) ?? false;

  const favMutation = useMutation({
    mutationFn: () =>
      isFav
        ? favoriteApi.remove(anime.id)
        : favoriteApi.add({
            animeId: anime.id,
            title: getAnimeTitle(anime.title),
            coverImage: anime.coverImage.large,
            format: anime.format,
            status: anime.status,
            averageScore: anime.averageScore ?? 0,
          }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      // Update user in store
      const { updateUser } = useAuthStore.getState();
      if (res.data?.favorites) updateUser({ favoriteAnimes: res.data.favorites });
      toast.success(isFav ? 'Removed from favorites' : 'Added to favorites');
    },
    onError: () => toast.error('Failed to update favorites'),
  });

  const title = getAnimeTitle(anime.title);
  const score = formatScore(anime.averageScore);

  return (
    <div className="group relative bg-gray-900 rounded-lg overflow-hidden hover:ring-2 hover:ring-purple-500 transition-all duration-200">
      <Link href={`/anime/${anime.id}`}>
        <div className="relative aspect-[3/4] overflow-hidden">
          <Image
            src={anime.coverImage.large || anime.coverImage.medium}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {/* Score badge */}
          {anime.averageScore && (
            <div
              className={cn(
                'absolute top-2 left-2 text-xs font-bold px-1.5 py-0.5 rounded',
                anime.averageScore >= 75
                  ? 'bg-green-600'
                  : anime.averageScore >= 60
                  ? 'bg-yellow-600'
                  : 'bg-red-700'
              )}
            >
              {score}
            </div>
          )}
          {/* Format badge */}
          {anime.format && (
            <div className="absolute top-2 right-2 text-xs bg-black/70 px-1.5 py-0.5 rounded">
              {FORMAT_LABELS[anime.format] || anime.format}
            </div>
          )}
          {/* Airing badge */}
          {anime.nextAiringEpisode && (
            <div className="absolute bottom-2 left-2 right-2 text-xs bg-purple-700/90 px-2 py-1 rounded text-center">
              Ep {anime.nextAiringEpisode.episode} airing soon
            </div>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="p-2">
        <Link href={`/anime/${anime.id}`}>
          <h3 className="text-xs font-medium text-gray-200 line-clamp-2 leading-tight hover:text-white transition-colors">
            {title}
          </h3>
        </Link>
        <div className="flex items-center justify-between mt-1">
          <span className={cn('text-xs', STATUS_COLORS[anime.status] || 'text-gray-500')}>
            {anime.seasonYear || ''}
          </span>
          {isAuthenticated && (
            <button
              onClick={() => favMutation.mutate()}
              disabled={favMutation.isPending}
              className="p-1 rounded hover:bg-gray-700 transition-colors cursor-pointer"
            >
              <Heart
                className={cn('w-3.5 h-3.5', isFav ? 'fill-pink-500 text-pink-500' : 'text-gray-500')}
              />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
