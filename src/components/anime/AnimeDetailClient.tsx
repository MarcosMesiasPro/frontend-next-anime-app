'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Heart, ExternalLink } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { favoriteApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { getAnimeTitle } from '@/lib/utils';
import type { Anime } from '@/types';
import CommentsSection from '@/components/comments/CommentsSection';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

interface Props {
  anime: Anime;
}

export default function AnimeDetailClient({ anime }: Props) {
  const { user, isAuthenticated, updateUser } = useAuthStore();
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
      if (res.data?.favorites) updateUser({ favoriteAnimes: res.data.favorites });
      toast.success(isFav ? 'Removed from favorites' : 'Added to favorites!');
    },
    onError: () => toast.error('Login required'),
  });

  const studios = anime.studios?.nodes?.filter((s) => s.isAnimationStudio) || [];

  return (
    <div className="mt-10 space-y-10">
      {/* Favorite Button */}
      {isAuthenticated && (
        <div>
          <button
            onClick={() => favMutation.mutate()}
            disabled={favMutation.isPending}
            className={cn(
              'flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all cursor-pointer',
              isFav
                ? 'bg-pink-600 hover:bg-pink-700 text-white'
                : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700'
            )}
          >
            <Heart className={cn('w-5 h-5', isFav && 'fill-white')} />
            {isFav ? 'Remove from Favorites' : 'Add to Favorites'}
          </button>
        </div>
      )}

      {/* Trailer */}
      {anime.trailer?.site === 'youtube' && (
        <div>
          <h2 className="text-xl font-bold mb-4">Trailer</h2>
          <div className="aspect-video max-w-2xl rounded-xl overflow-hidden">
            <iframe
              src={`https://www.youtube.com/embed/${anime.trailer.id}`}
              title="Trailer"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </div>
      )}

      {/* Characters */}
      {anime.characters?.nodes?.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Characters</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
            {anime.characters.nodes.slice(0, 12).map((char) => (
              <div key={char.id} className="text-center">
                <div className="relative w-full aspect-square rounded-full overflow-hidden mb-1">
                  <Image
                    src={char.image.large}
                    alt={char.name.full}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>
                <p className="text-xs text-gray-400 line-clamp-2 leading-tight">{char.name.full}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Streaming Links */}
      {anime.streamingEpisodes?.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Watch Online</h2>
          <div className="flex flex-wrap gap-3">
            {[...new Map(anime.streamingEpisodes.map((ep) => [ep.site, ep])).values()].map((ep) => (
              <a
                key={ep.site}
                href={ep.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                {ep.site}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* External Links */}
      <div>
        <a
          href={anime.siteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-400 hover:underline"
        >
          View on AniList
        </a>
      </div>

      {/* Comments Section */}
      <CommentsSection animeId={anime.id} />
    </div>
  );
}
