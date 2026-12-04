import * as THREE from 'three'
import { useMemo, useRef, useEffect, useState } from 'react'
import { GasStation } from './GasStation'

export function Environment({ level, mission }) {
  const environmentType = mission?.environment || 'gasStation'

  const ground = useMemo(() => createGround(environmentType), [environmentType])
  const lighting = useMemo(() => createLighting(environmentType), [environmentType])
  const props = useMemo(() => createEnvironmentProps(environmentType, level), [environmentType, level])

  return (
    <>
      <color attach="background" args={[environmentType === 'night' ? 0x101923 : environmentType === 'underground' ? 0x151b20 : 0x9aaeb8]} />
      <fog attach="fog" args={[environmentType === 'night' ? 0x101923 : environmentType === 'underground' ? 0x151b20 : 0x9aaeb8, 48, 120]} />
      {ground}
      {lighting}
      {props}
    </>
  )
}

function createGround(type) {
  const size = type === 'multifloor' ? 80 : type === 'underground' ? 60 : 100

  return (
    <group>
      <mesh
        geometry={new THREE.PlaneGeometry(size, size, 50, 50)}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        position={[0, 0, 0]}
      >
        <meshStandardMaterial
          color={type === 'underground' ? 0x282e33 : type === 'night' ? 0x101b26 : 0x343b40}
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>
      <AsphaltTexture size={size} type={type} />
      {createRoadMarkings(size, type)}
    </group>
  )
}

function AsphaltTexture({ size, type }) {
  const [texture, setTexture] = useState(null)

  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 1024
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = type === 'night' ? '#111c27' : '#30363a'
    ctx.fillRect(0, 0, 1024, 1024)

    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 1, 1)
    }

    for (let i = 0; i < 100; i++) {
      ctx.strokeStyle = `rgba(0,0,0,${Math.random() * 0.1})`
      ctx.beginPath()
      ctx.moveTo(Math.random() * 1024, Math.random() * 1024)
      ctx.lineTo(Math.random() * 1024, Math.random() * 1024)
      ctx.stroke()
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(10, 10)
    setTexture(tex)
  }, [type, size])

  if (!texture) return null

  return (
    <mesh
      geometry={new THREE.PlaneGeometry(size, size, 1, 1)}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.01, 0]}
      receiveShadow
    >
      <meshStandardMaterial
        color={type === 'underground' ? 0x20262b : type === 'night' ? 0x0b1621 : 0x283137}
        roughness={0.8}
        metalness={0.0}
        transparent
        opacity={0.5}
        map={texture}
      />
    </mesh>
  )
}

function createRoadMarkings(size, type) {
  if (type === 'parking' || type === 'gasStation') {
    return <ParkingLotMarkings />
  }

  const markings = []
  const spacing = 5
  const lineWidth = 0.15

  let xIndex = 0
  for (let x = -size / 2; x <= size / 2; x += spacing) {
    markings.push(
      <mesh
        key={`line-x-${xIndex}`}
        geometry={new THREE.PlaneGeometry(lineWidth, size)}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[x, 0.02, 0]}
      >
        <meshBasicMaterial color={0xffffff} transparent opacity={0.3} />
      </mesh>
    )
    xIndex++
  }

  let zIndex = 0
  for (let z = -size / 2; z <= size / 2; z += spacing) {
    markings.push(
      <mesh
        key={`line-z-${zIndex}`}
        geometry={new THREE.PlaneGeometry(size, lineWidth)}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, z]}
      >
        <meshBasicMaterial color={0xffffff} transparent opacity={0.3} />
      </mesh>
    )
    zIndex++
  }

  if (type !== 'underground' && type !== 'multifloor') {
    markings.push(
      <mesh
        key="center-line"
        geometry={new THREE.PlaneGeometry(size * 0.8, 0.3)}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
      >
        <meshBasicMaterial color={0xffff00} transparent opacity={0.6} />
      </mesh>
    )
  }

  return <group>{markings}</group>
}

function ParkingLotMarkings() {
  const bays = []

  for (const side of [-1, 1]) {
    const rowX = side * 13
    for (let index = 0; index < 12; index++) {
      const z = -33 + index * 6
      bays.push(
        <group key={`bay-${side}-${index}`} position={[rowX, 0.025, z]}>
          {[-1, 1].map(edge => (
            <mesh key={`edge-${edge}`} position={[edge * 1.4, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.1, 5.4]} />
              <meshBasicMaterial color={0xdce5e8} transparent opacity={0.78} />
            </mesh>
          ))}
          <mesh position={[0, 0, -2.7]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.8, 0.1]} />
            <meshBasicMaterial color={0xdce5e8} transparent opacity={0.78} />
          </mesh>
        </group>
      )
    }
  }

  const laneDashes = Array.from({ length: 16 }, (_, index) => (
    <mesh key={`lane-${index}`} position={[0, 0.03, -36 + index * 4.8]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.16, 2.2]} />
      <meshBasicMaterial color={0xe2b85b} transparent opacity={0.82} />
    </mesh>
  ))

  return (
    <group>
      {[-5.8, 5.8].map(x => (
        <mesh key={`aisle-edge-${x}`} position={[x, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.12, 72]} />
          <meshBasicMaterial color={0x9eabb0} transparent opacity={0.35} />
        </mesh>
      ))}
      {laneDashes}
      {bays}
    </group>
  )
}

function createLighting(type) {
  const lights = []

  if (type === 'night') {
    lights.push(
      <directionalLight
        key="dir-light-night"
        position={[50, 100, 50]}
        intensity={0.3}
        color={0x446688}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={200}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-bias={-0.001}
      />
    )
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const radius = 30
      lights.push(
        <spotLight
          key={`streetlight-${i}`}
          position={[Math.cos(angle) * radius, 12, Math.sin(angle) * radius]}
          target={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
          intensity={1.5}
          color={0xfff0e0}
          angle={0.5}
          penumbra={0.5}
          decay={2}
          distance={40}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
      )
    }
  } else if (type === 'underground') {
    lights.push(
      <ambientLight key="ambient-underground" intensity={0.4} color={0xffffff} />
    )
    for (let x = -20; x <= 20; x += 10) {
      for (let z = -20; z <= 20; z += 10) {
        lights.push(
          <spotLight
            key={`ceiling-${x}-${z}`}
            position={[x, 4.5, z]}
            target={[x, 0, z]}
            intensity={2}
            color={0xffffee}
            angle={0.8}
            penumbra={0.5}
            decay={2}
            distance={15}
            castShadow
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
          />
        )
      }
    }
  } else {
    lights.push(
      <hemisphereLight key="ambient-default" intensity={0.85} color={0xe7f2f5} groundColor={0x38434a} />
    )
    lights.push(
      <directionalLight
        key="dir-light-default"
        position={[-30, 45, 24]}
        intensity={2}
        color={0xfff3df}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={200}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-bias={-0.001}
        shadow-normalBias={0.02}
      />
    )
    if (type === 'street' || type === 'office') {
      for (let i = 0; i < 6; i++) {
        lights.push(
          <spotLight
            key={`lamp-${i}`}
            position={[(i - 2.5) * 15, 10, -20]}
            target={[(i - 2.5) * 15, 0, -20]}
            intensity={3}
            color={0xfff5e0}
            angle={0.6}
            penumbra={0.4}
            decay={2}
            distance={30}
            castShadow
          />
        )
      }
    }
  }

  return <group>{lights}</group>
}

function createEnvironmentProps(type, level) {
  const props = []

  if (type === 'gasStation') {
    return <GasStation />
  } else if (type === 'underground') {
    for (let x = -25; x <= 25; x += 10) {
      for (let z = -25; z <= 25; z += 10) {
        if (Math.random() > 0.5) {
          props.push(
            <Pillar key={`pillar-${x}-${z}`} position={[x, 2.5, z]} height={5} />
          )
        }
      }
    }
    props.push(
      <group key="underground-walls">
        <Wall key="wall-back" position={[0, 3, -30]} size={[50, 6, 0.5]} />
        <Wall key="wall-left" position={[-30, 3, 0]} size={[0.5, 6, 50]} />
        <Wall key="wall-right" position={[30, 3, 0]} size={[0.5, 6, 50]} />
      </group>
    )
  } else if (type === 'multifloor') {
    props.push(
      <group key="multifloor-structures">
        <Ramp key="ramp-up" position={[0, 0, -20]} rotation={[0, 0, 0]} />
        <Platform key="platform-2" position={[0, 5, -20]} size={[40, 0.5, 40]} />
        <Wall key="wall-back-2" position={[0, 8, -40]} size={[40, 6, 0.5]} />
      </group>
    )
    for (let x = -15; x <= 15; x += 10) {
      for (let z = -15; z <= 15; z += 10) {
        props.push(
          <Pillar key={`pillar-2-${x}-${z}`} position={[x, 8, z]} height={3} />
        )
      }
    }
  } else if (type === 'street') {
    props.push(
      <group key="street-furnishings">
        <Sidewalk key="sidewalk-1" position={[-8, 0.15, 0]} size={[2, 0.3, 60]} />
        <Sidewalk key="sidewalk-2" position={[8, 0.15, 0]} size={[2, 0.3, 60]} />
        <Building key="building-1" position={[-15, 6, -10]} size={[10, 12, 15]} />
        <Building key="building-2" position={[15, 6, -10]} size={[10, 12, 15]} />
        <TrafficLight key="light-1" position={[-5, 3, 10]} />
        <TrafficLight key="light-2" position={[5, 3, 10]} />
      </group>
    )
  } else if (type === 'office') {
    props.push(
      <group key="office-furnishings">
        <Building key="office-main" position={[0, 10, -30]} size={[30, 20, 20]} />
        <Planter key="planter-1" position={[-8, 0.5, 15]} />
        <Planter key="planter-2" position={[8, 0.5, 15]} />
      </group>
    )
  } else if (type === 'dock') {
    props.push(
      <group key="dock-furnishings">
        <DockPlatform key="dock" position={[0, 1, -10]} size={[15, 1, 20]} />
        <Crate key="crate-1" position={[-5, 1.5, -15]} />
        <Crate key="crate-2" position={[5, 1.5, -15]} />
      </group>
    )
  } else if (type === 'rooftop') {
    props.push(
      <group key="rooftop-furnishings">
        <RooftopFloor key="roof-floor" position={[0, 12, 0]} size={[50, 0.5, 50]} />
        <Wall key="roof-wall-1" position={[-25, 13.5, 0]} size={[0.5, 3, 50]} />
        <Wall key="roof-wall-2" position={[25, 13.5, 0]} size={[0.5, 3, 50]} />
        <Wall key="roof-wall-3" position={[0, 13.5, -25]} size={[50, 3, 0.5]} />
        <Wall key="roof-wall-4" position={[0, 13.5, 25]} size={[50, 3, 0.5]} />
        <Helipad key="helipad" position={[0, 12.1, 15]} />
      </group>
    )
  } else if (type === 'parking') {
    props.push(
      <group key="parking-canopies">
        <ParkingIsland key="island-left" position={[-22, 0, 0]} />
        <ParkingIsland key="island-right" position={[22, 0, 0]} />
        <GarageColumn key="column-left-front" position={[-22, 3.5, 28]} />
        <GarageColumn key="column-left-back" position={[-22, 3.5, -28]} />
        <GarageColumn key="column-right-front" position={[22, 3.5, 28]} />
        <GarageColumn key="column-right-back" position={[22, 3.5, -28]} />
        <mesh key="canopy-left" position={[-22, 7.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.1, 0.25, 62]} />
          <meshStandardMaterial color={0x56636b} metalness={0.58} roughness={0.38} />
        </mesh>
        <mesh key="canopy-right" position={[22, 7.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.1, 0.25, 62]} />
          <meshStandardMaterial color={0x56636b} metalness={0.58} roughness={0.38} />
        </mesh>
      </group>
    )
    for (const side of [-1, 1]) {
      for (let index = 0; index < 6; index++) {
        props.push(
          <ParkingLight key={`parking-light-${side}-${index}`} position={[side * 20, 6.85, -25 + index * 10]} />
        )
      }
    }
    for (let i = 0; i < 4; i++) {
      props.push(
        <Planter key={`planter-${i}`} position={[(i - 1.5) * 12, 0.5, 39]} />
      )
    }
    props.push(
      <Sign key="sign-entry" position={[0, 3, 42]} text="PARKING" />
    )
  } else {
    for (let i = 0; i < 4; i++) {
      props.push(
        <Planter key={`planter-${i}`} position={[(i - 1.5) * 12, 0.5, 25]} />
      )
    }
    props.push(
      <Sign key="sign-entry" position={[0, 3, 30]} text="PARKING" />
    )
  }

  return <group>{props}</group>
}

function Pillar({ position, height }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <cylinderGeometry args={[0.5, 0.5, height, 8]} />
      <meshStandardMaterial color={0x333333} roughness={0.8} metalness={0.2} />
    </mesh>
  )
}

function GarageColumn({ position }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={[0.55, 7, 0.55]} />
      <meshStandardMaterial color={0x7d898e} metalness={0.25} roughness={0.62} />
    </mesh>
  )
}

function ParkingIsland({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[2.4, 0.2, 72]} />
        <meshStandardMaterial color={0x626e72} roughness={0.9} />
      </mesh>
      {[-24, -8, 8, 24].map(z => (
        <group key={`tree-${z}`} position={[0, 0, z]}>
          <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.7, 0.9, 1.4, 8]} />
            <meshStandardMaterial color={0x49544e} roughness={0.85} />
          </mesh>
          <mesh position={[0, 2.5, 0]} castShadow>
            <icosahedronGeometry args={[1.2, 1]} />
            <meshStandardMaterial color={0x496b5a} roughness={0.82} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function ParkingLight({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.9, 0.08, 3]} />
        <meshStandardMaterial color={0xf2eee2} emissive={0xd8e8ed} emissiveIntensity={1.2} />
      </mesh>
      <pointLight position={[0, -0.15, 0]} color={0xddebf0} intensity={10} distance={13} decay={2} />
    </group>
  )
}

function Wall({ position, size }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={0x2a2a2a} roughness={0.9} metalness={0.1} />
    </mesh>
  )
}

function Ramp({ position, rotation }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={[20, 0.5, 30]} />
      <meshStandardMaterial color={0x2a2a2a} roughness={0.8} metalness={0.1} />
    </mesh>
  )
}

function Platform({ position, size }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={0x2a2a2a} roughness={0.8} metalness={0.1} />
    </mesh>
  )
}

function Sidewalk({ position, size }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={0x444444} roughness={0.9} metalness={0.1} />
    </mesh>
  )
}

function Building({ position, size }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={0x3a4a5a} roughness={0.7} metalness={0.2} />
      </mesh>
      {Array.from({ length: Math.floor(size[1] / 3) }).map((_, i) => (
        <mesh key={i} position={[0, i * 3 - size[1] / 2 + 1.5, size[2] / 2 + 0.1]} castShadow>
          <planeGeometry args={[size[0] * 0.8, 2]} />
          <meshStandardMaterial color={0x1a1a2e} transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

function TrafficLight({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.1, 5, 8]} />
        <meshStandardMaterial color={0x222222} roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, 5.2, 0]} castShadow>
        <boxGeometry args={[0.6, 1.8, 0.3]} />
        <meshStandardMaterial color={0x111111} roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[-0.15, 5.2, 0.2]} castShadow>
        <circleGeometry args={[0.15, 16]} />
        <meshStandardMaterial color={0xff0000} emissive={0xff0000} emissiveIntensity={1} />
      </mesh>
      <mesh position={[0, 5.2, 0.2]} castShadow>
        <circleGeometry args={[0.15, 16]} />
        <meshStandardMaterial color={0xffff00} emissive={0xffff00} emissiveIntensity={1} />
      </mesh>
      <mesh position={[0.15, 5.2, 0.2]} castShadow>
        <circleGeometry args={[0.15, 16]} />
        <meshStandardMaterial color={0x00ff00} emissive={0x00ff00} emissiveIntensity={1} />
      </mesh>
    </group>
  )
}

function Planter({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 1, 3]} />
        <meshStandardMaterial color={0x2a3a2a} roughness={0.9} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.5, 2, 8]} />
        <meshStandardMaterial color={0x2d5a2d} roughness={0.8} metalness={0.1} />
      </mesh>
    </group>
  )
}

function Sign({ position, text }) {
  return (
    <group position={position}>
      <mesh position={[0, 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.15, 4, 8]} />
        <meshStandardMaterial color={0x333333} roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, 4, 0]} castShadow>
        <boxGeometry args={[4, 1.5, 0.1]} />
        <meshStandardMaterial color={0x00d46a} emissive={0x00d46a} emissiveIntensity={0.5} />
      </mesh>
    </group>
  )
}

function DockPlatform({ position, size }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={0x4a4a4a} roughness={0.7} metalness={0.3} />
    </mesh>
  )
}

function Crate({ position }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color={0x8b7355} roughness={0.9} metalness={0.1} />
    </mesh>
  )
}

function RooftopFloor({ position, size }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={0x2a2a2a} roughness={0.8} metalness={0.1} />
    </mesh>
  )
}

function Helipad({ position }) {
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <circleGeometry args={[5, 32]} />
        <meshBasicMaterial color={0xffffff} transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <circleGeometry args={[3, 32]} />
        <meshBasicMaterial color={0xff0000} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]}>
        <ringGeometry args={[2.5, 3, 32]} />
        <meshBasicMaterial color={0xffffff} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}