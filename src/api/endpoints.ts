import { apiFetch, API_BASE_URL } from './client'
import type {
  Publisher,
  PublisherRequest,
  Genre,
  GenreRequest,
  Platform,
  PlatformRequest,
  PlayEnvironment,
  PlayEnvironmentRequest,
  Game,
  GameRequest,
  Review,
  ReviewRequest,
  ImageUploadResponse,
  ImageUploadRequest,
} from '../types/api'

// Publishers
export const publishersApi = {
  getAll: () => apiFetch<Publisher[]>('/publishers'),
  getById: (id: number) => apiFetch<Publisher>(`/publishers/${id}`),
  getBySlug: (slug: string) => apiFetch<Publisher>(`/publishers/slug/${slug}`),
  create: (data: PublisherRequest, token: string) =>
    apiFetch<Publisher>('/publishers', { method: 'POST', body: JSON.stringify(data), token }),
  update: (id: number, data: PublisherRequest, token: string) =>
    apiFetch<Publisher>(`/publishers/${id}`, { method: 'PUT', body: JSON.stringify(data), token }),
  delete: (id: number, token: string) =>
    apiFetch<void>(`/publishers/${id}`, { method: 'DELETE', token }),
}

// Genres
export const genresApi = {
  getAll: () => apiFetch<Genre[]>('/genres'),
  getById: (id: number) => apiFetch<Genre>(`/genres/${id}`),
  getBySlug: (slug: string) => apiFetch<Genre>(`/genres/slug/${slug}`),
  create: (data: GenreRequest, token: string) =>
    apiFetch<Genre>('/genres', { method: 'POST', body: JSON.stringify(data), token }),
  update: (id: number, data: GenreRequest, token: string) =>
    apiFetch<Genre>(`/genres/${id}`, { method: 'PUT', body: JSON.stringify(data), token }),
  delete: (id: number, token: string) =>
    apiFetch<void>(`/genres/${id}`, { method: 'DELETE', token }),
}

// Platforms
export const platformsApi = {
  getAll: () => apiFetch<Platform[]>('/platforms'),
  getById: (id: number) => apiFetch<Platform>(`/platforms/${id}`),
  getBySlug: (slug: string) => apiFetch<Platform>(`/platforms/slug/${slug}`),
  create: (data: PlatformRequest, token: string) =>
    apiFetch<Platform>('/platforms', { method: 'POST', body: JSON.stringify(data), token }),
  update: (id: number, data: PlatformRequest, token: string) =>
    apiFetch<Platform>(`/platforms/${id}`, { method: 'PUT', body: JSON.stringify(data), token }),
  delete: (id: number, token: string) =>
    apiFetch<void>(`/platforms/${id}`, { method: 'DELETE', token }),
}

// Play Environments
export const playEnvironmentsApi = {
  getAll: () => apiFetch<PlayEnvironment[]>('/play-environments'),
  getById: (id: number) => apiFetch<PlayEnvironment>(`/play-environments/${id}`),
  getBySlug: (slug: string) => apiFetch<PlayEnvironment>(`/play-environments/slug/${slug}`),
  create: (data: PlayEnvironmentRequest, token: string) =>
    apiFetch<PlayEnvironment>('/play-environments', { method: 'POST', body: JSON.stringify(data), token }),
  update: (id: number, data: PlayEnvironmentRequest, token: string) =>
    apiFetch<PlayEnvironment>(`/play-environments/${id}`, { method: 'PUT', body: JSON.stringify(data), token }),
  delete: (id: number, token: string) =>
    apiFetch<void>(`/play-environments/${id}`, { method: 'DELETE', token }),
}

// Games
export const gamesApi = {
  getAll: () => apiFetch<Game[]>('/games'),
  getById: (id: number) => apiFetch<Game>(`/games/${id}`),
  getBySlug: (slug: string) => apiFetch<Game>(`/games/slug/${slug}`),
  create: (data: GameRequest, token: string) =>
    apiFetch<Game>('/games', { method: 'POST', body: JSON.stringify(data), token }),
  update: (id: number, data: GameRequest, token: string) =>
    apiFetch<Game>(`/games/${id}`, { method: 'PUT', body: JSON.stringify(data), token }),
  delete: (id: number, token: string) =>
    apiFetch<void>(`/games/${id}`, { method: 'DELETE', token }),
}

// Reviews
export const reviewsApi = {
  getAll: () => apiFetch<Review[]>('/reviews'),
  getById: (id: number) => apiFetch<Review>(`/reviews/${id}`),
  getByGameId: (gameId: number) => apiFetch<Review[]>(`/reviews/game/${gameId}`),
  getAdminAll: (token: string) => apiFetch<Review[]>('/reviews/admin/all', { token }),
  create: (data: ReviewRequest, token: string) =>
    apiFetch<Review>('/reviews', { method: 'POST', body: JSON.stringify(data), token }),
  update: (id: number, data: ReviewRequest, token: string) =>
    apiFetch<Review>(`/reviews/${id}`, { method: 'PUT', body: JSON.stringify(data), token }),
  delete: (id: number, token: string) =>
    apiFetch<void>(`/reviews/${id}`, { method: 'DELETE', token }),
}

// Images
export const getImageUrl = (id: number) => `${API_BASE_URL}/images/${id}`

export const imagesApi = {
  upload: (data: ImageUploadRequest, token: string) =>
    apiFetch<ImageUploadResponse>('/images', { method: 'POST', body: JSON.stringify(data), token }),
  delete: (id: number, token: string) =>
    apiFetch<void>(`/images/${id}`, { method: 'DELETE', token }),
}
