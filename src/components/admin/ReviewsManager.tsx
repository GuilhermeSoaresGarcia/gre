import React, { useEffect, useState, useRef, useMemo, startTransition } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { reviewsApi, gamesApi, publishersApi, genresApi, platformsApi, playEnvironmentsApi, imagesApi } from '../../api/endpoints'
import type { Review, Game, PlayEnvironment } from '../../types/api'
import { StarRating } from '../../components/StarRating'
import { Pagination } from '../../components/Pagination'
import { YouTubeEmbed } from '../../components/YouTubeEmbed'
import { extractYouTubeVideoId } from '../../utils/youtube'
import { Edit2, Trash2, Check, AlertTriangle, Bold, Italic, Heading2, List, Image as ImageIcon, Video, Eye, Code, Gamepad2, Search } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import styles from './ReviewsManager.module.css'

export const ReviewsManager: React.FC = () => {
  const { token, userProfile } = useAuth()
  const isAdmin = userProfile?.role === 'ADMIN'
  const currentUserId = userProfile?.id
  const [reviews, setReviews] = useState<Review[]>([])
  const [games, setGames] = useState<Game[]>([])
  const [playEnvs, setPlayEnvs] = useState<PlayEnvironment[]>([])

  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [gameId, setGameId] = useState<string>('')
  const [gameSearchText, setGameSearchText] = useState<string>('')
  const [showGameDropdown, setShowGameDropdown] = useState<boolean>(false)
  const [rawgGames, setRawgGames] = useState<Record<string, unknown>[]>([])
  const [rawgLoading, setRawgLoading] = useState<boolean>(false)
  const [rawgError, setRawgError] = useState<string | null>(null)
  const [isImportingRawg, setIsImportingRawg] = useState<boolean>(false)
  const [title, setTitle] = useState<string>('')
  const [summary, setSummary] = useState<string>('')
  const [content, setContent] = useState<string>('')
  const [rating, setRating] = useState<number>(10)
  const [playedInId, setPlayedInId] = useState<string>('')
  const [completedDate, setCompletedDate] = useState<string>('')
  const [published, setPublished] = useState<boolean>(false)
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false)
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false)
  const [searchTitle, setSearchTitle] = useState<string>('')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const pageSize = 10

  const filteredReviews = useMemo(() => {
    if (!searchTitle.trim()) return reviews
    const query = searchTitle.toLowerCase().trim()
    return reviews.filter(
      r =>
        (r.title && r.title.toLowerCase().includes(query)) ||
        (r.gameTitle && r.gameTitle.toLowerCase().includes(query))
    )
  }, [reviews, searchTitle])

  const totalPages = Math.ceil(filteredReviews.length / pageSize)
  const paginatedReviews = filteredReviews.slice(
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

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const rawgApiKey = import.meta.env.VITE_RAWG_API_KEY as string | undefined

  useEffect(() => {
    let active = true
    async function loadData() {
      if (!token) return
      try {
        setLoading(true)
        const [rList, gList, peList] = await Promise.all([
          reviewsApi.getAdminAll(token),
          gamesApi.getAll(),
          playEnvironmentsApi.getAll(),
        ])
        if (active) {
          startTransition(() => {
            setReviews(rList)
            setGames(gList)
            setPlayEnvs(peList)
            setError(null)
          })
        }
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Falha ao carregar análises.')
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
  }, [token])

  const loadReviewsAndMetadata = async () => {
    if (!token) return
    try {
      const [rList, gList, peList] = await Promise.all([
        reviewsApi.getAdminAll(token),
        gamesApi.getAll(),
        playEnvironmentsApi.getAll(),
      ])
      startTransition(() => {
        setReviews(rList)
        setGames(gList)
        setPlayEnvs(peList)
      })
    } catch {
      // ignore
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setGameId('')
    setGameSearchText('')
    setShowGameDropdown(false)
    setRawgGames([])
    setRawgError(null)
    setTitle('')
    setSummary('')
    setContent('')
    setRating(10)
    setPlayedInId('')
    setCompletedDate('')
    setPublished(false)
    setIsPreviewMode(false)
    setError(null)
    setSuccess(null)
  }

  const handleEdit = (review: Review) => {
    setEditingId(review.id)
    setGameId(review.gameId ? String(review.gameId) : '')
    setGameSearchText(review.gameTitle || '')
    setShowGameDropdown(false)
    setRawgGames([])
    setRawgError(null)
    setTitle(review.title || '')
    setSummary(review.summary || '')
    setContent(review.content || '')
    setRating(review.rating)
    setPlayedInId(review.playedIn ? String(review.playedIn.id) : '')
    setCompletedDate(review.completedDate || '')
    setPublished(review.published)
    setIsPreviewMode(false)
    setError(null)
    setSuccess(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSearchRawg = async () => {
    const query = gameSearchText.trim()
    if (!query || !rawgApiKey) return
    try {
      setRawgLoading(true)
      setRawgError(null)
      const res = await fetch(`https://api.rawg.io/api/games?key=${rawgApiKey}&search=${encodeURIComponent(query)}&page_size=5`)
      if (!res.ok) throw new Error('Falha ao buscar na RAWG API.')
      const data = await res.json()
      setRawgGames(data.results || [])
    } catch (err: unknown) {
      setRawgError(err instanceof Error ? err.message : 'Erro ao buscar na RAWG.')
    } finally {
      setRawgLoading(false)
    }
  }

  const handleImportRawgGame = async (rawgGame: Record<string, unknown>) => {
    if (!token) return
    try {
      setIsImportingRawg(true)
      setRawgError(null)

      let detailData: Record<string, unknown> = rawgGame
      if (rawgApiKey) {
        const detailRes = await fetch(`https://api.rawg.io/api/games/${rawgGame.id}?key=${rawgApiKey}`)
        if (detailRes.ok) {
          detailData = await detailRes.json()
        }
      }

      const title = String(detailData.name || rawgGame.name || 'Jogo sem Título')
      const released = (detailData.released || rawgGame.released) as string | undefined
      const releaseYear = released ? Number(released.split('-')[0]) : undefined
      const coverImageUrl = (detailData.background_image || rawgGame.background_image) as string | undefined

      let publisherId: number | undefined = undefined
      const pubs = detailData.publishers as Array<Record<string, unknown>> | undefined
      if (pubs && pubs.length > 0 && pubs[0].name) {
        const pubName = String(pubs[0].name)
        const allPubs = await publishersApi.getAll()
        const existingPub = allPubs.find(p => p.name.toLowerCase() === pubName.toLowerCase())
        if (existingPub) {
          publisherId = existingPub.id
        } else {
          const newPub = await publishersApi.create({ name: pubName }, token)
          publisherId = newPub.id
        }
      }

      const genreIds: number[] = []
      const gens = detailData.genres as Array<Record<string, unknown>> | undefined
      if (gens && gens.length > 0) {
        const allGenres = await genresApi.getAll()
        for (const g of gens) {
          if (g.name) {
            const gName = String(g.name)
            const existingG = allGenres.find(item => item.name.toLowerCase() === gName.toLowerCase())
            if (existingG) {
              genreIds.push(existingG.id)
            } else {
              const newG = await genresApi.create({ name: gName }, token)
              genreIds.push(newG.id)
              allGenres.push(newG)
            }
          }
        }
      }

      const originalPlatformIds: number[] = []
      const rawgPlats = detailData.platforms as Array<Record<string, unknown>> | undefined
      if (rawgPlats && rawgPlats.length > 0) {
        const allPlats = await platformsApi.getAll()
        for (const item of rawgPlats) {
          const platObj = item.platform as Record<string, unknown> | undefined
          if (platObj?.name) {
            const pName = String(platObj.name)
            const existingP = allPlats.find(pl => pl.name.toLowerCase() === pName.toLowerCase())
            if (existingP) {
              if (!originalPlatformIds.includes(existingP.id)) {
                originalPlatformIds.push(existingP.id)
              }
            } else {
              const newP = await platformsApi.create({ name: pName }, token)
              originalPlatformIds.push(newP.id)
              allPlats.push(newP)
            }
          }
        }
      }

      const createdGame = await gamesApi.create({
        title,
        releaseYear,
        publisherId: publisherId || null,
        genreIds,
        originalPlatformIds,
        coverImageUrl: coverImageUrl || undefined,
      }, token)

      setGameId(String(createdGame.id))
      setGameSearchText(createdGame.title)
      setShowGameDropdown(false)
      setRawgGames([])
      setSuccess(`Jogo "${createdGame.title}" importado e selecionado com sucesso!`)
      await loadReviewsAndMetadata()
    } catch (err: unknown) {
      setRawgError(err instanceof Error ? err.message : 'Falha ao importar jogo da RAWG.')
    } finally {
      setIsImportingRawg(false)
    }
  }

  const handleCreateManualGame = async () => {
    const title = gameSearchText.trim()
    if (!title || !token) return
    try {
      setError(null)
      const createdGame = await gamesApi.create({ title }, token)
      setGameId(String(createdGame.id))
      setGameSearchText(createdGame.title)
      setShowGameDropdown(false)
      setRawgGames([])
      setSuccess(`Jogo "${createdGame.title}" cadastrado e selecionado com sucesso!`)
      await loadReviewsAndMetadata()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao cadastrar jogo manualmente.')
    }
  }

  const filteredGames = games.filter(game =>
    game.title.toLowerCase().includes(gameSearchText.toLowerCase())
  )

  const insertAtCursor = (textToInsert: string) => {
    const textarea = textareaRef.current
    if (!textarea) {
      setContent(prev => prev + textToInsert)
      return
    }
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const currentContent = content
    const newContent = currentContent.substring(0, start) + textToInsert + currentContent.substring(end)
    setContent(newContent)
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + textToInsert.length, start + textToInsert.length)
    }, 0)
  }

  const handleFormatBold = () => insertAtCursor('**texto em negrito**')
  const handleFormatItalic = () => insertAtCursor('*texto*')
  const handleFormatHeading = () => insertAtCursor('\n## Subtítulo da Seção\n')
  const handleFormatList = () => insertAtCursor('\n- Item da lista\n')

  const handleYouTubeButton = () => {
    const url = window.prompt('Cole o link do vídeo do YouTube:')
    if (!url) return
    const videoId = extractYouTubeVideoId(url)
    if (!videoId) {
      alert('Link do YouTube inválido. Certifique-se de inserir um link válido (ex: youtube.com/watch?v=... ou youtu.be/...)')
      return
    }
    insertAtCursor(`\n\n[youtube](https://www.youtube.com/watch?v=${videoId})\n\n`)
  }

  const handleImageUploadButton = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
          const imgMarkdown = `\n![${file.name}](${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/images/${res.id})\n`
          insertAtCursor(imgMarkdown)
          setSuccess('Imagem enviada e inserida!')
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    try {
      setError(null)
      setSuccess(null)

      const normalizedContent = content
        ? content
            .replace(/\r\n/g, '\n')
            .replace(/\n{1,}/g, '\n\n')
            .trim()
        : ''

      const payload = {
        gameId: gameId ? Number(gameId) : null,
        rating,
        title,
        summary: summary || undefined,
        content: normalizedContent,
        playedInId: playedInId ? Number(playedInId) : null,
        completedDate: completedDate || null,
        published,
      }

      if (editingId) {
        await reviewsApi.update(editingId, payload, token)
        setSuccess('Análise atualizada com sucesso!')
      } else {
        await reviewsApi.create(payload, token)
        setSuccess('Análise criada com sucesso!')
      }
      resetForm()
      await loadReviewsAndMetadata()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar análise.')
    }
  }

  const handleDelete = async (id: number) => {
    if (!token || !window.confirm('Tem certeza que deseja excluir esta análise?')) return
    try {
      setError(null)
      setSuccess(null)
      await reviewsApi.delete(id, token)
      setSuccess('Análise excluída com sucesso!')
      await loadReviewsAndMetadata()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir análise.')
    }
  }

  if (loading && reviews.length === 0) {
    return <div className={styles.container}><p aria-busy="true">Carregando análises...</p></div>
  }

  const previewNormalized = content
    ? content
        .replace(/\r\n/g, '\n')
        .replace(/\n{1,}/g, '\n\n')
        .trim()
    : ''

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <div>
          <h2>Gerenciador de Análises</h2>
          <p className={styles.subtitle}>Crie e gerencie análises e rascunhos</p>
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
        <h3>{editingId ? 'Editar Análise' : 'Nova Análise'}</h3>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGrid}>
            <div className={styles.gameSearchContainer}>
              <label>Jogo {published && '*'}</label>
              <input
                type="text"
                value={gameSearchText}
                onChange={e => {
                  setGameSearchText(e.target.value)
                  setShowGameDropdown(true)
                  if (!e.target.value) {
                    setGameId('')
                  }
                }}
                onFocus={() => setShowGameDropdown(true)}
                required={published && !gameId}
                placeholder="Buscar jogo cadastrado ou importar..."
                className={styles.input}
              />
              {showGameDropdown && (
                <div
                  className={styles.gameDropdown}
                  onMouseDown={e => e.preventDefault()}
                >
                  <div className={styles.gameDropdownHeader}>
                    <span>Jogos Cadastrados</span>
                    <button type="button" onClick={() => setShowGameDropdown(false)} className={styles.gameCloseBtn}>×</button>
                  </div>
                  <div className={styles.gameResultsList}>
                    {filteredGames.length === 0 ? (
                      <div className={styles.emptyResultsText}>Nenhum jogo cadastrado encontrado.</div>
                    ) : (
                      filteredGames.map(game => (
                        <div
                          key={game.id}
                          className={styles.gameResultItem}
                          onClick={() => {
                            setGameId(String(game.id))
                            setGameSearchText(game.title)
                            setShowGameDropdown(false)
                            setRawgGames([])
                            setRawgError(null)
                          }}
                        >
                          <div className={styles.gameResultInfo}>
                            <div className={styles.gameResultTitle}>{game.title}</div>
                            <div className={styles.gameResultSub}>
                              {game.releaseYear ? `Ano: ${game.releaseYear}` : ''} {game.publisher ? `• ${game.publisher.name}` : ''}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {rawgGames.length > 0 && (
                    <div className={styles.rawgSection}>
                      <div className={styles.rawgSectionHeader}>Resultados da RAWG</div>
                      <div className={styles.rawgResultsList}>
                        {rawgGames.map(rg => {
                          const releasedStr = rg.released as string | undefined
                          const relYear = releasedStr ? releasedStr.split('-')[0] : 'N/D'
                          const bgImage = rg.background_image as string | undefined
                          return (
                            <div key={String(rg.id)} className={styles.rawgResultItem}>
                              {bgImage ? (
                                <img src={bgImage} alt={String(rg.name || '')} className={styles.rawgThumb} />
                              ) : (
                                <div className={styles.rawgThumbPlaceholder}><Gamepad2 size={14} /></div>
                              )}
                              <div className={styles.rawgResultInfo}>
                                <div className={styles.rawgResultTitle}>{String(rg.name || '')} ({relYear})</div>
                              </div>
                              <button
                                type="button"
                                disabled={isImportingRawg}
                                onClick={() => handleImportRawgGame(rg)}
                                className={styles.importBtn}
                              >
                                {isImportingRawg ? 'Importando...' : 'Importar'}
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {rawgLoading && <div className={styles.rawgStatusText} aria-busy="true">Buscando na RAWG...</div>}
                  {rawgError && <div className={styles.rawgErrorText}>{rawgError}</div>}

                  {userProfile?.role === 'ADMIN' && gameSearchText.trim().length > 0 && (
                    <div className={styles.gameDropdownFooter}>
                      {rawgApiKey && !rawgGames.length && (
                        <button
                          type="button"
                          onClick={handleSearchRawg}
                          className={styles.dropdownFooterBtn}
                        >
                          Buscar &apos;{gameSearchText.trim()}&apos; na RAWG
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleCreateManualGame}
                        className={styles.dropdownFooterBtn}
                      >
                        + Cadastrar &apos;{gameSearchText.trim()}&apos; manualmente
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className={styles.inputGroup}>
              <label>Título da Análise {published && '*'}</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required={published}
                placeholder="Ex: Uma obra-prima atemporal"
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Subtítulo / Resumo</label>
            <textarea
              value={summary}
              onChange={e => setSummary(e.target.value)}
              placeholder="Breve resumo ou chamada da análise..."
              rows={2}
              className={styles.textarea}
            />
          </div>

          <div className={styles.ratingAndEnvRow}>
            <div className={styles.inputGroup}>
              <label>Nota (1 a 10 half-stars)</label>
              <div className={styles.ratingPickerWrapper}>
                <StarRating editable value={rating} onChange={setRating} showScore={true} />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label>Jogado em (Ambiente)</label>
              <select
                value={playedInId}
                onChange={e => setPlayedInId(e.target.value)}
                className={styles.input}
              >
                <option value="">Nenhum / Padrão</option>
                {playEnvs.map(env => (
                  <option key={env.id} value={env.id}>{env.name}</option>
                ))}
              </select>
            </div>

            <div className={styles.inputGroup}>
              <label>Zerado em (opcional)</label>
              <input
                type="date"
                value={completedDate}
                onChange={e => setCompletedDate(e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.checkboxWrapper}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={published}
                  onChange={e => setPublished(e.target.checked)}
                />
                <span>Publicar imediatamente</span>
              </label>
              <span className={styles.checkboxSub}>Se desmarcado, fica salvo como Rascunho.</span>
            </div>
          </div>

          <div className={styles.editorSection}>
            <div className={styles.editorToolbar}>
              <div className={styles.toolbarLeft}>
                <button type="button" onClick={handleFormatBold} className={styles.toolBtn} title="Negrito">
                  <Bold size={15} />
                </button>
                <button type="button" onClick={handleFormatItalic} className={styles.toolBtn} title="Itálico">
                  <Italic size={15} />
                </button>
                <button type="button" onClick={handleFormatHeading} className={styles.toolBtn} title="Subtítulo">
                  <Heading2 size={15} />
                </button>
                <button type="button" onClick={handleFormatList} className={styles.toolBtn} title="Lista">
                  <List size={15} />
                </button>
                <button type="button" onClick={handleYouTubeButton} className={styles.toolBtn} title="Inserir Vídeo (YouTube)">
                  <Video size={15} />
                  <span>Inserir Vídeo (YouTube)</span>
                </button>
                <label className={styles.toolBtnLabel} title="Inserir Imagem">
                  <ImageIcon size={15} />
                  <span>{isUploadingImage ? 'Enviando...' : 'Inserir Imagem'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUploadButton} style={{ display: 'none' }} />
                </label>
              </div>

              <div className={styles.toolbarRight}>
                <button
                  type="button"
                  onClick={() => setIsPreviewMode(false)}
                  className={`${styles.modeBtn} ${!isPreviewMode ? styles.activeMode : ''}`}
                >
                  <Code size={14} /> Editor
                </button>
                <button
                  type="button"
                  onClick={() => setIsPreviewMode(true)}
                  className={`${styles.modeBtn} ${isPreviewMode ? styles.activeMode : ''}`}
                >
                  <Eye size={14} /> Pré-visualização
                </button>
              </div>
            </div>

            {!isPreviewMode ? (
              <textarea
                ref={textareaRef}
                value={content}
                onChange={e => setContent(e.target.value)}
                required={published}
                placeholder="Escreva a análise aqui. Pressione Enter uma vez para criar novos parágrafos formatados com indentação automática..."
                rows={12}
                className={styles.markdownTextarea}
              />
            ) : (
              <div className={styles.previewBox}>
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
                    {previewNormalized || '*Nenhum conteúdo para pré-visualizar.*'}
                  </ReactMarkdown>
                </div>
              </div>
            )}
            <span className={styles.editorHint}>
              💡 Pressionar `Enter` cria novos parágrafos automaticamente com recuo de parágrafo (2em) e espaçamento elegante.
            </span>
          </div>

          <div className={styles.formActions}>
            <button type="submit" className="retro-button">
              {editingId ? 'Salvar Alterações' : (published ? 'Publicar Análise' : 'Salvar Rascunho')}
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
          <h3>Todas as Análises ({reviews.length})</h3>
        </div>
        <div className={styles.searchBarContainer}>
          <div className={styles.searchInputWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              value={searchTitle}
              onChange={handleSearchChange}
              placeholder="Filtrar análises por título ou jogo..."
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
            Mostrando {filteredReviews.length} de {reviews.length} análises
          </div>
        </div>
        <div className={styles.tableResponsive}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Status</th>
                <th>Jogo</th>
                <th>Título da Análise</th>
                <th>Nota</th>
                <th>Autor</th>
                <th style={{ textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {paginatedReviews.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    {reviews.length === 0 ? 'Nenhuma análise encontrada.' : 'Nenhuma análise encontrada com o filtro informado.'}
                  </td>
                </tr>
              ) : (
                paginatedReviews.map(review => {
                  const canManage = isAdmin || (review.authorId && currentUserId && review.authorId === currentUserId)
                  return (
                    <tr key={review.id}>
                      <td>
                        <span className={`${styles.statusBadge} ${review.published ? styles.publishedBadge : styles.draftBadge}`}>
                          {review.published ? 'Publicado' : 'Rascunho'}
                        </span>
                      </td>
                      <td><strong>{review.gameTitle || <span className={styles.muted}>Sem jogo vinculado</span>}</strong></td>
                      <td>{review.title}</td>
                      <td><StarRating value={review.rating} showScore={true} /></td>
                      <td><span className={styles.authorText}>{review.authorUsername || 'Equipe'}</span></td>
                      <td style={{ textAlign: 'right' }}>
                        {canManage ? (
                          <div className={styles.tableActions}>
                            <button type="button" onClick={() => handleEdit(review)} className={styles.iconBtn} title="Editar">
                              <Edit2 size={14} />
                            </button>
                            <button type="button" onClick={() => handleDelete(review.id)} className={`${styles.iconBtn} ${styles.dangerBtn}`} title="Excluir">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ) : (
                          <span className={styles.muted}>-</span>
                        )}
                      </td>
                    </tr>
                  )
                })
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
