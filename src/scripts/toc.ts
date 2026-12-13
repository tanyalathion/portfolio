// Sommaire : suit la lecture et fait avancer le sentier jusqu'à la section courante

const OFFSET = 160 // hauteur de la zone collante (header + sous-navigation) + une marge

function initToc(toc: HTMLElement) {
  const links = Array.from(toc.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'))
  const progress = toc.querySelector<HTMLElement>('[data-toc-progress]')
  const sections = links
    .map((link) => document.getElementById(link.dataset.tocLink ?? ''))
    .filter((el): el is HTMLElement => el !== null)

  let frame = 0

  function update() {
    frame = 0
    // Section active : la dernière dont le titre est passé sous la zone collante
    let active = 0
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= OFFSET) active = i
    })
    // En bas de page, la dernière section est active même si son titre est court
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      active = sections.length - 1
    }

    links.forEach((link, i) => {
      const item = link.parentElement
      item?.classList.toggle('is-active', i === active)
      item?.classList.toggle('is-done', i < active)
      if (i === active) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })

    // Le trait plein va du premier point jusqu'au point actif
    const first = links[0]?.querySelector<HTMLElement>('.case-toc__dot')
    const current = links[active]?.querySelector<HTMLElement>('.case-toc__dot')
    if (progress && first && current) {
      progress.style.height = `${current.offsetTop - first.offsetTop}px`
    }
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update)
  }

  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  update()
}

export function initTocs() {
  document.querySelectorAll<HTMLElement>('[data-toc]').forEach(initToc)
}