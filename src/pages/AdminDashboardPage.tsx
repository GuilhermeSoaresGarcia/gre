import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ShieldCheck, LogOut, FileText, Gamepad2, Layers, ArrowRight } from 'lucide-react'

export const AdminDashboardPage: React.FC = () => {
  const { userEmail, logout } = useAuth()

  return (
    <main className="container" style={{ padding: '3rem 1.5rem', maxWidth: '1000px' }}>
      <article className="retro-card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-secondary)', marginBottom: '0.5rem' }}>
              <ShieldCheck size={20} />
              <span className="mono" style={{ fontSize: '0.85rem' }}>CONSOLE ADMIN PRIVILEGES ACTIVE</span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.5rem', fontSize: '2rem' }}>Admin Dashboard</h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Logged in as <strong className="mono" style={{ color: 'var(--text-primary)' }}>{userEmail}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="retro-button"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444', borderColor: '#ef4444' }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </article>

      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '1rem' }}>Management Modules</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        <div className="retro-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', marginBottom: '0.75rem' }}>
              <FileText size={22} />
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Reviews Manager</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Create, edit, publish, and delete game reviews, including score ratings and markdown bodies.
            </p>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--accent-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span>Full CRUD Ready</span>
            <ArrowRight size={14} />
          </div>
        </div>

        <div className="retro-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', marginBottom: '0.75rem' }}>
              <Gamepad2 size={22} />
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Games Catalog</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Manage game titles, slugs, cover art images, release years, and associations.
            </p>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--accent-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span>Full CRUD Ready</span>
            <ArrowRight size={14} />
          </div>
        </div>

        <div className="retro-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', marginBottom: '0.75rem' }}>
              <Layers size={22} />
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Metadata Lookup</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Manage Publishers, Genres, Platforms, and Play Environments with custom URLs.
            </p>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--accent-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span>Taxonomies</span>
            <ArrowRight size={14} />
          </div>
        </div>
      </div>

      <div style={{ marginTop: '3rem', textAlign: 'center' }}>
        <Link to="/" className="retro-button" style={{ textDecoration: 'none', display: 'inline-block' }}>
          ← Back to Public Archive
        </Link>
      </div>
    </main>
  )
}
