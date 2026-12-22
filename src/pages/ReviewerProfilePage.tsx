import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { reviewsApi, gamesApi, getImageUrl, resolveApiUrl, getUserAvatarUrl } from '../api/endpoints'
import type { Review, Game } from '../types/api'
import { StarRating } from '../components/StarRating'
import { Pagination } from '../components/Pagination'
import { ArrowLeft, Gamepad2, Calendar, BookOpen, User } from 'lucide-react'
import styles from './ReviewerProfilePage.module.css'

export const ReviewerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [reviews, setReviews] = useState<Review[]>([])
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const pageSize = 9

  useEffect(() => {
    async function loadData() {
      if (!id) return
      try {
        setIsLoading(true)
        setError(null)
        const [allReviews, allGames] = await Promise.all([
          reviewsApi.getAll(),
          gamesApi.getAll(),
        ])
        const reviewerReviews = allReviews.filter(
          (rev) => rev.authorId !== null && rev.authorId !== undefined && String(rev.authorId) === id
        )
        setReviews(reviewerReviews)
        setGames(allGames)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Falha ao carregar o perfil do analista.')
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [id])

  const gameMap = new Map<number, Game>()
  games.forEach((game) => gameMap.set(game.id, game))

  const sampleReview = reviews[0]
  const authorUsername = sampleReview?.authorUsername || `Analista #${id}`
  const authorAvatarUrl = sampleReview?.authorAvatarUrl
  const authorBio = sampleReview?.authorBio || 'Colaborador e crítico do arquivo de jogos.'

  const avatarSrc = authorAvatarUrl
    ? resolveApiUrl(authorAvatarUrl)
    : id
    ? getUserAvatarUrl(Number(id))
    : null

  const totalPages = Math.ceil(reviews.length / pageSize)
  const paginatedReviews = reviews.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (isLoading) {
    return (
      <div className={styles.container}>
        <p aria-busy="true" style={{ textAlign: 'center', padding: '4rem 0' }}>
          Carregando perfil do analista...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.errorBox}>
          <h2>Erro no Perfil</h2>
          <p>{error}</p>
          <Link to="/" className="retro-button" style={{ display: 'inline-block', marginTop: '1rem', textDecoration: 'none' }}>
            ← Voltar para Análises
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.navBackWrapper}>
        <Link to="/" className={styles.backLink}>
          <ArrowLeft size={16} /> Voltar para Análises
        </Link>
      </div>

      <div className={`retro-card ${styles.profileHeaderCard}`}>
        <div className={styles.avatarContainer}>
          {avatarSrc ? (
            <img src={avatarSrc} alt={authorUsername} className={styles.avatarImg} />
          ) : (
            <div className={styles.avatarPlaceholder}>
              <User size={36} />
            </div>
          )}
        </div>

        <div className={styles.profileInfo}>
          <h1 className={styles.profileUsername}>{authorUsername}</h1>
          <div className={styles.counterBadge}>
            <BookOpen size={14} />
            <span>{reviews.length} {reviews.length === 1 ? 'análise publicada' : 'análises publicadas'}</span>
          </div>
          {authorBio && (
            <p className={styles.profileBio}>{authorBio}</p>
          )}
        </div>
      </div>

      <section className={styles.reviewsSection}>
        <h2 className={styles.sectionTitle}>Análises Publicadas por {authorUsername}</h2>

        {reviews.length === 0 ? (
          <div className={`retro-card ${styles.emptyCard}`}>
            <BookOpen size={48} className={styles.emptyIcon} />
            <h3>Nenhuma análise encontrada</h3>
            <p>Este analista ainda não possui análises publicadas no arquivo.</p>
          </div>
        ) : (
          <div>
            <div className={styles.reviewsGrid}>
              {paginatedReviews.map((review) => {
                const game = gameMap.get(review.gameId)
                const releaseYear = game?.releaseYear

                return (
                  <article key={review.id} className={`retro-card ${styles.reviewCard}`}>
                    <div className={styles.cardCoverWrapper}>
                      {game?.coverImageId ? (
                        <img src={getImageUrl(game.coverImageId)} alt={review.gameTitle} className={styles.coverImage} loading="lazy" />
                      ) : game?.coverImageUrl ? (
                        <img src={game.coverImageUrl} alt={review.gameTitle} className={styles.coverImage} loading="lazy" />
                      ) : (
                        <div className={styles.coverPlaceholder}><Gamepad2 size={32} /></div>
                      )}
                      <div className={styles.ratingBadge}>
                        <StarRating value={review.rating} showScore={true} />
                      </div>
                    </div>
                    <div className={styles.cardBody}>
                      <div className={styles.cardMetaTop}>
                        <Link to={`/games/${game?.slug || review.gameSlug}`} className={styles.gameTitleLink}>
                          {review.gameTitle}
                        </Link>
                        {releaseYear && <span className={styles.releaseYear}>({releaseYear})</span>}
                      </div>

                      <h2 className={styles.reviewTitle}>
                        <Link to={`/reviews/${review.id}`}>{review.title}</Link>
                      </h2>

                      <p className={styles.reviewSummary}>
                        {review.summary
                          ? (review.summary.length > 180 ? `${review.summary.substring(0, 180)}...` : review.summary)
                          : (review.content?.length > 180 ? `${review.content.substring(0, 180)}...` : (review.content || ''))}
                      </p>

                      <div className={styles.cardFooter}>
                        <div className={styles.footerLeft}>
                          <div className={styles.authorChip}>
                            <div className={styles.authorAvatarContainer}>
                              {avatarSrc ? (
                                <img src={avatarSrc} alt={authorUsername} className={styles.authorAvatarImg} />
                              ) : (
                                <div className={styles.authorAvatarPlaceholder}>
                                  <User size={12} />
                                </div>
                              )}
                            </div>
                            <span className={styles.authorChipText}>Por: {authorUsername}</span>
                          </div>
                        </div>
                        <div className={styles.footerRight}>
                          {review.publishedAt && (
                            <span className={styles.dateReadout}>
                              <Calendar size={13} />
                              {new Date(review.publishedAt).toLocaleDateString('pt-BR')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </section>
    </div>
  )
}

