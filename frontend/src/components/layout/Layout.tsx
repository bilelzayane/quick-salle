import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import './Layout.css'
import Sidebar from './Sidebar'

// Layout principal contenant la barre latérale et le contenu de la page.
export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="layout-content">
        <button
          className={`mobile-menu-btn ${sidebarOpen ? 'hidden' : ''}`}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle menu"
        >
          ☰
        </button>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
      {sidebarOpen && (
        <div className="mobile-overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  )
}
