import { useRef, useMemo, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Stars, Float } from '@react-three/drei'
import * as THREE from 'three'

function seeded(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/* Ordered scroll keyframes [s, x, y, z, scale, wireframeOpacityFactor, neuralVisFactor] */
const SCROLL_KEYFRAMES = [
  [0.00,  2.28,  0.08, -0.35, 1.12, 1.46, 1.22], // Hero (centered behind right terminal, clear of left bio text)
  [0.16,  2.10, -0.04, -1.10, 0.90, 0.78, 0.72], // About (frames portrait side)
  [0.30, -1.85,  0.08, -1.55, 0.86, 0.68, 0.92], // Areas of Focus (neural pathways prominent)
  [0.44,  1.65,  0.16, -1.95, 0.80, 0.58, 0.68], // Experience (vertical drift alongside timeline)
  [0.58,  0.00,  0.24, -3.35, 0.70, 0.36, 0.42], // Projects (recedes cleanly behind previews)
  [0.74, -1.45,  0.08, -1.75, 0.84, 0.64, 0.82], // Skills (responsive neural illumination)
  [0.85,  1.75, -0.08, -2.25, 0.76, 0.54, 0.62], // GitHub
  [1.00,  2.00,  0.05, -0.55, 1.00, 0.96, 0.92], // Contact & Footer return
]

function sampleScrollPose(s) {
  const clamped = Math.min(1, Math.max(0, s))
  for (let i = 0; i < SCROLL_KEYFRAMES.length - 1; i++) {
    const a = SCROLL_KEYFRAMES[i]
    const b = SCROLL_KEYFRAMES[i + 1]
    if (clamped >= a[0] && clamped <= b[0]) {
      const k = (clamped - a[0]) / Math.max(0.0001, b[0] - a[0])
      const smooth = k * k * (3 - 2 * k)
      return {
        x: THREE.MathUtils.lerp(a[1], b[1], smooth),
        y: THREE.MathUtils.lerp(a[2], b[2], smooth),
        z: THREE.MathUtils.lerp(a[3], b[3], smooth),
        scale: THREE.MathUtils.lerp(a[4], b[4], smooth),
        wireVis: THREE.MathUtils.lerp(a[5], b[5], smooth),
        neuralVis: THREE.MathUtils.lerp(a[6], b[6], smooth),
      }
    }
  }
  const last = SCROLL_KEYFRAMES[SCROLL_KEYFRAMES.length - 1]
  return { x: last[1], y: last[2], z: last[3], scale: last[4], wireVis: last[5], neuralVis: last[6] }
}

const SKILL_PALETTES = {
  all:       { dark: '#00F0FF', light: '#0284C7', boost: 1.0 },
  aiml:      { dark: '#00F5A0', light: '#059669', boost: 1.18 },
  fullstack: { dark: '#00F0FF', light: '#0284C7', boost: 1.1 },
  languages: { dark: '#7957FF', light: '#6346E8', boost: 1.15 },
  cloud:     { dark: '#FF9900', light: '#D97706', boost: 1.15 },
}

/* ─── Restored + Elevated Wireframe Globe ("NeuralCore") ─────────────── */
function WireframeGlobe({ isLight, isLowPower, scrollRef, pointerRef, pausedRef, skillCatRef }) {
  const groupRef = useRef()
  const innerMeshRef = useRef()
  const outerMatRef = useRef()
  const innerMatRef = useRef()
  const ringMatRef = useRef()
  const targetColorRef = useRef(new THREE.Color('#00F0FF'))
  const lastCatRef = useRef('all')

  useFrame((state) => {
    if (pausedRef.current || !groupRef.current) return
    const t = state.clock.getElapsedTime()
    const s = scrollRef.current
    const pose = sampleScrollPose(s)

    const baseOuter = isLight ? 0.24 : 0.34
    const baseInner = isLight ? 0.2 : 0.38
    const catKey = skillCatRef.current
    const cat = SKILL_PALETTES[catKey] || SKILL_PALETTES.all
    const boost = s > 0.64 && s < 0.84 ? cat.boost : 1.0

    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, pose.x, 0.055)
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, pose.y, 0.055)
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, pose.z, 0.055)

    const breathe = pose.scale * (1 + Math.sin(t * 1.4) * 0.016)
    groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, breathe, 0.06))

    const targetRotX = pointerRef.current.y * 0.16
    const targetRotY = t * 0.12 + s * 2.6 + pointerRef.current.x * 0.24
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.04)
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.06)
    groupRef.current.rotation.z = t * 0.04
    if (innerMeshRef.current) {
      innerMeshRef.current.rotation.y = -t * 0.16
      innerMeshRef.current.rotation.x = Math.sin(t * 0.3) * 0.15
    }

    if (outerMatRef.current) {
      outerMatRef.current.opacity = THREE.MathUtils.lerp(outerMatRef.current.opacity, baseOuter * pose.wireVis * boost, 0.06)
      if (lastCatRef.current !== `${catKey}-${isLight}`) {
        lastCatRef.current = `${catKey}-${isLight}`
        targetColorRef.current.set(isLight ? cat.light : cat.dark)
      }
      outerMatRef.current.color.lerp(targetColorRef.current, s > 0.64 && s < 0.84 ? 0.08 : 0.03)
    }
    if (innerMatRef.current) {
      innerMatRef.current.opacity = THREE.MathUtils.lerp(innerMatRef.current.opacity, baseInner * pose.wireVis, 0.06)
    }
    if (ringMatRef.current) {
      ringMatRef.current.opacity = THREE.MathUtils.lerp(ringMatRef.current.opacity, (isLight ? 0.18 : 0.28) * pose.wireVis, 0.06)
    }
  })

  return (
    <group ref={groupRef} position={[2.05, 0.08, -0.35]}>
      <mesh>
        <icosahedronGeometry args={[2.52, isLowPower ? 2 : 3]} />
        <meshBasicMaterial
          ref={outerMatRef}
          color={isLight ? '#0284C7' : '#00F0FF'}
          wireframe
          transparent
          opacity={isLight ? 0.28 : 0.44}
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={innerMeshRef}>
        <icosahedronGeometry args={[1.82, isLowPower ? 1 : 2]} />
        <meshBasicMaterial
          ref={innerMatRef}
          color={isLight ? '#6346E8' : '#7957FF'}
          wireframe
          transparent
          opacity={isLight ? 0.22 : 0.46}
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0.25, 0]}>
        <torusGeometry args={[2.92, 0.015, 6, isLowPower ? 56 : 96]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color={isLight ? '#0284C7' : '#00F0FF'}
          transparent
          opacity={isLight ? 0.2 : 0.32}
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.38, isLowPower ? 18 : 28, isLowPower ? 18 : 28]} />
        <meshBasicMaterial color={isLight ? '#F6F8FC' : '#03050A'} transparent opacity={isLight ? 0.24 : 0.22} />
      </mesh>
    </group>
  )
}

/* ─── Synaptic Neural Pathways + Data Nodes + Travelling Signals ──────── */
function NeuralNetworkField({ isLight, isLowPower, scrollRef, pausedRef }) {
  const groupRef = useRef()
  const lineMatRef = useRef()
  const nodeMatRef = useRef()
  const pulseMatRef = useRef()
  const pulseRef = useRef()

  const nodeCount = isLowPower ? 72 : 190
  const maxEdges = isLowPower ? 88 : 260
  const pulseCount = isLowPower ? 10 : 28

  const topology = useMemo(() => {
    const positions = new Float32Array(nodeCount * 3)
    const colors = new Float32Array(nodeCount * 3)
    const sizes = new Float32Array(nodeCount)
    const phases = new Float32Array(nodeCount)

    const cyan = new THREE.Color(isLight ? '#0284C7' : '#00F0FF')
    const violet = new THREE.Color(isLight ? '#6346E8' : '#7957FF')
    const green = new THREE.Color(isLight ? '#059669' : '#00F5A0')
    const tmp = new THREE.Color()

    for (let i = 0; i < nodeCount; i++) {
      const theta = seeded(i * 7 + 1) * Math.PI * 2
      const phi = Math.acos(seeded(i * 11 + 2) * 2 - 1)
      const radius = 2.6 + seeded(i * 13 + 3) * 4.4

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta) * 1.25
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.9
      positions[i * 3 + 2] = radius * Math.cos(phi)

      const cPick = seeded(i * 17 + 4)
      if (cPick < 0.56) tmp.copy(cyan)
      else if (cPick < 0.86) tmp.copy(violet)
      else tmp.copy(green)

      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b

      sizes[i] = 0.85 + seeded(i * 19 + 5) * 1.3
      phases[i] = seeded(i * 23 + 6) * Math.PI * 2
    }

    const edgePairs = []
    const maxDist2 = 2.25 * 2.25
    for (let i = 0; i < nodeCount && edgePairs.length < maxEdges; i++) {
      let deg = 0
      for (let j = i + 1; j < nodeCount && edgePairs.length < maxEdges && deg < 3; j++) {
        const dx = positions[i * 3] - positions[j * 3]
        const dy = positions[i * 3 + 1] - positions[j * 3 + 1]
        const dz = positions[i * 3 + 2] - positions[j * 3 + 2]
        const d2 = dx * dx + dy * dy + dz * dz
        if (d2 < maxDist2 && d2 > 0.25) {
          edgePairs.push([i, j])
          deg++
        }
      }
    }

    const linePositions = new Float32Array(edgePairs.length * 6)
    const lineColors = new Float32Array(edgePairs.length * 6)
    for (let k = 0; k < edgePairs.length; k++) {
      const [a, b] = edgePairs[k]
      linePositions[k * 6] = positions[a * 3]
      linePositions[k * 6 + 1] = positions[a * 3 + 1]
      linePositions[k * 6 + 2] = positions[a * 3 + 2]
      linePositions[k * 6 + 3] = positions[b * 3]
      linePositions[k * 6 + 4] = positions[b * 3 + 1]
      linePositions[k * 6 + 5] = positions[b * 3 + 2]

      lineColors[k * 6] = colors[a * 3]
      lineColors[k * 6 + 1] = colors[a * 3 + 1]
      lineColors[k * 6 + 2] = colors[a * 3 + 2]
      lineColors[k * 6 + 3] = colors[b * 3]
      lineColors[k * 6 + 4] = colors[b * 3 + 1]
      lineColors[k * 6 + 5] = colors[b * 3 + 2]
    }

    return { positions, colors, sizes, phases, linePositions, lineColors, edgePairs }
  }, [nodeCount, maxEdges, isLight])

  const { nodeGeo, lineGeo, pulseGeo, pulseMeta } = useMemo(() => {
    const nGeo = new THREE.BufferGeometry()
    nGeo.setAttribute('position', new THREE.BufferAttribute(topology.positions, 3))
    nGeo.setAttribute('color', new THREE.BufferAttribute(topology.colors, 3))
    nGeo.setAttribute('aSize', new THREE.BufferAttribute(topology.sizes, 1))
    nGeo.setAttribute('aPhase', new THREE.BufferAttribute(topology.phases, 1))

    const lGeo = new THREE.BufferGeometry()
    lGeo.setAttribute('position', new THREE.BufferAttribute(topology.linePositions, 3))
    lGeo.setAttribute('color', new THREE.BufferAttribute(topology.lineColors, 3))

    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pulseCount * 3), 3))

    const pMeta = []
    const totalEdges = Math.max(1, topology.edgePairs.length)
    for (let i = 0; i < pulseCount; i++) {
      pMeta.push({
        edgeIdx: Math.floor(seeded(i * 31 + 9) * totalEdges),
        speed: 0.25 + seeded(i * 37 + 10) * 0.45,
        offset: seeded(i * 41 + 11),
      })
    }

    return { nodeGeo: nGeo, lineGeo: lGeo, pulseGeo: pGeo, pulseMeta: pMeta }
  }, [topology, pulseCount])

  const nodeUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uOpacity: { value: isLight ? 0.55 : 0.88 },
    uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.75) : 1 },
  }), [isLight])

  const pulseUniforms = useMemo(() => ({
    uOpacity: { value: isLight ? 0.6 : 0.95 },
    uColor: { value: new THREE.Color(isLight ? '#0284C7' : '#79F7FF') },
    uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.75) : 1 },
  }), [isLight])

  useEffect(() => {
    return () => {
      nodeGeo.dispose()
      lineGeo.dispose()
      pulseGeo.dispose()
    }
  }, [nodeGeo, lineGeo, pulseGeo])

  useFrame((state) => {
    if (pausedRef.current) return
    const t = state.clock.getElapsedTime()
    const s = scrollRef.current

    const visFactor = sampleScrollPose(s).neuralVis

    if (nodeMatRef.current) {
      nodeMatRef.current.uniforms.uTime.value = t
      nodeMatRef.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        nodeMatRef.current.uniforms.uOpacity.value,
        (isLight ? 0.55 : 0.88) * visFactor,
        0.06
      )
    }
    if (pulseMatRef.current) {
      pulseMatRef.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        pulseMatRef.current.uniforms.uOpacity.value,
        (isLight ? 0.6 : 0.95) * visFactor,
        0.06
      )
    }
    if (lineMatRef.current) {
      lineMatRef.current.opacity = THREE.MathUtils.lerp(
        lineMatRef.current.opacity,
        (isLight ? 0.16 : 0.24) * visFactor,
        0.06
      )
    }

    if (groupRef.current) {
      groupRef.current.rotation.y = -t * 0.04 + s * 0.85
      groupRef.current.rotation.x = Math.sin(t * 0.08) * 0.12
    }

    if (pulseRef.current && topology.edgePairs.length > 0) {
      const attr = pulseRef.current.geometry.attributes.position
      const arr = attr.array
      for (let i = 0; i < pulseCount; i++) {
        const m = pulseMeta[i]
        const [a, b] = topology.edgePairs[m.edgeIdx]
        const p = (t * m.speed + m.offset) % 1.0
        arr[i * 3] = topology.positions[a * 3] + (topology.positions[b * 3] - topology.positions[a * 3]) * p
        arr[i * 3 + 1] = topology.positions[a * 3 + 1] + (topology.positions[b * 3 + 1] - topology.positions[a * 3 + 1]) * p
        arr[i * 3 + 2] = topology.positions[a * 3 + 2] + (topology.positions[b * 3 + 2] - topology.positions[a * 3 + 2]) * p
      }
      attr.needsUpdate = true
    }
  })

  return (
    <group ref={groupRef}>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial
          ref={lineMatRef}
          vertexColors
          transparent
          opacity={isLight ? 0.14 : 0.18}
          depthWrite={false}
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
        />
      </lineSegments>

      <points geometry={nodeGeo}>
        <shaderMaterial
          ref={nodeMatRef}
          transparent
          depthWrite={false}
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
          uniforms={nodeUniforms}
          vertexShader={`
            attribute float aSize;
            attribute float aPhase;
            attribute vec3 color;
            varying vec3 vColor;
            varying float vAlpha;
            uniform float uTime;
            uniform float uPixelRatio;

            void main() {
              vColor = color;
              float pulse = 0.78 + 0.22 * sin(uTime * 1.4 + aPhase);
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              vAlpha = pulse * clamp(1.1 - (-mvPosition.z * 0.075), 0.3, 1.0);
              gl_PointSize = aSize * uPixelRatio * (34.0 / max(1.0, -mvPosition.z));
              gl_Position = projectionMatrix * mvPosition;
            }
          `}
          fragmentShader={`
            varying vec3 vColor;
            varying float vAlpha;
            uniform float uOpacity;

            void main() {
              float d = distance(gl_PointCoord, vec2(0.5));
              if (d > 0.5) discard;
              float halo = pow(smoothstep(0.5, 0.05, d), 1.6);
              gl_FragColor = vec4(vColor, halo * vAlpha * uOpacity);
            }
          `}
        />
      </points>

      <points ref={pulseRef} geometry={pulseGeo}>
        <shaderMaterial
          ref={pulseMatRef}
          transparent
          depthWrite={false}
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
          uniforms={pulseUniforms}
          vertexShader={`
            uniform float uPixelRatio;
            void main() {
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = uPixelRatio * (46.0 / max(1.0, -mvPosition.z));
              gl_Position = projectionMatrix * mvPosition;
            }
          `}
          fragmentShader={`
            uniform vec3 uColor;
            uniform float uOpacity;
            void main() {
              float d = distance(gl_PointCoord, vec2(0.5));
              if (d > 0.5) discard;
              float glow = smoothstep(0.5, 0.0, d);
              gl_FragColor = vec4(uColor, glow * glow * uOpacity);
            }
          `}
        />
      </points>
    </group>
  )
}

/* ─── Restored Interactive Cursor Trail ───────────────────────────────── */
function CursorTrail({ isLight, pointerRef, pausedRef }) {
  const pointsRef = useRef()
  const count = 24
  const history = useRef(Array.from({ length: count }, () => ({ x: 0, y: 0 })))
  const trailColorRef = useRef(new THREE.Color(isLight ? '#0284C7' : '#00F0FF'))

  useEffect(() => {
    trailColorRef.current.set(isLight ? '#0284C7' : '#00F0FF')
  }, [isLight])

  const trailGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    return geo
  }, [])

  useEffect(() => () => trailGeo.dispose(), [trailGeo])

  useFrame((state) => {
    if (pausedRef.current || !pointsRef.current) return
    const { viewport } = state
    const targetX = (pointerRef.current.x * viewport.width) / 2
    const targetY = (pointerRef.current.y * viewport.height) / 2

    const head = history.current[0]
    const nx = head.x + (targetX - head.x) * 0.16
    const ny = head.y + (targetY - head.y) * 0.16
    history.current.pop()
    history.current.unshift({ x: nx, y: ny })

    const posAttr = pointsRef.current.geometry.attributes.position
    const colAttr = pointsRef.current.geometry.attributes.color
    const c = trailColorRef.current

    for (let i = 0; i < count; i++) {
      const p = history.current[i]
      posAttr.array[i * 3] = p.x
      posAttr.array[i * 3 + 1] = p.y
      posAttr.array[i * 3 + 2] = 0.2
      const alpha = 1 - i / count
      colAttr.array[i * 3] = c.r * alpha
      colAttr.array[i * 3 + 1] = c.g * alpha
      colAttr.array[i * 3 + 2] = c.b * alpha
    }
    posAttr.needsUpdate = true
    colAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef} geometry={trailGeo}>
      <pointsMaterial
        size={isLight ? 0.08 : 0.13}
        vertexColors
        transparent
        opacity={isLight ? 0.28 : 0.5}
        sizeAttenuation
        depthWrite={false}
        blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  )
}

/* ─── Mouse Parallax Camera Rig ───────────────────────────────────────── */
function CameraRig({ pointerRef, pausedRef }) {
  useFrame((state) => {
    if (pausedRef.current) return
    const cam = state.camera
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, pointerRef.current.x * 1.15, 0.045)
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, pointerRef.current.y * 0.85, 0.045)
    cam.lookAt(0, 0, 0)
  })
  return null
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const opts = { failIfMajorPerformanceCaveat: true }
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts))
    )
  } catch {
    return false
  }
}

export default function ThreeCanvas() {
  const [isLight, setIsLight] = useState(() =>
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'light'
  )
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const [isLowPower, setIsLowPower] = useState(() =>
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4))
  )
  const [webglReady, setWebglReady] = useState(() => (typeof window !== 'undefined' ? hasWebGL() : false))
  const [contextLost, setContextLost] = useState(false)

  const pointerRef = useRef({ x: 0, y: 0 })
  const scrollRef = useRef(0)
  const pausedRef = useRef(false)
  const skillCatRef = useRef('all')
  const cleanupCanvasRef = useRef(null)

  useEffect(() => {
    const onTheme = (e) => setIsLight(e.detail?.theme === 'light')
    window.addEventListener('themechange', onTheme)

    const onSkillCat = (e) => {
      if (e.detail?.category) skillCatRef.current = e.detail.category
    }
    window.addEventListener('skillcategorychange', onSkillCat)

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMq = (e) => setReducedMotion(e.matches)
    mq.addEventListener('change', onMq)

    const onPointer = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollRef.current = Math.min(1, Math.max(0, window.scrollY / max))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const onResize = () => {
      setIsLowPower(window.innerWidth < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4))
    }
    window.addEventListener('resize', onResize, { passive: true })

    const onVis = () => {
      pausedRef.current = document.hidden
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      window.removeEventListener('themechange', onTheme)
      window.removeEventListener('skillcategorychange', onSkillCat)
      mq.removeEventListener('change', onMq)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      cleanupCanvasRef.current?.()
    }
  }, [])

  if (reducedMotion || !webglReady || contextLost) {
    return <div className="neural-fallback" aria-hidden="true" />
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 8], fov: 46 }}
        dpr={isLowPower ? 1 : [1, 1.5]}
        gl={{ antialias: !isLowPower, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement
          const onLost = (e) => {
            e.preventDefault()
            setContextLost(true)
          }
          const onRestored = () => {
            setContextLost(false)
            setWebglReady(hasWebGL())
          }
          canvas.addEventListener('webglcontextlost', onLost, false)
          canvas.addEventListener('webglcontextrestored', onRestored, false)
          cleanupCanvasRef.current = () => {
            canvas.removeEventListener('webglcontextlost', onLost)
            canvas.removeEventListener('webglcontextrestored', onRestored)
          }
        }}
      >
        <Float speed={1.2} rotationIntensity={0.35} floatIntensity={0.7}>
          <WireframeGlobe isLight={isLight} isLowPower={isLowPower} scrollRef={scrollRef} pointerRef={pointerRef} pausedRef={pausedRef} skillCatRef={skillCatRef} />
          <NeuralNetworkField isLight={isLight} isLowPower={isLowPower} scrollRef={scrollRef} pausedRef={pausedRef} />
        </Float>

        {!isLowPower && <CursorTrail isLight={isLight} pointerRef={pointerRef} pausedRef={pausedRef} />}

        {!isLight && !isLowPower && (
          <Stars
            radius={14}
            depth={22}
            count={1100}
            factor={3.4}
            saturation={0.8}
            fade
            speed={0.45}
          />
        )}

        <CameraRig pointerRef={pointerRef} pausedRef={pausedRef} />
      </Canvas>
    </div>
  )
}
