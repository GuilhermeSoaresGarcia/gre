import React, { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { usersApi, getUserAvatarUrl } from '../../api/endpoints'
import type { UserProfile } from '../../types/api'
import { Check, X, Clock, AlertTriangle, UserCheck, Mail, Shield, Calendar } from 'lucide-react'
import styles from './UserApprovalsManager.module.css'

export const UserApprovalsManager: React.FC = () => {
  const { token } = useAuth()
  const [users, setUsers] = useState<UserProfile[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const loadPendingUsers = async () => {
    if (!token) return
    try {
      setIsLoading(true)
      const data = await usersApi.getAll(token, 'PENDING')
      setUsers(data)
      setError(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar usuários pendentes.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    async function run() {
      if (!token) return
      try {
        if (active) setIsLoading(true)
        const data = await usersApi.getAll(token, 'PENDING')
        if (active) {
          setUsers(data)
          setError(null)
        }
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Falha ao carregar usuários pendentes.')
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }
    run()
    return () => {
      active = false
    }
  }, [token])

  const handleApprove = async (id: number) => {
    if (!token) return
    try {
      setError(null)
      setSuccess(null)
      await usersApi.approve(id, token)
      setSuccess('Usuário aprovado com sucesso!')
      await loadPendingUsers()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao aprovar usuário.')
    }
  }

  const handleReject = async (id: number) => {
    if (!token) return
    try {
      setError(null)
      setSuccess(null)
      await usersApi.reject(id, token)
      setSuccess('Usuário rejeitado.')
      await loadPendingUsers()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao rejeitar usuário.')
    }
  }

  if (isLoading) {
    return <div className={styles.container}><p aria-busy="true">Carregando fila de aprovações...</p></div>
  }

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <div>
          <h2>Fila de Aprovação de Revisores</h2>
          <p className={styles.subtitle}>Gerencie cadastros pendentes que solicitam acesso ao console de escrita.</p>
        </div>
        <span className={styles.countBadge}>
          <Clock size={15} /> {users.length} Pendente{users.length === 1 ? '' : 's'}
        </span>
      </div>

      {error && <div className={styles.errorBox}><AlertTriangle size={16} /><span>{error}</span></div>}
      {success && <div className={styles.successBox}><UserCheck size={16} /><span>{success}</span></div>}

      {users.length === 0 ? (
        <div className={`retro-card ${styles.emptyCard}`}>
          <UserCheck size={40} className={styles.emptyIcon} />
          <p>Nenhuma solicitação de cadastro pendente no momento.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {users.map((u) => (
            <div key={u.id} className={`retro-card ${styles.userCard}`}>
              <div className={styles.userCardHeader}>
                <div className={styles.avatarWrapper}>
                  {u.avatarImageId || u.avatarUrl ? (
                    <img src={getUserAvatarUrl(u.id)} alt={u.username} className={styles.avatarImg} />
                  ) : (
                    <div className={styles.avatarPlaceholder}>{u.username.substring(0, 2).toUpperCase()}</div>
                  )}
                </div>
                <div className={styles.userInfo}>
                  <h3 className={styles.username}>{u.username}</h3>
                  <span className={styles.email}><Mail size={13} /> {u.email}</span>
                </div>
              </div>

              {u.bio && <p className={styles.bio}>"{u.bio}"</p>}

              <div className={styles.metaInfo}>
                <span className={styles.roleBadge}><Shield size={12} /> {u.role}</span>
                {u.expiresAt && (
                  <span className={styles.expiresAt} title="Data de expiração da solicitação">
                    <Calendar size={12} /> Expira em: {new Date(u.expiresAt).toLocaleDateString('pt-BR')}
                  </span>
                )}
              </div>

              <div className={styles.actionsRow}>
                <button
                  type="button"
                  onClick={() => handleApprove(u.id)}
                  className={`retro-button ${styles.approveButton}`}
                >
                  <Check size={15} /> Aprovar
                </button>
                <button
                  type="button"
                  onClick={() => handleReject(u.id)}
                  className={styles.rejectButton}
                >
                  <X size={15} /> Rejeitar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
