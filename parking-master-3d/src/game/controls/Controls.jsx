import { useEffect, useRef, useCallback, createContext, useContext } from 'react'
import { useGameStore } from '../../store/gameStore'

const ControlsContext = createContext(null)

export function useKeyboardControls(vehicleRef) {
  const { settings, recordCollision } = useGameStore()
  const keysRef = useRef({ w: false, a: false, s: false, d: false, space: false })

  const handleKeyDown = useCallback((e) => {
    const key = e.key.toLowerCase()
    if (key in keysRef.current) {
      keysRef.current[key] = true
      e.preventDefault()
    }
    if (key === 'p' || key === 'P') {
      useGameStore.getState().setGameState('paused')
    }
    if (key === 'r' || key === 'R') {
      useGameStore.getState().restartLevel()
    }
  }, [])

  const handleKeyUp = useCallback((e) => {
    const key = e.key.toLowerCase()
    if (key in keysRef.current) {
      keysRef.current[key] = false
    }
  }, [])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [handleKeyDown, handleKeyUp])

  useEffect(() => {
    let lastSteer = 0
    const updateLoop = setInterval(() => {
      if (!vehicleRef.current) return

      const { w, a, s, d, space } = keysRef.current
      const sensitivity = settings.controlSensitivity

      let accelerate = 0
      let brake = 0
      let steer = 0
      let handbrake = false

      if (w) accelerate = 1 * sensitivity
      if (s) brake = 1 * sensitivity
      if (a) steer = -1 * sensitivity
      if (d) steer = 1 * sensitivity
      if (space) handbrake = true

      if (steer !== 0 && lastSteer !== steer) {
        useGameStore.getState().recordCorrection()
      }
      lastSteer = steer

      vehicleRef.current.setInput({ accelerate, brake, steer, handbrake })
    }, 16)

    return () => clearInterval(updateLoop)
  }, [vehicleRef, settings.controlSensitivity])

  return keysRef
}

export function useMobileControls(vehicleRef) {
  const { settings } = useGameStore()
  const touchRef = useRef({
    steerLeft: false,
    steerRight: false,
    accelerate: false,
    brake: false,
    handbrake: false
  })

  const setTouch = (action, value) => {
    touchRef.current[action] = value
  }

  useEffect(() => {
    let lastSteer = 0
    const updateLoop = setInterval(() => {
      if (!vehicleRef.current) return

      const { steerLeft, steerRight, accelerate, brake, handbrake } = touchRef.current
      const sensitivity = settings.controlSensitivity

      let steer = 0
      let accel = 0
      let brk = 0
      let hb = false

      if (steerLeft) steer = -1 * sensitivity
      if (steerRight) steer = 1 * sensitivity
      if (accelerate) accel = 1 * sensitivity
      if (brake) brk = 1 * sensitivity
      if (handbrake) hb = true

      if (steer !== 0 && lastSteer !== steer) {
        useGameStore.getState().recordCorrection()
      }
      lastSteer = steer

      vehicleRef.current.setInput({ accelerate: accel, brake: brk, steer, handbrake: hb })
    }, 16)

    return () => clearInterval(updateLoop)
  }, [vehicleRef, settings.controlSensitivity])

  const handlers = {
    onSteerLeftStart: () => setTouch('steerLeft', true),
    onSteerLeftEnd: () => setTouch('steerLeft', false),
    onSteerRightStart: () => setTouch('steerRight', true),
    onSteerRightEnd: () => setTouch('steerRight', false),
    onAccelerateStart: () => setTouch('accelerate', true),
    onAccelerateEnd: () => setTouch('accelerate', false),
    onBrakeStart: () => setTouch('brake', true),
    onBrakeEnd: () => setTouch('brake', false),
    onHandbrakeStart: () => setTouch('handbrake', true),
    onHandbrakeEnd: () => setTouch('handbrake', false)
  }

  return handlers
}

export function ControlsProvider({ children, vehicleRef }) {
  const keyboardControls = useKeyboardControls(vehicleRef)
  const mobileHandlers = useMobileControls(vehicleRef)

  return (
    <ControlsContext.Provider value={{ keyboardControls, mobileHandlers }}>
      {children}
    </ControlsContext.Provider>
  )
}

export function useControls() {
  return useContext(ControlsContext)
}