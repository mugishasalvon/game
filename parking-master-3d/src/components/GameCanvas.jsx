import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vehicle } from '../game/vehicle/Vehicle'
import { Environment } from '../game/environment/Environment'
import { ParkingZone } from '../game/missions/ParkingZone'
import { Obstacles } from '../game/environment/Obstacles'
import { CameraSystem } from '../game/camera/CameraSystem'
import { useGameStore } from '../store/gameStore'
import * as THREE from 'three'

export function GameCanvas({ vehicleRef }) {
  const { scene, camera, gl } = useThree()
  const { gameState, currentLevel, missionData, currentVehicle, vehicles, completeMission, sessionStats, updateDistanceDriven } = useGameStore()

  const parkingZoneRef = useRef(null)
  const lastPosition = useRef(new THREE.Vector3())
  const missionCheckTimer = useRef(0)

  useEffect(() => {
    gl.shadowMap.enabled = true
    gl.shadowMap.type = THREE.PCFSoftShadowMap
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = 1.0
  }, [gl])

  useFrame((state, delta) => {
    if (gameState !== 'playing' || !vehicleRef.current) return

    const vehicle = vehicleRef.current
    vehicle.update(delta, state.pointer)

    const currentPos = vehicle.chassis.position.clone()
    const distance = currentPos.distanceTo(lastPosition.current)
    if (distance > 0.01) {
      updateDistanceDriven(distance)
      lastPosition.current.copy(currentPos)
    }

    missionCheckTimer.current += delta
    if (missionCheckTimer.current > 0.5 && parkingZoneRef.current) {
      missionCheckTimer.current = 0
      checkParkingCompletion(vehicle, parkingZoneRef.current, missionData)
    }
  })

  const checkParkingCompletion = (vehicle, zone, mission) => {
    if (!mission) return

    const chassisPos = vehicle.chassis.position
    const chassisQuat = vehicle.chassis.quaternion

    const zonePos = new THREE.Vector3(...mission.targetPosition)
    const zoneRot = mission.targetRotation || 0
    const zoneSize = mission.parkingZoneSize || [3.5, 6]

    const localPos = zonePos.clone().sub(chassisPos)
    const invQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -zoneRot)
    localPos.applyQuaternion(invQuat)

    const halfWidth = zoneSize[0] / 2
    const halfLength = zoneSize[1] / 2

    const inZone = Math.abs(localPos.x) < halfWidth * 0.8 && Math.abs(localPos.z) < halfLength * 0.8

    const vehicleYaw = new THREE.Euler().setFromQuaternion(chassisQuat, 'YXZ').y
    const targetYaw = zoneRot
    let angleDiff = Math.abs(vehicleYaw - targetYaw)
    angleDiff = Math.min(angleDiff, Math.PI * 2 - angleDiff)
    const aligned = angleDiff < 0.35

    const speed = vehicle.getSpeed()
    const stationary = speed < 0.5

    if (inZone && aligned && stationary) {
      const parkingError = Math.abs(localPos.x) / halfWidth + Math.abs(localPos.z) / halfLength + angleDiff / 0.35
      completeMission({ parkingError, collisions: sessionStats.collisions })
    }
  }

  return (
    <>
      <Environment level={currentLevel} mission={missionData} />
      <Vehicle
        ref={vehicleRef}
        vehicleId={currentVehicle}
        vehicleColor={vehicles[currentVehicle]?.color}
        spawnPosition={missionData?.spawnPosition || [0, 0.5, 15]}
        spawnRotation={missionData?.spawnRotation || Math.PI}
      />
      <ParkingZone
        ref={parkingZoneRef}
        position={missionData?.targetPosition || [0, 0.5, -15]}
        rotation={missionData?.targetRotation || 0}
        size={missionData?.parkingZoneSize || [3.5, 6]}
      />
      <Obstacles obstacles={missionData?.obstacles} />
      <CameraSystem vehicleRef={vehicleRef} />
    </>
  )
}