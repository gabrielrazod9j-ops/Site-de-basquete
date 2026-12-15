import * as THREE from 'three'
import { materialBola, texturaBrilho } from './texturas'

export interface OpcoesCenaBola {
  /** chamado quando a bola bate no chão (0–1 = força do quique) */
  aoQuicar?: (forca: number) => void
  /** chamado a cada toque/clique na bola */
  aoTocar?: () => void
  reduzirMovimento?: boolean
}

const RAIO = 1
const GRAV = -26

/**
 * Bola 3D do topo da página.
 * - arrastar: gira a bola (com inércia)
 * - clicar/tocar: a bola pula, quica e amassa ao bater no chão
 * - o mouse inclina levemente a câmera (paralaxe)
 */
export class CenaBola {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  private bola: THREE.Mesh
  private grupo = new THREE.Group()
  private sombra: THREE.Mesh
  private poeira: THREE.Points
  private relogio = new THREE.Clock()
  private raf = 0
  private ativo = true
  private ro: ResizeObserver
  private io: IntersectionObserver

  private altura = 0
  private vy = 0
  private amasso = 0
  private giro = new THREE.Vector2(0, 0.35) // velocidade angular (rad/s)
  private arrastando = false
  private ultimo = new THREE.Vector2()
  private inicio = new THREE.Vector2()
  private mouse = new THREE.Vector2()
  private camAlvo = new THREE.Vector2()

  private host: HTMLElement
  private opcoes: OpcoesCenaBola

  constructor(host: HTMLElement, opcoes: OpcoesCenaBola = {}) {
    this.host = host
    this.opcoes = opcoes
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.renderer.domElement.style.touchAction = 'pan-y'
    this.renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(this.renderer.domElement)

    this.camera.position.set(0, 1.5, 7.2)

    // luzes: chave quente, contra-luz fria, preenchimento do chão
    this.scene.add(new THREE.HemisphereLight(0xffe2c4, 0x0c1430, 0.9))
    const chave = new THREE.DirectionalLight(0xfff0dc, 2.6)
    chave.position.set(-3, 5, 4)
    this.scene.add(chave)
    const contra = new THREE.DirectionalLight(0x6f9bff, 2.2)
    contra.position.set(4, 2.5, -4)
    this.scene.add(contra)
    const baixo = new THREE.PointLight(0xff7a2a, 6, 8, 2)
    baixo.position.set(0, -0.6, 2)
    this.scene.add(baixo)

    this.bola = new THREE.Mesh(new THREE.SphereGeometry(RAIO, 96, 64), materialBola())
    this.bola.rotation.set(0.3, -0.6, 0.15)
    this.grupo.add(this.bola)
    this.scene.add(this.grupo)

    // sombra de contato (disco com gradiente) — mais barata e bonita que shadow map aqui
    const tex = texturaBrilho('0,0,0')
    this.sombra = new THREE.Mesh(
      new THREE.PlaneGeometry(3, 3),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.85 }),
    )
    this.sombra.rotation.x = -Math.PI / 2
    this.sombra.position.y = -RAIO + 0.001
    this.scene.add(this.sombra)

    // poeira iluminada pelo refletor
    const n = 160
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 7
      pos[i * 3 + 1] = Math.random() * 5 - 1
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.poeira = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.06,
        map: texturaBrilho(),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.55,
      }),
    )
    this.scene.add(this.poeira)

    const el = this.renderer.domElement
    el.addEventListener('pointerdown', this.aoApertar)
    window.addEventListener('pointermove', this.aoMover, { passive: true })
    window.addEventListener('pointerup', this.aoSoltar)
    document.addEventListener('visibilitychange', this.aoMudarVisibilidade)

    this.ro = new ResizeObserver(() => this.redimensionar())
    this.ro.observe(host)
    this.io = new IntersectionObserver(([e]) => {
      this.ativo = e.isIntersecting
      if (this.ativo) this.iniciar()
    })
    this.io.observe(host)
    this.redimensionar()
    this.iniciar()
  }

  /** Faz a bola pular (também usado pelo teclado). */
  pular(forca = 1) {
    if (this.altura > 0.4) return
    this.vy = 8.5 * forca
    this.giro.x += (Math.random() - 0.5) * 6
    this.giro.y += 4 + Math.random() * 3
    this.opcoes.aoTocar?.()
  }

  private aoApertar = (e: PointerEvent) => {
    this.arrastando = true
    this.ultimo.set(e.clientX, e.clientY)
    this.inicio.set(e.clientX, e.clientY)
  }
  private aoMover = (e: PointerEvent) => {
    const r = this.host.getBoundingClientRect()
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1))
    if (!this.arrastando) return
    const dx = e.clientX - this.ultimo.x
    const dy = e.clientY - this.ultimo.y
    this.ultimo.set(e.clientX, e.clientY)
    // gira em torno dos eixos da câmera e guarda a velocidade para a inércia
    this.girar(dy * 0.012, dx * 0.012)
    this.giro.set(dy * 0.7, dx * 0.7)
  }
  private aoSoltar = (e: PointerEvent) => {
    if (!this.arrastando) return
    this.arrastando = false
    if (Math.hypot(e.clientX - this.inicio.x, e.clientY - this.inicio.y) < 6) this.pular()
  }
  private aoMudarVisibilidade = () => {
    if (!document.hidden) this.iniciar()
  }

  private girar(ax: number, ay: number) {
    const q = new THREE.Quaternion()
    q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), ax)
    this.bola.quaternion.premultiply(q)
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ay)
    this.bola.quaternion.premultiply(q)
  }

  private redimensionar() {
    const w = this.host.clientWidth || 1
    const h = this.host.clientHeight || 1
    this.renderer.setSize(w, h, false)
    this.renderer.domElement.style.width = '100%'
    this.renderer.domElement.style.height = '100%'
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  private iniciar() {
    if (this.raf) return
    this.relogio.getDelta()
    this.raf = requestAnimationFrame(this.quadro)
  }

  private quadro = () => {
    this.raf = 0
    if (!this.ativo || document.hidden) return
    const dt = Math.min(this.relogio.getDelta(), 1 / 30)
    const reduz = this.opcoes.reduzirMovimento

    // física vertical simples com quique
    if (this.altura > 0 || this.vy > 0) {
      this.vy += GRAV * dt
      this.altura += this.vy * dt
      if (this.altura <= 0) {
        this.altura = 0
        const impacto = Math.abs(this.vy)
        if (impacto > 1.2) {
          this.opcoes.aoQuicar?.(Math.min(1, impacto / 10))
          this.amasso = Math.min(0.22, impacto * 0.022)
          this.vy = impacto * 0.58
        } else this.vy = 0
      }
    }
    this.amasso *= Math.pow(0.0008, dt) // volta ao formato rapidamente

    // inércia do giro
    if (!this.arrastando) {
      this.girar(this.giro.x * dt, this.giro.y * dt)
      const alvoY = reduz ? 0 : 0.35
      this.giro.x *= Math.pow(0.25, dt)
      this.giro.y += (alvoY - this.giro.y) * (1 - Math.pow(0.3, dt))
    }

    const flutua = reduz || this.altura > 0 ? 0 : Math.sin(performance.now() / 900) * 0.04
    this.grupo.position.y = this.altura + flutua
    this.grupo.scale.set(1 + this.amasso * 0.6, 1 - this.amasso, 1 + this.amasso * 0.6)
    this.grupo.position.y -= this.amasso * RAIO

    const alto = Math.min(1, this.altura / 3)
    this.sombra.scale.setScalar(1 - alto * 0.45)
    ;(this.sombra.material as THREE.MeshBasicMaterial).opacity = 0.85 - alto * 0.55

    if (!reduz) {
      const p = this.poeira.geometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < p.count; i++) {
        let y = p.getY(i) + dt * 0.12
        if (y > 4) y = -1
        p.setY(i, y)
      }
      p.needsUpdate = true
    }

    // paralaxe suave
    this.camAlvo.lerp(this.mouse, 1 - Math.pow(0.05, dt))
    this.camera.position.x = this.camAlvo.x * 0.6
    this.camera.position.y = 1.5 + this.camAlvo.y * 0.35
    this.camera.lookAt(0, 0.35, 0)

    this.renderer.render(this.scene, this.camera)
    this.raf = requestAnimationFrame(this.quadro)
  }

  destruir() {
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.ro.disconnect()
    this.io.disconnect()
    const el = this.renderer.domElement
    el.removeEventListener('pointerdown', this.aoApertar)
    window.removeEventListener('pointermove', this.aoMover)
    window.removeEventListener('pointerup', this.aoSoltar)
    document.removeEventListener('visibilitychange', this.aoMudarVisibilidade)
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
        o.geometry.dispose()
        ;(o.material as THREE.Material).dispose()
      }
    })
    this.renderer.dispose()
    el.remove()
  }
}
