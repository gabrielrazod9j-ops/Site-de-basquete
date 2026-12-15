import * as THREE from 'three'
import {
  ARO,
  POSICOES,
  RAIO_BOLA,
  REDE,
  TABELA,
  novaBola,
  pontoDeSoltura,
  simular,
  terminou,
  trajetoria,
  velocidadeDoGesto,
  type Bola,
  type EventoFisica,
  type Posicao,
} from './fisica'
import { PISO, materialBola, texturaBrilho, texturaPiso } from './texturas'

export type Modo = 'treino' | 'desafio'
export type Fase = 'pronto' | 'mirando' | 'voo' | 'fim'

export interface Placar {
  modo: Modo
  fase: Fase
  pontos: number
  cestas: number
  arremessos: number
  sequencia: number
  melhorSequencia: number
  tempoRestante: number
  posicao: Posicao
  potencia: number | null
}

export type EventoJogo =
  | { tipo: 'cesta'; pontos: number; limpa: boolean; emChamas: boolean }
  | { tipo: 'erro'; motivo: 'curto' | 'longo' | 'aro' | 'lado' }
  | { tipo: 'aro'; forca: number }
  | { tipo: 'chao'; forca: number }
  | { tipo: 'fim'; pontos: number }

const DURACAO_DESAFIO = 60
const CHAMAS = 3 // cestas seguidas para ficar "em chamas" (pontos em dobro)

/** Converte o gesto (fração da tela) em potência: ~39% da altura da tela = força ideal. */
const potenciaDoGesto = (dy: number) => 0.7 + dy * 0.75
const desvioDoGesto = (dx: number) => dx * 0.35

export class JogoArremesso {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(52, 1, 0.1, 80)
  private relogio = new THREE.Clock()
  private raf = 0
  private ro: ResizeObserver

  private bolaMesh: THREE.Mesh
  private bola: Bola | null = null
  private mira: THREE.Line
  private rede: THREE.LineSegments
  private redeBase: Float32Array
  private redeBalanço = 0
  private brilhoAro: THREE.Sprite
  private fogo: THREE.Points

  private camPos = new THREE.Vector3()
  private camOlhar = new THREE.Vector3()

  private inicioGesto: { x: number; y: number } | null = null
  private gesto = { dx: 0, dy: 0 }
  private teclado = { carregando: false, carga: 0, desvio: 0 }

  private estado: Placar
  private indicePosicao = 0
  private tempoFimJogada = 0

  private host: HTMLElement
  private aoMudar: (p: Placar) => void
  private aoEvento: (e: EventoJogo) => void

  constructor(host: HTMLElement, aoMudar: (p: Placar) => void, aoEvento: (e: EventoJogo) => void) {
    this.host = host
    this.aoMudar = aoMudar
    this.aoEvento = aoEvento
    this.estado = {
      modo: 'treino',
      fase: 'pronto',
      pontos: 0,
      cestas: 0,
      arremessos: 0,
      sequencia: 0,
      melhorSequencia: 0,
      tempoRestante: DURACAO_DESAFIO,
      posicao: POSICOES[0],
      potencia: null,
    }

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.25
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    const el = this.renderer.domElement
    el.style.touchAction = 'none'
    el.style.display = 'block'
    host.appendChild(el)

    this.scene.background = new THREE.Color(0x070b16)
    this.scene.fog = new THREE.Fog(0x070b16, 14, 34)

    this.montarArena()
    this.bolaMesh = new THREE.Mesh(new THREE.SphereGeometry(RAIO_BOLA, 48, 32), materialBola())
    this.bolaMesh.castShadow = true
    this.scene.add(this.bolaMesh)

    // linha da mira
    this.mira = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineDashedMaterial({ color: 0xffd9a8, dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0.85 }),
    )
    this.mira.visible = false
    this.scene.add(this.mira)

    // rede
    const { linhas, base } = this.criarRede()
    this.rede = linhas
    this.redeBase = base
    this.scene.add(this.rede)

    // brilho quando a bola cai
    this.brilhoAro = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaBrilho('255,170,80'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))
    this.brilhoAro.position.set(0, ARO.y, 0)
    this.brilhoAro.scale.setScalar(1.6)
    this.scene.add(this.brilhoAro)

    // faíscas do "em chamas"
    const n = 60
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    this.fogo = new THREE.Points(
      g,
      new THREE.PointsMaterial({ size: 0.09, map: texturaBrilho('255,120,40'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    )
    this.fogo.visible = false
    this.scene.add(this.fogo)

    el.addEventListener('pointerdown', this.aoApertar)
    el.addEventListener('pointermove', this.aoMover)
    el.addEventListener('pointerup', this.aoSoltar)
    el.addEventListener('pointercancel', this.aoCancelar)

    this.ro = new ResizeObserver(() => this.redimensionar())
    this.ro.observe(host)
    this.redimensionar()
    this.irParaPosicao(0, true)
    this.relogio.start()
    this.raf = requestAnimationFrame(this.quadro)
    this.emitir()
  }

  /* ================= cenário ================= */
  private montarArena() {
    this.scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x5a3418, 1.3))
    const sol = new THREE.DirectionalLight(0xfff1dc, 3.2)
    sol.position.set(4, 12, 8)
    sol.castShadow = true
    sol.shadow.mapSize.set(1024, 1024)
    const sc = sol.shadow.camera
    sc.left = -10
    sc.right = 10
    sc.top = 10
    sc.bottom = -4
    sc.near = 1
    sc.far = 30
    sol.shadow.bias = -0.0005
    this.scene.add(sol)
    const spot = new THREE.SpotLight(0xffd0a0, 60, 20, Math.PI / 5, 0.6, 1.6)
    spot.position.set(0, 9, 2)
    spot.target.position.set(0, 3, 0)
    this.scene.add(spot, spot.target)

    // piso de madeira
    const largura = PISO.x1 - PISO.x0
    const fundo = PISO.z1 - PISO.z0
    const piso = new THREE.Mesh(
      new THREE.PlaneGeometry(largura, fundo),
      new THREE.MeshStandardMaterial({ map: texturaPiso(), roughness: 0.42, metalness: 0.05 }),
    )
    piso.rotation.x = -Math.PI / 2
    piso.position.set((PISO.x0 + PISO.x1) / 2, 0, (PISO.z0 + PISO.z1) / 2)
    piso.receiveShadow = true
    this.scene.add(piso)
    // chão escuro em volta
    const fora = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x1a2440, roughness: 0.85 }))
    fora.rotation.x = -Math.PI / 2
    fora.position.y = -0.06
    fora.receiveShadow = true
    this.scene.add(fora)

    // tabela de vidro com moldura
    const tabela = new THREE.Group()
    const larg = TABELA.meiaLargura * 2
    const alt = TABELA.topo - TABELA.base
    const vidro = new THREE.Mesh(
      new THREE.BoxGeometry(larg, alt, 0.03),
      new THREE.MeshPhysicalMaterial({ color: 0xbfd6ff, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0, clearcoat: 1 }),
    )
    tabela.add(vidro)
    const branco = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
    const faixa = (w: number, h: number, x: number, y: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.035), branco)
      m.position.set(x, y, 0.002)
      tabela.add(m)
    }
    const e = 0.05
    faixa(larg, e, 0, alt / 2 - e / 2)
    faixa(larg, e, 0, -alt / 2 + e / 2)
    faixa(e, alt, -larg / 2 + e / 2, 0)
    faixa(e, alt, larg / 2 - e / 2, 0)
    // quadrado de mira (59 × 45 cm, base no nível do aro)
    const qy = ARO.y - (TABELA.base + alt / 2) + 0.225
    faixa(0.59, e, 0, qy + 0.225 - e / 2)
    faixa(0.59, e, 0, qy - 0.225 + e / 2)
    faixa(e, 0.45, -0.295 + e / 2, qy)
    faixa(e, 0.45, 0.295 - e / 2, qy)
    tabela.position.set(0, TABELA.base + alt / 2, TABELA.z - 0.015)
    tabela.traverse((o) => (o.castShadow = true))
    this.scene.add(tabela)

    // aro + suporte
    const laranja = new THREE.MeshStandardMaterial({ color: 0xff5a14, roughness: 0.35, metalness: 0.6, emissive: 0x3a0e00 })
    const aro = new THREE.Mesh(new THREE.TorusGeometry(ARO.raio, ARO.tubo, 12, 64), laranja)
    aro.rotation.x = Math.PI / 2
    aro.position.y = ARO.y
    aro.castShadow = true
    this.scene.add(aro)
    const braco = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, Math.abs(TABELA.z) - ARO.raio), laranja)
    braco.position.set(0, ARO.y - 0.01, TABELA.z + (Math.abs(TABELA.z) - ARO.raio) / 2)
    this.scene.add(braco)

    const metal = new THREE.MeshStandardMaterial({ color: 0x1c2438, roughness: 0.5, metalness: 0.7 })
    const poste = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 0.22), metal)
    poste.position.set(0, 1.8, TABELA.z - 1.6)
    poste.castShadow = true
    const viga = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.6), metal)
    viga.position.set(0, 3.45, TABELA.z - 0.8)
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 1.1), new THREE.MeshStandardMaterial({ color: 0x1b2a55, roughness: 0.8 }))
    base.position.set(0, 0.2, TABELA.z - 1.9)
    this.scene.add(poste, viga, base)

    // luzes da arena ao fundo (bokeh)
    const tex = texturaBrilho('255,236,210')
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.35 + Math.random() * 0.4, depthWrite: false, blending: THREE.AdditiveBlending }))
      const ang = -1.3 + (i / 25) * 2.6
      s.position.set(Math.sin(ang) * 22, 10 + Math.random() * 4, -Math.cos(ang) * 22 + 4)
      s.scale.setScalar(0.8 + Math.random() * 1.2)
      this.scene.add(s)
    }
    // arquibancada sugerida: faixas escuras com pontos
    const torcida = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 24, 9, 64, 1, true, Math.PI * 0.6, Math.PI * 0.8),
      new THREE.MeshBasicMaterial({ color: 0x0b1222, side: THREE.BackSide }),
    )
    torcida.position.set(0, 4.5, 4)
    this.scene.add(torcida)
  }

  private criarRede() {
    const fios = 12
    const aneis = 5
    const pts: number[] = []
    const ponto = (i: number, k: number) => {
      const t = k / aneis
      const r = ARO.raio + (REDE.raioFundo - ARO.raio) * t
      const a = (i / fios) * Math.PI * 2 + (k % 2) * (Math.PI / fios)
      return [Math.cos(a) * r, ARO.y - (ARO.y - REDE.fundo) * t, Math.sin(a) * r]
    }
    for (let k = 0; k < aneis; k++) {
      for (let i = 0; i < fios; i++) {
        // losangos da rede: cada nó liga aos dois vizinhos do anel de baixo
        const a = ponto(i, k)
        const b = ponto(i, k + 1)
        const c = ponto(i + (k % 2 ? 1 : -1), k + 1)
        pts.push(...a, ...b, ...a, ...c)
      }
    }
    const base = new Float32Array(pts)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3))
    const linhas = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xf4f6fb, transparent: true, opacity: 0.85 }))
    return { linhas, base }
  }

  /* ================= controle ================= */
  iniciar(modo: Modo) {
    this.estado = {
      ...this.estado,
      modo,
      fase: 'pronto',
      pontos: 0,
      cestas: 0,
      arremessos: 0,
      sequencia: 0,
      melhorSequencia: 0,
      tempoRestante: DURACAO_DESAFIO,
      potencia: null,
    }
    this.bola = null
    this.irParaPosicao(0, false)
    this.emitir()
  }

  proximaPosicao() {
    if (this.estado.fase === 'voo') return
    this.irParaPosicao((this.indicePosicao + 1) % POSICOES.length, false)
  }

  /** Teclado: segura espaço para encher a barra de força; setas ajustam a mira. */
  teclaApertada(tecla: string) {
    if (this.estado.fase === 'fim' || this.estado.fase === 'voo') return
    if (tecla === 'ArrowLeft') this.teclado.desvio = Math.max(-0.12, this.teclado.desvio - 0.01)
    if (tecla === 'ArrowRight') this.teclado.desvio = Math.min(0.12, this.teclado.desvio + 0.01)
    if (tecla === ' ' && !this.teclado.carregando) {
      this.teclado.carregando = true
      this.teclado.carga = 0
      this.estado.fase = 'mirando'
    }
  }
  teclaSolta(tecla: string) {
    if (tecla === ' ' && this.teclado.carregando) {
      this.teclado.carregando = false
      const p = this.potenciaTeclado()
      this.arremessar(p, this.teclado.desvio)
    }
  }
  private potenciaTeclado() {
    // a barra vai e volta: 0 → 1 → 0 a cada 1,6 s
    const fase = (this.teclado.carga % 1.6) / 1.6
    const nivel = fase < 0.5 ? fase * 2 : 2 - fase * 2
    return 0.8 + nivel * 0.4
  }

  private aoApertar = (e: PointerEvent) => {
    if (this.estado.fase === 'voo' || this.estado.fase === 'fim') return
    this.renderer.domElement.setPointerCapture(e.pointerId)
    this.inicioGesto = { x: e.clientX, y: e.clientY }
    this.gesto = { dx: 0, dy: 0 }
    this.estado.fase = 'mirando'
    this.emitir()
  }
  private aoMover = (e: PointerEvent) => {
    if (!this.inicioGesto) return
    const r = this.renderer.domElement.getBoundingClientRect()
    this.gesto = { dx: (e.clientX - this.inicioGesto.x) / r.width, dy: (this.inicioGesto.y - e.clientY) / r.height }
  }
  private aoSoltar = () => {
    if (!this.inicioGesto) return
    this.inicioGesto = null
    if (this.gesto.dy < 0.06) {
      // gesto curto demais: cancela
      this.estado.fase = 'pronto'
      this.mira.visible = false
      this.emitir()
      return
    }
    this.arremessar(potenciaDoGesto(this.gesto.dy), desvioDoGesto(this.gesto.dx))
  }
  private aoCancelar = () => {
    this.inicioGesto = null
    this.estado.fase = 'pronto'
    this.mira.visible = false
  }

  private arremessar(potencia: number, desvio: number) {
    if (this.estado.modo === 'desafio' && this.estado.tempoRestante <= 0) return
    const origem = pontoDeSoltura(this.estado.posicao)
    this.bola = novaBola(origem, velocidadeDoGesto(origem, potencia, desvio))
    // efeito de "backspin" só visual
    this.bola.w.set(-14, 0, 0)
    this.estado.fase = 'voo'
    this.estado.arremessos++
    this.estado.potencia = null
    this.mira.visible = false
    this.teclado.desvio = 0
    this.tempoFimJogada = 0
    this.emitir()
  }

  private irParaPosicao(i: number, imediato: boolean) {
    this.indicePosicao = i
    this.estado.posicao = POSICOES[i]
    const solta = pontoDeSoltura(this.estado.posicao)
    const dir = new THREE.Vector3(-solta.x, 0, -solta.z).normalize()
    const pos = solta.clone().addScaledVector(dir, -2.1).add(new THREE.Vector3(0, 0.85, 0))
    const olhar = new THREE.Vector3(0, ARO.y - 0.35, 0).lerp(solta, 0.15)
    if (imediato) {
      this.camPos.copy(pos)
      this.camOlhar.copy(olhar)
      this.camera.position.copy(pos)
    }
    this.alvoCam = { pos, olhar }
    this.bolaMesh.position.copy(solta)
  }
  private alvoCam = { pos: new THREE.Vector3(), olhar: new THREE.Vector3() }

  /* ================= jogo ================= */
  private aoFisica = (e: EventoFisica) => {
    if (e.tipo === 'aro') {
      this.aoEvento({ tipo: 'aro', forca: e.forca })
      this.redeBalanço = Math.max(this.redeBalanço, e.forca * 0.6)
    } else if (e.tipo === 'chao') this.aoEvento({ tipo: 'chao', forca: e.forca })
    else if (e.tipo === 'tabela') this.aoEvento({ tipo: 'aro', forca: e.forca * 0.5 })
    else if (e.tipo === 'cesta') {
      const s = this.estado
      s.sequencia++
      s.melhorSequencia = Math.max(s.melhorSequencia, s.sequencia)
      s.cestas++
      const emChamas = s.sequencia > CHAMAS
      let pts = s.posicao.pontos + (e.limpa ? 1 : 0)
      if (emChamas) pts *= 2
      s.pontos += pts
      this.redeBalanço = 1
      ;(this.brilhoAro.material as THREE.SpriteMaterial).opacity = 1
      this.aoEvento({ tipo: 'cesta', pontos: pts, limpa: e.limpa, emChamas })
      this.emitir()
    }
  }

  private fimDaJogada() {
    const b = this.bola!
    if (!b.cesta) {
      const s = this.estado
      s.sequencia = 0
      const dh = Math.hypot(b.p.x, b.p.z)
      const motivo = b.tocouAro ? 'aro' : Math.abs(b.p.x) > 1.2 && dh > 1 ? 'lado' : b.p.z > 0.3 && !b.tocouTabela ? 'curto' : 'longo'
      this.aoEvento({ tipo: 'erro', motivo })
    }
    const acertou = b.cesta
    this.bola = null
    if (this.estado.modo === 'desafio' && this.estado.tempoRestante <= 0) {
      this.estado.fase = 'fim'
      this.aoEvento({ tipo: 'fim', pontos: this.estado.pontos })
    } else {
      this.estado.fase = 'pronto'
      // no desafio troca de lugar a cada arremesso; no treino só depois de acertar
      if (this.estado.modo === 'desafio') this.irParaPosicao(Math.floor(Math.random() * POSICOES.length), false)
      else if (acertou) this.irParaPosicao((this.indicePosicao + 1) % POSICOES.length, false)
      else this.bolaMesh.position.copy(pontoDeSoltura(this.estado.posicao))
    }
    this.emitir()
  }

  private emitir() {
    this.aoMudar({ ...this.estado })
  }

  /* ================= laço de animação ================= */
  private quadro = () => {
    this.raf = requestAnimationFrame(this.quadro)
    if (document.hidden) {
      this.relogio.getDelta()
      return
    }
    const dt = Math.min(this.relogio.getDelta(), 1 / 30)
    const s = this.estado
    const t = performance.now() / 1000

    // cronômetro do desafio
    if (s.modo === 'desafio' && s.fase !== 'fim' && s.arremessos > 0) {
      const antes = Math.ceil(s.tempoRestante)
      s.tempoRestante = Math.max(0, s.tempoRestante - dt)
      if (Math.ceil(s.tempoRestante) !== antes) this.emitir()
      if (s.tempoRestante <= 0 && s.fase !== 'voo') {
        s.fase = 'fim'
        this.aoEvento({ tipo: 'fim', pontos: s.pontos })
        this.emitir()
      }
    }

    if (this.bola) {
      simular(this.bola, dt, this.aoFisica)
      this.bolaMesh.position.copy(this.bola.p)
      // giro visual: backspin em torno do eixo lateral
      const lado = new THREE.Vector3(this.bola.v.z, 0, -this.bola.v.x).normalize()
      if (lado.lengthSq() > 0) this.bolaMesh.rotateOnWorldAxis(lado, this.bola.w.x * dt * -0.6)
      if (terminou(this.bola)) {
        this.tempoFimJogada += dt
        if (this.tempoFimJogada > 0.35) this.fimDaJogada()
      }
    } else if (s.fase !== 'fim') {
      // bola "na mão": balança de leve
      const solta = pontoDeSoltura(s.posicao)
      this.bolaMesh.position.set(solta.x, solta.y + Math.sin(t * 2.2) * 0.02, solta.z)
      this.bolaMesh.rotation.y += dt * 0.6
    }

    // mira
    if (s.fase === 'mirando') {
      let p: number
      let d: number
      if (this.teclado.carregando) {
        this.teclado.carga += dt
        p = this.potenciaTeclado()
        d = this.teclado.desvio
      } else {
        p = potenciaDoGesto(this.gesto.dy)
        d = desvioDoGesto(this.gesto.dx)
      }
      const nova = Math.round(p * 100) / 100
      if (nova !== s.potencia) {
        s.potencia = nova
        this.emitir()
      }
      const origem = pontoDeSoltura(s.posicao)
      const pts = trajetoria(origem, velocidadeDoGesto(origem, p, d), 48, 2)
      // no desafio só mostra o começo do arco
      const parte = s.modo === 'treino' ? pts : pts.slice(0, Math.ceil(pts.length * 0.32))
      this.mira.geometry.setFromPoints(parte)
      this.mira.computeLineDistances()
      this.mira.visible = this.gesto.dy > 0.02 || this.teclado.carregando
    }

    // rede balançando
    if (this.redeBalanço > 0.001) {
      const pos = this.rede.geometry.attributes.position as THREE.BufferAttribute
      const arr = pos.array as Float32Array
      for (let i = 0; i < arr.length; i += 3) {
        const prof = (ARO.y - this.redeBase[i + 1]) / (ARO.y - REDE.fundo)
        const onda = Math.sin(t * 22 + prof * 4) * this.redeBalanço * prof
        arr[i] = this.redeBase[i] * (1 - onda * 0.25)
        arr[i + 2] = this.redeBase[i + 2] * (1 - onda * 0.25)
        arr[i + 1] = this.redeBase[i + 1] - Math.abs(onda) * 0.12 * prof
      }
      pos.needsUpdate = true
      this.redeBalanço *= Math.pow(0.08, dt)
    }
    const brilho = this.brilhoAro.material as THREE.SpriteMaterial
    brilho.opacity *= Math.pow(0.05, dt)

    // fogo quando em sequência
    const chamas = s.sequencia >= CHAMAS && s.fase !== 'fim'
    this.fogo.visible = chamas
    if (chamas) {
      const pos = this.fogo.geometry.attributes.position as THREE.BufferAttribute
      const c = this.bolaMesh.position
      for (let i = 0; i < pos.count; i++) {
        const fase = (t * 1.6 + i / pos.count) % 1
        const a = i * 2.39996
        pos.setXYZ(i, c.x + Math.cos(a) * 0.1 * (1 - fase), c.y + fase * 0.45, c.z + Math.sin(a) * 0.1 * (1 - fase))
      }
      pos.needsUpdate = true
    }

    // câmera suave (acompanha um pouco a bola no ar)
    const k = 1 - Math.pow(0.02, dt)
    this.camPos.lerp(this.alvoCam.pos, k)
    const olhar = this.alvoCam.olhar.clone()
    if (this.bola) olhar.lerp(this.bola.p, 0.12)
    this.camOlhar.lerp(olhar, k)
    this.camera.position.copy(this.camPos)
    this.camera.lookAt(this.camOlhar)

    this.renderer.render(this.scene, this.camera)
  }

  private redimensionar() {
    const w = this.host.clientWidth || 1
    const h = this.host.clientHeight || 1
    this.renderer.setSize(w, h)
    this.camera.aspect = w / h
    // em telas em pé, abre o campo de visão para caber a tabela
    this.camera.fov = w / h < 0.8 ? 68 : 52
    this.camera.updateProjectionMatrix()
  }

  destruir() {
    cancelAnimationFrame(this.raf)
    this.ro.disconnect()
    const el = this.renderer.domElement
    el.removeEventListener('pointerdown', this.aoApertar)
    el.removeEventListener('pointermove', this.aoMover)
    el.removeEventListener('pointerup', this.aoSoltar)
    el.removeEventListener('pointercancel', this.aoCancelar)
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.geometry) m.geometry.dispose()
      const mat = m.material as THREE.Material | THREE.Material[] | undefined
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose())
      else mat?.dispose()
    })
    this.renderer.dispose()
    el.remove()
  }
}
