import { useGameStore } from '../store/gameStore'

export function PauseMenu() {
  const { setGameState, resumeGame, restartLevel } = useGameStore()

  return (
    <div className="pause-overlay" onClick={(e) => e.target === e.currentTarget && resumeGame()}>
      <div className="pause-panel" onClick={(e) => e.stopPropagation()}>
        <h2 className="pause-title">PAUSED</h2>
        <p className="pause-subtitle">Game is paused. Choose an option below.</p>
        <div className="btn-group">
          <button className="panel-btn primary" onClick={resumeGame}>
            <span>▶</span> RESUME
          </button>
          <button className="panel-btn secondary" onClick={restartLevel}>
            <span>↻</span> RESTART LEVEL
          </button>
          <button className="panel-btn secondary" onClick={() => setGameState('menu')}>
            <span>🏠</span> MAIN MENU
          </button>
          <button className="panel-btn secondary" onClick={() => setGameState('settings')}>
            <span>⚙</span> SETTINGS
          </button>
        </div>
      </div>
    </div>
  )
}