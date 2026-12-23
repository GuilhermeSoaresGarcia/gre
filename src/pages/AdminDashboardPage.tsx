import React, { useState, useEffect, startTransition } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { usersApi } from '../api/endpoints'
import { UserApprovalsManager } from '../components/admin/UserApprovalsManager'
import { MetadataManager } from '../components/admin/MetadataManager'
import { GamesManager } from '../components/admin/GamesManager'
import { ReviewsManager } from '../components/admin/ReviewsManager'
import { MyProfileManager } from '../components/admin/MyProfileManager'
import { LayoutDashboard, Layers, Gamepad2, FileText, UserCheck, AlertOctagon, Shield, User, LogOut } from 'lucide-react'
import styles from './AdminDashboardPage.module.css'

type AdminTab = 'approvals' | 'metadata' | 'games' | 'reviews' | 'profile'

export const AdminDashboardPage: React.FC = () => {
  const { userProfile, token, logout } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<AdminTab>('reviews')
  const [pendingCount, setPendingCount] = useState<number>(0)

  const isAdmin = userProfile?.role === 'ADMIN'
  const isReviewer = userProfile?.role === 'REVIEWER'
  const isApprovedReviewer = isReviewer && userProfile?.status === 'APPROVED'
  const isPendingOrRejected = userProfile?.status === 'PENDING' || userProfile?.status === 'REJECTED'

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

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
      } else if ((isAdmin || isApprovedReviewer) && activeTab !== 'approvals' && activeTab !== 'metadata' && activeTab !== 'games' && activeTab !== 'reviews' && activeTab !== 'profile') {
        setActiveTab('reviews')
      }
    })
  }, [isAdmin, isApprovedReviewer, isPendingOrRejected, activeTab])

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
            <button
              type="button"
              onClick={handleLogout}
              className={styles.logoutButton}
              title="Encerrar sessão"
            >
              <LogOut size={14} />
              Logout
            </button>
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
            <button type="button" onClick={() => setActiveTab('approvals')} className={`${styles.tabButton} ${activeTab === 'approvals' ? styles.activeTab : ''}`}>
              <UserCheck size={16} /> Aprovações
              {pendingCount > 0 && <span className={styles.counterBadge}>{pendingCount}</span>}
            </button>
          )}

          {(isAdmin || isApprovedReviewer) && (
            <>
              <button type="button" onClick={() => setActiveTab('metadata')} className={`${styles.tabButton} ${activeTab === 'metadata' ? styles.activeTab : ''}`}>
                <Layers size={16} /> Metadados
              </button>
              <button type="button" onClick={() => setActiveTab('games')} className={`${styles.tabButton} ${activeTab === 'games' ? styles.activeTab : ''}`}>
                <Gamepad2 size={16} /> Jogos
              </button>
              <button type="button" onClick={() => setActiveTab('reviews')} className={`${styles.tabButton} ${activeTab === 'reviews' ? styles.activeTab : ''}`}>
                <FileText size={16} /> Análises
              </button>
            </>
          )}

          {isPendingOrRejected && (
            <button type="button" onClick={() => setActiveTab('reviews')} className={`${styles.tabButton} ${activeTab === 'reviews' ? styles.activeTab : ''}`} style={{ display: 'none' }}>
              <FileText size={16} /> Análises
            </button>
          )}

          <button type="button" onClick={() => setActiveTab('profile')} className={`${styles.tabButton} ${activeTab === 'profile' ? styles.activeTab : ''}`}>
            <User size={16} /> Meu Perfil
          </button>
        </nav>

        <section className={styles.contentSection}>
          {isAdmin && activeTab === 'approvals' && <UserApprovalsManager />}
          {(isAdmin || isApprovedReviewer) && activeTab === 'metadata' && <MetadataManager />}
          {(isAdmin || isApprovedReviewer) && activeTab === 'games' && <GamesManager />}
          {(isAdmin || isApprovedReviewer) && activeTab === 'reviews' && <ReviewsManager />}
          {activeTab === 'profile' && <MyProfileManager />}
        </section>
      </div>
    </main>
  )
}


