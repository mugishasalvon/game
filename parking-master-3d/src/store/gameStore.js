import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const initialSettings = {
  graphicsQuality: 'high',
  soundVolume: 0.7,
  musicVolume: 0.5,
  controlSensitivity: 1.0,
  cameraSensitivity: 1.0,
  language: 'en',
  performanceMode: false
}

const initialProgress = {
  completedLevels: {},
  starRatings: {},
  unlockedVehicles: ['sedan_1'],
  selectedVehicle: 'sedan_1',
  totalPlaytime: 0,
  totalScore: 0,
  bestTimes: {}
}

const initialVehicleData = {
  sedan_1: {
    id: 'sedan_1',
    name: 'Urban Sedan',
    category: 'sedan',
    color: '#b83b43',
    specs: { mass: 1400, maxSpeed: 160, acceleration: 6.5, handling: 7.0, braking: 7.5 },
    unlocked: true,
    price: 0
  },
  sports_1: {
    id: 'sports_1',
    name: 'Velocity GT',
    category: 'sports',
    color: '#c0392b',
    specs: { mass: 1200, maxSpeed: 280, acceleration: 4.2, handling: 8.5, braking: 8.0 },
    unlocked: false,
    price: 50000
  },
  suv_1: {
    id: 'suv_1',
    name: 'Trailblazer X',
    category: 'suv',
    color: '#2c3e50',
    specs: { mass: 1900, maxSpeed: 180, acceleration: 8.0, handling: 5.5, braking: 6.0 },
    unlocked: false,
    price: 75000
  },
  hatchback_1: {
    id: 'hatchback_1',
    name: 'City Hopper',
    category: 'hatchback',
    color: '#e74c3c',
    specs: { mass: 1100, maxSpeed: 150, acceleration: 7.0, handling: 8.0, braking: 7.0 },
    unlocked: false,
    price: 30000
  },
  luxury_1: {
    id: 'luxury_1',
    name: 'Sovereign',
    category: 'luxury',
    color: '#1a1a2e',
    specs: { mass: 1800, maxSpeed: 250, acceleration: 5.0, handling: 7.5, braking: 8.5 },
    unlocked: false,
    price: 150000
  }
}

export const useGameStore = create(
  persist(
    (set, get) => ({
      gameState: 'menu',
      isLoading: true,
      settings: initialSettings,
      progress: initialProgress,
      vehicles: initialVehicleData,
      currentLevel: 1,
      currentVehicle: 'sedan_1',
      missionData: null,
      sessionStats: {
        startTime: 0,
        collisions: 0,
        corrections: 0,
        distanceDriven: 0
      },

      initGame: () => {
        setTimeout(() => {
          set({ isLoading: false })
        }, 1500)
      },

      setGameState: (state) => set({ gameState: state }),

      startLevel: (levelId) => {
        const level = getLevelData(levelId)
        set({
          gameState: 'playing',
          currentLevel: levelId,
          missionData: level,
          sessionStats: {
            startTime: Date.now(),
            collisions: 0,
            corrections: 0,
            distanceDriven: 0
          }
        })
      },

      pauseGame: () => set({ gameState: 'paused' }),
      resumeGame: () => set({ gameState: 'playing' }),
      restartLevel: () => {
        const { currentLevel } = get()
        get().startLevel(currentLevel)
      },

      completeMission: (stats) => {
        const { currentLevel, progress, sessionStats } = get()
        const timeTaken = (Date.now() - sessionStats.startTime) / 1000
        const accuracy = Math.max(0, 100 - stats.parkingError * 2)
        const timeScore = Math.max(0, 100 - timeTaken / 2)
        const collisionPenalty = Math.min(50, stats.collisions * 10)
        const baseScore = Math.round((accuracy + timeScore) / 2 - collisionPenalty)
        const stars = baseScore >= 90 ? 3 : baseScore >= 70 ? 2 : baseScore >= 50 ? 1 : 0

        const newCompleted = { ...progress.completedLevels, [currentLevel]: true }
        const newStars = { ...progress.starRatings, [currentLevel]: stars }
        const newBestTimes = { ...progress.bestTimes }
        if (!newBestTimes[currentLevel] || timeTaken < newBestTimes[currentLevel]) {
          newBestTimes[currentLevel] = timeTaken
        }

        let newUnlocked = [...progress.unlockedVehicles]
        if (stars >= 2 && currentLevel % 5 === 0) {
          const vehicleKeys = Object.keys(get().vehicles)
          const nextLocked = vehicleKeys.find(v => !newUnlocked.includes(v))
          if (nextLocked) newUnlocked.push(nextLocked)
        }

        set({
          gameState: 'missionComplete',
          progress: {
            ...progress,
            completedLevels: newCompleted,
            starRatings: newStars,
            bestTimes: newBestTimes,
            unlockedVehicles: newUnlocked,
            totalScore: progress.totalScore + baseScore,
            totalPlaytime: progress.totalPlaytime + timeTaken
          },
          missionData: {
            ...get().missionData,
            result: { stars, score: baseScore, time: timeTaken, accuracy, collisions: stats.collisions }
          }
        })
      },

      recordCollision: () => set((state) => ({
        sessionStats: { ...state.sessionStats, collisions: state.sessionStats.collisions + 1 }
      })),

      recordCorrection: () => set((state) => ({
        sessionStats: { ...state.sessionStats, corrections: state.sessionStats.corrections + 1 }
      })),

      updateDistanceDriven: (distance) => set((state) => ({
        sessionStats: { ...state.sessionStats, distanceDriven: state.sessionStats.distanceDriven + distance }
      })),

      selectVehicle: (vehicleId) => set({ currentVehicle: vehicleId, progress: { ...get().progress, selectedVehicle: vehicleId } }),

      updateVehicleColor: (vehicleId, color) => set((state) => ({
        vehicles: {
          ...state.vehicles,
          [vehicleId]: { ...state.vehicles[vehicleId], color }
        }
      })),

      unlockVehicle: (vehicleId) => set((state) => ({
        progress: { ...state.progress, unlockedVehicles: [...state.progress.unlockedVehicles, vehicleId] }
      })),

      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),

      resetProgress: () => set({
        progress: initialProgress,
        vehicles: initialVehicleData,
        currentVehicle: 'sedan_1'
      })
    }),
    {
      name: 'parking-master-3d-save',
      partialize: (state) => ({
        settings: state.settings,
        progress: state.progress,
        vehicles: state.vehicles,
        currentVehicle: state.currentVehicle
      })
    }
  )
)

function getLevelData(levelId) {
  const levels = {
    1: { id: 1, name: 'Service Station Parking', objective: 'Drive to the parking area', difficulty: 1, type: 'forward', timeLimit: 120, collisionLimit: 3, targetPosition: [0, 0.5, -15], targetRotation: 0, spawnPosition: [0, 0.5, 15], spawnRotation: Math.PI, parkingZoneSize: [3.5, 6], environment: 'gasStation' },
    2: { id: 2, name: 'Reverse Parking', difficulty: 2, type: 'reverse', timeLimit: 120, collisionLimit: 3, targetPosition: [0, 0.5, -15], targetRotation: 0, spawnPosition: [0, 0.5, 15], spawnRotation: Math.PI, parkingZoneSize: [3.5, 6] },
    3: { id: 3, name: 'Between Two Vehicles', difficulty: 3, type: 'parallel', timeLimit: 150, collisionLimit: 2, targetPosition: [0, 0.5, -15], targetRotation: 0, spawnPosition: [0, 0.5, 15], spawnRotation: Math.PI, parkingZoneSize: [3, 5.5], obstacles: [{ type: 'vehicle', position: [-2, 0.5, -15], rotation: 0 }, { type: 'vehicle', position: [2, 0.5, -15], rotation: 0 }] },
    4: { id: 4, name: 'Narrow Space', difficulty: 4, type: 'narrow', timeLimit: 150, collisionLimit: 1, targetPosition: [0, 0.5, -15], targetRotation: 0, spawnPosition: [0, 0.5, 15], spawnRotation: Math.PI, parkingZoneSize: [2.8, 5] },
    5: { id: 5, name: 'Obstacle Course', difficulty: 5, type: 'obstacles', timeLimit: 180, collisionLimit: 2, targetPosition: [0, 0.5, -20], targetRotation: 0, spawnPosition: [0, 0.5, 20], spawnRotation: Math.PI, parkingZoneSize: [3.5, 6], obstacles: [{ type: 'cone', position: [-3, 0.5, 5] }, { type: 'cone', position: [3, 0.5, 5] }, { type: 'cone', position: [-3, 0.5, 0] }, { type: 'cone', position: [3, 0.5, 0] }, { type: 'cone', position: [-3, 0.5, -5] }, { type: 'cone', position: [3, 0.5, -5] }, { type: 'barrier', position: [0, 0.5, 10], rotation: Math.PI / 2, size: [8, 1, 0.5] }] },
    6: { id: 6, name: 'Parallel Parking', difficulty: 6, type: 'parallel', timeLimit: 180, collisionLimit: 2, targetPosition: [4, 0.5, 0], targetRotation: Math.PI / 2, spawnPosition: [-10, 0.5, 5], spawnRotation: 0, parkingZoneSize: [2.5, 6], obstacles: [{ type: 'vehicle', position: [4, 0.5, -5], rotation: Math.PI / 2 }, { type: 'vehicle', position: [4, 0.5, 5], rotation: Math.PI / 2 }] },
    7: { id: 7, name: 'Underground Garage', difficulty: 7, type: 'garage', timeLimit: 200, collisionLimit: 2, targetPosition: [0, -4.5, -15], targetRotation: 0, spawnPosition: [0, -4.5, 20], spawnRotation: Math.PI, parkingZoneSize: [3.5, 6], environment: 'underground' },
    8: { id: 8, name: 'Multi-Floor Parking', difficulty: 8, type: 'multi', timeLimit: 240, collisionLimit: 3, targetPosition: [0, 5.5, -15], targetRotation: 0, spawnPosition: [0, -4.5, 20], spawnRotation: Math.PI, parkingZoneSize: [3.5, 6], environment: 'multifloor' },
    9: { id: 9, name: 'City Street Parking', difficulty: 9, type: 'street', timeLimit: 180, collisionLimit: 2, targetPosition: [3.5, 0.5, 0], targetRotation: Math.PI / 2, spawnPosition: [-15, 0.5, 10], spawnRotation: 0, parkingZoneSize: [2.8, 5.5], environment: 'street' },
    10: { id: 10, name: 'Office Building', difficulty: 10, type: 'office', timeLimit: 180, collisionLimit: 2, targetPosition: [0, 0.5, -15], targetRotation: 0, spawnPosition: [0, 0.5, 20], spawnRotation: Math.PI, parkingZoneSize: [3.5, 6], environment: 'office' },
    11: { id: 11, name: 'Tight Corner Entry', difficulty: 11, type: 'tight', timeLimit: 180, collisionLimit: 1, targetPosition: [-5, 0.5, -15], targetRotation: -Math.PI / 4, spawnPosition: [10, 0.5, 15], spawnRotation: Math.PI, parkingZoneSize: [3, 5.5] },
    12: { id: 12, name: 'Reverse Into Narrow', difficulty: 12, type: 'reversenarrow', timeLimit: 200, collisionLimit: 1, targetPosition: [0, 0.5, -15], targetRotation: 0, spawnPosition: [0, 0.5, 20], spawnRotation: Math.PI, parkingZoneSize: [2.6, 5] },
    13: { id: 13, name: 'Multi-Car Sandwich', difficulty: 13, type: 'sandwich', timeLimit: 200, collisionLimit: 1, targetPosition: [0, 0.5, 0], targetRotation: 0, spawnPosition: [0, 0.5, 25], spawnRotation: Math.PI, parkingZoneSize: [3, 5.5], obstacles: [{ type: 'vehicle', position: [-2.5, 0.5, 0], rotation: 0 }, { type: 'vehicle', position: [2.5, 0.5, 0], rotation: 0 }, { type: 'vehicle', position: [0, 0.5, -6], rotation: 0 }, { type: 'vehicle', position: [0, 0.5, 6], rotation: 0 }] },
    14: { id: 14, name: 'Pillar Maze', difficulty: 14, type: 'maze', timeLimit: 240, collisionLimit: 2, targetPosition: [0, 0.5, -20], targetRotation: 0, spawnPosition: [0, 0.5, 20], spawnRotation: Math.PI, parkingZoneSize: [3.5, 6], obstacles: [{ type: 'pillar', position: [-4, 0.5, 10] }, { type: 'pillar', position: [4, 0.5, 10] }, { type: 'pillar', position: [-4, 0.5, 0] }, { type: 'pillar', position: [4, 0.5, 0] }, { type: 'pillar', position: [-4, 0.5, -10] }, { type: 'pillar', position: [4, 0.5, -10] }] },
    15: { id: 15, name: 'Night Parking', difficulty: 15, type: 'night', timeLimit: 180, collisionLimit: 2, targetPosition: [0, 0.5, -15], targetRotation: 0, spawnPosition: [0, 0.5, 20], spawnRotation: Math.PI, parkingZoneSize: [3.5, 6], environment: 'night' },
    16: { id: 16, name: 'Valet Challenge', difficulty: 16, type: 'valet', timeLimit: 150, collisionLimit: 0, targetPosition: [0, 0.5, -10], targetRotation: 0, spawnPosition: [0, 0.5, 15], spawnRotation: Math.PI, parkingZoneSize: [3, 5] },
    17: { id: 17, name: 'Loading Dock', difficulty: 17, type: 'dock', timeLimit: 200, collisionLimit: 1, targetPosition: [0, 1, -20], targetRotation: 0, spawnPosition: [0, 0.5, 25], spawnRotation: Math.PI, parkingZoneSize: [4, 7], environment: 'dock' },
    18: { id: 18, name: 'Rooftop Precision', difficulty: 18, type: 'rooftop', timeLimit: 180, collisionLimit: 1, targetPosition: [0, 12.5, -10], targetRotation: 0, spawnPosition: [0, 12.5, 20], spawnRotation: Math.PI, parkingZoneSize: [3, 5.5], environment: 'rooftop' },
    19: { id: 19, name: 'Ultimate Gauntlet', difficulty: 19, type: 'gauntlet', timeLimit: 300, collisionLimit: 2, targetPosition: [0, 0.5, -25], targetRotation: 0, spawnPosition: [0, 0.5, 30], spawnRotation: Math.PI, parkingZoneSize: [3.5, 6], obstacles: Array.from({ length: 20 }, (_, i) => ({ type: i % 3 === 0 ? 'cone' : i % 3 === 1 ? 'barrier' : 'pillar', position: [(i % 4 - 1.5) * 4, 0.5, -i * 2] })) },
    20: { id: 20, name: 'Master Parking', difficulty: 20, type: 'master', timeLimit: 240, collisionLimit: 1, targetPosition: [5, 0.5, -5], targetRotation: Math.PI / 4, spawnPosition: [-10, 0.5, 20], spawnRotation: 0, parkingZoneSize: [2.5, 5], obstacles: [{ type: 'vehicle', position: [5, 0.5, -12], rotation: Math.PI / 4 }, { type: 'vehicle', position: [5, 0.5, 2], rotation: Math.PI / 4 }, { type: 'pillar', position: [8, 0.5, -5] }, { type: 'pillar', position: [2, 0.5, -5] }] }
  }
  return levels[levelId] || levels[1]
}