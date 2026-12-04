import * as THREE from 'three'
import { useRef, useEffect, useImperativeHandle, forwardRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useRapier, RigidBody, ConvexHullCollider } from '@react-three/rapier'

export const Vehicle = forwardRef((props, ref) => {
  const { vehicleId, vehicleColor, spawnPosition, spawnRotation } = props
  const { world, Rapier } = useRapier()

  const rigidBodyRef = useRef(null)
  const wheelRefs = useRef({ fl: null, fr: null, rl: null, rr: null })
  const vehicleRef = useRef(null)
  const inputRef = useRef({ accelerate: 0, brake: 0, steer: 0, handbrake: false })

  // Three.js objects synced with physics body
  const chassisThreeRef = useRef({ position: new THREE.Vector3(), quaternion: new THREE.Quaternion() })

  const vehicleData = {
    sedan_1: { mass: 1400, wheelBase: 2.7, trackWidth: 1.6, maxSpeed: 45, maxTorque: 400, brakeForce: 8000, steeringAngle: 0.55, suspensionStiffness: 35, suspensionDamping: 4.5, suspensionLength: 0.15 },
    sports_1: { mass: 1200, wheelBase: 2.6, trackWidth: 1.55, maxSpeed: 78, maxTorque: 550, brakeForce: 10000, steeringAngle: 0.5, suspensionStiffness: 45, suspensionDamping: 5.5, suspensionLength: 0.12 },
    suv_1: { mass: 1900, wheelBase: 2.9, trackWidth: 1.7, maxSpeed: 50, maxTorque: 450, brakeForce: 9000, steeringAngle: 0.48, suspensionStiffness: 30, suspensionDamping: 4, suspensionLength: 0.2 },
    hatchback_1: { mass: 1100, wheelBase: 2.5, trackWidth: 1.5, maxSpeed: 42, maxTorque: 350, brakeForce: 7000, steeringAngle: 0.6, suspensionStiffness: 32, suspensionDamping: 4.2, suspensionLength: 0.14 },
    luxury_1: { mass: 1800, wheelBase: 3.0, trackWidth: 1.65, maxSpeed: 69, maxTorque: 500, brakeForce: 9500, steeringAngle: 0.5, suspensionStiffness: 38, suspensionDamping: 5, suspensionLength: 0.15 }
  }

  const config = vehicleData[vehicleId] || vehicleData.sedan_1

  useEffect(() => {
    if (!world || !Rapier || !rigidBodyRef.current) return

    const chassisBody = rigidBodyRef.current

    const vehicleDesc = new Rapier.RaycastVehicleDesc()
    vehicleDesc.chassisConnectionPointCS = new Rapier.Vector3(0, 1, 0)

    const wheelRadius = 0.35
    const suspensionRestLength = config.suspensionLength

    const positions = [
      { x: -config.trackWidth / 2, z: config.wheelBase / 2 },
      { x: config.trackWidth / 2, z: config.wheelBase / 2 },
      { x: -config.trackWidth / 2, z: -config.wheelBase / 2 },
      { x: config.trackWidth / 2, z: -config.wheelBase / 2 }
    ]

    positions.forEach((pos, i) => {
      const wheel = vehicleDesc.addWheel(
        new Rapier.Vector3(pos.x, -0.4, pos.z),
        new Rapier.Vector3(0, -1, 0),
        new Rapier.Vector3(-1, 0, 0),
        suspensionRestLength,
        wheelRadius,
        config.mass / 4
      )
      wheel.suspensionStiffness = config.suspensionStiffness
      wheel.suspensionDamping = config.suspensionDamping
      wheel.maxSuspensionTravel = 0.3
      wheel.frictionSlip = 10.5
      wheel.rollInfluence = 0.1
      wheel.isFrontWheel = i < 2
    })

    const vehicle = world.createRaycastVehicle(vehicleDesc)
    vehicleRef.current = vehicle

    vehicle.setChassis(chassisBody.handle)

    return () => {
      if (vehicleRef.current) {
        world.removeRaycastVehicle(vehicleRef.current)
        vehicleRef.current.free()
        vehicleRef.current = null
      }
    }
  }, [world, Rapier])

  // Sync Three.js object with physics body
  useFrame(() => {
    if (rigidBodyRef.current) {
      const trans = rigidBodyRef.current.translation()
      const rot = rigidBodyRef.current.rotation()
      chassisThreeRef.current.position.set(trans.x, trans.y, trans.z)
      chassisThreeRef.current.quaternion.set(rot.x, rot.y, rot.z, rot.w)
    }
  })

  useImperativeHandle(ref, () => ({
    chassis: chassisThreeRef.current,
    getSpeed: () => {
      if (!vehicleRef.current) return 0
      let speed = 0
      for (let i = 0; i < 4; i++) {
        speed += vehicleRef.current.getWheelSpeed(i)
      }
      return Math.abs(speed / 4) * 3.6
    },
    update: (delta, pointer) => {
      if (!vehicleRef.current) return

      const vehicle = vehicleRef.current
      const maxEngineForce = config.maxTorque
      const maxBrakeForce = config.brakeForce
      const maxSteeringAngle = config.steeringAngle

      let engineForce = 0
      let brakeForce = 0
      let steeringAngle = 0

      if (inputRef.current.accelerate > 0) {
        engineForce = inputRef.current.accelerate * maxEngineForce
      }
      if (inputRef.current.brake > 0) {
        brakeForce = inputRef.current.brake * maxBrakeForce
      }
      if (inputRef.current.handbrake) {
        brakeForce = maxBrakeForce * 1.5
      }
      steeringAngle = inputRef.current.steer * maxSteeringAngle

      vehicle.applyEngineForce(engineForce, 2)
      vehicle.applyEngineForce(engineForce, 3)

      vehicle.setBrake(brakeForce, 0)
      vehicle.setBrake(brakeForce, 1)
      vehicle.setBrake(inputRef.current.handbrake ? maxBrakeForce * 1.5 : brakeForce, 2)
      vehicle.setBrake(inputRef.current.handbrake ? maxBrakeForce * 1.5 : brakeForce, 3)

      vehicle.setSteeringValue(steeringAngle, 0)
      vehicle.setSteeringValue(steeringAngle, 1)

      for (let i = 0; i < 4; i++) {
        vehicle.updateWheelTransform(i, true)
        const t = vehicle.getWheelTransform(i)
        const wheelRef = wheelRefs.current[['fl', 'fr', 'rl', 'rr'][i]]
        if (wheelRef && wheelRef.current) {
          wheelRef.current.position.set(t.translation.x, t.translation.y, t.translation.z)
          wheelRef.current.quaternion.set(t.rotation.x, t.rotation.y, t.rotation.z, t.rotation.w)
        }
      }
    },
    setInput: (input) => {
      inputRef.current = { ...inputRef.current, ...input }
    }
  }))

  const wheelPositions = [
    [-config.trackWidth / 2, 0.15, config.wheelBase / 2],
    [config.trackWidth / 2, 0.15, config.wheelBase / 2],
    [-config.trackWidth / 2, 0.15, -config.wheelBase / 2],
    [config.trackWidth / 2, 0.15, -config.wheelBase / 2]
  ]

  return (
    <group position={spawnPosition} rotation={[0, spawnRotation, 0]}>
      <RigidBody
        ref={rigidBodyRef}
        type="dynamic"
        mass={config.mass}
        linearDamping={0.05}
        angularDamping={0.8}
        ccdEnabled
      >
        <ConvexHullCollider args={[new Float32Array([
          -1.2, -0.3, -2.2,  1.2, -0.3, -2.2, -1.2, 0.5, -2.2,  1.2, 0.5, -2.2,
          -1.2, -0.3,  2.2,  1.2, -0.3,  2.2, -1.2, 0.5,  2.2,  1.2, 0.5,  2.2
        ])]} friction={0.8} restitution={0.1} collisionGroups={1} collidesWithGroups={[1, 2, 3]} />
        <mesh
          position={[0, 0.5, 0]}
          castShadow
          receiveShadow
        >
          <ProceduralVehicle color={vehicleColor} />
        </mesh>
      </RigidBody>

      {wheelPositions.map((pos, i) => (
        <mesh
          key={['fl', 'fr', 'rl', 'rr'][i]}
          ref={wheelRefs.current[['fl', 'fr', 'rl', 'rr'][i]]}
          position={pos}
          castShadow
          receiveShadow
        >
          <WheelVisual isFront={i < 2} />
        </mesh>
      ))}
    </group>
  )
})

function ProceduralVehicle({ color }) {
  const vehicleColor = color || '#b83b43'

  return (
    <group>
      <mesh key="body-main" geometry={new THREE.BoxGeometry(2.4, 0.8, 4.4)} position={[0, 0.4, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={vehicleColor} metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh key="body-cabin" geometry={new THREE.BoxGeometry(2.0, 0.9, 2.2)} position={[0, 1.15, -0.3]} castShadow receiveShadow>
        <meshStandardMaterial color={vehicleColor} metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh key="body-roof" geometry={new THREE.BoxGeometry(1.9, 0.6, 1.4)} position={[0, 1.7, -0.5]} castShadow receiveShadow>
        <meshStandardMaterial color={vehicleColor} metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh key="window-front" geometry={new THREE.PlaneGeometry(2.2, 0.4)} position={[0, 1.3, -1.5]} rotation={[-0.3, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={0x1a1a2e} metalness={0.1} roughness={0.1} side={THREE.DoubleSide} />
      </mesh>
      <mesh key="window-rear" geometry={new THREE.PlaneGeometry(2.2, 0.4)} position={[0, 1.3, 1.5]} rotation={[0.3, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={0xff4444} metalness={0.1} roughness={0.1} side={THREE.DoubleSide} emissive={0xff4444} emissiveIntensity={0.5} />
      </mesh>
      <mesh key="light-front-left" geometry={new THREE.BoxGeometry(2.5, 0.15, 0.3)} position={[-1.1, 0.6, -2.2]} castShadow receiveShadow>
        <meshStandardMaterial color={0xffcc00} metalness={0.8} roughness={0.1} emissive={0xffcc00} emissiveIntensity={0.8} />
      </mesh>
      <mesh key="light-front-right" geometry={new THREE.BoxGeometry(2.5, 0.15, 0.3)} position={[1.1, 0.6, -2.2]} castShadow receiveShadow>
        <meshStandardMaterial color={0xffcc00} metalness={0.8} roughness={0.1} emissive={0xffcc00} emissiveIntensity={0.8} />
      </mesh>
      <mesh key="light-front-left-small" geometry={new THREE.BoxGeometry(0.3, 0.15, 0.15)} position={[-1.3, 0.5, -2.2]} castShadow receiveShadow>
        <meshStandardMaterial color={0xffcc00} metalness={0.8} roughness={0.1} emissive={0xffcc00} emissiveIntensity={0.8} />
      </mesh>
      <mesh key="light-front-right-small" geometry={new THREE.BoxGeometry(0.3, 0.15, 0.15)} position={[1.3, 0.5, -2.2]} castShadow receiveShadow>
        <meshStandardMaterial color={0xffcc00} metalness={0.8} roughness={0.1} emissive={0xffcc00} emissiveIntensity={0.8} />
      </mesh>
    </group>
  )
}

function WheelVisual({ isFront }) {
  return (
    <group>
      <mesh key="tire" geometry={new THREE.CylinderGeometry(0.35, 0.35, 0.2, 16)} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <meshStandardMaterial color={0x111111} roughness={0.9} metalness={0.1} />
      </mesh>
      <mesh key="rim" geometry={new THREE.CylinderGeometry(0.28, 0.28, 0.22, 16)} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <meshStandardMaterial color={0x333333} roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh key="hub" geometry={new THREE.CylinderGeometry(0.15, 0.15, 0.25, 5)} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <meshStandardMaterial color={0x222222} roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh key="brake-disc" geometry={new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16)} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.1]} castShadow receiveShadow>
        <meshStandardMaterial color={0x1a1a1a} roughness={0.8} metalness={0.2} />
      </mesh>
    </group>
  )
}