import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { reviewsApi, gamesApi, getImageUrl, resolveApiUrl, getUserAvatarUrl } from '../api/endpoints'
import type { Review, Game } from '../types/api'
import { StarRating } from '../components/StarRating'
import { Gamepad2, Calendar, Sparkles, BookOpen, User, ArrowRight, Library } from 'lucide-react'
import styles from './LandingPage.module.css'
import zr_logo from '../assets/zr_logo.png'

export const LandingPage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([])
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true)
        const [rData, gData] = await Promise.all([
          reviewsApi.getAll(),
          gamesApi.getAll(),
        ])
        setReviews(rData)
        setGames(gData)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Falha ao carregar as análises.')
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  const gameMap = new Map<number, Game>()
  games.forEach((game) => gameMap.set(game.id, game))

  const recentReviews = [...reviews]
    .sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : a.id
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : b.id
      return dateB - dateA
    })
    .slice(0, 3)

  return (
    <div className={styles.landingContainer}>
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <Sparkles size={14} className={styles.badgeIcon} />
            <span>ZERADOS & REVISADOS</span>
          </div>
          
          <div className={styles.logoWrapper}>
            <img className={styles.brandLogo} src={zr_logo} alt="Zerados e Revisados" />
          </div>

          <h1 className={styles.heroTitle}>Bem-vindo ao Zerados & Revisados</h1>
          
          <p className={styles.heroParagraph}>
            Um arquivo independente dedicado a registrar jogos zerados e analisados com calma — do hardware original aos emuladores e projetos de recompilação modernos. Aqui você encontra críticas diretas ao ponto, notas sinceras e o contexto técnico de como cada título foi experimentado.
          </p>

          <div className={styles.heroActions}>
            <Link to="/reviews" className={styles.primaryActionBtn}>
              <BookOpen size={16} />
              Explorar Todas as Análises
            </Link>
            <Link to="/games" className={styles.secondaryActionBtn}>
              <Library size={16} />
              Catálogo de Jogos
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.feedSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionHeading}>Últimas Análises Publicadas</h2>
          <Link to="/reviews" className={styles.viewAllLink}>
            Ver todas as análises <ArrowRight size={15} />
          </Link>
        </div>

        {isLoading ? (
          <div className={styles.stateMessage}><p aria-busy="true">Carregando análises recentes...</p></div>
        ) : error ? (
          <div className={styles.errorBox}><p>{error}</p></div>
        ) : recentReviews.length === 0 ? (
          <div className={styles.stateMessage}>
            <BookOpen size={48} className={styles.emptyIcon} />
            <h2>Nenhuma análise encontrada</h2>
          </div>
        ) : (
          <div className={styles.reviewsGrid}>
            {recentReviews.map((review) => {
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
                    
                    <h3 className={styles.reviewTitle}>
                      <Link to={`/reviews/${review.id}`}>{review.title}</Link>
                    </h3>
                    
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
        )}
      </section>
    </div>
  )
}
