import React, { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { publishersApi, genresApi, platformsApi, playEnvironmentsApi } from '../../api/endpoints'
import type { Publisher, Genre, Platform, PlayEnvironment } from '../../types/api'
import { Building2, Tag, Cpu, Gamepad2, Edit2, Trash2, Check, AlertTriangle } from 'lucide-react'
import styles from './MetadataManager.module.css'

type MetadataTab = 'publishers' | 'genres' | 'platforms' | 'playEnvironments'

export const MetadataManager: React.FC = () => {
  const { token, userProfile } = useAuth()
  const isAdmin = userProfile?.role === 'ADMIN'
  const [activeSubTab, setActiveSubTab] = useState<MetadataTab>('publishers')
  const [pubs, setPubs] = useState<Publisher[]>([])
  const [gens, setGens] = useState<Genre[]>([])
  const [plats, setPlats] = useState<Platform[]>([])
  const [envs, setEnvs] = useState<PlayEnvironment[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState<string>('')
  const [url, setUrl] = useState<string>('')

  const loadData = async () => {
    try {
      setLoading(true)
      const [p, g, pl, e] = await Promise.all([
        publishersApi.getAll(), genresApi.getAll(), platformsApi.getAll(), playEnvironmentsApi.getAll()
      ])
      setPubs(p); setGens(g); setPlats(pl); setEnvs(e)
      setError(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    async function run() {
      try {
        if (active) setLoading(true)
        const [p, g, pl, e] = await Promise.all([
          publishersApi.getAll(), genresApi.getAll(), platformsApi.getAll(), playEnvironmentsApi.getAll()
        ])
        if (active) {
          setPubs(p); setGens(g); setPlats(pl); setEnvs(e)
          setError(null)
        }
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Falha ao carregar.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }
    run()
    return () => {
      active = false
    }
  }, [])

  const reset = () => { setEditingId(null); setName(''); setUrl(''); }

  const handleEdit = (item: Publisher | Genre | Platform | PlayEnvironment) => {
    setEditingId(item.id); setName(item.name); setUrl('url' in item ? (item.url || '') : '')
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    try {
      setError(null); setSuccess(null)
      if (activeSubTab === 'publishers') {
        if (editingId) await publishersApi.update(editingId, { name }, token)
        else await publishersApi.create({ name }, token)
      } else if (activeSubTab === 'genres') {
        if (editingId) await genresApi.update(editingId, { name }, token)
        else await genresApi.create({ name }, token)
      } else if (activeSubTab === 'platforms') {
        if (editingId) await platformsApi.update(editingId, { name }, token)
        else await platformsApi.create({ name }, token)
      } else if (activeSubTab === 'playEnvironments') {
        if (editingId) await playEnvironmentsApi.update(editingId, { name, url: url || undefined }, token)
        else await playEnvironmentsApi.create({ name, url: url || undefined }, token)
      }
      setSuccess('Salvo!')
      reset(); await loadData()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.')
    }
  }

  const handleDelete = async (id: number) => {
    if (!token || !window.confirm('Excluir?')) return
    try {
      setError(null); setSuccess(null)
      if (activeSubTab === 'publishers') await publishersApi.delete(id, token)
      else if (activeSubTab === 'genres') await genresApi.delete(id, token)
      else if (activeSubTab === 'platforms') await platformsApi.delete(id, token)
      else if (activeSubTab === 'playEnvironments') await playEnvironmentsApi.delete(id, token)
      setSuccess('Excluído!'); await loadData()
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao excluir.'
      setError(errorMsg)
      window.alert(errorMsg)
    }
  }

  if (loading) return <div>Carregando...</div>

  return (
    <div className={styles.container}>
      <h2>Metadados</h2>
      {error && <div className={styles.errorBox}><AlertTriangle size={16} /><span>{error}</span></div>}
      {success && <div className={styles.successBox}><Check size={16} /><span>{success}</span></div>}
      <div className={styles.subTabsRow}>
        <button type="button" onClick={() => { setActiveSubTab('publishers'); reset(); }} className={`${styles.subTabButton} ${activeSubTab === 'publishers' ? styles.activeSubTab : ''}`}><Building2 size={15} /> Publicadoras</button>
        <button type="button" onClick={() => { setActiveSubTab('genres'); reset(); }} className={`${styles.subTabButton} ${activeSubTab === 'genres' ? styles.activeSubTab : ''}`}><Tag size={15} /> Gêneros</button>
        <button type="button" onClick={() => { setActiveSubTab('platforms'); reset(); }} className={`${styles.subTabButton} ${activeSubTab === 'platforms' ? styles.activeSubTab : ''}`}><Cpu size={15} /> Plataformas</button>
        <button type="button" onClick={() => { setActiveSubTab('playEnvironments'); reset(); }} className={`${styles.subTabButton} ${activeSubTab === 'playEnvironments' ? styles.activeSubTab : ''}`}><Gamepad2 size={15} /> Ambientes</button>
      </div>
      <div className={styles.contentLayout}>
        <div className={`retro-card ${styles.formCard}`}>
          <h3>{editingId ? 'Editar' : 'Novo'}</h3>
          <form onSubmit={handleSave} className={styles.form}>
            <div className={styles.inputGroup}>
              <label>Nome *</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required className={styles.input} />
            </div>
            {activeSubTab === 'playEnvironments' && (
              <div className={styles.inputGroup}>
                <label>URL</label>
                <input type="url" value={url} onChange={e => setUrl(e.target.value)} className={styles.input} />
              </div>
            )}
            <div className={styles.formActions}>
              <button type="submit" className="retro-button">{editingId ? 'Salvar' : 'Criar'}</button>
              {editingId && <button type="button" onClick={reset} className={styles.cancelButton}>Cancelar</button>}
            </div>
          </form>
        </div>
        <div className={`retro-card ${styles.tableCard}`}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Slug</th>
                {activeSubTab === 'playEnvironments' && <th>URL</th>}
                {isAdmin && <th style={{ textAlign: 'right' }}>Ações</th>}
              </tr>
            </thead>
            <tbody>
              {activeSubTab === 'publishers' && pubs.map(i => (
                <tr key={i.id}>
                  <td>#{i.id}</td>
                  <td><strong>{i.name}</strong></td>
                  <td><code>{i.slug}</code></td>
                  {isAdmin && (
                    <td style={{ textAlign: 'right' }}>
                      <div className={styles.tableActions}>
                        <button type="button" onClick={() => handleEdit(i)} className={styles.iconBtn} title="Editar"><Edit2 size={14} /></button>
                        <button type="button" onClick={() => handleDelete(i.id)} className={`${styles.iconBtn} ${styles.dangerBtn}`} title="Excluir"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {activeSubTab === 'genres' && gens.map(i => (
                <tr key={i.id}>
                  <td>#{i.id}</td>
                  <td><strong>{i.name}</strong></td>
                  <td><code>{i.slug}</code></td>
                  {isAdmin && (
                    <td style={{ textAlign: 'right' }}>
                      <div className={styles.tableActions}>
                        <button type="button" onClick={() => handleEdit(i)} className={styles.iconBtn} title="Editar"><Edit2 size={14} /></button>
                        <button type="button" onClick={() => handleDelete(i.id)} className={`${styles.iconBtn} ${styles.dangerBtn}`} title="Excluir"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {activeSubTab === 'platforms' && plats.map(i => (
                <tr key={i.id}>
                  <td>#{i.id}</td>
                  <td><strong>{i.name}</strong></td>
                  <td><code>{i.slug}</code></td>
                  {isAdmin && (
                    <td style={{ textAlign: 'right' }}>
                      <div className={styles.tableActions}>
                        <button type="button" onClick={() => handleEdit(i)} className={styles.iconBtn} title="Editar"><Edit2 size={14} /></button>
                        <button type="button" onClick={() => handleDelete(i.id)} className={`${styles.iconBtn} ${styles.dangerBtn}`} title="Excluir"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {activeSubTab === 'playEnvironments' && envs.map(i => (
                <tr key={i.id}>
                  <td>#{i.id}</td>
                  <td><strong>{i.name}</strong></td>
                  <td><code>{i.slug}</code></td>
                  <td>{i.url ? <a href={i.url} target="_blank" rel="noopener noreferrer">{i.url}</a> : '-'}</td>
                  {isAdmin && (
                    <td style={{ textAlign: 'right' }}>
                      <div className={styles.tableActions}>
                        <button type="button" onClick={() => handleEdit(i)} className={styles.iconBtn} title="Editar"><Edit2 size={14} /></button>
                        <button type="button" onClick={() => handleDelete(i.id)} className={`${styles.iconBtn} ${styles.dangerBtn}`} title="Excluir"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
