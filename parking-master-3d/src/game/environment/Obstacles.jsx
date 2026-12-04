import * as THREE from 'three'
import { useRapier, RigidBody, CuboidCollider, CylinderCollider, ConeCollider } from '@react-three/rapier'

export function Obstacles({ obstacles }) {
  if (!obstacles || obstacles.length === 0) return null

  return (
    <group>
      {obstacles.map((obs, index) => (
        <Obstacle key={index} {...obs} />
      ))}
    </group>
  )
}

function Obstacle({ type, position, rotation = 0, size }) {
  const configs = {
    cone: { model: Cone, collider: ConeCollider, args: [0.3, 0.4], mass: 5, color: 0xff8800 },
    barrier: { model: Barrier, collider: CuboidCollider, args: size || [2, 0.4, 0.15], mass: 50, color: 0xff4400 },
    pillar: { model: Pillar, collider: CylinderCollider, args: [0.4, 0.4, 3], mass: 0, color: 0x333333 },
    vehicle: { model: ParkedVehicle, collider: CuboidCollider, args: [0.9, 0.7, 2.1], mass: 0, color: 0x444444 },
    crate: { model: Crate, collider: CuboidCollider, args: [0.5, 0.5, 0.5], mass: 20, color: 0x8b7355 }
  }

  const config = configs[type] || configs.cone
  const isStatic = config.mass === 0
  const ColliderComponent = config.collider

  const colliderProps = { args: config.args }
  delete config.model
  delete config.collider
  delete config.mass
  delete config.color

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {isStatic ? (
        <config.model color={config.color} />
      ) : (
        <RigidBody type={isStatic ? 'fixed' : 'dynamic'} mass={config.mass} linearDamping={0.1} angularDamping={0.9}>
          <ColliderComponent
            {...colliderProps}
            friction={0.8}
            restitution={0.1}
            collisionGroups={2}
            collidesWithGroups={[1, 2, 3]}
          />
          <config.model color={config.color} />
        </RigidBody>
      )}
    </group>
  )
}

function Cone({ color }) {
  return (
    <group>
      <mesh geometry={new THREE.ConeGeometry(0.3, 0.8, 8)} position={[0, 0.4, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh geometry={new THREE.CylinderGeometry(0.35, 0.35, 0.1, 8)} position={[0, 0.05, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={0x222222} roughness={0.9} metalness={0.1} />
      </mesh>
      <mesh geometry={new THREE.TorusGeometry(0.25, 0.05, 8, 16)} position={[0, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={0xffffff} roughness={0.5} metalness={0.3} />
      </mesh>
    </group>
  )
}

function Barrier({ color }) {
  return (
    <group>
      <mesh geometry={new THREE.BoxGeometry(4, 0.8, 0.3)} position={[0, 0.4, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh geometry={new THREE.BoxGeometry(3.8, 0.15, 0.4)} position={[0, 0.8, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={0xffff00} roughness={0.5} metalness={0.2} emissive={0xffff00} emissiveIntensity={0.3} />
      </mesh>
      <mesh geometry={new THREE.BoxGeometry(3.8, 0.15, 0.4)} position={[0, 0.0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={0xffff00} roughness={0.5} metalness={0.2} emissive={0xffff00} emissiveIntensity={0.3} />
      </mesh>
    </group>
  )
}

function Pillar({ color }) {
  return (
    <group>
      <mesh geometry={new THREE.CylinderGeometry(0.4, 0.4, 3, 12)} position={[0, 1.5, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.8} metalness={0.2} />
      </mesh>
      <mesh geometry={new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12)} position={[0, 0.15, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={0x222222} roughness={0.8} metalness={0.2} />
      </mesh>
      <mesh geometry={new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12)} position={[0, 2.85, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={0x222222} roughness={0.8} metalness={0.2} />
      </mesh>
    </group>
  )
}

function ParkedVehicle({ color }) {
  return (
    <group>
      <mesh geometry={new THREE.BoxGeometry(1.8, 1.4, 4.2)} position={[0, 0.7, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.5} />
      </mesh>
      <mesh geometry={new THREE.BoxGeometry(1.6, 1.0, 2.2)} position={[0, 1.6, -0.3]} castShadow receiveShadow>
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.5} />
      </mesh>
      <mesh geometry={new THREE.PlaneGeometry(1.8, 0.4)} position={[0, 1.4, -2.2]} rotation={[-0.3, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={0x1a1a2e} metalness={0.1} roughness={0.1} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={new THREE.PlaneGeometry(1.8, 0.4)} position={[0, 1.4, 2.2]} rotation={[0.3, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={0xff4444} metalness={0.1} roughness={0.1} side={THREE.DoubleSide} emissive={0xff4444} emissiveIntensity={0.3} />
      </mesh>
    </group>
  )
}

function Crate({ color }) {
  return (
    <mesh geometry={new THREE.BoxGeometry(1, 1, 1)} position={[0, 0.5, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.9} metalness={0.1} />
    </mesh>
  )
}