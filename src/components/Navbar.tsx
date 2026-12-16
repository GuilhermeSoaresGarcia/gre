import React from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ShieldCheck, LogIn, LogOut, LayoutDashboard, Library, BookOpen } from 'lucide-react'
import styles from './Navbar.module.css'
import zr_logo from '../assets/zr_logo.png'

export const Navbar: React.FC = () => {
  const { isAuthenticated, userEmail, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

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
              {userEmail && (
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

