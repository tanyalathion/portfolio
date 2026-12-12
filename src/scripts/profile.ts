// Profil du parcours : changer d'onglet, choisir une étape

function initProfile(root: HTMLElement) {
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-tab]'))
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-panel]'))

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const t of tabs) t.setAttribute('aria-pressed', String(t === tab))
      for (const panel of panels) {
        panel.hidden = panel.dataset.panel !== tab.dataset.tab
        // Sur mobile, le graphique repart du début : on fait défiler vers la droite
        panel.querySelector<HTMLElement>('.profile__scroll')?.scrollTo({ left: 0 })
      }
    })
  }

  for (const panel of panels) {
    const points = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-point]'))
    const details = Array.from(panel.querySelectorAll<HTMLElement>('[data-detail]'))

    for (const point of points) {
      point.addEventListener('click', () => {
        for (const p of points) {
          const on = p === point
          p.classList.toggle('is-active', on)
          p.setAttribute('aria-pressed', String(on))
        }
        for (const d of details) d.hidden = d.dataset.detail !== point.dataset.point
      })
    }
  }
}

export function initProfiles() {
  document.querySelectorAll<HTMLElement>('[data-profile]').forEach(initProfile)
}