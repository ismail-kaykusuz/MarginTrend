import moment from 'moment'

/**
 * API'nin UTC olarak gönderdiği ISO 8601 zamanını Date anlığına çevirir.
 * Sonda Z veya ±offset yoksa değer UTC kabul edilir (sonuna Z eklenir).
 */
export function parseBackendUtcIsoToDate(isoString) {
  if (isoString == null || isoString === '') return null
  const s = String(isoString).trim()
  if (!s) return null
  if (/[zZ]$/.test(s)) return new Date(s)
  if (/[+-]\d{2}:\d{2}$/.test(s) || /[+-]\d{4}$/.test(s)) return new Date(s)
  return new Date(`${s}Z`)
}

/**
 * Widget parser (flow metrik / gosterge): value ham metrik; ifade icinde moment kullanilabilir.
 * Kod return ile basliyorsa tum ifade, degilse tek ifade olarak return ( ... ) ile sarilir.
 */
export function runParser(value, code) {
  if (!code || typeof code !== 'string' || !code.trim()) return null
  try {
    const trimmed = code.trim()
    const body = /^return\b/.test(trimmed)
      ? `"use strict"; ${trimmed.endsWith(';') ? trimmed : trimmed + ';'}`
      : `"use strict"; return (${trimmed});`
    const fn = new Function('value', 'moment', body)
    const result = fn(value, moment)
    return result != null ? String(result) : null
  } catch {
    return null
  }
}

export function getMetricGroup(metricName) {
  if (!metricName) return 'Other'
  
  const baseMetricName = metricName.split('@')[0]
  
  if (baseMetricName.includes('_avg')) {
    return 'Averages'
  }
  
  const firstUnderscoreIndex = baseMetricName.indexOf('_')
  if (firstUnderscoreIndex > 0) {
    const prefix = baseMetricName.substring(0, firstUnderscoreIndex)
    return prefix.charAt(0).toUpperCase() + prefix.slice(1)
  }
  
  return 'Other'
}

const METRIC_GROUP_ICONS = {
  'Averages': 'fal fa-chart-line',
  'Dotnet': 'fal fa-windows',
  'Process': 'fal fa-cogs',
  'Prometheus': 'fal fa-fire',
  'Watchdog': 'fal fa-eye',
  'Http': 'fal fa-globe',
  'Rabbitmq': 'fal fa-server',
  'Oracle': 'fal fa-database',
  'Sql': 'fal fa-database',
  'Db': 'fal fa-database',
  'Metrics': 'fal fa-heartbeat',
  'File': 'fal fa-folder',
  'Queue': 'fal fa-list',
  'Memory': 'fal fa-memory',
  'Cpu': 'fal fa-microchip',
  'Disk': 'fal fa-hdd-o',
  'Network': 'fal fa-globe',
  'Other': 'fal fa-circle'
}

export function getMetricGroupIcon(metricNameOrGroup) {
  const group = METRIC_GROUP_ICONS[metricNameOrGroup] ? metricNameOrGroup : getMetricGroup(metricNameOrGroup)
  return METRIC_GROUP_ICONS[group] || 'fal fa-circle'
}

function isDurationOrSecondsMetric(metricName) {
  if (!metricName) return false
  const n = metricName.toLowerCase()
  return n.includes('duration') || n.includes('_seconds') || n.endsWith('seconds')
}

export function formatMetricValue(value, metricName) {
  if (metricName === 'metrics_collection_status') {
    return value === 1 ? 'Saglikli' : 'Hata'
  }
  if (metricName === 'metrics_collection_rate' && typeof value === 'number') {
    return (value * 100).toFixed(0) + '%'
  }
  if (typeof value === 'number') {
    if (metricName === 'metrics_collection_fetch_duration' || (metricName && metricName.endsWith('_timestamp'))) {

      if (value == 0) return "";

      var timestamp = value * 1000;
      
      return new Date(timestamp).toLocaleString('tr-TR')
    }
    if (isDurationOrSecondsMetric(metricName) && value < 1000 && value >= 0) {
      return value.toFixed(6)
    }
    if (value >= 1000000) {
      return (value / 1000000).toFixed(2) + 'M'
    }
    if (value >= 1000) {
      return (value / 1000).toFixed(2) + 'K'
    }
    if (value > 0 && value < 1) {
      return value.toFixed(6)
    }
    return value.toFixed(2)
  }
  return value
}

export function processMetricsForGrid(metrics) {
  if (!Array.isArray(metrics)) return []

  return metrics.map(m => ({
    ...m,
    groupName: getMetricGroup(m.metricName),
    formattedValue: formatMetricValue(m.metricValue, m.metricName),
    formattedTimestamp: (() => {
      const d = parseBackendUtcIsoToDate(m.timestamp)
      return d != null && !Number.isNaN(d.getTime()) ? d.toLocaleString('tr-TR') : ''
    })(),
    description: m.description ?? ''
  }))
}
