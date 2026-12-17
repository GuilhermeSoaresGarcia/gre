import React, { useState, useEffect, startTransition } from 'react'
import { useAuth } from '../hooks/useAuth'
import { usersApi } from '../api/endpoints'
import { UserApprovalsManager } from '../components/admin/UserApprovalsManager'
import { MetadataManager } from '../components/admin/MetadataManager'
import { MyProfileManager } from '../components/admin/MyProfileManager'
import { LayoutDashboard, Layers, Gamepad2, FileText, UserCheck, AlertOctagon, Shield, Clock, User } from 'lucide-react'
import styles from './AdminDashboardPage.module.css'

type AdminTab = 'approvals' | 'metadata' | 'games' | 'reviews' | 'profile'

export const AdminDashboardPage: React.FC = () => {
  const { userProfile, token } = useAuth()
  const [activeTab, setActiveTab] = useState<AdminTab>('reviews')
  const [pendingCount, setPendingCount] = useState<number>(0)

  const isAdmin = userProfile?.role === 'ADMIN'
  const isPendingOrRejected = userProfile?.status === 'PENDING' || userProfile?.status === 'REJECTED'

  useEffect(() => {
    let active = true
    async function loadPendingCount() {
      if (isAdmin && token) {
        try {
          const list = await usersApi.getAll(token, 'PENDING')
          if (active) setPendingCount(list.length)
        } catch {
          // ignore
        }
      }
    }
    loadPendingCount()
    return () => {
      active = false
    }
  }, [isAdmin, token])

  useEffect(() => {
    startTransition(() => {
      if (isPendingOrRejected) {
        setActiveTab('profile')
      } else if (isAdmin && activeTab !== 'approvals' && activeTab !== 'metadata' && activeTab !== 'games' && activeTab !== 'reviews' && activeTab !== 'profile') {
        setActiveTab('reviews')
      }
    })
  }, [isAdmin, isPendingOrRejected, activeTab])

  const username = userProfile?.username || 'Usuário'
  const role = userProfile?.role || 'REVIEWER'
  const status = userProfile?.status || 'APPROVED'

  return (
    <main className={styles.dashboardMain}>
      <div className={styles.container}>
        <header className={`retro-card ${styles.headerCard}`}>
          <div className={styles.headerLeft}>
            <LayoutDashboard size={28} className={styles.headerIcon} />
            <div>
              <h1 className={styles.title}>Dashboard de {username}</h1>
              <p className={styles.subtitle}>Gerencie o acervo, análises e metadados</p>
            </div>
          </div>
          <div className={styles.headerBadges}>
            <span className={styles.roleBadge}><Shield size={13} /> {role}</span>
            <span className={`${styles.statusBadge} ${styles[status.toLowerCase()]}`}>
              <Clock size={13} /> {status}
            </span>
          </div>
        </header>

        {isPendingOrRejected && (
          <div className={styles.warningBanner}>
            <AlertOctagon size={22} className={styles.warningIcon} />
            <div>
              <strong>Atenção: Sua conta está com status {status}.</strong>
              <p>{status === 'PENDING' ? 'Sua conta aguarda aprovação de um administrador.' : 'Sua conta foi rejeitada.'}</p>
            </div>
          </div>
        )}

        <nav className={styles.tabNav}>
          {isAdmin && (
            <>
              <button type="button" onClick={() => setActiveTab('approvals')} className={`${styles.tabButton} ${activeTab === 'approvals' ? styles.activeTab : ''}`}>
                <UserCheck size={16} /> Aprovações
                {pendingCount > 0 && <span className={styles.counterBadge}>{pendingCount}</span>}
              </button>
              <button type="button" onClick={() => setActiveTab('metadata')} className={`${styles.tabButton} ${activeTab === 'metadata' ? styles.activeTab : ''}`}>
                <Layers size={16} /> Metadados
              </button>
              <button type="button" onClick={() => setActiveTab('games')} className={`${styles.tabButton} ${activeTab === 'games' ? styles.activeTab : ''}`}>
                <Gamepad2 size={16} /> Jogos
              </button>
            </>
          )}

          {(!isPendingOrRejected || isAdmin) && (
            <button type="button" onClick={() => setActiveTab('reviews')} className={`${styles.tabButton} ${activeTab === 'reviews' ? styles.activeTab : ''}`}>
              <FileText size={16} /> Análises
            </button>
          )}

          <button type="button" onClick={() => setActiveTab('profile')} className={`${styles.tabButton} ${activeTab === 'profile' ? styles.activeTab : ''}`}>
            <User size={16} /> Meu Perfil
          </button>
        </nav>

        <section className={styles.contentSection}>
          {isAdmin && activeTab === 'approvals' && <UserApprovalsManager />}
          {isAdmin && activeTab === 'metadata' && <MetadataManager />}
          {isAdmin && activeTab === 'games' && (
            <div className={`retro-card ${styles.placeholderCard}`}>
              <Gamepad2 size={40} className={styles.placeholderIcon} />
              <h2>Gerenciador de Jogos (Em Breve)</h2>
              <p>Gerenciamento de Jogos estará disponível na próxima etapa.</p>
            </div>
          )}
          {(!isPendingOrRejected || isAdmin) && activeTab === 'reviews' && (
            <div className={`retro-card ${styles.placeholderCard}`}>
              <FileText size={40} className={styles.placeholderIcon} />
              <h2>Gerenciador de Análises (Em Breve)</h2>
              <p>Gerenciamento de Análises estará disponível na próxima etapa.</p>
            </div>
          )}
          {activeTab === 'profile' && <MyProfileManager />}
        </section>
      </div>
    </main>
  )
}
