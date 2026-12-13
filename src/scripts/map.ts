// Carte déplaçable : glisser, zoomer (molette ou boutons), recentrer, choisir un projet

// Le terrain fait 2400 × 2000. Les coordonnées des projets (frontmatter) partent
// de la bande centrale : on les décale de TOP pour les placer sur le terrain complet.
const W = 2400
const H = 2000
const TOP = 400
const Z_MAX = 2.2
const MOBILE = 900

function initMap(root: HTMLElement) {
  if (root.dataset.ready) return
  root.dataset.ready = 'true'

  const worldEl = root.querySelector<HTMLElement>('[data-map-world]')
  if (!worldEl) return
  const world: HTMLElement = worldEl

  const markers = Array.from(root.querySelectorAll<HTMLElement>('[data-marker]')).map((el) => ({
    el,
    x: Number(el.dataset.x),
    y: Number(el.dataset.y) + TOP,
  }))

  let w = 0
  let h = 0
  let tx = 0
  let ty = 0
  let z = 1

  const zMin = () => Math.max(w / W, h / H)

  // La carte ne sort jamais du cadre
  function clamp() {
    z = Math.max(zMin(), Math.min(Z_MAX, z))
    tx = Math.min(0, Math.max(w - W * z, tx))
    ty = Math.min(0, Math.max(h - H * z, ty))
  }

  // Le terrain se transforme ; les repères suivent sans changer de taille.
  // Un repère trop près du bord droit passe son étiquette à gauche de la loupe.
  function render() {
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${z})`
    for (const m of markers) {
      const x = tx + m.x * z
      const y = ty + m.y * z - 22
      m.el.classList.remove('marker--flip')
      const flip = x - 22 + m.el.offsetWidth > w - 12
      m.el.classList.toggle('marker--flip', flip)
      const left = flip ? x + 22 - m.el.offsetWidth : x - 22
      m.el.style.transform = `translate(${left}px, ${y}px)`
    }
  }

  // Cadre tous les projets dans la partie visible, à droite de l'aplat
  function fit() {
    const mobile = w <= MOBILE
    const xs = markers.map((m) => m.x)
    const ys = markers.map((m) => m.y)
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    // Sur mobile : dézoom jusqu'à voir tous les projets, centrés sous l'aplat
    if (mobile) {
      z = Math.min(1.1, (w - 40) / (maxX - minX + 260))
      tx = 20 + (w - 40 - (maxX - minX + 200) * z) / 2 - minX * z
      ty = h * 0.68 - ((minY + maxY) / 2) * z
      return
    }
    const rx = w * 0.4
    const rw = w - rx - 90
    const ry = 60
    const rh = h - 120
    z = Math.min(1.1, rw / (maxX - minX + 260), rh / (maxY - minY + 160))
    tx = rx + (rw - (maxX - minX) * z) / 2 - minX * z
    ty = ry + (rh - (maxY - minY) * z) / 2 - minY * z
  }

  function measure(refit: boolean) {
    w = root.clientWidth
    h = root.clientHeight
    if (refit) fit()
    clamp()
    render()
  }

  function zoomAt(factor: number, px: number, py: number) {
    const next = Math.max(zMin(), Math.min(Z_MAX, z * factor))
    const k = next / z
    tx = px - (px - tx) * k
    ty = py - (py - ty) * k
    z = next
    clamp()
    render()
  }

  // Glisser
  let drag: { x: number; y: number; tx: number; ty: number } | null = null

  // Sur mobile, la carte est fixe : pas de glisser ni de zoom
  const fixed = () => w <= MOBILE

  root.addEventListener('pointerdown', (e) => {
    if (fixed() || e.button !== 0) return
    if ((e.target as HTMLElement).closest('a, button')) return
    drag = { x: e.clientX, y: e.clientY, tx, ty }
    root.setPointerCapture(e.pointerId)
    root.classList.add('is-dragging')
  })

  root.addEventListener('pointermove', (e) => {
    if (!drag) return
    tx = drag.tx + e.clientX - drag.x
    ty = drag.ty + e.clientY - drag.y
    clamp()
    render()
  })

  const stop = () => {
    drag = null
    root.classList.remove('is-dragging')
  }
  root.addEventListener('pointerup', stop)
  root.addEventListener('pointercancel', stop)

  // Molette
  root.addEventListener(
    'wheel',
    (e) => {
      if (fixed()) return
      e.preventDefault()
      const r = root.getBoundingClientRect()
      zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top)
    },
    { passive: false },
  )

  // Boutons
  const centerX = () => w * (w <= MOBILE ? 0.5 : 0.68)
  root.querySelector('[data-zoom-in]')?.addEventListener('click', () => zoomAt(1.35, centerX(), h / 2))
  root.querySelector('[data-zoom-out]')?.addEventListener('click', () => zoomAt(1 / 1.35, centerX(), h / 2))
  root.querySelector('[data-reset]')?.addEventListener('click', () => measure(true))

  // Un seul projet actif : sa croix devient une loupe, qui ouvre l'étude
  function select(target: (typeof markers)[number]) {
    for (const m of markers) {
      const on = m === target
      m.el.classList.toggle('is-active', on)
      const pin = m.el.querySelector('.pin')
      pin?.classList.toggle('pin--active', on)
      pin?.setAttribute('aria-label', on ? `Open the case study: ${m.el.dataset.title}` : `Show ${m.el.dataset.title}`)
      const chip = m.el.querySelector('.chip')
      chip?.classList.toggle('chip--active', on)
      chip?.setAttribute('aria-pressed', String(on))
    }
    // L'étiquette change de largeur : on replace les repères
    render()
  }

  for (const m of markers) {
    m.el.querySelector('[data-select]')?.addEventListener('click', () => select(m))
    // Tant que le projet n'est pas actif, la croix le sélectionne au lieu d'ouvrir l'étude
    m.el.querySelector('.pin')?.addEventListener('click', (e) => {
      if (m.el.classList.contains('is-active')) return
      e.preventDefault()
      select(m)
    })
  }

  // Sur mobile la carte reste cadrée sur les projets, même quand l'écran pivote
  new ResizeObserver(() => measure(fixed())).observe(root)
  measure(true)
}

export function initMaps() {
  document.querySelectorAll<HTMLElement>('[data-map]').forEach(initMap)
}