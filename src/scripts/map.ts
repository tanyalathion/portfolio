// Carte déplaçable : glisser, zoomer (molette ou boutons), recentrer, choisir un projet

const W = 2400
const H = 1200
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
    y: Number(el.dataset.y),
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

  // Le terrain se transforme ; les repères suivent sans changer de taille
  function render() {
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${z})`
    for (const m of markers) {
      m.el.style.transform = `translate(${tx + m.x * z - 22}px, ${ty + m.y * z - 22}px)`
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
    // Sur mobile, l'écran est trop étroit pour tout montrer : on centre le projet actif
    if (mobile) {
      const active = markers.find((m) => m.el.querySelector('.chip--active')) ?? markers[0]
      z = 0.8
      tx = w * 0.3 - active.x * z
      ty = h * 0.6 - active.y * z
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

  root.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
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

  // Étiquette : rend le projet actif (la loupe, elle, ouvre l'étude)
  for (const m of markers) {
    m.el.querySelector('[data-select]')?.addEventListener('click', () => {
      for (const other of markers) {
        const on = other === m
        other.el.querySelector('.pin')?.classList.toggle('pin--active', on)
        const chip = other.el.querySelector('.chip')
        chip?.classList.toggle('chip--active', on)
        chip?.setAttribute('aria-pressed', String(on))
      }
    })
  }

  new ResizeObserver(() => measure(false)).observe(root)
  measure(true)
}

export function initMaps() {
  document.querySelectorAll<HTMLElement>('[data-map]').forEach(initMap)
}