import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MeshDistortMaterial, Sparkles } from '@react-three/drei'
import { useInView } from 'motion/react'
import * as THREE from 'three'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl') || c.getContext('experimental-webgl'))
  } catch {
    return false
  }
}

const prefersReduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Neural network (points + glowing lines) ---------- */
function Neural({ count = 60, link = 0.55 }) {
  const mat = useRef()
  const { pointsGeo, linesGeo } = useMemo(() => {
    let s = 7
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    const pts = []
    for (let i = 0; i < count; i++) {
      const u = rnd() * 2 - 1
      const t = rnd() * Math.PI * 2
      const r = Math.cbrt(rnd())
      const k = Math.sqrt(1 - u * u)
      pts.push(new THREE.Vector3(r * k * Math.cos(t), u * r, r * k * Math.sin(t)))
    }
    const seg = []
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) < link) seg.push(pts[i], pts[j])
      }
    }
    return {
      pointsGeo: new THREE.BufferGeometry().setFromPoints(pts),
      linesGeo: new THREE.BufferGeometry().setFromPoints(seg),
    }
  }, [count, link])

  useFrame((s) => {
    if (mat.current) mat.current.opacity = 0.3 + Math.sin(s.clock.elapsedTime * 2) * 0.15
  })

  return (
    <group>
      <lineSegments geometry={linesGeo}>
        <lineBasicMaterial ref={mat} color="#00E5FF" transparent opacity={0.35} />
      </lineSegments>
      <points geometry={pointsGeo}>
        <pointsMaterial color="#A855F7" size={0.07} sizeAttenuation />
      </points>
    </group>
  )
}

/* ---------- Brain ---------- */
function Brain({ scale = 1, speed = 0.25, follow = true }) {
  const g = useRef()
  useFrame((s, dt) => {
    g.current.rotation.y += dt * speed
    if (follow) g.current.rotation.x += (s.pointer.y * 0.35 - g.current.rotation.x) * 0.05
  })
  return (
    <group ref={g} scale={scale}>
      {[-0.55, 0.55].map((x) => (
        <group key={x} position={[x, 0, 0]} scale={[0.95, 0.85, 1.25]}>
          <mesh>
            <sphereGeometry args={[1, 48, 48]} />
            <MeshDistortMaterial
              color="#5b6cff" emissive="#3b1a9e" emissiveIntensity={0.7}
              distort={0.4} speed={1.2} roughness={0.25} metalness={0.4}
            />
          </mesh>
          <mesh scale={1.1}>
            <icosahedronGeometry args={[1, 2]} />
            <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.28} />
          </mesh>
        </group>
      ))}
      <group scale={[1.5, 1, 1.5]}>
        <Neural />
      </group>
    </group>
  )
}

/* ---------- Holographic ring ---------- */
function Ring({ r, speed, tilt }) {
  const m = useRef()
  useFrame((_, dt) => { m.current.rotation.z += dt * speed })
  return (
    <mesh ref={m} rotation={[tilt, 0, 0]}>
      <torusGeometry args={[r, 0.012, 16, 140]} />
      <meshBasicMaterial color="#00E5FF" transparent opacity={0.55} />
    </mesh>
  )
}

/* ---------- Transparent human head with brain inside ---------- */
function Shell({ position, scale = [1, 1, 1], rotation = [0, 0, 0], children }) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      <mesh>
        {children}
        <meshPhysicalMaterial
          color="#2b5cff" transparent opacity={0.14} roughness={0.15}
          clearcoat={1} depthWrite={false} side={THREE.DoubleSide}
        />
      </mesh>
      <mesh>
        {children}
        <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.1} />
      </mesh>
    </group>
  )
}

function Head() {
  const g = useRef()
  useFrame((s) => {
    const t = s.clock.elapsedTime
    g.current.rotation.y = -0.45 + Math.sin(t * 0.25) * 0.35 + s.pointer.x * 0.25
    g.current.rotation.x = -s.pointer.y * 0.1
  })
  return (
    <group ref={g} position={[0, 0.1, 0]}>
      <Shell position={[0, 0.35, 0]} scale={[1.3, 1.45, 1.2]}>
        <icosahedronGeometry args={[1, 3]} />
      </Shell>
      <Shell position={[0.45, -0.55, 0]} scale={[0.85, 1.0, 0.8]}>
        <icosahedronGeometry args={[1, 3]} />
      </Shell>
      <Shell position={[1.25, -0.15, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.14, 0.45, 16]} />
      </Shell>
      <Shell position={[-0.25, -1.75, 0]}>
        <cylinderGeometry args={[0.45, 0.55, 1.1, 24]} />
      </Shell>
      <group position={[-0.05, 0.4, 0]}>
        <Brain scale={0.7} speed={0} follow={false} />
      </group>
    </group>
  )
}

/* ---------- Heart ---------- */
function Heart() {
  const g = useRef()
  const geo = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0.25, 0.25)
    s.bezierCurveTo(0.25, 0.25, 0.2, 0, 0, 0)
    s.bezierCurveTo(-0.3, 0, -0.3, 0.35, -0.3, 0.35)
    s.bezierCurveTo(-0.3, 0.55, -0.1, 0.77, 0.25, 0.95)
    s.bezierCurveTo(0.6, 0.77, 0.8, 0.55, 0.8, 0.35)
    s.bezierCurveTo(0.8, 0.35, 0.8, 0, 0.5, 0)
    s.bezierCurveTo(0.35, 0, 0.25, 0.25, 0.25, 0.25)
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.3, bevelEnabled: true, bevelThickness: 0.12,
      bevelSize: 0.1, bevelSegments: 6, curveSegments: 24,
    })
  }, [])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    g.current.rotation.y = Math.sin(t * 0.5) * 0.6
    g.current.scale.setScalar(2.4 * (1 + Math.sin(t * 3) * 0.04))
  })
  return (
    <>
      <group ref={g}>
        <group position={[-0.25, -0.47, -0.2]}>
          <mesh geometry={geo}>
            <meshStandardMaterial color="#D946EF" emissive="#8B5CF6" emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
          <mesh geometry={geo} scale={1.02}>
            <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.25} />
          </mesh>
        </group>
      </group>
      <group scale={[2, 2, 1.4]}>
        <Neural count={45} link={0.6} />
      </group>
    </>
  )
}

/* ---------- Planet ---------- */
function Planet() {
  const g = useRef()
  const orbit = useRef()
  useFrame((_, dt) => {
    g.current.rotation.y += dt * 0.2
    orbit.current.rotation.z += dt * 0.5
  })
  return (
    <>
      <group ref={g}>
        <mesh>
          <sphereGeometry args={[1.5, 48, 48]} />
          <meshStandardMaterial color="#0B1B3B" emissive="#123a8f" emissiveIntensity={0.5} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[1.52, 3]} />
          <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.35} />
        </mesh>
      </group>
      <mesh>
        <sphereGeometry args={[1.75, 32, 32]} />
        <meshBasicMaterial color="#246BFD" transparent opacity={0.16} side={THREE.BackSide} />
      </mesh>
      <group rotation={[1.1, 0, 0]}>
        <group ref={orbit}>
          {[0, 2.1, 4.2].map((a) => (
            <mesh key={a} position={[Math.cos(a) * 2.3, Math.sin(a) * 2.3, 0]}>
              <sphereGeometry args={[0.09, 16, 16]} />
              <meshBasicMaterial color="#00E5FF" />
            </mesh>
          ))}
        </group>
        <Ring r={2.3} speed={0.1} tilt={0} />
      </group>
    </>
  )
}

/* ---------- Scene wrapper: lazy canvas + fallback ---------- */
const CAMERA = {
  head: [0, 0, 8.5],
  brain: [0, 0, 5.5],
  heart: [0, 0, 5.5],
  planet: [0, 0, 6.5],
}

export default function Scene({ kind = 'brain', className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '200px 0px' })
  const [ok] = useState(hasWebGL)
  const reduce = useMemo(() => prefersReduced(), [])

  return (
    <div ref={ref} className={className}>
      {ok && inView ? (
        <Canvas
          camera={{ position: CAMERA[kind], fov: 45 }}
          dpr={[1, 1.5]}
          frameloop={reduce ? 'demand' : 'always'}
        >
          <ambientLight intensity={0.5} />
          <pointLight position={[4, 3, 4]} color="#246BFD" intensity={60} />
          <pointLight position={[-4, -2, 3]} color="#8B5CF6" intensity={60} />
          <pointLight position={[0, 4, -3]} color="#00E5FF" intensity={40} />

          {kind === 'head' && (
            <>
              <Head />
              <Ring r={2.7} speed={0.3} tilt={1.2} />
              <Ring r={3.1} speed={-0.2} tilt={1.9} />
            </>
          )}
          {kind === 'brain' && (
            <>
              <Brain />
              <Ring r={2.3} speed={0.3} tilt={1.2} />
              <Ring r={2.7} speed={-0.2} tilt={1.9} />
            </>
          )}
          {kind === 'heart' && <Heart />}
          {kind === 'planet' && <Planet />}

          <Sparkles count={reduce ? 20 : 80} scale={7} size={3} speed={0.4} color="#00E5FF" />
        </Canvas>
      ) : (
        <div className="orb mx-auto my-12 h-40 w-40 rounded-full" />
      )}
    </div>
  )
}