import React from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { resolveApiUrl, getUserAvatarUrl } from '../api/endpoints'
import { ShieldCheck, LogIn, LogOut, LayoutDashboard, Library, BookOpen, User } from 'lucide-react'
import styles from './Navbar.module.css'
import zr_logo from '../assets/zr_logo.png'

export const Navbar: React.FC = () => {
  const { isAuthenticated, userEmail, userProfile, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const avatarSrc = userProfile?.avatarUrl
    ? resolveApiUrl(userProfile.avatarUrl)
    : userProfile?.id
    ? getUserAvatarUrl(userProfile.id)
    : null

  return (
    <header className={styles.navbar}>
      <div className={styles.navContainer}>
        <Link to="/" className={styles.brand}>          
          <span><img className={styles.brandLogo} src={zr_logo} alt='Zerados e Revisados' /></span>
        </Link>

        <nav className={styles.navLinks}>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            <BookOpen size={16} />
            Análises
          </NavLink>
          <NavLink
            to="/games"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            <Library size={16} />
            Jogos
          </NavLink>
        </nav>

        <div className={styles.navActions}>
          {isAuthenticated ? (
            <div className={styles.authGroup}>
              {userProfile ? (
                <Link to="/admin" className={styles.userBadgeProfile} title={userProfile.username}>
                  <div className={styles.navAvatarContainer}>
                    {avatarSrc ? (
                      <img src={avatarSrc} alt={userProfile.username} className={styles.navAvatarImg} />
                    ) : (
                      <div className={styles.navAvatarPlaceholder}>
                        <User size={12} />
                      </div>
                    )}
                  </div>
                  <span className={styles.userNameText}>{userProfile.username}</span>
                </Link>
              ) : userEmail && (
                <span className={styles.userEmail} title={userEmail}>
                  <ShieldCheck size={14} className={styles.shieldIcon} />
                  {userEmail.split('@')[0]}
                </span>
              )}
              <Link to="/admin" className={styles.adminNavLink}>
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className={styles.logoutButton}
                title="Encerrar sessão"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className={styles.loginLink}>
              <LogIn size={15} />
              Admin
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}


