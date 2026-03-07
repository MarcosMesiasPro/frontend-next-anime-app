'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthStore } from '@/store/authStore';
import { useMutation } from '@tanstack/react-query';
import { favoriteApi } from '@/lib/api';
import { Trash2, Heart } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { formatScore } from '@/lib/utils';
import type { FavoriteAnime } from '@/types';
import toast from 'react-hot-toast';

export default function FavoritesPage() {
  const { user, isAuthenticated, updateUser } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) router.push('/auth/login');
  }, [isAuthenticated, router]);

  const removeMutation = useMutation({
    mutationFn: (animeId: number) => favoriteApi.remove(animeId),
    onSuccess: (res) => {
      if (res.data?.favorites) updateUser({ favoriteAnimes: res.data.favorites });
      toast.success('Removed from favorites');
    },
    onError: () => toast.error('Failed to remove'),
  });

  const favorites: FavoriteAnime[] = user?.favoriteAnimes || [];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="flex items-center gap-3 mb-8">
          <Heart className="w-6 h-6 text-pink-500" />
          <h1 className="text-2xl font-bold">My Favorites</h1>
          <span className="text-gray-400 text-sm">({favorites.length})</span>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-400 mb-2">No favorites yet</h2>
            <p className="text-gray-500 mb-6">Start exploring and add anime you love!</p>
            <Link
              href="/anime"
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl font-medium transition-colors inline-block"
            >
              Browse Anime
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {favorites.map((fav) => (
              <div key={fav.animeId} className="group relative bg-gray-900 rounded-lg overflow-hidden">
                <Link href={`/anime/${fav.animeId}`}>
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <Image
                      src={fav.coverImage}
                      alt={fav.title}
                      fill
                      sizes="(max-width: 640px) 50vw, 20vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {fav.averageScore > 0 && (
                      <div className={`absolute top-2 left-2 text-xs font-bold px-1.5 py-0.5 rounded ${
                        fav.averageScore >= 75 ? 'bg-green-600' : fav.averageScore >= 60 ? 'bg-yellow-600' : 'bg-red-700'
                      }`}>
                        {formatScore(fav.averageScore)}
                      </div>
                    )}
                  </div>
                </Link>
                <div className="p-2">
                  <Link href={`/anime/${fav.animeId}`}>
                    <h3 className="text-xs font-medium text-gray-200 line-clamp-2 leading-tight hover:text-white">
                      {fav.title}
                    </h3>
                  </Link>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">{fav.format}</span>
                    <button
                      onClick={() => removeMutation.mutate(fav.animeId)}
                      disabled={removeMutation.isPending}
                      className="p-1 rounded hover:bg-gray-700 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-gray-500 hover:text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
