import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { reviewsApi, gamesApi, getImageUrl, resolveApiUrl, getUserAvatarUrl } from '../api/endpoints'
import type { Review, Game } from '../types/api'
import { StarRating } from '../components/StarRating'
import { YouTubeEmbed } from '../components/YouTubeEmbed'
import { extractYouTubeVideoId } from '../utils/youtube'
import { ArrowLeft, Calendar, ExternalLink, Gamepad2, Cpu, Building2, Tag, User } from 'lucide-react'
import styles from './ReviewDetailPage.module.css'

export const ReviewDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [review, setReview] = useState<Review | null>(null)
  const [game, setGame] = useState<Game | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      if (!id) return
      try {
        setIsLoading(true)
        const rev = await reviewsApi.getById(Number(id))
        setReview(rev)
        if (rev.gameId) {
          const g = await gamesApi.getById(rev.gameId)
          setGame(g)
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Falha ao carregar a análise.')
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [id])

  if (isLoading) {
    return <div className={styles.container}><p aria-busy="true">Carregando análise...</p></div>
  }

  if (error || !review) {
    return (
      <div className={styles.container}>
        <div className={styles.errorBox}>
          <h2>Análise Não Encontrada</h2>
          <p>{error || 'A análise solicitada não existe.'}</p>
          <Link to="/" className="retro-button">← Retornar ao Arquivo</Link>
        </div>
      </div>
    )
  }

  
  const normalizedContent = (review.content || '').replace(/\\n/g, '\n')

  return (
    <div className={styles.container}>
      <div className={styles.navBackWrapper}>
        <Link to="/" className={styles.backLink}><ArrowLeft size={16} /> Voltar para Análises</Link>
      </div>

      <div className={styles.layout}>
        <aside className={`retro-card ${styles.sidebar}`}>
          <div className={styles.coverWrapper}>
            {game?.coverImageId ? (
              <img src={getImageUrl(game.coverImageId)} alt={review.gameTitle} className={styles.coverImage} loading="lazy" />
            ) : game?.coverImageUrl ? (
              <img src={game.coverImageUrl} alt={review.gameTitle} className={styles.coverImage} loading="lazy" />
            ) : (
              <div className={styles.coverPlaceholder}><Gamepad2 size={48} /></div>
            )}
          </div>

          <div className={styles.sidebarContent}>
            <h2 className={styles.sidebarGameTitle}>
              <Link to={`/games/${game?.slug || review.gameSlug}`}>{review.gameTitle}</Link>
            </h2>

            <div className={styles.metadataList}>
              {game?.publisher && (
                <div className={styles.metaItem}>
                  <Building2 size={15} className={styles.metaIcon} />
                  <div><span className={styles.metaLabel}>Publicadora</span><span className={styles.metaValue}>{game.publisher.name}</span></div>
                </div>
              )}
              {game?.releaseYear && (
                <div className={styles.metaItem}>
                  <Calendar size={15} className={styles.metaIcon} />
                  <div><span className={styles.metaLabel}>Ano de Lançamento</span><span className={styles.metaValue}>{game.releaseYear}</span></div>
                </div>
              )}
              {game?.genres && game.genres.length > 0 && (
                <div className={styles.metaItem}>
                  <Tag size={15} className={styles.metaIcon} />
                  <div>
                    <span className={styles.metaLabel}>Gêneros</span>
                    <div className={styles.badgeGroup}>
                      {game.genres.map((g) => (<span key={g.id} className={styles.badge}>{g.name}</span>))}
                    </div>
                  </div>
                </div>
              )}
              {game?.originalPlatforms && game.originalPlatforms.length > 0 && (
                <div className={styles.metaItem}>
                  <Cpu size={15} className={styles.metaIcon} />
                  <div>
                    <span className={styles.metaLabel}>Plataformas</span>
                    <div className={styles.badgeGroup}>
                      {game.originalPlatforms.map((p) => (<span key={p.id} className={styles.badge}>{p.name}</span>))}
                    </div>
                  </div>
                </div>
              )}

              {review.playedIn && (
                <div className={styles.metaItem}>
                  <Gamepad2 size={15} className={styles.metaIcon} />
                  <div>
                    <span className={styles.metaLabel}>Jogado em</span>
                    {review.playedIn.url ? (
                      <a href={review.playedIn.url} target="_blank" rel="noopener noreferrer" className={styles.playedInEnvLink}>
                        {review.playedIn.name} <ExternalLink size={13} />
                      </a>
                    ) : (
                      <span className={styles.metaValue}>{review.playedIn.name}</span>
                    )}
                  </div>
                </div>
              )}

              {review.completedDate && (
                <div className={styles.metaItem}>
                  <Calendar size={15} className={styles.metaIcon} />
                  <div>
                    <span className={styles.metaLabel}>Zerado em</span>
                    <span className={styles.metaValue}>
                      {new Date(review.completedDate + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        <div className={styles.rightColumn}>
          <article className={`retro-card ${styles.articleCard}`}>
            <header className={styles.articleHeader}>
              <div className={styles.headerTopRow}>
                <StarRating value={review.rating} showScore={true} />
                {(review.publishedAt || review.createdAt || review.updatedAt) && (
                  <span className={styles.publishedDate}>
                    Publicado em {new Date(review.publishedAt || review.createdAt || review.updatedAt || '').toLocaleDateString('pt-BR')}
                  </span>
                )}
              </div>
              <h1 className={styles.articleTitle}>{review.title}</h1>
              {review.summary && (
                <p className={styles.articleSubtitle}>{review.summary}</p>
              )}

              {(() => {
                const avatarSrc = review.authorAvatarUrl
                  ? resolveApiUrl(review.authorAvatarUrl)
                  : review.authorId
                  ? getUserAvatarUrl(review.authorId)
                  : null
                const authorName = review.authorUsername || 'Equipe'
                const formattedDate = review.publishedAt
                  ? ` • Publicado em ${new Date(review.publishedAt).toLocaleDateString('pt-BR')}`
                  : ''

                const authorBoxContent = (
                  <div className={styles.authorBar}>
                    <div className={styles.authorBarLeft}>
                      <div className={styles.authorBarAvatarContainer}>
                        {avatarSrc ? (
                          <img src={avatarSrc} alt={authorName} className={styles.authorBarAvatarImg} />
                        ) : (
                          <div className={styles.authorBarAvatarPlaceholder}>
                            <User size={16} />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className={styles.authorBarRight}>
                      <div className={styles.authorBarMetaLine}>
                        Por: <strong>{authorName}</strong>{formattedDate}
                      </div>
                      {review.authorBio && (
                        <p className={styles.authorBarBio}>{review.authorBio}</p>
                      )}
                    </div>
                  </div>
                )

                return review.authorId ? (
                  <Link
                    to={`/reviewers/${review.authorId}`}
                    style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                  >
                    {authorBoxContent}
                  </Link>
                ) : (
                  authorBoxContent
                )
              })()}
            </header>

            <div className={styles.markdownBody}>
              <ReactMarkdown
                components={{
                  a: ({ href, children, ...props }) => {
                    if (href) {
                      const videoId = extractYouTubeVideoId(href)
                      if (videoId) {
                        return <YouTubeEmbed videoId={videoId} />
                      }
                    }
                    return (
                      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                        {children}
                      </a>
                    )
                  }
                }}
              >
                {normalizedContent}
              </ReactMarkdown>
            </div>
          </article>
        </div>
      </div>
    </div>
  )
}
