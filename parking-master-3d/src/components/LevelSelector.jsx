import { useGameStore } from '../store/gameStore'

export function LevelSelector() {
  const { setGameState, startLevel, progress } = useGameStore()
  const { completedLevels, starRatings } = progress

  const levels = Array.from({ length: 20 }, (_, i) => i + 1)
  const maxUnlocked = Math.max(...levels.filter(l => completedLevels[l - 1] || l === 1), 1)

  return (
    <div className="pause-overlay" onClick={(e) => e.target === e.currentTarget && setGameState('menu')}>
      <div className="selector-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
        <header>
          <h2 className="selector-title">LEVEL SELECTION</h2>
          <p className="pause-subtitle">Choose a level to play. Complete levels to unlock new ones.</p>
        </header>
        <div className="level-grid">
          {levels.map(level => {
            const completed = completedLevels[level]
            const stars = starRatings[level] || 0
            const unlocked = level <= maxUnlocked + 1 || completed
            let difficultyClass = 'difficulty-easy'
            if (level > 15) difficultyClass = 'difficulty-hard'
            else if (level > 8) difficultyClass = 'difficulty-medium'

            return (
              <button
                key={level}
                className={`level-card ${completed ? 'completed' : ''} ${!unlocked ? 'locked' : ''}`}
                onClick={() => unlocked && startLevel(level)}
                disabled={!unlocked}
                style={{ opacity: unlocked ? 1 : 0.5 }}
              >
                <span className={`level-difficulty ${difficultyClass}`}>
                  {level > 15 ? 'HARD' : level > 8 ? 'MED' : 'EASY'}
                </span>
                <div className="level-number">{level}</div>
                <div className="level-name">Level {level}</div>
                <div className="level-stars">
                  {[1, 2, 3].map(s => (
                    <span key={s} className={`star ${s <= stars ? 'filled' : ''}`}>★</span>
                  ))}
                </div>
                {!unlocked && <span className="lock-icon">🔒</span>}
              </button>
            )
          })}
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