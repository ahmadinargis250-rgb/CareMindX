import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MeshDistortMaterial, Sparkles } from '@react-three/drei'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl') || c.getContext('experimental-webgl'))
  } catch {
    return false
  }
}

function Brain() {
  const g = useRef()
  useFrame((state, dt) => {
    g.current.rotation.y += dt * 0.25
    g.current.rotation.x += (state.pointer.y * 0.35 - g.current.rotation.x) * 0.05
  })
  return (
    <group ref={g}>
      {[-0.55, 0.55].map((x) => (
        <group key={x} position={[x, 0, 0]} scale={[0.95, 0.85, 1.25]}>
          <mesh>
            <sphereGeometry args={[1, 64, 64]} />
            <MeshDistortMaterial color="#5b6cff" emissive="#3b1a9e" emissiveIntensity={0.7}
              distort={0.4} speed={1.2} roughness={0.25} metalness={0.4} />
          </mesh>
          <mesh scale={1.1}>
            <icosahedronGeometry args={[1, 2]} />
            <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.28} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Ring({ r, speed, tilt }) {
  const m = useRef()
  useFrame((_, dt) => { m.current.rotation.z += dt * speed })
  return (
    <mesh ref={m} rotation={[tilt, 0, 0]}>
      <torusGeometry args={[r, 0.012, 16, 140]} />
      <meshBasicMaterial color="#00E5FF" transparent opacity={0.6} />
    </mesh>
  )
}

export default function Brain3D() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!hasWebGL()) {
    return <div className="orb mx-auto mt-16 h-64 w-64 rounded-full" />
  }

  return (
    <Canvas camera={{ position: [0, 0, 5.5], fov: 45 }} dpr={[1, 1.5]} frameloop={reduce ? 'demand' : 'always'}>
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 3, 4]} color="#246BFD" intensity={60} />
      <pointLight position={[-4, -2, 3]} color="#8B5CF6" intensity={60} />
      <pointLight position={[0, 4, -3]} color="#00E5FF" intensity={40} />
      <Brain />
      <Ring r={2.3} speed={0.3} tilt={1.2} />
      <Ring r={2.7} speed={-0.2} tilt={1.9} />
      <Sparkles count={reduce ? 20 : 90} scale={6} size={3} speed={0.4} color="#00E5FF" />
    </Canvas>
  )
}