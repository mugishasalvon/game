import { useState } from 'react'
import { useGameStore } from '../store/gameStore'

const vehicleModels = {
  sedan_1: { name: 'Urban Sedan', category: 'Sedan', baseColor: '#2a5c8a' },
  sports_1: { name: 'Velocity GT', category: 'Sports', baseColor: '#c0392b' },
  suv_1: { name: 'Trailblazer X', category: 'SUV', baseColor: '#2c3e50' },
  hatchback_1: { name: 'City Hopper', category: 'Hatchback', baseColor: '#e74c3c' },
  luxury_1: { name: 'Sovereign', category: 'Luxury', baseColor: '#1a1a2e' }
}

const colorOptions = [
  '#2a5c8a', '#1a3a5c', '#3a7bc8', '#0d1b2a', // blues
  '#c0392b', '#8b0000', '#e74c3c', '#ff6b6b', // reds
  '#2c3e50', '#1a252f', '#34495e', '#000000', // darks
  '#e74c3c', '#f39c12', '#f1c40f', '#2ecc71', // brights
  '#9b59b6', '#8e44ad', '#e91e63', '#00bcd4'  // specials
]

export function Garage() {
  const { setGameState, vehicles, progress, currentVehicle, selectVehicle, updateVehicleColor } = useGameStore()
  const [selectedVehicleId, setSelectedVehicleId] = useState(currentVehicle)
  const [selectedColor, setSelectedColor] = useState(vehicles[currentVehicle]?.color || '#2a5c8a')

  const vehicle = vehicles[selectedVehicleId]
  const isUnlocked = vehicle?.unlocked || progress.unlockedVehicles.includes(selectedVehicleId)

  const handleSelectVehicle = (id) => {
    setSelectedVehicleId(id)
    setSelectedColor(vehicles[id]?.color || '#2a5c8a')
    selectVehicle(id)
  }

  const handleColorChange = (color) => {
    setSelectedColor(color)
    updateVehicleColor(selectedVehicleId, color)
  }

  return (
    <div className="pause-overlay" onClick={(e) => e.target === e.currentTarget && setGameState('menu')}>
      <div className="garage-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
        <header>
          <h2 className="garage-title">GARAGE</h2>
          <p className="pause-subtitle">Select and customize your vehicle</p>
        </header>

        <div className="garage-preview">
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            color: isUnlocked ? 'var(--text-primary)' : 'var(--text-muted)'
          }}>
            <div style={{
              width: '200px',
              height: '100px',
              background: selectedColor,
              borderRadius: '20px 20px 8px 8px',
              position: 'relative',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5), inset 0 -4px 16px rgba(0,0,0,0.3)'
            }}>
              <div style={{
                position: 'absolute',
                top: '10px',
                left: '15px',
                right: '15px',
                height: '12px',
                background: 'rgba(0,0,0,0.3)',
                borderRadius: '6px'
              }}></div>
              <div style={{
                position: 'absolute',
                bottom: '10px',
                left: '20px',
                width: '20px',
                height: '20px',
                background: '#333',
                borderRadius: '50%',
                boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.5)'
              }}></div>
              <div style={{
                position: 'absolute',
                bottom: '10px',
                right: '20px',
                width: '20px',
                height: '20px',
                background: '#333',
                borderRadius: '50%',
                boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.5)'
              }}></div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>{vehicle?.name || 'Unknown'}</h3>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{vehicle?.category}</span>
            </div>
            {!isUnlocked && (
              <div style={{
                background: 'rgba(255,68,68,0.1)',
                border: '1px solid var(--danger)',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '0.875rem',
                color: 'var(--danger)'
              }}>
                Locked - Complete level {Object.keys(vehicles).indexOf(selectedVehicleId) * 5} to unlock
              </div>
            )}
          </div>
        </div>

        <div className="vehicle-selector" role="listbox" aria-label="Select vehicle">
          {Object.entries(vehicles).map(([id, v]) => {
            const unlocked = v.unlocked || progress.unlockedVehicles.includes(id)
            const isSelected = id === selectedVehicleId
            return (
              <button
                key={id}
                className={`vehicle-thumb ${isSelected ? 'active' : ''} ${!unlocked ? 'locked' : ''}`}
                onClick={() => unlocked && handleSelectVehicle(id)}
                disabled={!unlocked}
                role="option"
                aria-selected={isSelected}
                style={{
                  background: unlocked ? v.color : 'var(--bg-secondary)',
                  opacity: unlocked ? 1 : 0.4
                }}
              >
                {v.name.charAt(0)}
              </button>
            )
          })}
        </div>

        {isUnlocked && (
          <div>
            <label className="settings-label">VEHICLE COLOR</label>
            <div className="color-picker" role="radiogroup" aria-label="Vehicle color">
              {colorOptions.map(color => (
                <button
                  key={color}
                  className={`color-option ${color === selectedColor ? 'selected' : ''}`}
                  onClick={() => handleColorChange(color)}
                  style={{ backgroundColor: color }}
                  role="radio"
                  aria-checked={color === selectedColor}
                  aria-label={`Color ${color}`}
                />
              ))}
            </div>
          </div>
        )}

        <div className="btn-group">
          <button className="panel-btn secondary" onClick={() => setGameState('menu')}>
            <span>←</span> BACK TO MENU
          </button>
        </div>
      </div>
    </div>
  )
}