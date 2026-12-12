// Points du profil : x et y en % du graphique, anchor = côté où s'aligne l'étiquette
export interface JourneyPoint {
  label: string
  title: string
  meta: string
  badge?: string
  x: number
  y: number
  anchor: 'left' | 'center' | 'right'
}

export const education: JourneyPoint[] = [
  { label: 'BA Art Direction', title: 'Bachelor in Art Direction', meta: 'CREA Geneva · 2011', x: 4.17, y: 85, anchor: 'left' },
  { label: 'UX Design', title: 'UX Designer Diploma', meta: 'SAWI · 2022', x: 22.5, y: 70, anchor: 'center' },
  { label: 'ExM Digital Communication', title: 'Executive Master in Digital Communication', meta: 'CREA Geneva · 2022', x: 40.83, y: 75, anchor: 'center' },
  { label: 'Web Development', title: 'Full-stack Web Development', meta: 'Le Wagon · 2023', x: 59.17, y: 55, anchor: 'center' },
  { label: 'MA Interaction Design', title: 'Master in Design: Interaction, Innovation, Service (VAE)', meta: 'Université Bordeaux Montaigne', badge: 'In progress', x: 76, y: 41, anchor: 'center' },
  { label: 'BSc Psychology', title: 'Bachelor in Psychology', meta: 'UniDistance Suisse', badge: 'In progress', x: 96.67, y: 20, anchor: 'right' },
]

export const experience: JourneyPoint[] = [
  { label: 'Copywriter', title: 'Advertising Copywriter', meta: 'Gaultier Collette · Saatchi & Saatchi · M&C Saatchi · 2010 – 2013', x: 4.17, y: 85, anchor: 'left' },
  { label: 'UX Writer', title: 'UX Writer & Web Project Manager', meta: 'Freelance · 2013 – 2016', x: 27, y: 70.5, anchor: 'center' },
  { label: 'Communication Specialist', title: 'Communication Specialist (Maternity cover)', meta: 'Syngenta · 2017 – 2018', x: 48, y: 68.5, anchor: 'center' },
  { label: 'Content Designer', title: 'Digital Project Manager - Content & UX Designer', meta: 'Groupe Mutuel · 2018 – 2023', x: 69, y: 48, anchor: 'center' },
  { label: 'Web Product Designer', title: 'Web Project Manager - Web product & Digital Experience', meta: 'UniDistance Suisse · 2024 – present', badge: 'Current', x: 96.67, y: 20, anchor: 'right' },
]

// La courbe du relief (viewBox 1200 × 200)
export const profileArea = 'M0,182 C25,178 35,171 50,170 C150,166 200,140 270,140 C360,140 420,152 490,150 C580,148 640,112 710,110 C800,108 860,84 930,80 C1030,74 1100,42 1160,40 C1180,39 1192,39 1200,39 L1200,200 L0,200 Z'
export const profileLine = 'M0,182 C25,178 35,171 50,170 C150,166 200,140 270,140 C360,140 420,152 490,150 C580,148 640,112 710,110 C800,108 860,84 930,80 C1030,74 1100,42 1160,40 C1180,39 1192,39 1200,39'