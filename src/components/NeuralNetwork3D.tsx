import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ChamferPanel } from './ui/ChamferPanel'
import { Tag } from './ui/Tag'
import { getAdaptiveTier } from '../lib/devicePerformance'
import './NeuralNetwork3D.css'

interface NodeMeta {
  layerIdx: number
  layerName: string
  label: string
  detail: string
}

const LAYER_CONFIG: Array<{ name: string; count: number; items: Array<[string, string]> }> = [
  {
    name: 'Input Layer',
    count: 4,
    items: [
      ['Tabular Features', 'Pandas · Scikit-learn pipelines'],
      ['Visual Frames', 'OpenCV · Object detection & OCR'],
      ['Token Streams', 'Prompts · Hybrid BM25 queries'],
      ['HTTP Events', 'REST telemetry · QR sessions'],
    ],
  },
  {
    name: 'Representation',
    count: 6,
    items: [
      ['Feature Scaling', 'Preprocessing & normalization'],
      ['Conv Kernels', 'Spatial edge extraction'],
      ['Dense Vectors', 'FAISS similarity indexing'],
      ['State Graphs', 'React Query · Zustand stores'],
      ['Embeddings', 'Semantic chunk alignment'],
      ['Audit Schema', 'PostgreSQL relational constraints'],
    ],
  },
  {
    name: 'Inference',
    count: 6,
    items: [
      ['Backprop Opt', 'PyTorch · TensorFlow training'],
      ['Attention Heads', 'Context-grounded synthesis'],
      ['RRF Fusion', 'Dense + lexical ranking'],
      ['Detectors', 'Bounding box classification'],
      ['RBAC Gateway', 'Express JWT route verification'],
      ['FastAPI Worker', 'Async inference microservices'],
    ],
  },
  {
    name: 'Output Products',
    count: 3,
    items: [
      ['Upasthiti AI', 'Cited academic attendance copilot'],
      ['Vision Systems', 'Real-time optical perception'],
      ['Web Platforms', 'Production client interfaces'],
    ],
  },
]

function StaticFallbackSvg() {
  const xs = [80, 240, 400, 560]
  const coords = LAYER_CONFIG.map((l, li) =>
    Array.from({ length: l.count }).map((_, ni) => ({
      x: xs[li]!,
      y: 34 + ((ni + 0.5) / l.count) * 172,
    }))
  )
  return (
    <svg className="nn-fallback-svg" viewBox="0 0 640 240" fill="none" aria-hidden="true">
      {coords.slice(0, -1).map((layer, li) =>
        layer.map((p1, i1) =>
          coords[li + 1]!.map((p2, i2) =>
            (i1 + i2 + li) % 2 === 0 || layer.length <= 4 ? (
              <line
                key={`e-${li}-${i1}-${i2}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={li === 2 ? 'var(--red)' : 'var(--mid)'}
                strokeOpacity={li === 2 ? 0.55 : 0.35}
                strokeWidth="1.2"
              />
            ) : null
          )
        )
      )}
      {coords.map((layer, li) =>
        layer.map((p, ni) => (
          <circle
            key={`n-${li}-${ni}`}
            cx={p.x}
            cy={p.y}
            r={li === 3 ? 6.5 : 5}
            fill={li === 3 ? 'var(--red)' : 'var(--bg)'}
            stroke={li === 3 ? 'var(--red)' : 'var(--ink)'}
            strokeWidth="1.6"
          />
        ))
      )}
    </svg>
  )
}

/**
 * Genuine Three.js 3D Neural Network Visualization for Phase 7:
 * - Multi-layer 3D spherical nodes, wireframe halos & synaptic connection segments
 * - Crimson signal packets propagating along weighted edges
 * - Ambient rotation, cursor-responsive camera orbit & raycaster hover highlighting
 * - Day/Night color sync, IntersectionObserver off-screen pause & strict resource disposal
 */
export default function NeuralNetwork3D() {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hoveredNode, setHoveredNode] = useState<NodeMeta | null>(null)
  const [glFailed, setGlFailed] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas || glFailed) return undefined

    let renderer: THREE.WebGLRenderer | null = null
    let scene: THREE.Scene | null = null
    let camera: THREE.PerspectiveCamera | null = null
    let raf = 0
    let inView = true
    let hidden = document.hidden
    let disposed = false

    const disposables: Array<{ dispose: () => void }> = []

    try {
      const tier = getAdaptiveTier()
      const maxDpr = tier === 'high' ? 1.75 : tier === 'mid' ? 1.25 : 1
      const sphereSegs = tier === 'high' ? 18 : tier === 'mid' ? 12 : 8
      const pulseCount = tier === 'high' ? 14 : tier === 'mid' ? 8 : 5
      const drawHalos = tier !== 'low'

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: tier === 'high',
        powerPreference: 'high-performance',
      })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
      renderer.setClearColor(0x000000, 0)

      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100)
      camera.position.set(0, 0.25, 10.5)

      const rootGroup = new THREE.Group()
      scene.add(rootGroup)

      const ambient = new THREE.AmbientLight(0xffffff, 0.9)
      const keyLight = new THREE.DirectionalLight(0xffffff, 0.85)
      keyLight.position.set(4, 6, 8)
      const rimLight = new THREE.PointLight(0xe0313f, 2.2, 18)
      rimLight.position.set(-4, -2, 4)
      scene.add(ambient, keyLight, rimLight)

      // Compute 3D layered coordinates + metadata
      const layerPositions: THREE.Vector3[][] = []
      const nodeMeshes: THREE.Mesh[] = []
      const nodeMetaMap = new WeakMap<THREE.Object3D, NodeMeta>()

      const nodeGeo = new THREE.SphereGeometry(0.18, sphereSegs, sphereSegs)
      const haloGeo = new THREE.IcosahedronGeometry(0.3, 0)
      const packetGeo = new THREE.SphereGeometry(0.085, tier === 'low' ? 6 : 10, tier === 'low' ? 6 : 10)
      disposables.push(nodeGeo, haloGeo, packetGeo)

      const nodeMatBase = new THREE.MeshStandardMaterial({
        color: 0x111012,
        roughness: 0.35,
        metalness: 0.4,
      })
      const nodeMatOut = new THREE.MeshStandardMaterial({
        color: 0xe0313f,
        emissive: 0x6e111a,
        roughness: 0.25,
        metalness: 0.3,
      })
      const nodeMatHover = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xe0313f,
        emissiveIntensity: 0.8,
        roughness: 0.2,
      })
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xe0313f,
        wireframe: true,
        transparent: true,
        opacity: 0.28,
      })
      const packetMat = new THREE.MeshBasicMaterial({
        color: 0xe0313f,
      })
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0x4d4a4e,
        transparent: true,
        opacity: 0.34,
      })
      const activeEdgeMat = new THREE.LineBasicMaterial({
        color: 0xe0313f,
        transparent: true,
        opacity: 0.88,
      })
      disposables.push(nodeMatBase, nodeMatOut, nodeMatHover, haloMat, packetMat, edgeMat, activeEdgeMat)

      LAYER_CONFIG.forEach((layer, li) => {
        const x = (li - 1.5) * 2.75
        const pts: THREE.Vector3[] = []
        for (let ni = 0; ni < layer.count; ni++) {
          const t = layer.count === 1 ? 0 : (ni / (layer.count - 1) - 0.5)
          const y = t * Math.min(4.2, layer.count * 0.78)
          const z = Math.sin(li * 1.4 + ni * 1.9) * 1.15
          const pos = new THREE.Vector3(x, y, z)
          pts.push(pos)

          const isOutput = li === LAYER_CONFIG.length - 1
          const mesh = new THREE.Mesh(nodeGeo, isOutput ? nodeMatOut : nodeMatBase)
          mesh.position.copy(pos)
          const info = layer.items[ni] ?? ['Neuron Node', layer.name]
          nodeMetaMap.set(mesh, {
            layerIdx: li,
            layerName: layer.name,
            label: info[0],
            detail: info[1],
          })

          if (drawHalos && (isOutput || ni % 2 === 0)) {
            const halo = new THREE.Mesh(haloGeo, haloMat)
            mesh.add(halo)
          }

          rootGroup.add(mesh)
          nodeMeshes.push(mesh)
        }
        layerPositions.push(pts)
      })

      // Synaptic edges + crimson traveling signal packets
      interface EdgeLink {
        from: THREE.Vector3
        to: THREE.Vector3
        lFrom: number
        iFrom: number
        lTo: number
        iTo: number
      }
      const edges: EdgeLink[] = []
      const linePositions: number[] = []
      const activeEdgeIndices: number[] = []

      for (let li = 0; li < layerPositions.length - 1; li++) {
        const cur = layerPositions[li]!
        const nxt = layerPositions[li + 1]!
        cur.forEach((p1, i1) => {
          nxt.forEach((p2, i2) => {
            // Selective clean wiring so structure stays readable rather than cluttered
            if ((i1 + i2 + li) % 2 === 0 || cur.length <= 4 || nxt.length <= 3) {
              const eIdx = edges.length
              edges.push({ from: p1, to: p2, lFrom: li, iFrom: i1, lTo: li + 1, iTo: i2 })
              linePositions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z)
              if (eIdx % 3 === 0) activeEdgeIndices.push(eIdx)
            }
          })
        })
      }

      const lineGeo = new THREE.BufferGeometry()
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
      disposables.push(lineGeo)
      const edgeLines = new THREE.LineSegments(lineGeo, edgeMat)
      rootGroup.add(edgeLines)

      const pulses = activeEdgeIndices.slice(0, pulseCount).map((edgeIdx, k) => {
        const mesh = new THREE.Mesh(packetGeo, packetMat)
        rootGroup.add(mesh)
        return {
          edge: edges[edgeIdx]!,
          mesh,
          phase: k / Math.max(1, pulseCount),
          speed: 0.28 + (k % 4) * 0.08,
        }
      })

      // Sync theme colors cleanly on toggle
      const syncColors = () => {
        const isNight = document.documentElement.getAttribute('data-theme') === 'night'
        nodeMatBase.color.setHex(isNight ? 0xe6e8ea : 0x111012)
        edgeMat.color.setHex(isNight ? 0xa5a2a8 : 0x4d4a4e)
        edgeMat.opacity = isNight ? 0.28 : 0.34
        packetMat.color.setHex(isNight ? 0xff5a66 : 0xe0313f)
        nodeMatOut.color.setHex(isNight ? 0xff5a66 : 0xe0313f)
      }
      syncColors()

      const syncSize = () => {
        if (!renderer || !camera || !host) return
        const rect = host.getBoundingClientRect()
        const w = Math.max(200, Math.round(rect.width))
        const h = Math.max(180, Math.round(rect.height))
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h, false)
      }
      syncSize()

      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
      ro?.observe(host)

      let loopRunning = false
      const startLoop = () => {
        if (disposed || loopRunning || !inView || hidden) return
        loopRunning = true
        last = performance.now()
        raf = window.requestAnimationFrame(animate)
      }

      const io =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver(
              (entries) => {
                inView = entries[0]?.isIntersecting ?? true
                if (inView && !hidden) startLoop()
              },
              { threshold: 0.05 }
            )
          : null
      io?.observe(host)

      const pointer = new THREE.Vector2(99, 99)
      const camTarget = { x: 0, y: 0.25 }
      const raycaster = new THREE.Raycaster()
      let currentHovered: THREE.Mesh | null = null

      const onPointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect()
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
        const ny = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1
        pointer.set(nx, ny)
        camTarget.x = nx * 1.15
        camTarget.y = 0.25 + ny * 0.65

        if (camera) {
          raycaster.setFromCamera(pointer, camera)
          const hits = raycaster.intersectObjects(nodeMeshes, false)
          const hitMesh = (hits[0]?.object as THREE.Mesh | undefined) ?? null
          if (hitMesh !== currentHovered) {
            if (currentHovered) {
              const prevMeta = nodeMetaMap.get(currentHovered)
              currentHovered.material =
                prevMeta?.layerIdx === LAYER_CONFIG.length - 1 ? nodeMatOut : nodeMatBase
              currentHovered.scale.setScalar(1)
            }
            currentHovered = hitMesh
            if (currentHovered) {
              currentHovered.material = nodeMatHover
              currentHovered.scale.setScalar(1.45)
              setHoveredNode(nodeMetaMap.get(currentHovered) ?? null)
            } else {
              setHoveredNode(null)
            }
          }
        }
      }

      const onPointerLeave = () => {
        camTarget.x = 0
        camTarget.y = 0.25
        if (currentHovered) {
          const prevMeta = nodeMetaMap.get(currentHovered)
          currentHovered.material =
            prevMeta?.layerIdx === LAYER_CONFIG.length - 1 ? nodeMatOut : nodeMatBase
          currentHovered.scale.setScalar(1)
          currentHovered = null
        }
        setHoveredNode(null)
      }

      const onVis = () => {
        hidden = document.hidden
        if (!hidden && inView) startLoop()
      }

      const onLost = (e: Event) => {
        e.preventDefault()
        setGlFailed(true)
      }

      canvas.addEventListener('pointermove', onPointerMove, { passive: true })
      canvas.addEventListener('pointerleave', onPointerLeave)
      canvas.addEventListener('webglcontextlost', onLost)
      window.addEventListener('themechange', syncColors)
      document.addEventListener('visibilitychange', onVis)

      let last = performance.now()
      const animate = (now: number) => {
        if (disposed || !inView || hidden || !renderer || !scene || !camera) {
          loopRunning = false
          raf = 0
          return
        }
        raf = window.requestAnimationFrame(animate)
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now

        rootGroup.rotation.y += dt * 0.16
        rootGroup.rotation.x = Math.sin(now * 0.0005) * 0.09

        camera.position.x += (camTarget.x - camera.position.x) * 0.07
        camera.position.y += (camTarget.y - camera.position.y) * 0.07
        camera.lookAt(0, 0, 0)

        for (const p of pulses) {
          p.phase = (p.phase + dt * p.speed) % 1
          p.mesh.position.lerpVectors(p.edge.from, p.edge.to, p.phase)
        }

        renderer.render(scene, camera)
      }
      startLoop()

      return () => {
        disposed = true
        window.cancelAnimationFrame(raf)
        ro?.disconnect()
        io?.disconnect()
        canvas.removeEventListener('pointermove', onPointerMove)
        canvas.removeEventListener('pointerleave', onPointerLeave)
        canvas.removeEventListener('webglcontextlost', onLost)
        window.removeEventListener('themechange', syncColors)
        document.removeEventListener('visibilitychange', onVis)
        disposables.forEach((d) => d.dispose())
        renderer?.dispose()
      }
    } catch {
      queueMicrotask(() => setGlFailed(true))
      return undefined
    }
  }, [glFailed])

  return (
    <ChamferPanel
      variant="glass"
      chamfer="lg"
      brackets
      elevated
      className="nn-panel"
      innerClassName="nn-inner"
    >
      <div className="nn-topbar">
        <div className="nn-topbar-left">
          <Tag tone="red">3D TOPOLOGY // 4-LAYER NETWORK</Tag>
          <span className="nn-status-live">
            <span className="nn-live-dot" aria-hidden="true" />
            <span>{glFailed ? 'Static Schematic' : 'Live Three.js Signal Propagation'}</span>
          </span>
        </div>
        <span className="nn-telemetry" aria-live="polite">
          {hoveredNode
            ? `${hoveredNode.layerName}: ${hoveredNode.label} (${hoveredNode.detail})`
            : 'Move cursor over nodes to inspect signal path'}
        </span>
      </div>

      <div ref={hostRef} className="nn-canvas-stage" role="region" aria-label="Interactive 3D neural network topology">
        {glFailed ? (
          <StaticFallbackSvg />
        ) : (
          <canvas ref={canvasRef} className="nn-canvas" />
        )}
      </div>

      <div className="nn-layer-bar" aria-hidden="true">
        {LAYER_CONFIG.map((layer, idx) => (
          <div key={layer.name} className="nn-layer-pill">
            <span>{`L0${idx}`}</span>
            <strong>{layer.name}</strong>
          </div>
        ))}
      </div>
    </ChamferPanel>
  )
}
