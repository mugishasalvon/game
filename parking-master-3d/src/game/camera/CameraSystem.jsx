import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useGameStore } from '../../store/gameStore'
import { useRef, useEffect, useState } from 'react'

export function CameraSystem({ vehicleRef }) {
  const { camera } = useThree()
  const { settings } = useGameStore()
  const cameraModeRef = useRef(0)
  const targetPositionRef = useRef(new THREE.Vector3())
  const currentPositionRef = useRef(new THREE.Vector3())
  const targetLookAtRef = useRef(new THREE.Vector3())
  const currentLookAtRef = useRef(new THREE.Vector3())

  const modes = [
    { name: 'third', offset: new THREE.Vector3(0, 3.5, 7), lookAtOffset: new THREE.Vector3(0, 1, 0) },
    { name: 'top', offset: new THREE.Vector3(0, 15, 0), lookAtOffset: new THREE.Vector3(0, 0, 0) },
    { name: 'cockpit', offset: new THREE.Vector3(0, 1.4, 0.5), lookAtOffset: new THREE.Vector3(0, 1.2, 5) }
  ]

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'c' || e.key === 'C') {
        cameraModeRef.current = (cameraModeRef.current + 1) % modes.length
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useFrame((state, delta) => {
    if (!vehicleRef.current?.chassis) return

    const vehicle = vehicleRef.current
    const chassis = vehicle.chassis
    const mode = modes[cameraModeRef.current]

    const vehiclePos = new THREE.Vector3().copy(chassis.position)
    const vehicleQuat = new THREE.Quaternion().copy(chassis.quaternion)

    const worldOffset = mode.offset.clone().applyQuaternion(vehicleQuat)
    const targetPos = vehiclePos.clone().add(worldOffset)

    const worldLookAt = mode.lookAtOffset.clone().applyQuaternion(vehicleQuat)
    const targetLookAt = vehiclePos.clone().add(worldLookAt)

    const lerpFactor = 1 - Math.exp(-delta * 8 * settings.cameraSensitivity)

    currentPositionRef.current.lerp(targetPos, lerpFactor)
    currentLookAtRef.current.lerp(targetLookAt, lerpFactor)

    camera.position.copy(currentPositionRef.current)
    camera.lookAt(currentLookAtRef.current)

    if (mode.name === 'cockpit') {
      camera.quaternion.slerp(vehicleQuat, lerpFactor * 2)
    }
  })

  return null
}

export function useCameraControls() {
  const [cameraMode, setCameraMode] = useState(0)

  const modes = ['third', 'top', 'cockpit']

  const cycleCamera = () => {
    setCameraMode(prev => (prev + 1) % modes.length)
  }

  return { cameraMode: modes[cameraMode], cycleCamera }
}