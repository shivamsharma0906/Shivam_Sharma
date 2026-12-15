import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { getAdaptiveTier } from '../../lib/devicePerformance'

export interface RainHeroWebGLHandle {
  addPoint: (normX: number, normY: number) => void
  resetPointer: () => void
  isInitialized: () => boolean
}

export interface RainHeroWebGLProps {
  srcA: string
  srcB: string
  srcSetA?: string
  sizes?: string
  alt: string
  width: number
  height: number
  active: boolean
  staticMode: boolean
  isNight: boolean
  className?: string
  imgClassName?: string
}

/* Trail texture resolution matched to 864x1104 (0.782) transparent portrait silhouette */
const TW = 360
const TH = 460

const VERTEX_SRC =
  'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}'

/* Fragment shader ported closely from rain-gear.html:
   - Procedural FBM-like 2-octave noise distorts reveal boundary organically
   - Gradient edge detection adds glowing red rim + hot inner filament strictly where trail changes
   - Pre-multiplied alpha mask (c.rgb * c.a, c.a) guarantees zero bleeding outside silhouette
   - Theme uniform uNight gently balances Day soft-shadow brightness vs Night contrast */
const FRAGMENT_SRC = `precision mediump float;
varying vec2 v;
uniform sampler2D A,B,T;
uniform float t;
uniform float uNight;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec4 a=texture2D(A,v),b=texture2D(B,v);
  if(a.a<0.01){gl_FragColor=vec4(0.0);return;}
  float nz=n(v*vec2(14.,17.9)+vec2(t*.35,-t*.2))*.55+n(v*vec2(34.,43.5)-t*.5)*.45;
  float tr=texture2D(T,v).r+(nz-.5)*.16;
  float m=smoothstep(.40,.47,tr);
  vec2 ex=vec2(1.6/360.,0.),ey=vec2(0.,1.6/460.);
  float grad=length(vec2(texture2D(T,v+ex).r-texture2D(T,v-ex).r,texture2D(T,v+ey).r-texture2D(T,v-ey).r));
  float edge=smoothstep(.012,.07,grad);
  float glow=edge*(1.-smoothstep(0.,.2,abs(tr-.43)));
  float line=edge*smoothstep(.405,.43,tr)*(1.-smoothstep(.43,.455,tr));
  vec3 colA=mix(a.rgb*vec3(1.01,1.0,1.0),a.rgb*vec3(0.95,0.94,0.96),uNight);
  vec3 colB=mix(b.rgb*1.04,b.rgb*0.98,uNight);
  vec3 rgb=mix(colA,colB,m);
  vec3 red=vec3(.878,.192,.247);
  rgb=mix(rgb,red,glow*.78);
  rgb=mix(rgb,vec3(1.,.86,.87),line*.9);
  rgb+=red*glow*glow*.25;
  gl_FragColor=vec4(rgb*a.a,a.a);
}`

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)
  if (!s) throw new Error('Failed to create shader')
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const msg = gl.getShaderInfoLog(s) || 'Shader compile error'
    gl.deleteShader(s)
    throw new Error(msg)
  }
  return s
}

function createTexture(gl: WebGLRenderingContext, source: TexImageSource): WebGLTexture {
  const t = gl.createTexture()
  if (!t) throw new Error('Failed to create texture')
  gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  return t
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

export const RainHeroWebGL = forwardRef<RainHeroWebGLHandle, RainHeroWebGLProps>(
  function RainHeroWebGL(
    {
      srcA,
      srcB,
      srcSetA,
      sizes,
      alt,
      width,
      height,
      active,
      staticMode,
      isNight,
      className = '',
      imgClassName = '',
    },
    ref
  ) {
    const hostRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [glReady, setGlReady] = useState(false)
    const [contextLost, setContextLost] = useState(false)

    const glStateRef = useRef<{
      gl: WebGLRenderingContext
      prog: WebGLProgram
      texT: WebGLTexture
      uTime: WebGLUniformLocation | null
      uNight: WebGLUniformLocation | null
      tc: HTMLCanvasElement
      tctx: CanvasRenderingContext2D
      px: number | null
      py: number | null
      energy: number
      running: boolean
      rafId: number
      lastT: number
      pts: Array<[number, number, number]>
    } | null>(null)

    const activeRef = useRef(active)
    const staticRef = useRef(staticMode)
    const nightRef = useRef(isNight)
    const triggerInitRef = useRef<(() => void) | null>(null)

    useEffect(() => {
      nightRef.current = isNight
      const st = glStateRef.current
      if (st) {
        st.gl.uniform1f(st.uNight, isNight ? 1.0 : 0.0)
        st.gl.uniform1f(st.uTime, performance.now() / 1000)
        st.gl.clear(st.gl.COLOR_BUFFER_BIT)
        st.gl.drawArrays(st.gl.TRIANGLE_STRIP, 0, 4)
      }
    }, [isNight])

    useEffect(() => {
      activeRef.current = active
      staticRef.current = staticMode
      if ((staticMode || !active) && glStateRef.current) {
        const st = glStateRef.current
        st.pts.length = 0
        st.energy = 0
        st.px = null
        st.py = null
        if (st.rafId) {
          window.cancelAnimationFrame(st.rafId)
          st.running = false
          st.rafId = 0
        }
        st.tctx.fillStyle = '#000'
        st.tctx.fillRect(0, 0, TW, TH)
        st.gl.activeTexture(st.gl.TEXTURE2)
        st.gl.bindTexture(st.gl.TEXTURE_2D, st.texT)
        st.gl.texImage2D(st.gl.TEXTURE_2D, 0, st.gl.RGBA, st.gl.RGBA, st.gl.UNSIGNED_BYTE, st.tc)
        st.gl.uniform1f(st.uTime, performance.now() / 1000)
        st.gl.clear(st.gl.COLOR_BUFFER_BIT)
        st.gl.drawArrays(st.gl.TRIANGLE_STRIP, 0, 4)
      }
    }, [active, staticMode])

    useImperativeHandle(
      ref,
      () => ({
        resetPointer() {
          const st = glStateRef.current
          if (st) {
            st.px = null
            st.py = null
          }
        },
        isInitialized() {
          return Boolean(glStateRef.current)
        },
        addPoint(normX: number, normY: number) {
          triggerInitRef.current?.()
          const st = glStateRef.current
          if (!st || staticRef.current || !activeRef.current) return
          const x = Math.max(0, Math.min(1, normX)) * TW
          const y = Math.max(0, Math.min(1, normY)) * TH

          // If pointer jumps (re-entry), start a fresh stroke cleanly
          if (st.px !== null && st.py !== null && Math.hypot(x - st.px, y - st.py) > 85) {
            st.px = null
          }
          if (st.px !== null && st.py !== null) {
            const dx = x - st.px
            const dy = y - st.py
            const d = Math.hypot(dx, dy)
            const sp = Math.min(1, d / 18)
            const r = 26 + sp * 12
            const steps = Math.max(1, Math.ceil(d / (r * 0.25)))
            for (let i = 1; i <= steps; i++) {
              st.pts.push([st.px + (dx * i) / steps, st.py + (dy * i) / steps, r])
            }
          } else {
            st.pts.push([x, y, 28])
          }
          st.px = x
          st.py = y
          st.energy = 1

          if (!st.running) {
            st.running = true
            st.lastT = performance.now()
            const loop = (now: number) => {
              const cur = glStateRef.current
              if (!cur || !activeRef.current || staticRef.current) {
                if (cur) {
                  cur.running = false
                  cur.rafId = 0
                }
                return
              }
              const dt = Math.max(0, Math.min(50, now - cur.lastT))
              cur.lastT = now

              /* ~0.7s exponential decay back to masked State A */
              cur.tctx.fillStyle = `rgba(0,0,0,${(1 - Math.pow(0.05, dt / 850)).toFixed(4)})`
              cur.tctx.fillRect(0, 0, TW, TH)

              cur.tctx.globalCompositeOperation = 'lighter'
              for (const [bx, by, br] of cur.pts) {
                const g = cur.tctx.createRadialGradient(bx, by, 0, bx, by, br)
                g.addColorStop(0, 'rgba(255,255,255,.9)')
                g.addColorStop(0.6, 'rgba(255,255,255,.55)')
                g.addColorStop(1, 'rgba(255,255,255,0)')
                cur.tctx.fillStyle = g
                cur.tctx.beginPath()
                cur.tctx.arc(bx, by, br, 0, Math.PI * 2)
                cur.tctx.fill()
              }
              cur.pts.length = 0
              cur.tctx.globalCompositeOperation = 'source-over'

              cur.gl.activeTexture(cur.gl.TEXTURE2)
              cur.gl.bindTexture(cur.gl.TEXTURE_2D, cur.texT)
              cur.gl.texImage2D(cur.gl.TEXTURE_2D, 0, cur.gl.RGBA, cur.gl.RGBA, cur.gl.UNSIGNED_BYTE, cur.tc)
              cur.gl.uniform1f(cur.uTime, now / 1000)
              cur.gl.clear(cur.gl.COLOR_BUFFER_BIT)
              cur.gl.drawArrays(cur.gl.TRIANGLE_STRIP, 0, 4)

              cur.energy *= Math.pow(0.05, dt / 900)
              if (cur.energy > 0.004) {
                cur.rafId = window.requestAnimationFrame(loop)
              } else {
                cur.tctx.fillStyle = '#000'
                cur.tctx.fillRect(0, 0, TW, TH)
                cur.gl.texImage2D(cur.gl.TEXTURE_2D, 0, cur.gl.RGBA, cur.gl.RGBA, cur.gl.UNSIGNED_BYTE, cur.tc)
                cur.gl.uniform1f(cur.uTime, now / 1000)
                cur.gl.clear(cur.gl.COLOR_BUFFER_BIT)
                cur.gl.drawArrays(cur.gl.TRIANGLE_STRIP, 0, 4)
                cur.running = false
                cur.rafId = 0
                cur.px = null
              }
            }
            st.rafId = window.requestAnimationFrame(loop)
          }
        },
      }),
      []
    )

    useEffect(() => {
      if (staticMode) return undefined
      const canvas = canvasRef.current
      const host = hostRef.current
      if (!canvas || !host) return undefined

      let cancelled = false
      let started = false
      let cleanupResources: (() => void) | undefined

      const onLost = (e: Event) => {
        e.preventDefault()
        setContextLost(true)
        setGlReady(false)
      }
      const onRestored = () => {
        setContextLost(false)
      }
      canvas.addEventListener('webglcontextlost', onLost, false)
      canvas.addEventListener('webglcontextrestored', onRestored, false)

      const startWebGL = () => {
        if (started || cancelled) return
        started = true
        Promise.all([loadImage(srcA), loadImage(srcB)]).then(([ia, ib]) => {
          if (cancelled || !ia || !ib) return
          try {
            const gl = canvas.getContext('webgl', {
              premultipliedAlpha: true,
              alpha: true,
              antialias: false,
            })
            if (!gl) return

            const prog = gl.createProgram()
            if (!prog) return
            const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC)
            const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC)
            gl.attachShader(prog, vs)
            gl.attachShader(prog, fs)
            gl.linkProgram(prog)
            if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
              throw new Error(gl.getProgramInfoLog(prog) || 'Program link failed')
            }
            gl.useProgram(prog)

            const buf = gl.createBuffer()
            gl.bindBuffer(gl.ARRAY_BUFFER, buf)
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
            const loc = gl.getAttribLocation(prog, 'p')
            gl.enableVertexAttribArray(loc)
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)

            gl.activeTexture(gl.TEXTURE0)
            const texA = createTexture(gl, ia)
            gl.activeTexture(gl.TEXTURE1)
            const texB = createTexture(gl, ib)

            const tc = document.createElement('canvas')
            tc.width = TW
            tc.height = TH
            const tctx = tc.getContext('2d')
            if (!tctx) return
            tctx.fillStyle = '#000'
            tctx.fillRect(0, 0, TW, TH)

            gl.activeTexture(gl.TEXTURE2)
            const texT = createTexture(gl, tc)

            gl.uniform1i(gl.getUniformLocation(prog, 'A'), 0)
            gl.uniform1i(gl.getUniformLocation(prog, 'B'), 1)
            gl.uniform1i(gl.getUniformLocation(prog, 'T'), 2)
            const uTime = gl.getUniformLocation(prog, 't')
            const uNight = gl.getUniformLocation(prog, 'uNight')
            gl.uniform1f(uNight, nightRef.current ? 1.0 : 0.0)
            gl.clearColor(0, 0, 0, 0)

            const tier = getAdaptiveTier()
            const maxDpr = tier === 'high' ? 2 : tier === 'mid' ? 1.5 : 1
            const syncSize = () => {
              const rect = host.getBoundingClientRect()
              const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
              const cw = Math.max(1, Math.min(2048, Math.round(rect.width * dpr)))
              const ch = Math.max(1, Math.min(2048, Math.round(rect.height * dpr)))
              if (canvas.width !== cw || canvas.height !== ch) {
                canvas.width = cw
                canvas.height = ch
                gl.viewport(0, 0, cw, ch)
              }
              gl.uniform1f(uTime, performance.now() / 1000)
              gl.clear(gl.COLOR_BUFFER_BIT)
              gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
            }

            glStateRef.current = {
              gl,
              prog,
              texT,
              uTime,
              uNight,
              tc,
              tctx,
              px: null,
              py: null,
              energy: 0,
              running: false,
              rafId: 0,
              lastT: 0,
              pts: [],
            }

            syncSize()
            const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
            ro?.observe(host)

            setGlReady(true)

            cleanupResources = () => {
              ro?.disconnect()
              if (glStateRef.current?.rafId) {
                window.cancelAnimationFrame(glStateRef.current.rafId)
              }
              glStateRef.current = null
              gl.deleteTexture(texA)
              gl.deleteTexture(texB)
              gl.deleteTexture(texT)
              gl.deleteBuffer(buf)
              gl.deleteShader(vs)
              gl.deleteShader(fs)
              gl.deleteProgram(prog)
            }
          } catch {
            setGlReady(false)
          }
        })
      }

      triggerInitRef.current = startWebGL
      const isCoarseMobile =
        typeof window !== 'undefined' &&
        (window.innerWidth <= 768 || window.matchMedia?.('(pointer: coarse)').matches)
      if (!isCoarseMobile) {
        startWebGL()
      }
      const idleTimer = isCoarseMobile
        ? window.setTimeout(() => {
            if ('requestIdleCallback' in window) {
              window.requestIdleCallback(startWebGL, { timeout: 600 })
            } else {
              startWebGL()
            }
          }, 2800)
        : 0

      return () => {
        cancelled = true
        triggerInitRef.current = null
        window.clearTimeout(idleTimer)
        canvas.removeEventListener('webglcontextlost', onLost)
        canvas.removeEventListener('webglcontextrestored', onRestored)
        cleanupResources?.()
        setGlReady(false)
      }
    }, [srcA, srcB, staticMode, contextLost])

    const showWebGL = glReady && !staticMode && !contextLost

    return (
      <div
        ref={hostRef}
        role="img"
        aria-label={alt}
        className={`rg-webgl-stage${showWebGL ? ' is-gl' : ''} ${className}`.trim()}
      >
        <img
          src={srcA}
          srcSet={srcSetA}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          fetchPriority="high"
          decoding="async"
          className={`rg-webgl-fallback-img ${imgClassName}`.trim()}
        />
        {!staticMode && (
          <canvas ref={canvasRef} className="rg-webgl-canvas" aria-hidden="true" />
        )}
      </div>
    )
  }
)
