// Oldies : choisir une agence (la carte laisse place à ses campagnes), faire défiler le slider

function initSlider(slider: HTMLElement) {
  const track = slider.querySelector<HTMLElement>('[data-track]')
  const count = slider.querySelector<HTMLElement>('[data-count]')
  if (!track || !count) return
  const slides = Array.from(track.children) as HTMLElement[]
  const n = slides.length

  const step = () => (n > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth)
  const current = () => {
    if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) return n - 1
    return Math.max(0, Math.min(n - 1, Math.round(track.scrollLeft / step())))
  }
  const go = (i: number) => track.scrollTo({ left: ((i + n) % n) * step(), behavior: 'smooth' })

  slider.querySelector('[data-prev]')?.addEventListener('click', () => go(current() - 1))
  slider.querySelector('[data-next]')?.addEventListener('click', () => go(current() + 1))
  track.addEventListener('scroll', () => {
    count.textContent = `${current() + 1} / ${n}`
  })
}

function initOldies(root: HTMLElement) {
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-agency]'))
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-agency-panel]'))
  const map = root.querySelector<HTMLElement>('[data-oldies-map]')

  panels.forEach(initSlider)

  for (const button of buttons) {
    button.addEventListener('click', () => {
      // Recliquer l'agence active ramène la carte
      const opening = button.getAttribute('aria-pressed') !== 'true'
      for (const b of buttons) b.setAttribute('aria-pressed', String(opening && b === button))
      for (const p of panels) {
        p.hidden = !opening || p.dataset.agencyPanel !== button.dataset.agency
        if (!p.hidden) p.querySelector<HTMLElement>('[data-track]')?.scrollTo({ left: 0 })
      }
      if (map) map.hidden = opening
    })
  }
}

export function initOldiesPages() {
  document.querySelectorAll<HTMLElement>('[data-oldies]').forEach(initOldies)
}