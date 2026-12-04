import * as THREE from 'three'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { useGameStore } from '../../store/gameStore'

function recordCollision() {
  useGameStore.getState().recordCollision()
}

export function GasStation() {
  const trees = [-1, 1].flatMap(side =>
    [-30, -12, 8, 28].map((z, index) => (
      <Tree key={`tree-${side}-${index}`} position={[side * 36, 0, z]} />
    ))
  )

  return (
    <group>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[50, 0.1, 50]} position={[0, -0.1, 0]} />
      </RigidBody>
      <mesh position={[-37, 0.04, 0]} receiveShadow>
        <boxGeometry args={[26, 0.1, 100]} />
        <meshStandardMaterial color={0x465b49} roughness={1} />
      </mesh>
      <mesh position={[37, 0.04, 0]} receiveShadow>
        <boxGeometry args={[26, 0.1, 100]} />
        <meshStandardMaterial color={0x465b49} roughness={1} />
      </mesh>

      <group position={[0, 0, -1]}>
        <mesh position={[0, 6.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[25, 0.55, 42]} />
          <meshStandardMaterial color={0xdfe4e1} metalness={0.28} roughness={0.45} />
        </mesh>
        <mesh position={[0, 6.0, 0]} castShadow>
          <boxGeometry args={[25.2, 0.18, 42.2]} />
          <meshStandardMaterial color={0x287a82} metalness={0.35} roughness={0.36} />
        </mesh>
        {[-11.8, 11.8].flatMap(x =>
          [-19, 17].map(z => (
            <CanopyColumn key={`column-${x}-${z}`} position={[x, 0, z - 1]} />
          ))
        )}
        {[-8, 0, 8].map(z => (
          <mesh key={`light-${z}`} position={[0, 5.94, z]} castShadow>
            <boxGeometry args={[3, 0.08, 0.35]} />
            <meshStandardMaterial color={0xf8f4e8} emissive={0xe8f1e8} emissiveIntensity={1.6} />
          </mesh>
        ))}
        {[-7, 7].flatMap(x =>
          [3, 12].map(z => <FuelPump key={`pump-${x}-${z}`} position={[x, 0, z - 1]} />)
        )}
      </group>

      <StationStore />
      <StationCar position={[-14, 0, -15]} color="#bd3d45" pickup />
      <StationCar position={[14, 0, -15]} color="#d7d9d4" />
      {trees}
    </group>
  )
}

function CanopyColumn({ position }) {
  return (
    <RigidBody type="fixed" colliders={false} position={position}>
      <CuboidCollider args={[0.3, 3, 0.3]} position={[0, 3, 0]} onCollisionEnter={recordCollision} />
      <mesh position={[0, 3, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 6, 0.6]} />
        <meshStandardMaterial color={0x879399} metalness={0.42} roughness={0.4} />
      </mesh>
      <mesh position={[0, 5.65, 0.31]} castShadow>
        <boxGeometry args={[0.46, 0.38, 0.08]} />
        <meshStandardMaterial color={0xe0b44e} emissive={0xa36c19} emissiveIntensity={0.35} />
      </mesh>
    </RigidBody>
  )
}

function FuelPump({ position }) {
  return (
    <RigidBody type="fixed" colliders={false} position={position}>
      <CuboidCollider args={[0.92, 0.18, 1.45]} position={[0, 0.18, 0]} onCollisionEnter={recordCollision} />
      <CuboidCollider args={[0.48, 0.78, 0.42]} position={[0, 1.14, 0]} />
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.84, 0.36, 2.9]} />
        <meshStandardMaterial color={0x858d8d} metalness={0.32} roughness={0.58} />
      </mesh>
      <mesh position={[0, 1.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 1.56, 0.84]} />
        <meshStandardMaterial color={0xe5e8e4} metalness={0.2} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.45, -0.43]}>
        <boxGeometry args={[0.68, 0.4, 0.035]} />
        <meshBasicMaterial color={0x16353b} />
      </mesh>
      <mesh position={[0, 0.86, -0.438]}>
        <boxGeometry args={[0.72, 0.12, 0.04]} />
        <meshStandardMaterial color={0x24818a} metalness={0.2} roughness={0.36} />
      </mesh>
      <mesh position={[0.51, 1.02, -0.12]} castShadow>
        <torusGeometry args={[0.32, 0.045, 8, 20, Math.PI]} />
        <meshStandardMaterial color={0x20272a} roughness={0.75} />
      </mesh>
      <mesh position={[0.82, 0.86, -0.42]} rotation={[0, 0, -0.35]} castShadow>
        <boxGeometry args={[0.1, 0.42, 0.12]} />
        <meshStandardMaterial color={0x1d2528} metalness={0.2} roughness={0.55} />
      </mesh>
    </RigidBody>
  )
}

function StationStore() {
  return (
    <RigidBody type="fixed" colliders={false} position={[-23, 0, -4]}>
      <CuboidCollider args={[7, 3, 9]} position={[0, 3, 0]} onCollisionEnter={recordCollision} />
      <mesh position={[0, 3, 0]} castShadow receiveShadow>
        <boxGeometry args={[14, 6, 18]} />
        <meshStandardMaterial color={0x737d80} roughness={0.78} />
      </mesh>
      <mesh position={[0, 6.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.8, 0.35, 18.8]} />
        <meshStandardMaterial color={0x252f35} metalness={0.3} roughness={0.48} />
      </mesh>
      <mesh position={[7.03, 3.45, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[11.5, 2.6]} />
        <meshStandardMaterial color={0x5c9296} metalness={0.18} roughness={0.3} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[7.12, 5.4, 0]} castShadow>
        <boxGeometry args={[0.32, 0.45, 13]} />
        <meshStandardMaterial color={0xb74642} metalness={0.18} roughness={0.45} />
      </mesh>
      <mesh position={[7.18, 5.4, 0]}>
        <boxGeometry args={[0.04, 0.14, 5.5]} />
        <meshBasicMaterial color={0xf0e3c2} />
      </mesh>
    </RigidBody>
  )
}

function StationCar({ position, color, pickup = false }) {
  return (
    <RigidBody type="fixed" colliders={false} position={position}>
      <CuboidCollider args={[1.15, 0.82, 2.35]} position={[0, 0.82, 0]} onCollisionEnter={recordCollision} />
      <mesh position={[0, 0.66, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.72, 4.7]} />
        <meshStandardMaterial color={color} metalness={0.42} roughness={0.32} />
      </mesh>
      {pickup ? (
        <>
          <mesh position={[0, 1.14, -0.6]} castShadow receiveShadow>
            <boxGeometry args={[1.86, 0.9, 1.8]} />
            <meshStandardMaterial color={color} metalness={0.4} roughness={0.34} />
          </mesh>
          <mesh position={[0, 0.95, 1.3]} castShadow receiveShadow>
            <boxGeometry args={[1.92, 0.36, 1.2]} />
            <meshStandardMaterial color={0x353b3c} metalness={0.18} roughness={0.68} />
          </mesh>
        </>
      ) : (
        <mesh position={[0, 1.16, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.88, 2.35]} />
          <meshStandardMaterial color={color} metalness={0.4} roughness={0.34} />
        </mesh>
      )}
      <mesh position={[0, 1.18, -1.4]} rotation={[-0.22, 0, 0]}>
        <planeGeometry args={[1.64, 0.5]} />
        <meshStandardMaterial color={0x26373e} metalness={0.18} roughness={0.2} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.73, 2.36]}>
        <boxGeometry args={[1.6, 0.16, 0.05]} />
        <meshStandardMaterial color={0xe55c57} emissive={0x8e201d} emissiveIntensity={0.35} />
      </mesh>
      {[-1, 1].flatMap(side =>
        [-1.45, 1.45].map(z => (
          <mesh key={`wheel-${side}-${z}`} position={[side * 1.12, 0.38, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.2, 16]} />
            <meshStandardMaterial color={0x171b1d} roughness={0.9} />
          </mesh>
        ))
      )}
    </RigidBody>
  )
}

function Tree({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <cylinderGeometry args={[1.2, 1.5, 0.25, 10]} />
        <meshStandardMaterial color={0x64745c} roughness={1} />
      </mesh>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.45, 1.7, 0.45]} position={[0, 1.7, 0]} onCollisionEnter={recordCollision} />
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.35, 0.55, 3, 8]} />
          <meshStandardMaterial color={0x55483b} roughness={0.95} />
        </mesh>
      </RigidBody>
      {[2.8, 3.8, 4.7].map((height, index) => (
        <mesh key={`canopy-${index}`} position={[0, height, 0]} scale={[1 - index * 0.12, 1, 1 - index * 0.12]} castShadow>
          <icosahedronGeometry args={[2.2, 1]} />
          <meshStandardMaterial color={index === 1 ? 0x527654 : 0x426746} roughness={0.92} />
        </mesh>
      ))}
    </group>
  )
}
