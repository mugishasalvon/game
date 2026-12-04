import { useGameStore } from '../store/gameStore'

export function MissionComplete() {
  const { gameState, setGameState, missionData, currentLevel, startLevel } = useGameStore()
  const result = missionData?.result

  if (!result) return null

  const nextLevel = currentLevel + 1
  const canContinue = nextLevel <= 20

  return (
    <div className="mission-overlay" onClick={(e) => e.target === e.currentTarget && setGameState('menu')}>
      <div className="mission-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <header>
          <h2 className="mission-title">MISSION COMPLETE</h2>
          <p className="mission-subtitle">Level {currentLevel} - {missionData?.name}</p>
        </header>

        <div className="mission-result">
          <div className="result-stars">
            {[1, 2, 3].map(s => (
              <span key={s} className={`result-star ${s <= result.stars ? 'filled' : ''}`} style={{ animationDelay: `${s * 0.15}s` }}>
                ★
              </span>
            ))}
          </div>
          <div className="result-score">{result.score.toLocaleString()}</div>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
            {result.stars === 3 ? 'Perfect Parking!' : result.stars === 2 ? 'Great Job!' : result.stars === 1 ? 'Good Effort!' : 'Try Again'}
          </p>
        </div>

        <div className="result-stats">
          <div className="result-stat">
            <div className="result-stat-value">{result.time.toFixed(1)}s</div>
            <div className="result-stat-label">Time</div>
          </div>
          <div className="result-stat">
            <div className="result-stat-value">{result.accuracy.toFixed(0)}%</div>
            <div className="result-stat-label">Accuracy</div>
          </div>
          <div className="result-stat">
            <div className="result-stat-value">{result.collisions}</div>
            <div className="result-stat-label">Collisions</div>
          </div>
        </div>

        <div className="btn-group">
          {canContinue && (
            <button className="panel-btn primary" onClick={() => startLevel(nextLevel)}>
              <span>▶</span> NEXT LEVEL
            </button>
          )}
          <button className="panel-btn secondary" onClick={() => setGameState('levelSelect')}>
            <span>📋</span> LEVEL SELECT
          </button>
          <button className="panel-btn secondary" onClick={() => setGameState('menu')}>
            <span>🏠</span> MAIN MENU
          </button>
          <button className="panel-btn secondary" onClick={() => startLevel(currentLevel)}>
            <span>↻</span> RETRY
          </button>
        </div>
      </div>
    </div>
  )
}