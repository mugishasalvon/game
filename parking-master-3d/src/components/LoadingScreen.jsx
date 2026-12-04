import { useState, useEffect } from 'react'

export function LoadingScreen() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + Math.random() * 15
      })
    }, 100)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="loading-screen">
      <div className="loading-content">
        <div className="logo">
          <svg viewBox="0 0 120 120" className="logo-icon">
            <defs>
              <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00d46a" />
                <stop offset="100%" stopColor="#00ff88" />
              </linearGradient>
            </defs>
            <path d="M60 10 L110 40 L110 80 L60 110 L10 80 L10 40 Z" fill="url(#logoGradient)" stroke="#00ff88" strokeWidth="2"/>
            <path d="M60 30 L95 50 L95 90 L60 110 L25 90 L25 50 Z" fill="none" stroke="#00ff88" strokeWidth="1.5" opacity="0.6"/>
            <circle cx="60" cy="60" r="20" fill="none" stroke="url(#logoGradient)" strokeWidth="3"/>
            <path d="M60 45 L55 55 L65 70" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h1 className="game-title">PARKING MASTER 3D</h1>
        <p className="game-subtitle">Realistic Car Parking Simulator</p>
        <div className="loading-bar-container">
          <div className="loading-bar" style={{ width: `${progress}%` }}></div>
        </div>
        <span className="loading-text">{Math.floor(progress)}%</span>
        <p className="loading-hint">Loading assets and initializing physics...</p>
      </div>
    </div>
  )
}