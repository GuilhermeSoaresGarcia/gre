import React, { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { usersApi, getUserAvatarUrl, resolveApiUrl } from '../../api/endpoints'
import { supabase } from '../../api/supabase'

import { resizeAvatarImage } from '../../utils/avatarResizer'
import { KeyRound } from 'lucide-react'
import { User, Mail, FileText, Image as ImageIcon, CheckCircle2, AlertTriangle, Shield, Clock } from 'lucide-react'
import styles from './MyProfileManager.module.css'

export const MyProfileManager: React.FC = () => {
  const { userProfile, token, refreshProfile } = useAuth()

  const [username, setUsername] = useState(userProfile?.username || '')
  const [bio, setBio] = useState(userProfile?.bio || '')
  const [avatarBase64, setAvatarBase64] = useState<string | null>(null)
  const [avatarContentType, setAvatarContentType] = useState<string | null>(null)
  const [avatarCustomPreview, setAvatarCustomPreview] = useState<string | null>(null)
  const [prevUserProfile, setPrevUserProfile] = useState(userProfile)

  if (userProfile !== prevUserProfile) {
    setPrevUserProfile(userProfile)
    if (userProfile) {
      if (userProfile.username !== undefined) {
        setUsername(userProfile.username || '')
      }
      if (userProfile.bio !== undefined) {
        setBio(userProfile.bio || '')
      }
      setAvatarCustomPreview(null)
      setAvatarBase64(null)
      setAvatarContentType(null)
    }
  }

  const avatarPreview = avatarCustomPreview || avatarBase64 || (
    userProfile?.avatarUrl
      ? resolveApiUrl(userProfile.avatarUrl)
      : userProfile?.id
      ? getUserAvatarUrl(userProfile.id)
      : null
  )


  const [error, setError] = useState<string | null>(null)
  // Password change states
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)

  const [success, setSuccess] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const { base64Data, contentType, previewDataUrl } = await resizeAvatarImage(file)
      setAvatarBase64(base64Data)
      setAvatarContentType(contentType)
      setAvatarCustomPreview(previewDataUrl)
      setError(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao processar o avatar.')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return

    setError(null)
    setSuccess(null)
    setIsSubmitting(true)

    try {
      const updatedProfile = await usersApi.updateMe(
        {
          username: username.trim() ? username : undefined,
          bio: bio !== null ? bio : undefined,
          avatarBase64: avatarBase64 || undefined,
          avatarContentType: avatarContentType || undefined,
        },
        token
      )

      await refreshProfile()
      if (updatedProfile?.avatarUrl) {
        setAvatarCustomPreview(resolveApiUrl(updatedProfile.avatarUrl, true))
      } else if (updatedProfile?.id) {
        setAvatarCustomPreview(getUserAvatarUrl(updatedProfile.id))
      }
      setSuccess('Perfil atualizado com sucesso!')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao atualizar o perfil.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError(null)
    setPasswordSuccess(null)

    if (newPassword.length < 6) {
      setPasswordError('A nova senha deve ter pelo menos 6 caracteres.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('As senhas não coincidem.')
      return
    }

    if (import.meta.env.VITE_DEV_BYPASS_TOKEN && token && token.startsWith('dev-')) {
      setPasswordError('Alteração de senha indisponível no modo dev local offline.')
      return
    }

    setIsUpdatingPassword(true)

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) {
        setPasswordError(error.message)
      } else {
        setNewPassword('')
        setConfirmPassword('')
        setPasswordSuccess('Senha alterada com sucesso!')
      }
    } catch (err: unknown) {
      setPasswordError(err instanceof Error ? err.message : 'Falha ao alterar a senha.')
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <div>
          <h2>Meu Perfil de Revisor</h2>
          <p className={styles.subtitle}>Atualize suas informações públicas, biografia e avatar de 256x256px.</p>
        </div>
      </div>

      {error && <div className={styles.errorBox}><AlertTriangle size={16} /><span>{error}</span></div>}
      {success && <div className={styles.successBox}><CheckCircle2 size={16} /><span>{success}</span></div>}

      <div className={`retro-card ${styles.card}`}>
        <div className={styles.statusBanner}>
          <div className={styles.statusItem}>
            <Shield size={15} /> Função: <strong>{userProfile?.role}</strong>
          </div>
          <div className={styles.statusItem}>
            <Clock size={15} /> Status da Conta: <span className={styles[userProfile?.status?.toLowerCase() || 'pending']}>{userProfile?.status}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label htmlFor="email">
              <Mail size={14} /> E-mail (somente leitura)
            </label>
            <input
              id="email"
              type="email"
              value={userProfile?.email || ''}
              disabled
              className={`${styles.input} ${styles.disabledInput}`}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="username">
              <User size={14} /> Nome de Usuário (username)
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className={styles.input}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="bio">
              <FileText size={14} /> Biografia
            </label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              placeholder="Fale um pouco sobre você..."
              className={styles.textarea}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="avatar">
              <ImageIcon size={14} /> Avatar (Redimensionado para 256x256px)
            </label>
            <div className={styles.avatarUploadRow}>
              <input
                id="avatar"
                type="file"
                accept="image/png, image/jpeg"
                onChange={handleAvatarChange}
                className={styles.fileInput}
              />
              <div className={styles.avatarPreviewContainer}>
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Preview do Avatar" className={styles.avatarPreview} />
                ) : (
                  <div className={styles.avatarPlaceholder}>Sem Avatar</div>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`retro-button ${styles.submitButton}`}
          >
            {isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </form>

        <div className={styles.passwordSection}>
          <h3>Alterar Senha</h3>
          {passwordError && <div className={styles.errorBox}><AlertTriangle size={16} /><span>{passwordError}</span></div>}
          {passwordSuccess && <div className={styles.successBox}><CheckCircle2 size={16} /><span>{passwordSuccess}</span></div>}

          <form onSubmit={handlePasswordSubmit} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="newPassword">
                <KeyRound size={14} /> Nova Senha
              </label>
              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                placeholder="••••••••"
                className={styles.input}
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="confirmPassword">
                <KeyRound size={14} /> Confirmar Nova Senha
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="••••••••"
                className={styles.input}
              />
            </div>

            <button
              type="submit"
              disabled={isUpdatingPassword}
              className={`retro-button ${styles.submitButton}`}
            >
              {isUpdatingPassword ? 'Atualizando...' : 'Atualizar Senha'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
