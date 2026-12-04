import { useState } from 'react'
import { useGameStore } from '../store/gameStore'

export function Settings() {
  const { setGameState, settings, updateSettings, resetProgress } = useGameStore()
  const [localSettings, setLocalSettings] = useState(settings)

  const handleChange = (key, value) => {
    const newSettings = { ...localSettings, [key]: value }
    setLocalSettings(newSettings)
    updateSettings(newSettings)
  }

  return (
    <div className="pause-overlay" onClick={(e) => e.target === e.currentTarget && setGameState('menu')}>
      <div className="settings-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <header>
          <h2 className="settings-title">SETTINGS</h2>
          <p className="pause-subtitle">Configure your game preferences</p>
        </header>

        <div className="settings-section">
          <label className="settings-label">GRAPHICS QUALITY</label>
          <select className="settings-select" value={localSettings.graphicsQuality} onChange={(e) => handleChange('graphicsQuality', e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="settings-section">
          <label className="settings-label">SOUND VOLUME: {Math.round(localSettings.soundVolume * 100)}%</label>
          <input type="range" className="settings-slider" min="0" max="1" step="0.1" value={localSettings.soundVolume} onChange={(e) => handleChange('soundVolume', parseFloat(e.target.value))} />
        </div>

        <div className="settings-section">
          <label className="settings-label">MUSIC VOLUME: {Math.round(localSettings.musicVolume * 100)}%</label>
          <input type="range" className="settings-slider" min="0" max="1" step="0.1" value={localSettings.musicVolume} onChange={(e) => handleChange('musicVolume', parseFloat(e.target.value))} />
        </div>

        <div className="settings-section">
          <label className="settings-label">CONTROL SENSITIVITY: {localSettings.controlSensitivity.toFixed(1)}</label>
          <input type="range" className="settings-slider" min="0.5" max="2" step="0.1" value={localSettings.controlSensitivity} onChange={(e) => handleChange('controlSensitivity', parseFloat(e.target.value))} />
        </div>

        <div className="settings-section">
          <label className="settings-label">CAMERA SENSITIVITY: {localSettings.cameraSensitivity.toFixed(1)}</label>
          <input type="range" className="settings-slider" min="0.5" max="2" step="0.1" value={localSettings.cameraSensitivity} onChange={(e) => handleChange('cameraSensitivity', parseFloat(e.target.value))} />
        </div>

        <div className="settings-section">
          <label className="settings-label">LANGUAGE</label>
          <select className="settings-select" value={localSettings.language} onChange={(e) => handleChange('language', e.target.value)}>
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
            <option value="ja">日本語</option>
            <option value="ko">한국어</option>
            <option value="zh">中文</option>
          </select>
        </div>

        <div className="settings-section">
          <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
            <input type="checkbox" checked={localSettings.performanceMode} onChange={(e) => handleChange('performanceMode', e.target.checked)} style={{ accentColor: 'var(--accent-primary)', width: '18px', height: '18px' }} />
            <span>PERFORMANCE MODE (Reduced effects)</span>
          </label>
        </div>

        <div className="settings-section" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '24px', marginTop: '8px' }}>
          <button className="panel-btn danger" onClick={() => {
            if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
              resetProgress()
            }
          }}>
            <span>🗑</span> RESET ALL PROGRESS
          </button>
        </div>

        <div className="btn-group">
          <button className="panel-btn secondary" onClick={() => setGameState('menu')}>
            <span>←</span> BACK TO MENU
          </button>
        </div>
      </div>
    </div>
  )
}