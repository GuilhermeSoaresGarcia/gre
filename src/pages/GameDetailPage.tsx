import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { gamesApi, reviewsApi, getImageUrl, resolveApiUrl, getUserAvatarUrl } from '../api/endpoints'
import type { Game, Review } from '../types/api'
import { StarRating } from '../components/StarRating'
import { ArrowLeft, Building2, Calendar, Cpu, Gamepad2, Tag, BookOpen, User } from 'lucide-react'
import styles from './GameDetailPage.module.css'

export const GameDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const [game, setGame] = useState<Game | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadGameAndReviews() {
      if (!slug) return
      try {
        setIsLoading(true)
        const gameData = await gamesApi.getBySlug(slug)
        setGame(gameData)

        if (gameData && gameData.id) {
          const reviewsData = await reviewsApi.getByGameId(gameData.id)
          setReviews(reviewsData)
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Falha ao carregar detalhes do jogo.')
      } finally {
        setIsLoading(false)
      }
    }
    loadGameAndReviews()
  }, [slug])

  if (isLoading) {
    return <div className={styles.container}><p aria-busy="true" style={{ textAlign: 'center', padding: '4rem 0' }}>Carregando detalhes do jogo...</p></div>
  }

  if (error || !game) {
    return (
      <div className={styles.container}>
        <div className={styles.errorBox}>
          <h2>Jogo Não Encontrado</h2>
          <p>{error || 'O título de jogo solicitado não existe no arquivo.'}</p>
          <Link to="/games" className="retro-button" style={{ display: 'inline-block', marginTop: '1rem', textDecoration: 'none' }}>← Retornar ao Catálogo de Jogos</Link>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.navBackWrapper}>
        <Link to="/games" className={styles.backLink}><ArrowLeft size={16} /> Voltar para o Catálogo de Jogos</Link>
      </div>

      <div className={styles.heroCard}>
        <div className={styles.coverBox}>
          {game.coverImageId ? (
            <img src={getImageUrl(game.coverImageId)} alt={game.title} className={styles.coverImage} loading="lazy" />
          ) : game.coverImageUrl ? (
            <img src={game.coverImageUrl} alt={game.title} className={styles.coverImage} loading="lazy" />
          ) : (
            <div className={styles.coverPlaceholder}><Gamepad2 size={64} /></div>
          )}
        </div>

        <div className={styles.heroInfo}>
          <div className={styles.badgeRow}>
            {game.releaseYear && (
              <span className={styles.metaBadge}><Calendar size={13} /> {game.releaseYear}</span>
            )}
            {game.publisher && (
              <span className={styles.metaBadge}><Building2 size={13} /> {game.publisher.name}</span>
            )}
          </div>

          <h1 className={styles.gameTitle}>{game.title}</h1>

          <div className={styles.metadataSections}>
            {game.genres.length > 0 && (
              <div className={styles.metaGroup}>
                <span className={styles.metaLabel}><Tag size={13} /> Gêneros:</span>
                <div className={styles.pillList}>
                  {game.genres.map((g) => (<span key={g.id} className={styles.pill}>{g.name}</span>))}
                </div>
              </div>
            )}

            {game.originalPlatforms.length > 0 && (
              <div className={styles.metaGroup}>
                <span className={styles.metaLabel}><Cpu size={13} /> Plataformas:</span>
                <div className={styles.pillList}>
                  {game.originalPlatforms.map((p) => (<span key={p.id} className={styles.pill}>{p.name}</span>))}
                </div>
              </div>
            )}

            {reviews.length > 0 ? (() => {
              const avgRaw = reviews.reduce((sum, r) => sum + (r.rating ?? 0), 0) / reviews.length;
              const countText = reviews.length === 1 ? '(1 avaliação)' : `(${reviews.length} avaliações)`;
              return (
                <div className={styles.metaGroup}>
                  <span className={styles.metaLabel}>Nota média:</span>
                  <div className={styles.avgRatingWrapper}>
                    <StarRating value={Math.round(avgRaw)} showScore={true} />
                    <span className={styles.avgRatingCount}>{countText}</span>
                  </div>
                </div>
              );
            })() : (
              <div className={styles.metaGroup}>
                <span className={styles.metaLabel}>Nota média:</span>
                <span className={styles.mutedText}>Sem avaliações ainda</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <section className={styles.reviewsSection}>
        <div className={styles.sectionHeader}>
          <BookOpen size={20} className={styles.sectionIcon} />
          <h2>Análises para {game.title}</h2>
        </div>

        {reviews.length === 0 ? (
          <div className={`retro-card ${styles.emptyReviewsCard}`}>
            <p>Nenhuma análise publicada registrada atualmente para este título.</p>
          </div>
        ) : (
          <div className={styles.reviewsGrid}>
            {reviews.map((review) => (
              <article key={review.id} className={`retro-card ${styles.reviewCard}`}>
                <div className={styles.reviewCardTop}>
                  <StarRating value={review.rating} showScore={true} />
                  {review.publishedAt && (
                    <span className={styles.reviewDate}>
                      {new Date(review.publishedAt).toLocaleDateString('pt-BR')}
                    </span>
                  )}
                </div>

                <h3 className={styles.reviewTitle}>
                  <Link to={`/reviews/${review.id}`}>{review.title}</Link>
                </h3>

                <p className={styles.reviewBodySnippet}>
                  {review.summary
                    ? (review.summary.length > 150 ? `${review.summary.substring(0, 150)}...` : review.summary)
                    : (review.content?.length > 150 ? `${review.content.substring(0, 150)}...` : (review.content || ''))}
                </p>

                <div className={styles.reviewCardFooter}>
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
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
