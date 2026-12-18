
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Stars } from '@react-three/drei'
import { useRef } from 'react'
import * as THREE from 'three'

function OrbitalCore() {
  const core = useRef<THREE.Group>(null!)
  const orbitGroup = useRef<THREE.Group>(null!)

  useFrame((_, delta) => {
    // Rotate the entire central sphere and its surface details
    core.current.rotation.y += delta * 0.35
    core.current.rotation.x += delta * 0.08

    // Rotate all three orbital rings together
    orbitGroup.current.rotation.y += delta * 0.06
  })

  const ringRadii = [1.55, 1.9, 2.25]

  return (
    <Float speed={0.7} rotationIntensity={0.025} floatIntensity={0.1}>
      <group>
        {/* Central rotating sphere */}
        <group ref={core}>
          <mesh>
            <icosahedronGeometry args={[1.05, 5]} />
            <meshStandardMaterial
              color="#09090d"
              metalness={0.95}
              roughness={0.2}
              emissive="#580018"
              emissiveIntensity={0.45}
            />
          </mesh>

          {/* Rotating surface wireframe */}
          <mesh scale={1.006}>
            <icosahedronGeometry args={[1.05, 5]} />
            <meshBasicMaterial
              color="#e50935"
              wireframe
              transparent
              opacity={0.2}
            />
          </mesh>

          {/* Subtle rotating inner detail */}
          <mesh rotation={[0.5, 0.4, 0.2]} scale={0.78}>
            <icosahedronGeometry args={[1.05, 2]} />
            <meshBasicMaterial
              color="#ff1744"
              wireframe
              transparent
              opacity={0.12}
            />
          </mesh>
        </group>

        {/* Three aligned orbital rings */}
        <group
          ref={orbitGroup}
          rotation={[Math.PI * 0.32, 0, Math.PI * 0.06]}
        >
          {ringRadii.map((radius, index) => (
            <mesh key={radius}>
              <torusGeometry args={[radius, 0.009, 12, 256]} />
              <meshBasicMaterial
                color={['#ff1744', '#d51037', '#ff5275'][index]}
                transparent
                opacity={[0.95, 0.65, 0.4][index]}
              />
            </mesh>
          ))}
        </group>

        {/* Cinematic lighting */}
        <pointLight
          color="#ff1744"
          intensity={12}
          distance={7}
        />
        <pointLight
          color="#8b001e"
          intensity={7}
          distance={5}
        />
      </group>
    </Float>
  )
}

export default function OrbitalScene() {
  return (
    <div className="orbital-canvas">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.4} />

        <Stars
          radius={90}
          depth={50}
          count={1800}
          factor={3}
          fade
        />

        <OrbitalCore />
      </Canvas>
    </div>
  )
}
