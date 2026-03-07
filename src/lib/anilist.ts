const ANILIST_URL = 'https://graphql.anilist.co';

export async function anilistFetch<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T> {
  const res = await fetch(ANILIST_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 300 }, // ISR: revalidate every 5 minutes
  });

  if (!res.ok) throw new Error(`AniList fetch failed: ${res.status}`);

  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0].message);
  return json.data as T;
}

// ─── Fragments ───────────────────────────────────────────────────────────────
export const ANIME_CARD_FIELDS = `
  id
  title { romaji english native }
  coverImage { large medium color }
  format
  status
  episodes
  season
  seasonYear
  averageScore
  popularity
  genres
  isAdult
  nextAiringEpisode { episode airingAt }
`;

export const ANIME_DETAIL_FIELDS = `
  ${ANIME_CARD_FIELDS}
  description(asHtml: false)
  bannerImage
  duration
  source
  countryOfOrigin
  siteUrl
  startDate { year month day }
  endDate { year month day }
  studios { nodes { id name isAnimationStudio } }
  characters(sort: ROLE, perPage: 12) { nodes { id name { full } image { large } gender age } }
  trailer { id site thumbnail }
  streamingEpisodes { title thumbnail url site }
`;

// ─── Queries ─────────────────────────────────────────────────────────────────
export const TRENDING_QUERY = `
  query TrendingAnime($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo { hasNextPage currentPage total }
      media(sort: TRENDING_DESC, type: ANIME, isAdult: false) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

export const TOP_100_QUERY = `
  query Top100Anime($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo { hasNextPage currentPage total }
      media(sort: SCORE_DESC, type: ANIME, isAdult: false) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

export const POPULAR_SEASON_QUERY = `
  query PopularThisSeason($page: Int, $perPage: Int, $season: MediaSeason, $seasonYear: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo { hasNextPage currentPage total }
      media(sort: POPULARITY_DESC, type: ANIME, season: $season, seasonYear: $seasonYear, isAdult: false) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

export const UPCOMING_QUERY = `
  query UpcomingAnime($page: Int, $perPage: Int, $season: MediaSeason, $seasonYear: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo { hasNextPage currentPage total }
      media(sort: POPULARITY_DESC, type: ANIME, season: $season, seasonYear: $seasonYear, status: NOT_YET_RELEASED, isAdult: false) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

export const ALL_TIME_POPULAR_QUERY = `
  query AllTimePopular($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo { hasNextPage currentPage total }
      media(sort: POPULARITY_DESC, type: ANIME, isAdult: false) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

export const CURRENTLY_STREAMING_QUERY = `
  query CurrentlyStreaming($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo { hasNextPage currentPage total }
      media(sort: POPULARITY_DESC, type: ANIME, status: RELEASING, isAdult: false) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

export const SEARCH_QUERY = `
  query SearchAnime(
    $page: Int, $perPage: Int, $search: String,
    $genre: String, $year: Int, $season: MediaSeason, $format: MediaFormat,
    $status: MediaStatus, $countryOfOrigin: CountryCode, $source: MediaSource,
    $sort: [MediaSort], $isAdult: Boolean
  ) {
    Page(page: $page, perPage: $perPage) {
      pageInfo { hasNextPage currentPage total }
      media(
        type: ANIME, search: $search, genre: $genre, seasonYear: $year,
        season: $season, format: $format, status: $status,
        countryOfOrigin: $countryOfOrigin, source: $source, sort: $sort,
        isAdult: $isAdult
      ) { ${ANIME_CARD_FIELDS} }
    }
  }
`;

export const ANIME_DETAIL_QUERY = `
  query AnimeDetail($id: Int) {
    Media(id: $id, type: ANIME) { ${ANIME_DETAIL_FIELDS} }
  }
`;

// ─── Season helpers ───────────────────────────────────────────────────────────
export function getCurrentSeason(): { season: string; year: number } {
  const month = new Date().getMonth() + 1;
  const year = new Date().getFullYear();
  if (month >= 1 && month <= 3) return { season: 'WINTER', year };
  if (month >= 4 && month <= 6) return { season: 'SPRING', year };
  if (month >= 7 && month <= 9) return { season: 'SUMMER', year };
  return { season: 'FALL', year };
}

export function getNextSeason(): { season: string; year: number } {
  const { season, year } = getCurrentSeason();
  const seasons = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];
  const idx = seasons.indexOf(season);
  return idx === 3 ? { season: 'WINTER', year: year + 1 } : { season: seasons[idx + 1], year };
}
