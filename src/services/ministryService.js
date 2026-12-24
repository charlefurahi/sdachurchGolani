import api from './api'
import leadershipService from './leadershipService'
import { ministryCatalog } from '@/data/ministries.js'

// The catalog below holds the permanent ministries, matched to backend records by slug.
// Sub-ministries added in the backend are not in it, so they are appended from the API.
const flatten = (items, parent = null) => items.flatMap(({ children = [], ...item }) => [
  { ...item, parent_slug: parent?.slug ?? null },
  ...flatten(children, item)
])
const catalog = flatten(ministryCatalog).sort((a, b) => !!a.parent_slug - !!b.parent_slug)

// Turn a backend record into the shape the pages read.
function normalise (record) {
  const { sub_ministries, leader, ...rest } = record // children are rebuilt from parent_id
  const out = Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== null && v !== ''))
  if (leader) {
    out.leader_id = leader
    out.leader = { full_name: record.leader_name, role_title: record.leader_title, photo: record.leader_photo }
  }
  if (record.poster_image_url) out.photo_url = record.poster_image_url
  return out
}

function merge (saved) {
  const bySlug = new Map(saved.filter(s => s.slug).map(s => [s.slug, s]))
  const idOf = item => bySlug.get(item.slug)?.id ?? item.id

  const fixed = catalog.map(item => {
    const record = bySlug.get(item.slug)
    const parent = catalog.find(p => p.slug === item.parent_slug)
    return { ...item, ...(record ? normalise(record) : {}), id: idOf(item), name: item.name,
      slug: item.slug, type: item.type, parent_slug: item.parent_slug,
      parent_id: parent ? idOf(parent) : null }
  })

  const slugs = new Set(catalog.map(c => c.slug))
  const added = saved.filter(s => !slugs.has(s.slug)).map(s => ({
    ...normalise(s),
    type: s.parent ? 'sub-ministry' : 'ministry',
    parent_id: s.parent ?? null,
    parent_slug: fixed.find(f => f.id === s.parent)?.slug ?? null
  }))

  return [...fixed, ...added]
}

async function saved () {
  try {
    const all = []
    for (let page = 1; ; page++) {
      const res = await api.get('/ministries/', { params: { page, page_size: 100 } })
      all.push(...(res?.results ?? (Array.isArray(res) ? res : [])))
      if (!res?.next) return all
    }
  } catch {
    return []
  }
}

const ministryService = {
  async getAll (params = {}) {
    const list = merge(await saved())
    return params.page_size ? list.slice(0, params.page_size) : list
  },

  async getById (id) {
    const found = merge(await saved()).find(m => String(m.id) === String(id) || m.slug === id)
    if (!found) return api.get(`/ministries/${id}/`)
    if (found.leader_id) {
      // The ministry API has no leader phone or email, so read the leader record.
      try {
        found.leader = await leadershipService.getById(found.leader_id)
      } catch { /* keep the name, title and photo already there */ }
    }
    return found
  },

  update (id, data) {
    return api.patch(`/ministries/${id}/`, data, { headers: { 'Content-Type': 'multipart/form-data' } })
  }
}

export default ministryService
