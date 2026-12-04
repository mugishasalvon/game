import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useRef, useEffect } from 'react'
import { forwardRef, useImperativeHandle } from 'react'

export const ParkingZone = forwardRef((props, ref) => {
  const { position, rotation, size } = props
  const meshRef = useRef(null)
  const pulseRef = useRef(0)

  useImperativeHandle(ref, () => ({
    checkPosition: (vehiclePos, vehicleRot) => {
      const zonePos = new THREE.Vector3(...position)
      const zoneRot = rotation || 0
      const zoneSize = size || [3.5, 6]

      const localPos = zonePos.clone().sub(vehiclePos)
      const invQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -zoneRot)
      localPos.applyQuaternion(invQuat)

      const halfWidth = zoneSize[0] / 2
      const halfLength = zoneSize[1] / 2

      const inZone = Math.abs(localPos.x) < halfWidth * 0.8 && Math.abs(localPos.z) < halfLength * 0.8

      let angleDiff = Math.abs(vehicleRot - zoneRot)
      angleDiff = Math.min(angleDiff, Math.PI * 2 - angleDiff)
      const aligned = angleDiff < 0.35

      return { inZone, aligned, angleDiff, localPos, halfWidth, halfLength }
    }
  }))

  useFrame((state, delta) => {
    pulseRef.current += delta * 2
    if (meshRef.current) {
      meshRef.current.material.opacity = 0.3 + Math.sin(pulseRef.current) * 0.15
      meshRef.current.material.emissiveIntensity = 0.2 + Math.sin(pulseRef.current * 0.5) * 0.15
    }
  })

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh
        ref={meshRef}
        geometry={new THREE.PlaneGeometry(size[0], size[1])}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.05, 0]}
        receiveShadow
      >
        <meshBasicMaterial
          color={0x00d46a}
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh
        geometry={new THREE.EdgesGeometry(new THREE.PlaneGeometry(size[0], size[1]))}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.06, 0]}
      >
        <meshBasicMaterial color={0x00ff88} transparent opacity={0.8} />
      </mesh>
      <group>
        {[-1, 1].map(side => (
          <mesh
            key={side}
            geometry={new THREE.BoxGeometry(0.1, 0.15, size[1] * 0.9)}
            position={[side * size[0] / 2, 0.075, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={0xffff00} emissive={0xffff00} emissiveIntensity={0.5} />
          </mesh>
        ))}
        {[-1, 1].map(side => (
          <mesh
            key={`end-${side}`}
            geometry={new THREE.BoxGeometry(size[0] * 0.9, 0.15, 0.1)}
            position={[0, 0.075, side * size[1] / 2]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={0xffff00} emissive={0xffff00} emissiveIntensity={0.5} />
          </mesh>
        ))}
      </group>
      <mesh
        geometry={new THREE.PlaneGeometry(size[0] * 0.6, size[1] * 0.6)}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.04, 0]}
      >
        <meshBasicMaterial
          color={0x00d46a}
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
})