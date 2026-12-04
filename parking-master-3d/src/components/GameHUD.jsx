import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { useControls } from '../game/controls/Controls'

export function GameHUD({ vehicleRef }) {
  const { gameState, currentLevel, missionData, sessionStats, setGameState, settings } = useGameStore()
  const { mobileHandlers } = useControls()
  const [speed, setSpeed] = useState(0)
  const [gear, setGear] = useState('P')
  const [cameraMode, setCameraMode] = useState('third')
  const needleRef = useRef(null)

  const timeElapsed = missionData ? Math.floor((Date.now() - sessionStats.startTime) / 1000) : 0
  const timeRemaining = missionData ? Math.max(0, missionData.timeLimit - timeElapsed) : 0
  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60

  useEffect(() => {
    const updateLoop = setInterval(() => {
      if (vehicleRef.current) {
        const s = vehicleRef.current.getSpeed?.() || 0
        setSpeed(Math.round(s))
        setGear(s > 1 ? 'D' : s < -1 ? 'R' : 'N')
      }
    }, 100)
    return () => clearInterval(updateLoop)
  }, [vehicleRef])

  useEffect(() => {
    if (needleRef.current && speed !== undefined) {
      const maxSpeed = 80
      const clampedSpeed = Math.min(speed, maxSpeed)
      const angle = -120 + (clampedSpeed / maxSpeed) * 240
      needleRef.current.style.transform = `translateX(-50%) rotate(${angle}deg)`
    }
  }, [speed])

  const handleCameraChange = () => {
    const modes = ['third', 'top', 'cockpit']
    const currentIndex = modes.indexOf(cameraMode)
    setCameraMode(modes[(currentIndex + 1) % modes.length])
  }

  if (gameState !== 'playing' && gameState !== 'paused') return null

  return (
    <div className="hud">
      <div className="hud-top">
        <div className="hud-level-info">
          <span className="hud-level-label">Level {currentLevel}</span>
          <span className="hud-level-name">{missionData?.name || 'Loading...'}</span>
        </div>
        <div className="hud-timer" style={{ color: timeRemaining < 30 ? 'var(--danger)' : 'var(--accent-primary)' }}>
          {minutes}:{seconds.toString().padStart(2, '0')}
        </div>
        <button className="hud-pause-btn" onClick={() => setGameState('paused')} aria-label="Pause">
          ⏸
        </button>
      </div>

      <div className="hud-objective">
        <span>MISSION OBJECTIVE</span>
        <strong>{missionData?.objective || 'Park in the marked space'}</strong>
      </div>

      <div className="hud-bottom">
        <div className="hud-speedometer">
          <div className="speedometer-gauge">
            <svg className="speedometer-bg" viewBox="0 0 140 140">
              <defs>
                <linearGradient id="gaugeGradient" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#00d46a" />
                  <stop offset="70%" stopColor="#00ff88" />
                  <stop offset="85%" stopColor="#ffaa00" />
                  <stop offset="100%" stopColor="#ff4444" />
                </linearGradient>
              </defs>
              <path
                d="M 70 130 A 60 60 0 0 1 130 70"
                fill="none"
                stroke="var(--border-color)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 70 130 A 60 60 0 0 1 130 70"
                fill="none"
                stroke="url(#gaugeGradient)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray="377"
                strokeDashoffset={377 - 377 * Math.min(speed / 80, 1)}
              />
            </svg>
            <div className="speedometer-needle" ref={needleRef}></div>
            <div className="speedometer-center"></div>
          </div>
          <div className="speed-readout">{speed}<span className="speed-unit"> KM/H</span></div>
          <div className="gear-display">{gear}</div>
        </div>

        <div className="hud-right-panel">
          <div className="hud-stats">
            <div className="stat-item">
              <span className="stat-icon">💥</span>
              <div>
                <span className="stat-value">{sessionStats.collisions}</span>
                <span className="stat-label">Collisions</span>
              </div>
            </div>
            <div className="stat-item">
              <span className="stat-icon">🔄</span>
              <div>
                <span className="stat-value">{sessionStats.corrections}</span>
                <span className="stat-label">Corrections</span>
              </div>
            </div>
          </div>
          <button className="hud-camera-btn" onClick={handleCameraChange} aria-label="Change Camera">📷</button>
        </div>
      </div>

      <div className="hud-guidance" id="parkingGuidance" style={{ display: 'none' }}>
        <span className="guidance-arrow">⬇</span>
        <span className="guidance-text" id="guidanceText">Align with parking space</span>
      </div>

      <div className="mobile-controls" id="mobileControls">
        <button
          className="control-btn control-steer-left"
          onTouchStart={mobileHandlers?.onSteerLeftStart}
          onTouchEnd={mobileHandlers?.onSteerLeftEnd}
          onTouchCancel={mobileHandlers?.onSteerLeftEnd}
          onMouseDown={mobileHandlers?.onSteerLeftStart}
          onMouseUp={mobileHandlers?.onSteerLeftEnd}
          onMouseLeave={mobileHandlers?.onSteerLeftEnd}
          aria-label="Steer Left"
        >◀</button>
        <button
          className="control-btn control-steer-right"
          onTouchStart={mobileHandlers?.onSteerRightStart}
          onTouchEnd={mobileHandlers?.onSteerRightEnd}
          onTouchCancel={mobileHandlers?.onSteerRightEnd}
          onMouseDown={mobileHandlers?.onSteerRightStart}
          onMouseUp={mobileHandlers?.onSteerRightEnd}
          onMouseLeave={mobileHandlers?.onSteerRightEnd}
          aria-label="Steer Right"
        >▶</button>
        <button
          className="control-btn control-accelerate"
          onTouchStart={mobileHandlers?.onAccelerateStart}
          onTouchEnd={mobileHandlers?.onAccelerateEnd}
          onTouchCancel={mobileHandlers?.onAccelerateEnd}
          onMouseDown={mobileHandlers?.onAccelerateStart}
          onMouseUp={mobileHandlers?.onAccelerateEnd}
          onMouseLeave={mobileHandlers?.onAccelerateEnd}
          aria-label="Accelerate"
        >▲</button>
        <button
          className="control-btn control-brake"
          onTouchStart={mobileHandlers?.onBrakeStart}
          onTouchEnd={mobileHandlers?.onBrakeEnd}
          onTouchCancel={mobileHandlers?.onBrakeEnd}
          onMouseDown={mobileHandlers?.onBrakeStart}
          onMouseUp={mobileHandlers?.onBrakeEnd}
          onMouseLeave={mobileHandlers?.onBrakeEnd}
          aria-label="Brake"
        >▼</button>
        <button
          className="control-btn control-handbrake"
          onTouchStart={mobileHandlers?.onHandbrakeStart}
          onTouchEnd={mobileHandlers?.onHandbrakeEnd}
          onTouchCancel={mobileHandlers?.onHandbrakeEnd}
          onMouseDown={mobileHandlers?.onHandbrakeStart}
          onMouseUp={mobileHandlers?.onHandbrakeEnd}
          onMouseLeave={mobileHandlers?.onHandbrakeEnd}
          aria-label="Handbrake"
        >⬤</button>
        <button
          className="control-btn control-camera"
          onClick={handleCameraChange}
          aria-label="Change Camera"
        >📷</button>
      </div>
    </div>
  )
}