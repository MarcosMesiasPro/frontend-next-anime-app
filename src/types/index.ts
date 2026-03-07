// ─── User ───────────────────────────────────────────────────────────────────
export interface User {
  _id: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  role: 'user' | 'admin';
  isBlocked: boolean;
  favoriteAnimes: FavoriteAnime[];
  following: string[];
  createdAt: string;
}

export interface FollowUser {
  _id: string;
  username: string;
  avatar: string;
  bio: string;
}

export interface FavoriteAnime {
  animeId: number;
  title: string;
  coverImage: string;
  format: string;
  status: string;
  averageScore: number;
  addedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// ─── Anime (AniList) ─────────────────────────────────────────────────────────
export interface AnimeTitle {
  romaji: string;
  english: string | null;
  native: string;
}

export interface AnimeDate {
  year: number | null;
  month: number | null;
  day: number | null;
}

export interface AnimeCoverImage {
  large: string;
  medium: string;
  color: string | null;
}

export interface AnimeTrailer {
  id: string;
  site: string;
  thumbnail: string;
}

export interface AnimeStudio {
  id: number;
  name: string;
  isAnimationStudio: boolean;
}

export interface AnimeCharacter {
  id: number;
  name: { full: string };
  image: { large: string };
  gender: string | null;
  age: string | null;
}

export interface Anime {
  id: number;
  title: AnimeTitle;
  description: string;
  coverImage: AnimeCoverImage;
  bannerImage: string | null;
  format: string;
  status: string;
  episodes: number | null;
  duration: number | null;
  season: string | null;
  seasonYear: number | null;
  averageScore: number | null;
  popularity: number;
  genres: string[];
  studios: { nodes: AnimeStudio[] };
  characters: { nodes: AnimeCharacter[] };
  trailer: AnimeTrailer | null;
  startDate: AnimeDate;
  endDate: AnimeDate;
  source: string | null;
  countryOfOrigin: string | null;
  isAdult: boolean;
  siteUrl: string;
  streamingEpisodes: { title: string; thumbnail: string; url: string; site: string }[];
  nextAiringEpisode: { episode: number; airingAt: number } | null;
}

// ─── Comment ─────────────────────────────────────────────────────────────────
export interface Comment {
  _id: string;
  animeId: number;
  user: { _id: string; username: string; avatar: string };
  content: string;
  likes: string[];
  likesCount: number;
  parentId: string | null;
  replies: Comment[];
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── API Responses ───────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

// ─── Filters ─────────────────────────────────────────────────────────────────
export interface AnimeFilters {
  genre?: string;
  year?: number;
  season?: 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';
  format?: string;
  status?: string;
  sort?: string[];
  search?: string;
  countryOfOrigin?: string;
  source?: string;
  isAdult?: boolean;
}
