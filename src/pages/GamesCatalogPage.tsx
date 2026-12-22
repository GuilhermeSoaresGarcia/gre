import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { gamesApi, genresApi, platformsApi, getImageUrl } from '../api/endpoints'
import type { Game } from '../types/api'
import { Pagination } from '../components/Pagination'
import { Gamepad2, Library, Building2, Calendar, ArrowRight, Search, X } from 'lucide-react'
import styles from './GamesCatalogPage.module.css'

export const GamesCatalogPage: React.FC = () => {
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Filter states
  const [searchTitle, setSearchTitle] = useState<string>('')
  const [selectedYear, setSelectedYear] = useState<string>('')
  const [selectedPublisher, setSelectedPublisher] = useState<string>('')
  const [selectedGenre, setSelectedGenre] = useState<string>('')
  const [selectedPlatform, setSelectedPlatform] = useState<string>('')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const pageSize = 12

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
        setError(err instanceof Error ? err.message : 'Falha ao carregar o catálogo.')
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  // Extract distinct filter options from games list
  const availablePublishers = useMemo(() => {
    const pubMap = new Map<number, string>()
    games.forEach((game) => {
      if (game.publisher) {
        pubMap.set(game.publisher.id, game.publisher.name)
      }
    })
    return Array.from(pubMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [games])

  const availableGenres = useMemo(() => {
    const genreMap = new Map<number, string>()
    games.forEach((game) => {
      game.genres.forEach((genre) => {
        genreMap.set(genre.id, genre.name)
      })
    })
    return Array.from(genreMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [games])

  const availablePlatforms = useMemo(() => {
    const platMap = new Map<number, string>()
    games.forEach((game) => {
      game.originalPlatforms.forEach((plat) => {
        platMap.set(plat.id, plat.name)
      })
    })
    return Array.from(platMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [games])

  // Filter games with AND logic
  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      if (searchTitle.trim() !== '') {
        const query = searchTitle.trim().toLowerCase()
        if (!game.title.toLowerCase().includes(query)) {
          return false
        }
      }

      if (selectedYear.trim() !== '') {
        const yr = parseInt(selectedYear, 10)
        if (!isNaN(yr) && game.releaseYear !== yr) {
          return false
        }
      }

      if (selectedPublisher !== '') {
        const pubId = parseInt(selectedPublisher, 10)
        if (!game.publisher || game.publisher.id !== pubId) {
          return false
        }
      }

      if (selectedGenre !== '') {
        const genId = parseInt(selectedGenre, 10)
        const hasGenre = game.genres.some((g) => g.id === genId)
        if (!hasGenre) {
          return false
        }
      }

      if (selectedPlatform !== '') {
        const platId = parseInt(selectedPlatform, 10)
        const hasPlat = game.originalPlatforms.some((p) => p.id === platId)
        if (!hasPlat) {
          return false
        }
      }

      return true
    })
  }, [games, searchTitle, selectedYear, selectedPublisher, selectedGenre, selectedPlatform])

  // Reset to page 1 whenever any filter changes via event handlers
  const handleSearchTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTitle(e.target.value)
    setCurrentPage(1)
  }
  const handleSelectedYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedYear(e.target.value)
    setCurrentPage(1)
  }
  const handleSelectedPublisherChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedPublisher(e.target.value)
    setCurrentPage(1)
  }
  const handleSelectedGenreChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedGenre(e.target.value)
    setCurrentPage(1)
  }
  const handleSelectedPlatformChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedPlatform(e.target.value)
    setCurrentPage(1)
  }

  const totalPages = Math.ceil(filteredGames.length / pageSize)
  const paginatedGames = filteredGames.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isAnyFilterActive = Boolean(
    searchTitle.trim() !== '' ||
    selectedYear.trim() !== '' ||
    selectedPublisher !== '' ||
    selectedGenre !== '' ||
    selectedPlatform !== ''
  )

  const handleClearFilters = () => {
    setSearchTitle('')
    setSelectedYear('')
    setSelectedPublisher('')
    setSelectedGenre('')
    setSelectedPlatform('')
  }

  return (
    <div className={styles.container}>
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}><Library size={14} /><span>DIRETÓRIO DE TÍTULOS</span></div>
          <h1 className={styles.heroTitle}>Catálogo de Jogos</h1>
          <p className={styles.heroSubtitle}>Navegue por todos os títulos de software catalogados, plataformas, anos de lançamento e análises associadas.</p>
        </div>
      </section>

      {/* Multi-Filter Search Bar */}
      <div className={styles.filterSection}>
        <div className={styles.filterRowTop}>
          <div className={styles.searchBoxWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Buscar por título..."
              value={searchTitle}
              onChange={handleSearchTitleChange}
            />
          </div>
        </div>

        <div className={styles.filterRowBottom}>
          <div className={styles.filterField}>
            <input
              type="number"
              className={styles.filterInput}
              placeholder="Ano (ex: 1995)"
              value={selectedYear}
              onChange={handleSelectedYearChange}
            />
          </div>

          <div className={styles.filterField}>
            <select
              className={styles.filterSelect}
              value={selectedPublisher}
              onChange={handleSelectedPublisherChange}
            >
              <option value="">Todas as publicadoras</option>
              {availablePublishers.map((pub) => (
                <option key={pub.id} value={pub.id}>{pub.name}</option>
              ))}
            </select>
          </div>

          <div className={styles.filterField}>
            <select
              className={styles.filterSelect}
              value={selectedGenre}
              onChange={handleSelectedGenreChange}
            >
              <option value="">Todos os gêneros</option>
              {availableGenres.map((gen) => (
                <option key={gen.id} value={gen.id}>{gen.name}</option>
              ))}
            </select>
          </div>

          <div className={styles.filterField}>
            <select
              className={styles.filterSelect}
              value={selectedPlatform}
              onChange={handleSelectedPlatformChange}
            >
              <option value="">Todas as plataformas</option>
              {availablePlatforms.map((plat) => (
                <option key={plat.id} value={plat.id}>{plat.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.filterStatusBar}>
          <span className={styles.resultCounter}>
            Mostrando {filteredGames.length} de {games.length} jogos
          </span>
          {isAnyFilterActive && (
            <button type="button" onClick={handleClearFilters} className={styles.clearFiltersButton}>
              <X size={14} /> Limpar filtros
            </button>
          )}
        </div>
      </div>

      <section>
        {isLoading ? (
          <div className={styles.stateMessage}><p aria-busy="true">Carregando catálogo...</p></div>
        ) : error ? (
          <div className={styles.errorBox}><p>{error}</p></div>
        ) : filteredGames.length === 0 ? (
          <div className={styles.stateMessage}>
            <Gamepad2 size={48} className={styles.emptyIcon} />
            <h2>Nenhum jogo encontrado com os filtros selecionados.</h2>
            {isAnyFilterActive && (
              <button type="button" onClick={handleClearFilters} className={styles.emptyClearButton}>
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div>
            <div className={styles.gamesGrid}>
              {paginatedGames.map((game) => (
                <article key={game.id} className={`retro-card ${styles.gameCard}`}>
                  <div className={styles.cardCoverWrapper}>
                    {game.coverImageId ? (
                      <img src={getImageUrl(game.coverImageId)} alt={game.title} className={styles.coverImage} loading="lazy" />
                    ) : game.coverImageUrl ? (
                      <img src={game.coverImageUrl} alt={game.title} className={styles.coverImage} loading="lazy" />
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
                        Ver Análises <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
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
