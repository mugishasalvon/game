import { useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { useGameStore } from './store/gameStore'
import { MainMenu } from './components/MainMenu'
import { GameCanvas } from './components/GameCanvas'
import { GameHUD } from './components/GameHUD'
import { PauseMenu } from './components/PauseMenu'
import { LevelSelector } from './components/LevelSelector'
import { Garage } from './components/Garage'
import { Settings } from './components/Settings'
import { MissionComplete } from './components/MissionComplete'
import { LoadingScreen } from './components/LoadingScreen'
import { ControlsProvider } from './game/controls/Controls'

function GameWrapper() {
  const { gameState, isLoading, initGame } = useGameStore()
  const vehicleRef = useRef(null)

  useEffect(() => {
    initGame()
  }, [initGame])

  if (isLoading) {
    return <LoadingScreen />
  }

  return (
    <ControlsProvider vehicleRef={vehicleRef}>
      <div className="game-container" style={{ width: '100%', height: '100%' }}>
        <Canvas
          camera={{ position: [0, 5, 10], fov: 60 }}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' }}
          shadows={true}
          style={{ width: '100%', height: '100%', touchAction: 'none' }}
        >
          <Physics gravity={[0, -9.81, 0]}>
            <GameCanvas vehicleRef={vehicleRef} />
          </Physics>
        </Canvas>

        <GameHUD vehicleRef={vehicleRef} />

        {gameState === 'menu' && <MainMenu />}
        {gameState === 'levelSelect' && <LevelSelector />}
        {gameState === 'garage' && <Garage />}
        {gameState === 'settings' && <Settings />}
        {gameState === 'paused' && <PauseMenu />}
        {gameState === 'missionComplete' && <MissionComplete />}
      </div>
    </ControlsProvider>
  )
}

export default function App() {
  return <GameWrapper />
}