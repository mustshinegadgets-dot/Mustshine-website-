'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { InspectionArea, PhoneView } from '../../lib/device-visual'

type Phone3DProps = {
  view?: PhoneView
  focus?: InspectionArea
  label: string
  fallback: ReactNode
  className?: string
  loadWhenVisible?: boolean
}

const views: Record<PhoneView, { x: number; y: number }> = {
  front: { x: -0.06, y: -0.34 },
  rear: { x: -0.08, y: Math.PI + 0.34 },
  edge: { x: -0.08, y: -Math.PI / 2 },
  bottom: { x: -Math.PI / 2 + 0.22, y: -0.34 },
}

function roundedShape(THREE: any, width: number, height: number, radius: number) {
  const x = -width / 2
  const y = -height / 2
  const shape = new THREE.Shape()
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

function extrudedPanel(THREE: any, width: number, height: number, radius: number, depth: number, bevel = 0) {
  const geometry = new THREE.ExtrudeGeometry(roundedShape(THREE, width, height, radius), {
    depth,
    bevelEnabled: bevel > 0,
    bevelSegments: bevel > 0 ? 3 : 0,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 8,
  })
  geometry.translate(0, 0, -depth / 2)
  geometry.computeVertexNormals()
  return geometry
}

function makePhone(THREE: any) {
  const phone = new THREE.Group()
  const frameMaterial = new THREE.MeshPhysicalMaterial({ color: 0x343f50, metalness: 0.82, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 })
  const glassMaterial = new THREE.MeshPhysicalMaterial({ color: 0x08111d, metalness: 0.22, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.035 })
  const steelMaterial = new THREE.MeshPhysicalMaterial({ color: 0xc8d1da, metalness: 0.86, roughness: 0.18, clearcoat: 1 })
  const blackGlass = new THREE.MeshPhysicalMaterial({ color: 0x05080d, metalness: 0.25, roughness: 0.08, clearcoat: 1 })
  const lensMaterial = new THREE.MeshPhysicalMaterial({ color: 0x101d2d, metalness: 0.5, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 })
  const blueMaterial = new THREE.MeshBasicMaterial({ color: 0x1476ff, transparent: true, opacity: 0.84, side: THREE.DoubleSide, depthWrite: false })

  const frame = new THREE.Mesh(extrudedPanel(THREE, 0.82, 1.72, 0.145, 0.115, 0.035), frameMaterial)
  frame.castShadow = true
  frame.receiveShadow = true
  phone.add(frame)

  const screenBezel = new THREE.Mesh(extrudedPanel(THREE, 0.77, 1.66, 0.132, 0.018, 0.012), blackGlass)
  screenBezel.position.z = 0.066
  screenBezel.castShadow = true
  phone.add(screenBezel)
  const screenShape = roundedShape(THREE, 0.728, 1.606, 0.112)
  const screenGeometry = new THREE.ShapeGeometry(screenShape, 12)
  screenGeometry.translate(0, 0, 0.078)
  const screen = new THREE.Mesh(screenGeometry, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.23, metalness: 0.02, clearcoat: 1, clearcoatRoughness: 0.05, map: makeScreenTexture(THREE) }))
  phone.add(screen)

  const frontSensor = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.09, 4, 12), blackGlass)
  frontSensor.rotation.z = Math.PI / 2
  frontSensor.position.set(0, 0.735, 0.084)
  phone.add(frontSensor)
  const selfieLens = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), lensMaterial)
  selfieLens.position.set(0.081, 0.735, 0.087)
  phone.add(selfieLens)

  const rearSurface = new THREE.Mesh(extrudedPanel(THREE, 0.765, 1.655, 0.13, 0.014, 0.01), new THREE.MeshPhysicalMaterial({ color: 0x4a5e73, metalness: 0.62, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.16 }))
  rearSurface.position.z = -0.066
  rearSurface.castShadow = true
  phone.add(rearSurface)
  const backGlass = new THREE.Mesh(new THREE.ShapeGeometry(roundedShape(THREE, 0.705, 1.585, 0.105), 12), new THREE.MeshPhysicalMaterial({ color: 0x40566b, metalness: 0.38, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }))
  backGlass.position.z = -0.074
  phone.add(backGlass)
  const cameraIsland = new THREE.Mesh(extrudedPanel(THREE, 0.348, 0.414, 0.075, 0.035, 0.01), new THREE.MeshPhysicalMaterial({ color: 0x293849, metalness: 0.68, roughness: 0.2, clearcoat: 1 }))
  cameraIsland.position.set(-0.19, 0.568, -0.093)
  cameraIsland.castShadow = true
  phone.add(cameraIsland)
  const cameraTargets: any[] = []
  for (const [x, y] of [[-0.278, 0.663], [-0.102, 0.663], [-0.278, 0.487]]) {
    const rim = cylinder(THREE, 0.073, 0.025, steelMaterial)
    rim.position.set(x, y, -0.12)
    phone.add(rim)
    const lens = cylinder(THREE, 0.055, 0.03, blackGlass)
    lens.position.set(x, y, -0.14)
    phone.add(lens)
    const inner = cylinder(THREE, 0.039, 0.012, lensMaterial)
    inner.position.set(x, y, -0.158)
    phone.add(inner)
    const glassReflection = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), new THREE.MeshBasicMaterial({ color: 0x8dc8ff }))
    glassReflection.position.set(x - 0.014, y + 0.014, -0.168)
    phone.add(glassReflection)
    cameraTargets.push(rim, lens, inner, glassReflection)
  }
  const flash = cylinder(THREE, 0.025, 0.01, new THREE.MeshPhysicalMaterial({ color: 0xfff3d0, emissive: 0xffedc7, emissiveIntensity: 0.12 }))
  flash.position.set(-0.1, 0.487, -0.13)
  phone.add(flash)

  const buttons = [
    addButton(THREE, phone, -0.421, 0.36, 0.16, 0.045, frameMaterial),
    addButton(THREE, phone, -0.421, 0.13, 0.16, 0.045, frameMaterial),
    addButton(THREE, phone, -0.421, -0.13, 0.16, 0.045, frameMaterial),
    addButton(THREE, phone, 0.421, 0.28, 0.21, 0.045, frameMaterial),
  ]
  buttons.forEach((button, index) => { button.userData.buttonIndex = index })

  const port = new THREE.Mesh(extrudedPanel(THREE, 0.145, 0.064, 0.027, 0.025, 0), blackGlass)
  port.rotation.x = Math.PI / 2
  port.position.set(0, -0.864, 0)
  phone.add(port)
  const portLip = new THREE.Mesh(new THREE.TorusGeometry(0.063, 0.009, 8, 28), steelMaterial)
  portLip.rotation.x = Math.PI / 2
  portLip.position.set(0, -0.864, 0.005)
  phone.add(portLip)
  const speakerHoles: any[] = []
  for (const x of [-0.3, -0.23, -0.16, -0.09, 0.09, 0.16, 0.23, 0.3]) {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.025, 20), blackGlass)
    hole.position.set(x, -0.865, 0)
    phone.add(hole)
    speakerHoles.push(hole)
  }
  const micHole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.026, 16), blackGlass)
  micHole.position.set(0.12, -0.865, 0)
  phone.add(micHole)

  const screenHighlight = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ShapeGeometry(roundedShape(THREE, 0.744, 1.624, 0.12), 12)), blueMaterial)
  screenHighlight.position.z = 0.082
  phone.add(screenHighlight)
  const cameraHighlight = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 8, 56), blueMaterial)
  cameraHighlight.position.set(-0.19, 0.568, -0.17)
  phone.add(cameraHighlight)
  const portHighlight = new THREE.Mesh(new THREE.TorusGeometry(0.073, 0.014, 8, 32), blueMaterial)
  portHighlight.rotation.x = Math.PI / 2
  portHighlight.position.set(0, -0.864, 0.017)
  phone.add(portHighlight)
  const buttonHighlights = [
    addButton(THREE, phone, -0.449, 0.37, 0.195, 0.018, blueMaterial),
    addButton(THREE, phone, -0.449, 0.13, 0.195, 0.018, blueMaterial),
    addButton(THREE, phone, -0.449, -0.13, 0.195, 0.018, blueMaterial),
    addButton(THREE, phone, 0.449, 0.28, 0.24, 0.018, blueMaterial),
  ]
  buttonHighlights.forEach(mesh => { mesh.visible = false })
  const bodyHighlight = new THREE.LineSegments(new THREE.EdgesGeometry(frame.geometry, 14), blueMaterial)
  phone.add(bodyHighlight)
  const audioHighlight = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 8, 36), blueMaterial)
  audioHighlight.rotation.x = Math.PI / 2
  audioHighlight.position.set(-0.23, -0.865, 0.02)
  phone.add(audioHighlight)

  const focusTargets: Record<string, any[]> = {
    screen: [screenHighlight],
    software: [screenHighlight],
    camera: [cameraHighlight],
    buttons: buttonHighlights,
    charging: [portHighlight],
    audio: [audioHighlight],
    body: [bodyHighlight],
  }
  phone.userData.focusTargets = focusTargets
  phone.userData.frame = frame
  phone.userData.cameraTargets = cameraTargets
  phone.userData.speakerHoles = speakerHoles
  phone.userData.buttons = buttons
  phone.userData.screen = screen
  phone.userData.rearSurface = rearSurface
  setFocus(phone, null)
  return phone
}

function makeScreenTexture(THREE: any) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 1024
  const context = canvas.getContext('2d')!
  const background = context.createLinearGradient(0, 0, 512, 1024)
  background.addColorStop(0, '#1266e9')
  background.addColorStop(0.5, '#102340')
  background.addColorStop(1, '#071321')
  context.fillStyle = background
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = 'rgba(56,146,255,.45)'
  context.beginPath(); context.ellipse(420, 390, 270, 400, -0.5, 0, Math.PI * 2); context.fill()
  context.fillStyle = 'rgba(226,242,255,.15)'
  context.beginPath(); context.ellipse(30, 730, 200, 300, 0.5, 0, Math.PI * 2); context.fill()
  context.strokeStyle = 'rgba(255,255,255,.2)'
  context.lineWidth = 2
  context.beginPath(); context.moveTo(0, 850); context.bezierCurveTo(150, 660, 280, 1030, 512, 790); context.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 2
  return texture
}

function makeStudioEnvironment(THREE: any) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const context = canvas.getContext('2d')!
  const base = context.createLinearGradient(0, 0, 0, 256)
  base.addColorStop(0, '#d5e3f4')
  base.addColorStop(0.35, '#7188a3')
  base.addColorStop(0.68, '#1b2b3f')
  base.addColorStop(1, '#40536a')
  context.fillStyle = base
  context.fillRect(0, 0, 512, 256)
  const softbox = context.createLinearGradient(82, 0, 170, 0)
  softbox.addColorStop(0, 'rgba(255,255,255,0)')
  softbox.addColorStop(0.5, 'rgba(255,255,255,.94)')
  softbox.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = softbox
  context.fillRect(82, 19, 88, 178)
  const strip = context.createLinearGradient(350, 0, 404, 0)
  strip.addColorStop(0, 'rgba(77,157,255,0)')
  strip.addColorStop(0.5, 'rgba(101,176,255,.92)')
  strip.addColorStop(1, 'rgba(77,157,255,0)')
  context.fillStyle = strip
  context.fillRect(350, 28, 54, 203)
  context.fillStyle = 'rgba(255,255,255,.6)'
  context.fillRect(210, 30, 78, 9)
  const texture = new THREE.CanvasTexture(canvas)
  texture.mapping = THREE.EquirectangularReflectionMapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function cylinder(THREE: any, radius: number, depth: number, material: any) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 32), material)
  mesh.rotation.x = Math.PI / 2
  return mesh
}

function addButton(THREE: any, parent: any, x: number, y: number, height: number, width: number, material: any) {
  const mesh = new THREE.Mesh(extrudedPanel(THREE, width, height, Math.min(width, height) * 0.4, 0.035, Math.min(width, height) * 0.15), material)
  mesh.position.set(x, y, 0)
  mesh.rotation.y = Math.PI / 2
  mesh.castShadow = true
  parent.add(mesh)
  return mesh
}

function setFocus(phone: any, focus: InspectionArea | undefined) {
  for (const targets of Object.values(phone.userData.focusTargets) as any[][]) {
    for (const target of targets) target.visible = false
  }
  for (const target of phone.userData.focusTargets[focus ?? ''] ?? []) target.visible = true
}

export default function Phone3D({ view = 'front', focus, label, fallback, className = '', loadWhenVisible = false }: Phone3DProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let disposed = false
    let renderer: any
    let phone: any
    let scene: any
    let camera: any
    let frameId = 0
    let resizeObserver: ResizeObserver | undefined
    let intersectionObserver: IntersectionObserver | undefined
    let pointerId: number | null = null
    let lastPointer = { x: 0, y: 0 }
    let dragRotation = { x: 0, y: 0 }
    let targetRotation = { ...views[view] }
    let rotation = { ...targetRotation }
    let reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const stage = stageRef.current
    if (!stage) return

    function draw() {
      if (disposed || !renderer || !scene || !camera) return
      renderer.render(scene, camera)
    }

    function animateToTarget() {
      if (disposed || !phone) return
      if (reduceMotion) {
        rotation = { ...targetRotation }
      } else {
        const easeAngle = (current: number, target: number) => {
          let delta = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI
          if (delta < -Math.PI) delta += Math.PI * 2
          return current + delta * 0.19
        }
        rotation.x += (targetRotation.x - rotation.x) * 0.19
        rotation.y = easeAngle(rotation.y, targetRotation.y)
      }
      phone.rotation.set(rotation.x + dragRotation.x, rotation.y + dragRotation.y, 0)
      draw()
      const difference = Math.abs(targetRotation.x - rotation.x) + Math.abs(targetRotation.y - rotation.y)
      if (difference > 0.004 && pointerId === null) frameId = window.requestAnimationFrame(animateToTarget)
    }

    const schedule = () => {
      window.cancelAnimationFrame(frameId)
      frameId = window.requestAnimationFrame(animateToTarget)
    }

    const pointerDown = (event: globalThis.PointerEvent) => {
      if (event.button !== 0 && event.pointerType !== 'touch') return
      pointerId = event.pointerId
      lastPointer = { x: event.clientX, y: event.clientY }
      stage.setPointerCapture?.(event.pointerId)
      stage.classList.add('is-dragging')
    }
    const pointerMove = (event: globalThis.PointerEvent) => {
      if (pointerId !== event.pointerId) return
      dragRotation.y += (event.clientX - lastPointer.x) * 0.009
      dragRotation.x += (event.clientY - lastPointer.y) * 0.008
      dragRotation.x = Math.max(-1.15, Math.min(1.15, dragRotation.x))
      lastPointer = { x: event.clientX, y: event.clientY }
      phone.rotation.set(rotation.x + dragRotation.x, rotation.y + dragRotation.y, 0)
      draw()
    }
    const pointerUp = (event: globalThis.PointerEvent) => {
      if (pointerId !== event.pointerId) return
      pointerId = null
      stage.classList.remove('is-dragging')
      targetRotation = { x: rotation.x + dragRotation.x, y: rotation.y + dragRotation.y }
      rotation = { ...targetRotation }
      dragRotation = { x: 0, y: 0 }
      stage.releasePointerCapture?.(event.pointerId)
      schedule()
    }
    const contextLost = (event: Event) => { event.preventDefault(); setFailed(true) }

    async function initialize() {
      try {
        const THREE: any = await import('three')
        if (disposed || !stage) return
        scene = new THREE.Scene()
        camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50)
        camera.position.set(0, 0.02, 3.5)
        camera.lookAt(0, 0, 0)
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power', stencil: false, depth: true })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
        renderer.shadowMap.enabled = true
        renderer.shadowMap.type = THREE.PCFSoftShadowMap
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.2
        renderer.setClearColor(0x000000, 0)
        renderer.domElement.setAttribute('aria-hidden', 'true')
        renderer.domElement.setAttribute('tabindex', '-1')
        stage.prepend(renderer.domElement)

        scene.environment = makeStudioEnvironment(THREE)
        scene.add(new THREE.HemisphereLight(0xeaf3ff, 0x303944, 2.05))
        const key = new THREE.DirectionalLight(0xffffff, 4.3)
        key.position.set(-2.2, 3.2, 3.6)
        key.castShadow = true
        key.shadow.mapSize.set(768, 768)
        key.shadow.camera.left = -2
        key.shadow.camera.right = 2
        key.shadow.camera.top = 2
        key.shadow.camera.bottom = -2
        key.shadow.bias = -0.0004
        scene.add(key)
        const fill = new THREE.DirectionalLight(0x77aaff, 2.2)
        fill.position.set(2.4, 0.2, 2.2)
        scene.add(fill)
        const rim = new THREE.DirectionalLight(0xffffff, 3.1)
        rim.position.set(1.4, 2.5, -2.4)
        scene.add(rim)
        const stageGround = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.ShadowMaterial({ color: 0x06152b, opacity: 0.22 }))
        stageGround.rotation.x = -Math.PI / 2
        stageGround.position.y = -0.95
        stageGround.receiveShadow = true
        scene.add(stageGround)
        phone = makePhone(THREE)
        phone.position.y = 0.02
        phone.rotation.set(rotation.x, rotation.y, 0)
        ;(stage as any).__phoneTarget = targetRotation
        ;(stage as any).__phoneObject = phone
        ;(stage as any).__phoneSchedule = schedule
        scene.add(phone)

        stage.addEventListener('pointerdown', pointerDown)
        stage.addEventListener('pointermove', pointerMove)
        stage.addEventListener('pointerup', pointerUp)
        stage.addEventListener('pointercancel', pointerUp)
        renderer.domElement.addEventListener('webglcontextlost', contextLost)
        const updateSize = () => {
          if (!renderer || !camera) return
          const width = Math.max(1, stage.clientWidth)
          const height = Math.max(1, stage.clientHeight)
          renderer.setSize(width, height, false)
          camera.aspect = width / height
          camera.position.z = width < 340 ? 3.82 : width < 470 ? 3.62 : 3.45
          camera.updateProjectionMatrix()
          draw()
        }
        resizeObserver = new ResizeObserver(updateSize)
        resizeObserver.observe(stage)
        updateSize()
        setFocus(phone, focus)
        setLoaded(true)
        schedule()
      } catch {
        if (!disposed) setFailed(true)
      }
    }

    if (loadWhenVisible && 'IntersectionObserver' in window) {
      intersectionObserver = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return
        intersectionObserver?.disconnect()
        initialize()
      }, { rootMargin: '160px' })
      intersectionObserver.observe(stage)
    } else initialize()
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const motionChanged = () => { reduceMotion = motionQuery.matches }
    motionQuery.addEventListener('change', motionChanged)
    return () => {
      disposed = true
      window.cancelAnimationFrame(frameId)
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      motionQuery.removeEventListener('change', motionChanged)
      stage.removeEventListener('pointerdown', pointerDown)
      stage.removeEventListener('pointermove', pointerMove)
      stage.removeEventListener('pointerup', pointerUp)
      stage.removeEventListener('pointercancel', pointerUp)
      renderer?.domElement.removeEventListener('webglcontextlost', contextLost)
      phone?.traverse((object: any) => {
        object.geometry?.dispose()
        if (Array.isArray(object.material)) object.material.forEach((material: any) => material.dispose())
        else object.material?.dispose()
      })
      phone?.userData.screen?.material?.map?.dispose()
      scene?.environment?.dispose()
      renderer?.dispose()
      renderer?.domElement.remove()
    }
  }, [loadWhenVisible])

  useEffect(() => {
    if (!loaded) return
    const stage = stageRef.current
    const target = (stage as any)?.__phoneTarget
    const object = (stage as any)?.__phoneObject
    if (target) Object.assign(target, views[view])
    if (object) setFocus(object, focus)
  }, [view, focus, loaded])

  function rotateWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
    event.preventDefault()
    const stage = stageRef.current as (HTMLDivElement & { __phoneTarget?: { x: number; y: number }; __phoneSchedule?: () => void }) | null
    if (!stage?.__phoneTarget) return
    stage.__phoneTarget.x += event.key === 'ArrowUp' ? -0.15 : event.key === 'ArrowDown' ? 0.15 : 0
    stage.__phoneTarget.y += event.key === 'ArrowLeft' ? -0.22 : event.key === 'ArrowRight' ? 0.22 : 0
    stage.__phoneSchedule?.()
  }

  return <div ref={stageRef} className={`phone-3d ${className}${failed ? ' phone-3d-fallback' : ''}`} role="img" aria-label={`${label} Use arrow keys to rotate when focused.`} tabIndex={0} onKeyDown={rotateWithKeyboard}>
    {(!loaded || failed) && <div className="phone-3d-fallback-art">{fallback}</div>}
    {failed && <span className="phone-3d-message">Interactive 3D is unavailable here. The inspection guide remains usable.</span>}
    <span className="phone-3d-loading" aria-hidden="true">{loaded || failed ? '' : 'Preparing device view…'}</span>
  </div>
}
