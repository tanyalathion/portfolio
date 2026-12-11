import { getCollection } from 'astro:content'

// Les études qui ont une place sur la carte, dans l'ordre du sentier
export async function getMapCases() {
  return (await getCollection('work'))
    .filter((entry) => entry.data.map)
    .sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0))
}