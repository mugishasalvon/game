import { useState } from 'react'
import { useGameStore } from '../store/gameStore'

export function MainMenu() {
  const { setGameState, startLevel, progress, currentVehicle, vehicles } = useGameStore()
  const [showControls, setShowControls] = useState(false)
  const completedCount = Object.values(progress.completedLevels).filter(Boolean).length
  const selectedVehicle = vehicles[currentVehicle]

  return (
    <div className="main-menu">
      <div className="menu-background">
        <div className="bg-layer"></div>
        <div className="bg-particles"></div>
      </div>

      <div className="menu-foreground">
        <section className="menu-primary">
          <header className="menu-header">
            <div className="logo-container">
            <svg viewBox="0 0 120 120" className="menu-logo-icon">
              <defs>
                <linearGradient id="menuLogoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#54d6d1" />
                  <stop offset="100%" stopColor="#9af0d8" />
                </linearGradient>
              </defs>
              <path d="M60 10 L110 40 L110 80 L60 110 L10 80 L10 40 Z" fill="url(#menuLogoGradient)" stroke="#9af0d8" strokeWidth="2"/>
              <path d="M60 30 L95 50 L95 90 L60 110 L25 90 L25 50 Z" fill="none" stroke="#9af0d8" strokeWidth="1.5" opacity="0.6"/>
              <circle cx="60" cy="60" r="20" fill="none" stroke="url(#menuLogoGradient)" strokeWidth="3"/>
              <path d="M60 45 L55 55 L65 70" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
              <div className="title-group">
                <span className="menu-kicker">PRECISION DRIVING SIMULATOR</span>
                <h1 className="game-title">PARKING<br />MASTER <span>3D</span></h1>
                <span className="game-subtitle">Every space is a new challenge.</span>
              </div>
            </div>
          </header>

          <nav className="menu-nav" aria-label="Main menu">
            <button className="menu-btn primary" onClick={() => startLevel(1)}>
              <span className="btn-icon" aria-hidden="true">▶</span>
              <span className="btn-text">START DRIVING<small>Continue with level 01</small></span>
              <span className="btn-arrow" aria-hidden="true">↗</span>
            </button>
            <div className="menu-link-row">
              <button className="menu-btn" onClick={() => setGameState('levelSelect')}>
                <span className="btn-icon" aria-hidden="true">01</span>
                <span className="btn-text">MISSIONS</span>
              </button>
              <button className="menu-btn" onClick={() => setGameState('garage')}>
                <span className="btn-icon" aria-hidden="true">02</span>
                <span className="btn-text">GARAGE</span>
              </button>
            </div>
            <div className="menu-link-row">
              <button className="menu-btn" onClick={() => setGameState('settings')}>
                <span className="btn-icon" aria-hidden="true">03</span>
                <span className="btn-text">SETTINGS</span>
              </button>
              <button className="menu-btn" onClick={() => setShowControls(!showControls)} aria-expanded={showControls}>
                <span className="btn-icon" aria-hidden="true">?</span>
                <span className="btn-text">CONTROLS</span>
              </button>
            </div>
          </nav>

          {showControls && (
            <div className="menu-controls" role="status">
              <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Drive</span>
              <span><kbd>SPACE</kbd> Handbrake</span>
              <span><kbd>C</kbd> Camera <kbd>P</kbd> Pause</span>
            </div>
          )}
        </section>

        <aside className="menu-showcase" aria-label="Driver profile">
          <div className="showcase-topline"><span className="status-dot" /> CITY PARKING • SEASON 01</div>
          <div className="showcase-copy">
            <span className="showcase-label">YOUR NEXT DRIVE</span>
            <h2>Master the<br />perfect park.</h2>
            <p>Navigate tight spaces, beat the clock, and make every move count.</p>
          </div>
          <div className="showcase-card">
            <div className="showcase-card-heading">
              <span className="vehicle-swatch" style={{ backgroundColor: selectedVehicle?.color || '#48a9c5' }} />
              <div><span className="showcase-label">CURRENT VEHICLE</span><strong>{selectedVehicle?.name || 'Urban Sedan'}</strong></div>
              <button className="showcase-garage-link" onClick={() => setGameState('garage')} aria-label="Open garage">↗</button>
            </div>
            <div className="showcase-stats">
              <div><strong>{String(completedCount).padStart(2, '0')}<small>/20</small></strong><span>MISSIONS</span></div>
              <div><strong>{progress.totalScore.toLocaleString()}</strong><span>TOTAL SCORE</span></div>
              <div><strong>{progress.unlockedVehicles.length}<small>/5</small></strong><span>VEHICLES</span></div>
            </div>
          </div>
          <footer className="menu-footer">
            <span>v1.0.0</span><span>© 2026 PARKING MASTER 3D</span>
          </footer>
        </aside>
      </div>
    </div>
  )
}