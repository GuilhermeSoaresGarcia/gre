import React, { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { resolveApiUrl, getUserAvatarUrl } from '../api/endpoints'
import { LogIn, Library, BookOpen, User, Sun, Moon } from 'lucide-react'
import styles from './Navbar.module.css'
import zr_logo from '../assets/zr_logo.png'

export const Navbar: React.FC = () => {
  const { isAuthenticated, userProfile } = useAuth()
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('theme')
    return (saved === 'light' || saved === 'dark') ? saved : 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))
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
            to="/reviews"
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
          <button
            type="button"
            role="switch"
            aria-checked={theme === 'light'}
            aria-label="Alternar tema claro/escuro"
            onClick={toggleTheme}
            className={styles.themeToggle}
          >
            <span className={styles.themeToggleTrack}>
              <span className={styles.themeToggleThumb}>
                {theme === 'light' ? <Sun size={13} /> : <Moon size={13} />}
              </span>
            </span>
          </button>

          {isAuthenticated ? (
            <div className={styles.authGroup}>
              {userProfile && (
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
              )}
            </div>
          ) : (
            <Link to="/login" className={styles.loginLink}>
              <LogIn size={15} />
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}





