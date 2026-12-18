import React, { useEffect, useState, useRef, startTransition } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { reviewsApi, gamesApi, playEnvironmentsApi, imagesApi } from '../../api/endpoints'
import type { Review, Game, PlayEnvironment } from '../../types/api'
import { StarRating } from '../../components/StarRating'
import { Edit2, Trash2, Check, AlertTriangle, Bold, Italic, Heading2, List, Image as ImageIcon, Eye, Code } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import styles from './ReviewsManager.module.css'

export const ReviewsManager: React.FC = () => {
  const { token } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const [games, setGames] = useState<Game[]>([])
  const [playEnvs, setPlayEnvs] = useState<PlayEnvironment[]>([])

  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [gameId, setGameId] = useState<string>('')
  const [title, setTitle] = useState<string>('')
  const [summary, setSummary] = useState<string>('')
  const [content, setContent] = useState<string>('')
  const [rating, setRating] = useState<number>(10)
  const [playedInId, setPlayedInId] = useState<string>('')
  const [published, setPublished] = useState<boolean>(false)
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false)
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false)

  const textareaRef = useRef<HTMLTextAreaElement>(null)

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
    setTitle('')
    setSummary('')
    setContent('')
    setRating(10)
    setPlayedInId('')
    setPublished(false)
    setIsPreviewMode(false)
    setError(null)
    setSuccess(null)
  }

  const handleEdit = (review: Review) => {
    setEditingId(review.id)
    setGameId(review.gameId ? String(review.gameId) : '')
    setTitle(review.title || '')
    setSummary(review.summary || '')
    setContent(review.content || '')
    setRating(review.rating)
    setPlayedInId(review.playedIn ? String(review.playedIn.id) : '')
    setPublished(review.published)
    setIsPreviewMode(false)
    setError(null)
    setSuccess(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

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
            <div className={styles.inputGroup}>
              <label>Jogo {published && '*'}</label>
              <select
                value={gameId}
                onChange={e => setGameId(e.target.value)}
                required={published}
                className={styles.input}
              >
                <option value="">Selecione um jogo...</option>
                {games.map(game => (
                  <option key={game.id} value={game.id}>{game.title}</option>
                ))}
              </select>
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
                  <ReactMarkdown>{previewNormalized || '*Nenhum conteúdo para pré-visualizar.*'}</ReactMarkdown>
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
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    Nenhuma análise encontrada.
                  </td>
                </tr>
              ) : (
                reviews.map(review => (
                  <tr key={review.id}>
                    <td>
                      <span className={`${styles.statusBadge} ${review.published ? styles.publishedBadge : styles.draftBadge}`}>
                        {review.published ? 'Publicado' : 'Rascunho'}
                      </span>
                    </td>
                    <td><strong>{review.gameTitle || <span className={styles.muted}>Sem jogo vinculado</span>}</strong></td>
                    <td>{review.title}</td>
                    <td><StarRating value={review.rating} showScore={true} /></td>
                    <td><span className={styles.authorText}>{review.authorUsername || 'Admin'}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <div className={styles.tableActions}>
                        <button type="button" onClick={() => handleEdit(review)} className={styles.iconBtn} title="Editar">
                          <Edit2 size={14} />
                        </button>
                        <button type="button" onClick={() => handleDelete(review.id)} className={`${styles.iconBtn} ${styles.dangerBtn}`} title="Excluir">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
