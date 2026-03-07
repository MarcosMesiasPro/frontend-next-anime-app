import { anilistFetch, ANIME_DETAIL_QUERY } from '@/lib/anilist';
import { getAnimeTitle, stripHtml, formatDate } from '@/lib/utils';
import type { Anime } from '@/types';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import AnimeDetailClient from '@/components/anime/AnimeDetailClient';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getAnime(id: string): Promise<Anime | null> {
  try {
    const data = await anilistFetch<{ Media: Anime }>(ANIME_DETAIL_QUERY, { id: Number(id) });
    return data.Media;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const anime = await getAnime(id);
  if (!anime) return { title: 'Anime Not Found' };
  return {
    title: getAnimeTitle(anime.title),
    description: anime.description ? stripHtml(anime.description).slice(0, 160) : '',
    openGraph: { images: [anime.coverImage.large] },
  };
}

export default async function AnimeDetailPage({ params }: PageProps) {
  const { id } = await params;
  const anime = await getAnime(id);
  if (!anime) notFound();

  const title = getAnimeTitle(anime.title);
  const description = anime.description ? stripHtml(anime.description) : '';
  const studios = anime.studios?.nodes?.filter((s) => s.isAnimationStudio) || [];

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Banner */}
      <div className="relative h-64 md:h-80 mt-16">
        {anime.bannerImage ? (
          <Image
            src={anime.bannerImage}
            alt={title}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-purple-900 to-gray-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/50 to-transparent" />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-32 relative z-10 pb-16">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Cover Image */}
          <div className="shrink-0">
            <div className="relative w-48 h-72 rounded-xl overflow-hidden ring-4 ring-gray-800 shadow-2xl">
              <Image
                src={anime.coverImage.large}
                alt={title}
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 pt-8 md:pt-16">
            <h1 className="text-2xl md:text-4xl font-bold text-white mb-1">{title}</h1>
            {anime.title.native && (
              <p className="text-gray-400 text-sm mb-4">{anime.title.native}</p>
            )}

            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              {anime.format && (
                <span className="px-3 py-1 bg-gray-800 rounded-full text-xs font-medium">{anime.format}</span>
              )}
              {anime.status && (
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  anime.status === 'RELEASING' ? 'bg-green-900 text-green-300' : 'bg-gray-800 text-gray-300'
                }`}>
                  {anime.status.replace(/_/g, ' ')}
                </span>
              )}
              {anime.averageScore && (
                <span className="px-3 py-1 bg-yellow-900/50 text-yellow-300 rounded-full text-xs font-medium">
                  Score: {anime.averageScore}%
                </span>
              )}
              {anime.genres?.slice(0, 4).map((g) => (
                <span key={g} className="px-3 py-1 bg-purple-900/50 text-purple-300 rounded-full text-xs">
                  {g}
                </span>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Episodes', value: anime.episodes || '?' },
                { label: 'Duration', value: anime.episodes ? `${anime.duration || '?'} min` : '?' },
                { label: 'Season', value: anime.season && anime.seasonYear ? `${anime.season} ${anime.seasonYear}` : 'Unknown' },
                { label: 'Studio', value: studios[0]?.name || 'Unknown' },
              ].map((stat) => (
                <div key={stat.label} className="bg-gray-900 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-1">{stat.label}</p>
                  <p className="text-sm font-semibold text-white">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            {description && (
              <p className="text-gray-300 text-sm leading-relaxed line-clamp-4">{description}</p>
            )}
          </div>
        </div>

        {/* Client interactions: favorites, characters, comments */}
        <AnimeDetailClient anime={anime} />
      </main>
    </div>
  );
}
