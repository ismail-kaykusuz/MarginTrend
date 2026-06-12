/** REST cevabinin Content-Type bilgisi; text/html ise sonuc ekranda HTML olarak islenir. */
export function isTestRunResultHtml(result) {
  const ct = String(result?.contentType ?? '').toLowerCase()
  return ct.includes('text/html') || ct.includes('application/xhtml+xml') || ct.includes('application/html')
}

/** contentType: table veya application/table -> sonuc DxDataGrid ile gosterilir */
export function isTestRunResultTable(result) {
  const ct = String(result?.contentType ?? '')
    .trim()
    .toLowerCase()
  return ct === 'table' || ct === 'application/table'
}

function formatTableScalar(v) {
  if (v === null || v === undefined) return ''
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

/**
 * JSON govdeden tablo satirlari ve kolon tanimlari uretir. Basarisiz parse { ok:false }.
 */
export function getTestRunResultTableModel(result) {
  const body = getTestRunResultBody(result)
  const s = String(body ?? '').trim()
  if (!s) {
    return {
      ok: true,
      rows: [],
      columns: []
    }
  }
  let parsed
  try {
    parsed = JSON.parse(s)
  } catch {
    return {
      ok: false,
      message: 'Tablo icin gecerli JSON bekleniyor (ornegin dizi veya nesne).',
      rows: [],
      columns: []
    }
  }

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      return { ok: true, rows: [], columns: [] }
    }
    const first = parsed[0]
    if (first !== null && typeof first === 'object' && !Array.isArray(first)) {
      const keySet = new Set()
      for (const row of parsed) {
        if (row !== null && typeof row === 'object' && !Array.isArray(row)) {
          for (const k of Object.keys(row)) keySet.add(k)
        }
      }
      const keys = [...keySet].sort((a, b) => a.localeCompare(b))
      const rows = parsed
        .map((row, idx) => {
          if (row === null || typeof row !== 'object' || Array.isArray(row)) {
            return {
              _rowKey: idx,
              ...Object.fromEntries(keys.map((k) => [k, '']))
            }
          }
          const out = { _rowKey: idx }
          for (const k of keys) {
            out[k] = Object.prototype.hasOwnProperty.call(row, k)
              ? formatTableScalar(row[k])
              : ''
          }
          return out
        })
      const columns = keys.map((k) => ({ dataField: k, caption: k }))
      return { ok: true, rows, columns }
    }
    const rows = parsed.map((el, idx) => ({
      _rowKey: idx,
      '#': String(idx),
      Deger: formatTableScalar(el)
    }))
    return {
      ok: true,
      rows,
      columns: [
        { dataField: '#', caption: '#' },
        { dataField: 'Deger', caption: 'Deger' }
      ]
    }
  }

  if (parsed !== null && typeof parsed === 'object') {
    const keys = Object.keys(parsed).sort((a, b) => a.localeCompare(b))
    if (keys.length === 0) {
      return { ok: true, rows: [], columns: [] }
    }
    const row = { _rowKey: 0 }
    for (const k of keys) {
      row[k] = formatTableScalar(parsed[k])
    }
    const columns = keys.map((k) => ({ dataField: k, caption: k }))
    return { ok: true, rows: [row], columns }
  }

  return {
    ok: true,
    rows: [{ _rowKey: 0, Deger: formatTableScalar(parsed) }],
    columns: [{ dataField: 'Deger', caption: 'Deger' }]
  }
}

/** Govdeyi hangi viewer ile gosterecegimizi doner: html | table | json | xml | text */
export function getTestRunResultViewKind(result) {
  if (!result) return 'text'
  if (isTestRunResultHtml(result)) return 'html'
  if (isTestRunResultTable(result)) return 'table'
  const ct = String(result?.contentType ?? '').toLowerCase()
  if (ct.includes('json') || ct.includes('+json')) return 'json'
  if (ct.includes('xml') || ct.includes('+xml')) return 'xml'
  return sniffTestRunResultViewKind(getTestRunResultBody(result))
}

function sniffTestRunResultViewKind(body) {
  const s = String(body ?? '').trim()
  if (!s) return 'text'
  const head = s.slice(0, 1)
  if (head === '{' || head === '[') {
    try {
      JSON.parse(s)
      return 'json'
    } catch {
      return 'text'
    }
  }
  if (head === '<') return 'xml'
  return 'text'
}

export function getTestRunResultBody(result) {
  if (!result) return ''
  if (result.testResult != null && result.testResult !== '') return String(result.testResult)
  if (result.output != null && result.output !== '') return String(result.output)
  return ''
}

export function getTestRunResultContentTypeLabel(result) {
  const s = String(result?.contentType ?? '').trim()
  return s || '—'
}

/** Toolbar html alanina güvenli ekleme icin */
export function escapeHtmlText(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
