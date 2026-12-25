import React, { useEffect, useState, useMemo, startTransition } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { gamesApi, publishersApi, genresApi, platformsApi, getImageUrl, imagesApi } from '../../api/endpoints'
import type { Game, Publisher, Genre, Platform } from '../../types/api'
import { Gamepad2, Edit2, Trash2, Check, AlertTriangle, Image as ImageIcon, Search } from 'lucide-react'
import { Pagination } from '../../components/Pagination'
import styles from './GamesManager.module.css'

export const GamesManager: React.FC = () => {
  const { token, userProfile } = useAuth()
  const isAdmin = userProfile?.role === 'ADMIN'
  const [games, setGames] = useState<Game[]>([])
  const [publishers, setPublishers] = useState<Publisher[]>([])
  const [genres, setGenres] = useState<Genre[]>([])
  const [platforms, setPlatforms] = useState<Platform[]>([])

  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [title, setTitle] = useState<string>('')
  const [releaseYear, setReleaseYear] = useState<string>('')
  const [coverImageUrl, setCoverImageUrl] = useState<string>('')
  const [coverImageId, setCoverImageId] = useState<number | null>(null)
  const [publisherId, setPublisherId] = useState<string>('')
  const [selectedGenreIds, setSelectedGenreIds] = useState<number[]>([])
  const [selectedPlatformIds, setSelectedPlatformIds] = useState<number[]>([])
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false)
  const [searchTitle, setSearchTitle] = useState<string>('')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const pageSize = 10

  const filteredGames = useMemo(() => {
    if (!searchTitle.trim()) return games
    const query = searchTitle.toLowerCase().trim()
    return games.filter(game => game.title.toLowerCase().includes(query))
  }, [games, searchTitle])

  const totalPages = Math.ceil(filteredGames.length / pageSize)
  const paginatedGames = filteredGames.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTitle(e.target.value)
    setCurrentPage(1)
  }

  useEffect(() => {
    let active = true
    async function loadData() {
      try {
        setLoading(true)
        const [gList, pList, gnList, plList] = await Promise.all([
          gamesApi.getAll(),
          publishersApi.getAll(),
          genresApi.getAll(),
          platformsApi.getAll(),
        ])
        if (active) {
          startTransition(() => {
            setGames(gList)
            setPublishers(pList)
            setGenres(gnList)
            setPlatforms(plList)
            setError(null)
          })
        }
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Falha ao carregar jogos.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }
    loadData()
    return () => {
      active = false
    }
  }, [])

  const loadGamesAndMetadata = async () => {
    try {
      const [gList, pList, gnList, plList] = await Promise.all([
        gamesApi.getAll(),
        publishersApi.getAll(),
        genresApi.getAll(),
        platformsApi.getAll(),
      ])
      startTransition(() => {
        setGames(gList)
        setPublishers(pList)
        setGenres(gnList)
        setPlatforms(plList)
      })
    } catch {
      // ignore
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setReleaseYear('')
    setCoverImageUrl('')
    setCoverImageId(null)
    setPublisherId('')
    setSelectedGenreIds([])
    setSelectedPlatformIds([])
    setError(null)
    setSuccess(null)
  }

  const handleEdit = (game: Game) => {
    setEditingId(game.id)
    setTitle(game.title)
    setReleaseYear(game.releaseYear ? String(game.releaseYear) : '')
    setCoverImageUrl(game.coverImageUrl || '')
    setCoverImageId(game.coverImageId || null)
    setPublisherId(game.publisher ? String(game.publisher.id) : '')
    setSelectedGenreIds(game.genres ? game.genres.map(g => g.id) : [])
    setSelectedPlatformIds(game.originalPlatforms ? game.originalPlatforms.map(p => p.id) : [])
    setError(null)
    setSuccess(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleToggleGenre = (genreId: number) => {
    setSelectedGenreIds(prev =>
      prev.includes(genreId) ? prev.filter(id => id !== genreId) : [...prev, genreId]
    )
  }

  const handleTogglePlatform = (platformId: number) => {
    setSelectedPlatformIds(prev =>
      prev.includes(platformId) ? prev.filter(id => id !== platformId) : [...prev, platformId]
    )
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !token) return
    try {
      setIsUploadingImage(true)
      setError(null)
      const reader = new FileReader()
      reader.onload = async () => {
        try {
          const base64String = (reader.result as string).split(',')[1]
          const res = await imagesApi.upload({
            fileName: file.name,
            contentType: file.type,
            base64Data: base64String,
          }, token)
          setCoverImageId(res.id)
          setCoverImageUrl(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/images/${res.id}`)
          setSuccess('Capa enviada com sucesso!')
        } catch (uploadErr: unknown) {
          setError(uploadErr instanceof Error ? uploadErr.message : 'Falha no upload da imagem.')
        } finally {
          setIsUploadingImage(false)
        }
      }
      reader.onerror = () => {
        setError('Falha ao ler arquivo.')
        setIsUploadingImage(false)
      }
      reader.readAsDataURL(file)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha no upload.')
      setIsUploadingImage(false)
    }
  }

  const rawgApiKey = import.meta.env.VITE_RAWG_API_KEY as string | undefined
  const [rawgQuery, setRawgQuery] = useState<string>('')
  const [rawgResults, setRawgResults] = useState<Record<string, unknown>[]>([])
  const [isSearchingRawg, setIsSearchingRawg] = useState<boolean>(false)
  const [rawgHint, setRawgHint] = useState<string | null>(null)
  const [showRawgDropdown, setShowRawgDropdown] = useState<boolean>(false)

  const handleSearchRawg = async () => {
    const queryTerm = rawgQuery || title
    if (!queryTerm || !rawgApiKey) return
    try {
      setIsSearchingRawg(true)
      setError(null)
      setRawgHint(null)
      const res = await fetch(`https://api.rawg.io/api/games?key=${rawgApiKey}&search=${encodeURIComponent(queryTerm)}&page_size=5`)
      if (!res.ok) throw new Error('Erro ao buscar na RAWG API.')
      const data = await res.json()
      setRawgResults(data.results || [])
      setShowRawgDropdown(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao buscar dados na RAWG.')
    } finally {
      setIsSearchingRawg(false)
    }
  }

  const handleSelectRawgGame = async (rawgGame: Record<string, unknown>) => {
    setShowRawgDropdown(false)
    setTitle(String(rawgGame.name || ''))
    const releasedStr = rawgGame.released as string | undefined
    if (releasedStr) {
      const year = releasedStr.split('-')[0]
      if (year) setReleaseYear(year)
    }
    const bgImage = rawgGame.background_image as string | undefined
    if (bgImage) {
      setCoverImageUrl(bgImage)
    }

    const unmatchedPublishers: string[] = []
    const unmatchedGenres: string[] = []
    const unmatchedPlatforms: string[] = []

    // Fetch detailed game data for publishers / genres / platforms
    try {
      const detailRes = await fetch(`https://api.rawg.io/api/games/${rawgGame.id}?key=${rawgApiKey}`)
      if (detailRes.ok) {
        const detailData = await detailRes.json()
        
        // Publishers
        const pubs = detailData.publishers as Array<Record<string, unknown>> | undefined
        if (pubs && pubs.length > 0) {
          const rawgPubName = String(pubs[0].name || '').toLowerCase()
          const matchedPub = publishers.find(p => p.name.toLowerCase() === rawgPubName)
          if (matchedPub) {
            setPublisherId(String(matchedPub.id))
          } else if (pubs[0].name) {
            unmatchedPublishers.push(String(pubs[0].name))
          }
        }

        // Genres
        const gens = detailData.genres as Array<Record<string, unknown>> | undefined
        if (gens && gens.length > 0) {
          const newGenreIds = [...selectedGenreIds]
          gens.forEach(g => {
            const rawgGenreName = String(g.name || '').toLowerCase()
            const matchedG = genres.find(item => item.name.toLowerCase() === rawgGenreName)
            if (matchedG) {
              if (!newGenreIds.includes(matchedG.id)) {
                newGenreIds.push(matchedG.id)
              }
            } else if (g.name) {
              unmatchedGenres.push(String(g.name))
            }
          })
          setSelectedGenreIds(newGenreIds)
        }

        // Platforms (from parent_platforms or platforms)
        const rawgPlats = detailData.platforms as Array<Record<string, unknown>> | undefined || []
        const newPlatformIds = [...selectedPlatformIds]
        rawgPlats.forEach(item => {
          const platformObj = item.platform as Record<string, unknown> | undefined
          const pName = String(platformObj?.name || '').toLowerCase()
          const matchedP = platforms.find(pl => pl.name.toLowerCase() === pName)
          if (matchedP) {
            if (!newPlatformIds.includes(matchedP.id)) {
              newPlatformIds.push(matchedP.id)
            }
          } else if (platformObj?.name) {
            const platNameStr = String(platformObj.name)
            if (!unmatchedPlatforms.includes(platNameStr)) {
              unmatchedPlatforms.push(platNameStr)
            }
          }
        })
        setSelectedPlatformIds(newPlatformIds)
      }
    } catch {
      // fallback if detail fetch fails
    }

    const hints: string[] = []
    if (unmatchedPublishers.length > 0) hints.push(`Publicadora não cadastrada: ${unmatchedPublishers.join(', ')}`)
    if (unmatchedGenres.length > 0) hints.push(`Gêneros não cadastrados: ${unmatchedGenres.join(', ')}`)
    if (unmatchedPlatforms.length > 0) hints.push(`Plataformas não cadastradas: ${unmatchedPlatforms.join(', ')}`)

    if (hints.length > 0) {
      setRawgHint(`Dados preenchidos com sucesso! 💡 Metadados ausentes na base local que você pode criar em Metadados: ${hints.join(' | ')}`)
    } else {
      setRawgHint('Dados preenchidos com sucesso via RAWG API!')
    }
  }
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    try {
      setError(null)
      setSuccess(null)
      const payload = {
        title,
        publisherId: publisherId ? Number(publisherId) : null,
        releaseYear: releaseYear ? Number(releaseYear) : undefined,
        genreIds: selectedGenreIds,
        originalPlatformIds: selectedPlatformIds,
        coverImageId: coverImageId !== null ? coverImageId : undefined,
        coverImageUrl: coverImageUrl || undefined,
      }

      if (editingId) {
        await gamesApi.update(editingId, payload, token)
        setSuccess('Jogo atualizado com sucesso!')
      } else {
        await gamesApi.create(payload, token)
        setSuccess('Jogo criado com sucesso!')
      }
      resetForm()
      await loadGamesAndMetadata()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar jogo.')
    }
  }

  const handleDelete = async (id: number) => {
    if (!token || !window.confirm('Tem certeza que deseja excluir este jogo?')) return
    try {
      setError(null)
      setSuccess(null)
      await gamesApi.delete(id, token)
      setSuccess('Jogo excluído com sucesso!')
      await loadGamesAndMetadata()
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao excluir jogo.'
      setError(errorMsg)
      window.alert(errorMsg)
    }
  }

  if (loading && games.length === 0) {
    return <div className={styles.container}><p aria-busy="true">Carregando jogos...</p></div>
  }

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <div>
          <h2>Gerenciador de Jogos</h2>
          <p className={styles.subtitle}>Cadastre e edite os jogos do acervo</p>
        </div>
      </div>

      {error && (
        <div className={styles.errorBox}>
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className={styles.successBox}>
          <Check size={16} />
          <span>{success}</span>
        </div>
      )}

      <div className={`retro-card ${styles.formCard}`}>
        <h3>{editingId ? 'Editar Jogo' : 'Cadastrar Novo Jogo'}</h3>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGridRow1}>
            <div className={styles.inputGroup}>
              <label className={styles.fieldLabel}>Título</label>
              <div className={styles.titleInputRow}>
                <input
                  type="text"
                  value={title}
                  onChange={e => {
                    setTitle(e.target.value)
                    setRawgQuery(e.target.value)
                  }}
                  required
                  placeholder="Ex: Chrono Trigger"
                  className={styles.input}
                />
                {rawgApiKey && (
                  <button
                    type="button"
                    onClick={handleSearchRawg}
                    className={styles.rawgBtn}
                    disabled={isSearchingRawg}                    
                  >
                    {isSearchingRawg ? 'Buscando...' : 'Buscar dados automaticamente'}
                  </button>
                )}
              </div>
              {showRawgDropdown && rawgResults.length > 0 && (
                <div className={styles.rawgDropdown}>
                  <div className={styles.rawgDropdownHeader}>
                    <span>Selecione um jogo da RAWG:</span>
                    <button type="button" onClick={() => setShowRawgDropdown(false)} className={styles.rawgCloseBtn}>×</button>
                  </div>
                  <div className={styles.rawgResultsList}>
                    {rawgResults.map(rg => {
                      const releasedStr = rg.released as string | undefined
                      const relYear = releasedStr ? releasedStr.split('-')[0] : 'N/D'
                      const platformsArr = rg.platforms as Array<Record<string, unknown>> | undefined
                      const platNames = platformsArr ? platformsArr.map(p => {
                        const platObj = p.platform as Record<string, unknown> | undefined
                        return String(platObj?.name || '')
                      }).filter(Boolean).slice(0, 3).join(', ') : ''
                      return (
                        <div
                          key={String(rg.id)}
                          className={styles.rawgResultItem}
                          onClick={() => handleSelectRawgGame(rg)}
                        >
                          {rg.background_image ? (
                            <img src={String(rg.background_image)} alt={String(rg.name || '')} className={styles.rawgThumb} />
                          ) : (
                            <div className={styles.rawgThumbPlaceholder}><Gamepad2 size={14} /></div>
                          )}
                          <div className={styles.rawgResultInfo}>
                            <div className={styles.rawgResultTitle}>{String(rg.name || '')} ({relYear})</div>
                            {platNames && <div className={styles.rawgResultPlats}>{platNames}</div>}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
              {rawgHint && (
                <div className={styles.rawgHintBox}>{rawgHint}</div>
              )}
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.fieldLabel}>Ano de Lançamento</label>
              <input
                type="number"
                value={releaseYear}
                onChange={e => setReleaseYear(e.target.value)}
                placeholder="Ex: 1995"
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.formGridRow2}>
            <div className={styles.inputGroup}>
              <label className={styles.fieldLabel}>Publicadora</label>
              <select
                value={publisherId}
                onChange={e => setPublisherId(e.target.value)}
                className={styles.input}
              >
                <option value="">Selecione uma publicadora...</option>
                {publishers.map(pub => (
                  <option key={pub.id} value={pub.id}>{pub.name}</option>
                ))}
              </select>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.fieldLabel}>URL da Capa ou Upload</label>
              <div className={styles.coverInputRow}>
                <input
                  type="text"
                  value={coverImageUrl}
                  onChange={e => setCoverImageUrl(e.target.value)}
                  placeholder="https://... ou ID de imagem"
                  className={styles.input}
                />                 
                <span className={styles.fieldLabel}>ou</span>
                
                <label className={styles.uploadBtn}>
                  <ImageIcon size={16} />
                  <span>{isUploadingImage ? 'Enviando...' : 'Enviar Arquivo'}</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
                </label>
              </div>
            </div>
          </div>
          {(coverImageId || coverImageUrl) && (
            <div className={styles.previewContainer}>
              <span className={styles.previewLabel}>Pré-visualização da Capa:</span>
              <img
                src={coverImageId ? getImageUrl(coverImageId) : coverImageUrl}
                alt="Prévia"
                className={styles.previewImage}
                onError={(e) => { (e.target as HTMLElement).style.display = 'none' }}
              />
            </div>
          )}

          <div className={styles.checkboxSection}>
            <label className={styles.sectionLabel}>Gêneros</label>
            <div className={styles.pillsGrid}>
              {genres.map(genre => {
                const isSelected = selectedGenreIds.includes(genre.id)
                return (
                  <button
                    type="button"
                    key={genre.id}
                    onClick={() => handleToggleGenre(genre.id)}
                    className={`${styles.pill} ${isSelected ? styles.pillSelected : ''}`}
                  >
                    {genre.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className={styles.checkboxSection}>
            <label className={styles.sectionLabel}>Plataformas Originais</label>
            <div className={styles.pillsGrid}>
              {platforms.map(platform => {
                const isSelected = selectedPlatformIds.includes(platform.id)
                return (
                  <button
                    type="button"
                    key={platform.id}
                    onClick={() => handleTogglePlatform(platform.id)}
                    className={`${styles.pill} ${isSelected ? styles.pillSelected : ''}`}
                  >
                    {platform.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className={styles.formActions}>
            <button type="submit" className="retro-button">
              {editingId ? 'Salvar Alterações' : 'Cadastrar Jogo'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className={styles.cancelButton}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <div className={`retro-card ${styles.tableCard}`}>
        <div className={styles.tableHeaderRow}>
          <h3>Jogos Cadastrados ({games.length})</h3>
        </div>
        <div className={styles.searchBarContainer}>
          <div className={styles.searchInputWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              value={searchTitle}
              onChange={handleSearchChange}
              placeholder="Filtrar jogos por título..."
              className={styles.searchInput}
            />
            {searchTitle && (
              <button
                type="button"
                onClick={() => setSearchTitle('')}
                className={styles.clearSearchBtn}
                title="Limpar"
              >
                Limpar
              </button>
            )}
          </div>
          <div className={styles.searchCounter}>
            Mostrando {filteredGames.length} de {games.length} jogos
          </div>
        </div>
        <div className={styles.tableResponsive}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Capa</th>
                <th>Título</th>
                <th>Publicadora</th>
                <th>Ano</th>
                <th>Gêneros</th>
                <th>Plataformas</th>
                {isAdmin && <th style={{ textAlign: 'right' }}>Ações</th>}
              </tr>
            </thead>
            <tbody>
              {paginatedGames.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    {games.length === 0 ? 'Nenhum jogo cadastrado.' : 'Nenhum jogo encontrado com o filtro informado.'}
                  </td>
                </tr>
              ) : (
                paginatedGames.map(game => (
                  <tr key={game.id}>
                    <td>
                      <div className={styles.thumbWrapper}>
                        {game.coverImageId ? (
                          <img src={getImageUrl(game.coverImageId)} alt={game.title} className={styles.thumbImage} />
                        ) : game.coverImageUrl ? (
                          <img src={game.coverImageUrl} alt={game.title} className={styles.thumbImage} />
                        ) : (
                          <div className={styles.thumbPlaceholder}><Gamepad2 size={16} /></div>
                        )}
                      </div>
                    </td>
                    <td>
                      <strong>{game.title}</strong>
                      <div className={styles.slugText}><code>{game.slug}</code></div>
                    </td>
                    <td>{game.publisher ? game.publisher.name : <span className={styles.muted}>-</span>}</td>
                    <td>{game.releaseYear || <span className={styles.muted}>-</span>}</td>
                    <td>
                      <div className={styles.badgeList}>
                        {game.genres && game.genres.length > 0 ? (
                          game.genres.map(g => <span key={g.id} className={styles.badge}>{g.name}</span>)
                        ) : (
                          <span className={styles.muted}>-</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className={styles.badgeList}>
                        {game.originalPlatforms && game.originalPlatforms.length > 0 ? (
                          game.originalPlatforms.map(p => <span key={p.id} className={styles.badge}>{p.name}</span>)
                        ) : (
                          <span className={styles.muted}>-</span>
                        )}
                      </div>
                    </td>
                    {isAdmin && (
                      <td style={{ textAlign: 'right' }}>
                        <div className={styles.tableActions}>
                          <button type="button" onClick={() => handleEdit(game)} className={styles.iconBtn} title="Editar">
                            <Edit2 size={14} />
                          </button>
                          <button type="button" onClick={() => handleDelete(game.id)} className={`${styles.iconBtn} ${styles.dangerBtn}`} title="Excluir">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  )
}
