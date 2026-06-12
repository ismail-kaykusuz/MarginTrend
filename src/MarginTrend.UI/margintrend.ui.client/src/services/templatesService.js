const URL = '/config/templates.json'

let cache = null
let loadPromise = null

async function fetchTemplates() {
  const res = await fetch(URL, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`templates.json: ${res.status}`)
  return res.json()
}

function normalizePayload(raw) {
  if (!raw || typeof raw !== 'object') return {}
  const out = {}
  for (const key of Object.keys(raw)) {
    const arr = raw[key]
    out[key] = Array.isArray(arr)
      ? arr
          .filter((x) => x && x.text != null)
          .map((x) => ({
            id: x.id ?? '',
            label: x.label ?? x.id ?? '',
            text: typeof x.text === 'string' ? x.text : JSON.stringify(x.text)
          }))
      : []
  }
  return out
}

export default {
  ensureLoaded() {
    if (cache) return Promise.resolve(cache)
    if (loadPromise) return loadPromise
    loadPromise = fetchTemplates()
      .then(normalizePayload)
      .then((data) => {
        cache = data
        return cache
      })
      .catch((err) => {
        console.warn('[templates]', err)
        cache = {}
        return cache
      })
    return loadPromise
  },

  getCategory(key) {
    if (!cache || !key) return []
    const list = cache[key]
    return Array.isArray(list) ? list : []
  }
}
