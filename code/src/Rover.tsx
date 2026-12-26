import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type Pose = { yaw: number; pitch: number; roll: number }
export type Look = Pose & { x: number; y: number }

function buildRover() {
  const root = new T.Group()
  const material = (color: number, metalness = 0.2, roughness = 0.48) => new T.MeshStandardMaterial({ color, metalness, roughness })
  const shell = material(0xd4cfc8, 0.18), edge = material(0x7e8790, 0.22)
  const white = material(0xf2eee4), black = material(0x19212a), rubber = material(0x2d3033, 0.06, 0.85)
  const tread = material(0x3a4148, 0.18, 0.75), hub = material(0xadaeaa, 0.3)
  const gold = material(0xc9a84c, 0.33), goldDark = material(0x76542b, 0.32)
  const blue = material(0x2a7695, 0.22)
  const lens = material(0x0b1724, 0.32, 0.18)
  const red = new T.MeshStandardMaterial({ color: 0xff5d5d, emissive: 0xff2525, emissiveIntensity: 2.2 })

  function mesh(parent: T.Group, geo: T.BufferGeometry, mat: T.Material, x: number, y: number, z: number) {
    const object = new T.Mesh(geo, mat)
    object.position.set(x, y, z)
    object.castShadow = true
    object.receiveShadow = true
    parent.add(object)
    return object
  }
  const box = (p: T.Group, m: T.Material, a: number, b: number, c: number, x: number, y: number, z: number) =>
    mesh(p, new T.BoxGeometry(a, b, c), m, x, y, z)
  function cylinder(p: T.Group, m: T.Material, r: number, d: number, x: number, y: number, z: number, axis = 'z', segments = 32) {
    const object = mesh(p, new T.CylinderGeometry(r, r, d, segments), m, x, y, z)
    if (axis === 'z') object.rotation.x = Math.PI / 2
    if (axis === 'x') object.rotation.z = Math.PI / 2
    return object
  }
  function link(p: T.Group, m: T.Material, width: number, depth: number, start: number[], end: number[]) {
    const a = new T.Vector3(...start), b = new T.Vector3(...end), mid = a.clone().lerp(b, 0.5)
    const beam = box(p, m, width, a.distanceTo(b), depth, mid.x, mid.y, mid.z)
    beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize())
  }
  const body = new T.Group()
  body.name = 'Body and chassis'
  root.add(body)
  box(body, black, 3.82, .25, 1.65, 0, 1.03, 0)
  mesh(body, new RoundedBoxGeometry(4.05, .43, 1.87, 3, .09), edge, 0, 1.31, 0)
  mesh(body, new RoundedBoxGeometry(3.93, .61, 1.88, 3, .105), shell, -.05, 1.57, 0)
  mesh(body, new RoundedBoxGeometry(4.13, .11, 2.02, 3, .05), white, -.06, 1.92, 0)
  box(body, black, .29, .35, 1.8, 2.03, 1.29, 0)
  box(body, edge, .24, .1, 1.74, 2.08, 1.13, 0)
  box(body, shell, .18, .35, 1.63, 2.01, 1.69, 0)
  box(body, black, .025, .21, .7, 2.107, 1.68, .28)
  for (let i = 0; i < 6; i++) box(body, edge, .034, .14, .023, 2.125, 1.68, .02 + i * .102)

  const wheels = new T.Group()
  wheels.name = 'Wheels and rocker-bogie suspension'
  root.add(wheels)
  for (const side of [-1, 1]) {
    box(body, edge, 3.73, .1, .058, -.06, 1.24, side * .96)
    for (const x of [-1.82, -.18, 1.46]) {
      box(body, black, .047, .47, .018, x, 1.59, side * .952)
      box(body, white, .14, .16, .074, x + .1, 1.78, side * .963)
      cylinder(body, edge, .037, .043, x + .12, 1.4, side * .978, 'z', 10)
    }
    for (const x of [-1.91, 1.91]) {
      box(body, black, .2, .15, .12, x, 1.78, side * .98)
      box(body, red, .095, .044, .03, x, 1.78, side * 1.051)
      box(body, red, .024, .047, .17, x > 0 ? 2.112 : -2.024, 1.72, side * .64)
    }
    link(wheels, edge, .26, .13, [-1.78, .63, side * 1.17], [-.65, 1.17, side * 1.17])
    link(wheels, edge, .23, .13, [0, .63, side * 1.17], [-.65, 1.17, side * 1.17])
    link(wheels, edge, .27, .13, [-.65, 1.17, side * 1.16], [1.83, .63, side * 1.17])
    for (const [index, x] of [-1.83, 0, 1.83].entries()) {
      const wheel = new T.Group()
      wheel.name = `Wheel ${side === 1 ? 'near' : 'far'} ${index + 1}`
      wheel.position.set(x, .57, side * 1.34)
      wheels.add(wheel)
      cylinder(wheel, rubber, .55, .43, 0, 0, 0)
      cylinder(wheel, black, .468, .02, 0, 0, side * .22)
      cylinder(wheel, hub, .367, .036, 0, 0, side * .231)
      cylinder(wheel, edge, .307, .04, 0, 0, side * .247)
      cylinder(wheel, black, .172, .063, 0, 0, side * .265)
      cylinder(wheel, white, .117, .066, 0, 0, side * .286, 'z', 12)
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4
        cylinder(wheel, white, .032, .044, .249 * Math.cos(angle), .249 * Math.sin(angle), side * .272, 'z', 8)
      }
      const grousers = new T.InstancedMesh(new T.BoxGeometry(.064, .121, .19), tread, 48)
      const tooth = new T.Object3D()
      let toothIndex = 0
      for (let i = 0; i < 24; i++) {
        for (const row of [-1, 1]) {
          const angle = i * Math.PI / 12 + row * .044
          tooth.position.set(.549 * Math.cos(angle), .549 * Math.sin(angle), row * .111)
          tooth.rotation.set(0, 0, angle)
          tooth.rotateX(row * .23)
          tooth.updateMatrix()
          grousers.setMatrixAt(toothIndex++, tooth.matrix)
        }
      }
      grousers.castShadow = true
      grousers.receiveShadow = true
      wheel.add(grousers)
    }
  }

  const foil = new T.Group()
  foil.name = 'Gold thermal foil and solar deck'
  root.add(foil)
  box(foil, goldDark, 1.34, .52, .055, -.76, 1.59, .957)
  for (let i = 0; i < 9; i++) {
    const strip = box(foil, i % 3 === 0 ? goldDark : gold, .143, .45, .022 + (i % 4) * .008, -1.35 + i * .148, 1.59, .989)
    strip.rotation.z = (i % 3 - 1) * .04
  }
  box(foil, gold, .46, .36, .092, -1.995, 1.65, .35)
  box(foil, edge, 1.96, .095, 1.63, -.82, 2.03, .01)
  box(foil, goldDark, 1.89, .026, 1.56, -.82, 2.09, .01)
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 5; j++) {
      box(foil, (i + j) % 5 === 0 ? edge : lens, .246, .018, .281, -1.616 + i * .264, 2.109, -.6 + j * .301)
    }
  }
  box(body, edge, .94, .17, .99, 1.18, 2.05, -.12)
  box(body, white, .76, .12, .8, 1.18, 2.19, -.12)
  for (let i = 0; i < 4; i++) box(body, edge, .024, .13, .38, .96 + i * .14, 2.203, .06)

  const mast = new T.Group()
  mast.name = 'Mast and stereo camera'
  root.add(mast)
  cylinder(mast, black, .217, .095, .77, 2.04, -.49, 'y')
  cylinder(mast, edge, .106, .94, .77, 2.54, -.49, 'y')
  cylinder(mast, white, .114, .52, .77, 2.65, -.49, 'y')
  cylinder(mast, black, .138, .15, .77, 3.06, -.49, 'y')
  box(mast, edge, .42, .31, .96, .82, 3.25, -.49)
  box(mast, white, .47, .065, 1.02, .82, 3.43, -.49)
  box(mast, white, .05, .26, .92, 1.046, 3.25, -.49)
  box(mast, black, .029, .19, .73, 1.08, 3.25, -.49)
  for (const z of [-.72, -.26]) {
    cylinder(mast, edge, .091, .051, 1.111, 3.25, z, 'x')
    cylinder(mast, lens, .066, .055, 1.131, 3.25, z, 'x')
    cylinder(mast, blue, .028, .06, 1.142, 3.26, z + .013, 'x')
  }
  box(mast, red, .023, .031, .024, 1.11, 3.25, -.49)
  cylinder(mast, edge, .065, .17, -1.61, 2.06, -.69, 'y')
  cylinder(mast, white, .017, .9, -1.61, 2.55, -.69, 'y')
  cylinder(mast, black, .025, .15, -1.61, 3.0, -.69, 'y')
  cylinder(mast, gold, .082, .18, -1.76, 2.05, .72, 'y')
  return root
}

export function Rover({ pose, look }: { pose: Pose; look: RefObject<Look | null> }) {
  const host = useRef<HTMLDivElement>(null)
  const target = useRef(pose)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => { target.current = pose }, [pose])

  useEffect(() => {
    const element = host.current
    if (!element) return
    let renderer: T.WebGLRenderer
    try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true }) }
    catch { setUnavailable(true); return }

    const scene = new T.Scene()
    const camera = new T.OrthographicCamera()
    camera.position.set(6.6, 4.06, 9.3)
    camera.lookAt(0, 1.58, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.19
    renderer.domElement.className = 'block size-full'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    element.appendChild(renderer.domElement)

    scene.add(new T.HemisphereLight(0xc3dcff, 0x55525b, 1.9))
    const sunlight = new T.DirectionalLight(0xffebd4, 3.2)
    sunlight.position.set(-4, 8, 5)
    sunlight.castShadow = true
    sunlight.shadow.mapSize.set(1024, 1024)
    Object.assign(sunlight.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 25 })
    sunlight.shadow.camera.updateProjectionMatrix()
    sunlight.shadow.normalBias = .03
    scene.add(sunlight)
    const rim = new T.DirectionalLight(0xa6f8ea, 1.75)
    rim.position.set(1, 3, -5)
    scene.add(rim)

    const shadow = new T.Mesh(new T.PlaneGeometry(35, 35), new T.ShadowMaterial({ opacity: .57 }))
    shadow.rotation.x = -Math.PI / 2
    shadow.receiveShadow = true
    scene.add(shadow)
    const pivot = new T.Group()
    pivot.position.y = .9
    const rover = buildRover()
    rover.position.y = -.9
    pivot.add(rover)
    scene.add(pivot)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let dirty = true
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height) return
      const aspect = width / height
      const vertical = Math.max(4.7, 6.25 / aspect)
      Object.assign(camera, { left: -vertical * aspect / 2, right: vertical * aspect / 2, top: vertical / 2, bottom: -vertical / 2, near: .1, far: 70 })
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      dirty = true
    })
    resize.observe(element)

    let last = 0
    let orbitX = 0, orbitY = 0
    renderer.setAnimationLoop((time) => {
      const pointer = reducedMotion.matches ? null : look.current
      const motion = pointer ?? target.current
      const viewX = pointer?.x ?? 0, viewY = pointer?.y ?? 0
      const delta = Math.min((time - last) / 1000, .05)
      last = time
      const x = T.MathUtils.degToRad(motion.roll)
      const y = T.MathUtils.degToRad(motion.yaw)
      const z = T.MathUtils.degToRad(motion.pitch)
      if (!dirty && Math.abs(pivot.rotation.x - x) + Math.abs(pivot.rotation.y - y) + Math.abs(pivot.rotation.z - z) + Math.abs(orbitX - viewX) + Math.abs(orbitY - viewY) < .0001) return
      const damping = (current: number, next: number) => reducedMotion.matches ? next : T.MathUtils.damp(current, next, 7.5, delta)
      orbitX = damping(orbitX, viewX)
      orbitY = damping(orbitY, viewY)
      camera.position.set(6.6 + orbitX * .95, 4.06 - orbitY * .75, 9.3 - orbitX * .65)
      camera.lookAt(0, 1.58, 0)
      rim.position.set(1 + orbitX * 3, 3 - orbitY, -5)
      pivot.rotation.set(damping(pivot.rotation.x, x), damping(pivot.rotation.y, y), damping(pivot.rotation.z, z), 'YXZ')
      renderer.render(scene, camera)
      dirty = false
    })
    const contextLost = (event: Event) => { event.preventDefault(); setUnavailable(true) }
    const contextRestored = () => { setUnavailable(false); dirty = true }
    renderer.domElement.addEventListener('webglcontextlost', contextLost)
    renderer.domElement.addEventListener('webglcontextrestored', contextRestored)
    return () => {
      resize.disconnect()
      renderer.setAnimationLoop(null)
      renderer.domElement.removeEventListener('webglcontextlost', contextLost)
      renderer.domElement.removeEventListener('webglcontextrestored', contextRestored)
      const geometries = new Set<T.BufferGeometry>(), materials = new Set<T.Material>()
      scene.traverse((object) => {
        if (object instanceof T.InstancedMesh) object.dispose()
        if (!(object instanceof T.Mesh)) return
        geometries.add(object.geometry)
        for (const mat of [object.material].flat()) materials.add(mat)
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((mat) => mat.dispose())
      sunlight.shadow.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [look])

  return <div role="img" aria-label="Six-wheeled lunar rover with a gold thermal panel and stereo camera" className="relative size-full max-w-[900px]">
    <div ref={host} className={`absolute inset-0 ${unavailable ? 'invisible' : ''}`} />
    {unavailable && <svg aria-hidden="true" className="absolute inset-0 m-auto h-auto w-[80%] max-w-md transition-transform duration-300 ease-out" viewBox="0 0 440 245" style={{ transform: `perspective(700px) rotateX(${-pose.pitch}deg) rotateY(${pose.yaw}deg) rotateZ(${pose.roll}deg)` }}>
      <ellipse cx="223" cy="213" rx="184" ry="20" fill="#05070a" opacity=".65" />
      {[109, 221, 333].map((x) => <ellipse key={x} cx={x} cy="174" rx="27" ry="38" fill="#191e24" />)}
      <path d="m42 129 70-37h255l27 37-67 42H43z" fill="#d4cfc8" /><path d="M43 130h284v44H43z" fill="#92999b" /><path d="m327 130 67-1v26l-67 33z" fill="#5a656f" />
      <path d="M68 142h96v24H68z" fill="#c9a84c" /><path d="m177 122 44-20h99l-29 20z" fill="#29384a" />
      <path d="M260 102V49h12v53" fill="#9ba7b0" /><rect x="245" y="30" width="60" height="27" rx="3" fill="#e7e5df" /><rect x="250" y="36" width="50" height="15" fill="#253342" /><circle cx="260" cy="44" r="5" fill="#6198ab" /><circle cx="290" cy="44" r="5" fill="#6198ab" />
      {[80, 197, 306].map((x) => <g key={x}><ellipse cx={x} cy="187" rx="32" ry="37" fill="#303338" stroke="#555d64" strokeWidth="5" strokeDasharray="5 4" /><ellipse cx={x} cy="187" rx="20" ry="23" fill="#a6acaa" /><ellipse cx={x} cy="187" rx="10" ry="11" fill="#3e4852" /></g>)}
      <circle cx="382" cy="139" r="4" fill="#ff5d5d" /><circle cx="51" cy="140" r="4" fill="#ff5d5d" />
    </svg>}
  </div>
}
