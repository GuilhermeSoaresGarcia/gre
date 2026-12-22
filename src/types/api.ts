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

export type UserRole = 'ADMIN' | 'REVIEWER'
export type AccountStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface UserProfile {
  id: number
  email: string
  username: string
  bio?: string | null
  avatarUrl?: string | null
  avatarContentType?: string | null
  role: UserRole
  status: AccountStatus
  expiresAt?: string | null
  createdAt?: string
}

export interface UserProfileUpdateRequest {
  username?: string
  bio?: string
  avatarBase64?: string
  avatarContentType?: string
}

export interface UserRegisterRequest {
  email: string
  password: string
  username: string
  bio?: string
  avatarBase64?: string
  avatarContentType?: string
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
  completedDate?: string | null
  published: boolean
  publishedAt?: string | null
  authorId?: number | null
  authorUsername?: string | null
  authorBio?: string | null
  authorAvatarUrl?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface ReviewRequest {
  gameId: number | null
  rating: number
  title: string
  summary?: string
  content: string
  playedInId?: number | null
  completedDate?: string | null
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

