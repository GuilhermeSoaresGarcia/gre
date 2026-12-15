export interface Publisher {
  id: number
  name: string
  slug: string
  createdAt?: string
  updatedAt?: string
}

export interface PublisherRequest {
  name: string
}

export interface Genre {
  id: number
  name: string
  slug: string
  createdAt?: string
  updatedAt?: string
}

export interface GenreRequest {
  name: string
}

export interface Platform {
  id: number
  name: string
  slug: string
  createdAt?: string
  updatedAt?: string
}

export interface PlatformRequest {
  name: string
}

export interface PlayEnvironment {
  id: number
  name: string
  slug: string
  url?: string
  createdAt?: string
  updatedAt?: string
}

export interface PlayEnvironmentRequest {
  name: string
  url?: string
}

export interface Game {
  id: number
  title: string
  slug: string
  publisher: Publisher | null
  genres: Genre[]
  originalPlatforms: Platform[]
  releaseYear?: number
  coverImageId?: number | null
  coverImageUrl?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface GameRequest {
  title: string
  publisherId?: number | null
  genreIds?: number[]
  originalPlatformIds?: number[]
  releaseYear?: number
  coverImageId?: number | null
  coverImageUrl?: string | null
}

export interface Review {
  id: number
  gameId: number
  gameTitle: string
  gameSlug: string
  rating: number // 1 to 10 integer representing 0.5 to 5.0 stars
  title: string
  summary?: string
  content: string
  playedIn: PlayEnvironment | null
  published: boolean
  publishedAt?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface ReviewRequest {
  gameId: number
  rating: number
  title: string
  summary?: string
  content: string
  playedInId?: number | null
  published?: boolean
}

export interface ImageUploadResponse {
  id: number
  fileName: string
  contentType: string
  sizeBytes?: number
  url?: string
}

export interface ImageUploadRequest {
  fileName: string
  contentType: string
  base64Data: string
}
