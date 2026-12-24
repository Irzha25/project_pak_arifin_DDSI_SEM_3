import { useEffect, useRef } from 'react'

/** Daun melayang (Three.js). Dimuat dinamis, berhenti saat hero tak terlihat. */
export default function LeavesCanvas() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    ;(async () => {
      try {
        const THREE = await import('three')
        if (disposed || !host.current) return
        const el = host.current
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
        el.appendChild(renderer.domElement)
        renderer.domElement.style.cssText = 'width:100%;height:100%;display:block'
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 50)
        camera.position.z = 10

        const s = new THREE.Shape()
        s.moveTo(0, -1)
        s.bezierCurveTo(0.95, -0.4, 0.8, 0.8, 0, 1.3)
        s.bezierCurveTo(-0.8, 0.8, -0.95, -0.4, 0, -1)
        const geo = new THREE.ShapeGeometry(s, 8)
        const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
        const N = window.innerWidth < 700 ? 22 : 46
        const mesh = new THREE.InstancedMesh(geo, mat, N)
        scene.add(mesh)
        const palette = ['#B7E36B', '#8FD14F', '#1F9D55', '#D9F29A', '#F59E0B'].map((c) => new THREE.Color(c))
        const items = Array.from({ length: N }, (_, i) => {
          mesh.setColorAt(i, palette[Math.floor(Math.random() * (i % 11 === 0 ? 5 : 4))])
          return {
            x: (Math.random() - 0.5) * 20,
            y: (Math.random() - 0.5) * 12,
            z: -4 + Math.random() * 7,
            sc: 0.14 + Math.random() * 0.26,
            vy: 0.12 + Math.random() * 0.3,
            sw: 0.4 + Math.random() * 0.9,
            ph: Math.random() * 6.28,
            rx: Math.random() * 3,
            rz: Math.random() * 6,
            sp: 0.3 + Math.random() * 0.9,
          }
        })
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true

        const resize = () => {
          const w = el.clientWidth
          const h = el.clientHeight
          renderer.setSize(w, h, false)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(el)

        let mx = 0
        const onMove = (e: PointerEvent) => (mx = (e.clientX / window.innerWidth - 0.5) * 2)
        window.addEventListener('pointermove', onMove, { passive: true })

        const dummy = new THREE.Object3D()
        let raf = 0
        let visible = true
        let last = performance.now()
        const frame = (now: number) => {
          raf = requestAnimationFrame(frame)
          if (!visible || document.hidden) {
            last = now
            return
          }
          const dt = Math.min((now - last) / 1000, 0.05)
          last = now
          const t = now / 1000
          items.forEach((it, i) => {
            it.y -= it.vy * dt
            if (it.y < -6.5) {
              it.y = 6.5
              it.x = (Math.random() - 0.5) * 20
            }
            dummy.position.set(it.x + Math.sin(t * 0.6 + it.ph) * it.sw + mx * it.z * 0.12, it.y, it.z)
            dummy.rotation.set(it.rx + t * it.sp * 0.6, t * it.sp * 0.4, it.rz + Math.sin(t + it.ph) * 0.6)
            dummy.scale.setScalar(it.sc)
            dummy.updateMatrix()
            mesh.setMatrixAt(i, dummy.matrix)
          })
          mesh.instanceMatrix.needsUpdate = true
          renderer.render(scene, camera)
        }
        raf = requestAnimationFrame(frame)
        const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
        io.observe(el)

        cleanup = () => {
          cancelAnimationFrame(raf)
          io.disconnect()
          ro.disconnect()
          window.removeEventListener('pointermove', onMove)
          geo.dispose()
          mat.dispose()
          mesh.dispose()
          renderer.dispose()
          renderer.domElement.remove()
        }
      } catch {
        /* WebGL tidak tersedia: hero tetap tampil tanpa daun 3D */
      }
    })()
    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return <div ref={host} className="pointer-events-none absolute inset-0" aria-hidden />
}
