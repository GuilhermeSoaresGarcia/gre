import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { reviewsApi, gamesApi, genresApi, platformsApi, getImageUrl, resolveApiUrl, getUserAvatarUrl } from '../api/endpoints'
import type { Review, Game } from '../types/api'
import { StarRating } from '../components/StarRating'
import { Pagination } from '../components/Pagination'
import { Gamepad2, Calendar, Sparkles, BookOpen, User } from 'lucide-react'
import styles from './HomePage.module.css'

export const HomePage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([])
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const pageSize = 9

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true)
        const [rData, gData, genData, platData] = await Promise.all([
          reviewsApi.getAll(),
          gamesApi.getAll(),
          genresApi.getAll(),
          platformsApi.getAll(),
        ])
        setReviews(rData)
        setGames(gData)
        void genData
        void platData
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Falha ao carregar o arquivo de análises.')
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  const gameMap = new Map<number, Game>()
  games.forEach((game) => gameMap.set(game.id, game))

  const totalPages = Math.ceil(reviews.length / pageSize)
  const paginatedReviews = reviews.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className={styles.homeContainer}>
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <Sparkles size={14} className={styles.badgeIcon} />
            <span>ARQUIVO DE CRÍTICAS RETRÔ & MODERNAS</span>
          </div>
          <p className={styles.heroSubtitle}>
            Análises imparciais, retrospectivas profundas e registros de ambientes de hardware de jogo.
          </p>
        </div>
      </section>

      <section className={styles.feedSection}>
        {isLoading ? (
          <div className={styles.stateMessage}><p aria-busy="true">Carregando arquivo de análises...</p></div>
        ) : error ? (
          <div className={styles.errorBox}><p>{error}</p></div>
        ) : reviews.length === 0 ? (
          <div className={styles.stateMessage}>
            <BookOpen size={48} className={styles.emptyIcon} />
            <h2>Nenhuma análise encontrada</h2>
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
                          {(() => {
                            const avatarSrc = review.authorAvatarUrl
                              ? resolveApiUrl(review.authorAvatarUrl)
                              : review.authorId
                              ? getUserAvatarUrl(review.authorId)
                              : null
                            const authorContent = (
                              <div className={styles.authorChip}>
                                <div className={styles.authorAvatarContainer}>
                                  {avatarSrc ? (
                                    <img src={avatarSrc} alt={review.authorUsername || 'Equipe'} className={styles.authorAvatarImg} />
                                  ) : (
                                    <div className={styles.authorAvatarPlaceholder}>
                                      <User size={12} />
                                    </div>
                                  )}
                                </div>
                                <span className={styles.authorChipText}>Por: {review.authorUsername || 'Equipe'}</span>
                              </div>
                            )

                            return review.authorId ? (
                              <Link
                                to={`/reviewers/${review.authorId}`}
                                onClick={(e) => e.stopPropagation()}
                                style={{ textDecoration: 'none' }}
                              >
                                {authorContent}
                              </Link>
                            ) : (
                              authorContent
                            )
                          })()}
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
