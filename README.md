# AnimeNext — Frontend

Modern anime browsing platform built with **Next.js 16 + TypeScript + Tailwind CSS v4**. Integrates with the [AniList GraphQL API](https://anilist.gitbook.io/anilist-apiv2-docs/) and the AnimeNext REST backend.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| State | Zustand v5 (persist) |
| Data Fetching | TanStack Query v5 |
| HTTP Client | Axios |
| Anime Data | AniList GraphQL API |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Font | Inter (Google Fonts) |

## Features

### Anime Browsing
- **6 content tabs**: Trending Now, Top 100, Popular This Season, Upcoming Next Season, All Time Popular, Currently Streaming
- **Advanced filters**: genre, year, season, format, status, source, country of origin, sort order
- **Infinite scroll** with IntersectionObserver
- **Debounced search** (500ms) across all tabs
- **Anime detail page**: banner, cover, stats, description, trailer (YouTube embed), characters grid, streaming links

### Authentication
- JWT-based auth stored in localStorage via Zustand persist
- Auto-redirect on 401, logout clears all state
- Protected routes: favorites, profile, admin

### Social Features
- **Favorites**: add/remove any anime, persisted in backend
- **Comments**: post, edit, delete, like on any anime detail page
- **Replies**: nested reply system — Reply button opens inline textarea, replies shown indented under parent comment
- **Follow system**: Follow/Unfollow users directly from comment sections
- **User profile**: likes given, likes received, following count, following list with Unfollow buttons

### Admin Dashboard (`/admin`)
- Platform stats: total users, comments, favorites, admins
- Users table: search, create, edit, block/unblock, delete
- Comments list: view and delete any comment

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── anime/
│   │   │   ├── page.tsx             # Anime list with infinite scroll
│   │   │   └── [id]/page.tsx        # Anime detail (SSR + generateMetadata)
│   │   ├── auth/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── favorites/page.tsx       # User favorites grid
│   │   ├── profile/page.tsx         # User profile + follow stats
│   │   ├── admin/page.tsx           # Admin dashboard
│   │   ├── layout.tsx               # Root layout with providers
│   │   ├── providers.tsx            # QueryClient + Toaster
│   │   ├── globals.css              # Tailwind v4 import + utilities
│   │   └── page.tsx                 # Redirects to /anime
│   ├── components/
│   │   ├── anime/
│   │   │   ├── AnimeCard.tsx        # Card with cover, score, format, favorite button
│   │   │   ├── AnimeDetailClient.tsx # Client: favorite button, trailer, characters, comments
│   │   │   ├── AnimeFilters.tsx     # Collapsible filter panel (8 selects)
│   │   │   ├── AnimeGrid.tsx        # Responsive grid 2-6 cols + skeleton
│   │   │   └── TabNav.tsx           # Horizontal scrollable tab bar
│   │   ├── comments/
│   │   │   └── CommentsSection.tsx  # Comments + replies + follow + like
│   │   └── layout/
│   │       └── Navbar.tsx           # Fixed navbar with mobile menu
│   ├── hooks/
│   │   └── useDebounce.ts           # 500ms debounce hook
│   ├── lib/
│   │   ├── anilist.ts               # AniList GraphQL queries + fetch helper
│   │   ├── api.ts                   # Axios instance + all API modules
│   │   └── utils.ts                 # cn, formatDate, formatScore, stripHtml, getAnimeTitle
│   ├── store/
│   │   └── authStore.ts             # Zustand auth store with localStorage persist
│   └── types/
│       └── index.ts                 # TypeScript interfaces
├── .env.local
├── next.config.ts
└── package.json
```

## Setup

### Prerequisites
- Node.js 18+
- AnimeNext backend running on port 5000

### Installation

```bash
# Clone and install
git clone https://github.com/marcosmesias/frontend-next-anime-app
cd frontend-next-anime-app
npm install

# Configure environment
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local

# Run in development
npm run dev

# Build for production
npm run build
npm start
```

### Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Key Architecture Decisions

### AniList Integration
Data is fetched directly from the AniList GraphQL API using native `fetch` with ISR (`next: { revalidate: 300 }`). No Apollo Client — keeps bundle size small. All 7 query types share the same `anilistFetch<T>` helper in `src/lib/anilist.ts`.

### Auth Flow
Zustand store with `persist` middleware saves `user` and `token` to localStorage. The Axios interceptor reads the token on every request. A 401 response anywhere in the app clears localStorage and redirects to `/auth/login`.

### Infinite Scroll
`useInfiniteQuery` from TanStack Query handles pagination. An `IntersectionObserver` on the last element of the grid triggers `fetchNextPage`. Each tab and filter change resets the query.

### Avatar Images
User avatars use plain `<img>` tags (not `next/image`) with an `onError` handler that hides the broken image and shows an initials fallback div. This prevents Next.js domain whitelist errors for arbitrary user-provided URLs.

### Comments & Replies
Top-level comments are paginated. The backend fetches replies in a separate query and attaches them as a `replies[]` array. The `CommentItem` component renders recursively for replies (with `isReply` prop to control indentation and disable reply-on-reply nesting).

### Follow System
Following IDs are loaded once per page mount into a local `Set<string>`. Follow/unfollow mutates the set optimistically and invalidates the query. The `CommentsSection` passes the set and a toggle handler down to each `CommentItem`.

## Pages

| Route | Description |
|---|---|
| `/` | Redirects to `/anime` |
| `/anime` | Browse with tabs, filters, search, infinite scroll |
| `/anime/[id]` | Detail: banner, stats, trailer, characters, comments |
| `/auth/login` | Login form |
| `/auth/register` | Register form |
| `/favorites` | My favorited animes |
| `/profile` | My profile, stats, following list |
| `/admin` | Admin dashboard (admin role required) |

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build |
| `npm start` | Production server |
| `npm run lint` | ESLint |
