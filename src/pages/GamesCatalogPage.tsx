import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { gamesApi, genresApi, platformsApi, getImageUrl } from '../api/endpoints'
import type { Game } from '../types/api'
import { Gamepad2, Library, Building2, Calendar, ArrowRight } from 'lucide-react'
import styles from './GamesCatalogPage.module.css'

export const GamesCatalogPage: React.FC = () => {
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true)
        const [g, gen, plat] = await Promise.all([
          gamesApi.getAll(),
          genresApi.getAll(),
          platformsApi.getAll(),
        ])
        setGames(g)
        void gen
        void plat
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load catalog.')
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  return (
    <div className={styles.container}>
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}><Library size={14} /><span>TITLE DIRECTORY</span></div>
          <h1 className={styles.heroTitle}>Games Catalog</h1>
          <p className={styles.heroSubtitle}>Browse all catalogued software titles, platforms, release years, and associated reviews.</p>
        </div>
      </section>

      <section>
        {isLoading ? (
          <div className={styles.stateMessage}><p aria-busy="true">Loading catalog...</p></div>
        ) : error ? (
          <div className={styles.errorBox}><p>{error}</p></div>
        ) : games.length === 0 ? (
          <div className={styles.stateMessage}>
            <Gamepad2 size={48} className={styles.emptyIcon} />
            <h2>No games found</h2>
          </div>
        ) : (
          <div className={styles.gamesGrid}>
            {games.map((game) => (
              <article key={game.id} className={`retro-card ${styles.gameCard}`}>
                <div className={styles.cardCoverWrapper}>
                  {game.coverImageId ? (
                    <img src={getImageUrl(game.coverImageId)} alt={game.title} className={styles.coverImage} loading="lazy" />
                  ) : (
                    <div className={styles.coverPlaceholder}><Gamepad2 size={36} /></div>
                  )}
                  {game.releaseYear && (
                    <span className={styles.yearBadge}><Calendar size={12} /> {game.releaseYear}</span>
                  )}
                </div>

                <div className={styles.cardBody}>
                  <h2 className={styles.gameTitle}><Link to={`/games/${game.slug}`}>{game.title}</Link></h2>
                  {game.publisher && (
                    <div className={styles.publisherRow}><Building2 size={13} /><span>{game.publisher.name}</span></div>
                  )}
                  {game.genres.length > 0 && (
                    <div className={styles.badgeGroup}>
                      {game.genres.map((g) => (<span key={g.id} className={styles.badge}>{g.name}</span>))}
                    </div>
                  )}
                  <div className={styles.cardFooter}>
                    <Link to={`/games/${game.slug}`} className={styles.detailsLink}>
                      View Reviews <ArrowRight size={14} />
                    </Link>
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
