export const kpiCards = [
  {
    id: 'trends',
    label: 'Total Trends',
    value: '148',
    delta: '▲ +12 this week',
    deltaNegative: false,
    sparkColor: '#10B981',
    sparkPoints: '0,28 33,22 66,25 100,14 133,17 166,9 200,6'
  },
  {
    id: 'margin',
    label: 'Avg Profit Margin',
    value: '70%',
    delta: '▲ +2.4pts vs last week',
    deltaNegative: false,
    sparkColor: '#10B981',
    sparkPoints: '0,22 33,19 66,21 100,15 133,12 166,14 200,11'
  },
  {
    id: 'stl',
    label: 'STL Match Rate',
    value: '94',
    valueSuffix: '/148',
    delta: '63.5% match rate',
    deltaNegative: false,
    sparkColor: '#3B82F6',
    sparkPoints: '0,26 33,23 66,21 100,18 133,15 166,13 200,10'
  },
  {
    id: 'printers',
    label: 'Active Printers',
    value: '2',
    valueSuffix: '/3',
    delta: '⬤ 1 heating up',
    deltaNegative: true,
    deltaAmber: true,
    sparkColor: '#F59E0B',
    sparkPoints: '0,20 33,20 66,20 100,10 133,10 166,10 200,10'
  }
]

export const trendRows = [
  { id: '1', rank: 1, name: 'Articulated Dragon', source: 'Amazon + Etsy', platform: 'Amazon', platformVariant: 'amber', price: '$24.99', margin: 78, stlMatched: true },
  { id: '2', rank: 2, name: 'Cable Management Clip', source: 'Trending Google', platform: 'Trends', platformVariant: 'blue', price: '$9.99', margin: 82, stlMatched: true },
  { id: '3', rank: 3, name: 'Planter with Drainage', source: 'Etsy top seller', platform: 'Etsy', platformVariant: 'orange', price: '$18.50', margin: 71, stlMatched: true },
  { id: '4', rank: 4, name: 'Fidget Snap Ring', source: 'Amazon + Helium10', platform: 'Amazon', platformVariant: 'amber', price: '$14.99', margin: 68, stlMatched: false },
  { id: '5', rank: 5, name: 'Phone Ring Stand', source: 'Etsy velocity data', platform: 'Etsy', platformVariant: 'orange', price: '$12.00', margin: 74, stlMatched: true },
  { id: '6', rank: 6, name: 'Desk Cable Tray', source: 'Jungle Scout vol.', platform: 'Amazon', platformVariant: 'amber', price: '$21.00', margin: 65, stlMatched: false },
  { id: '7', rank: 7, name: 'Plant Propagation Station', source: 'Etsy + Pinterest', platform: 'Etsy', platformVariant: 'orange', price: '$16.50', margin: 72, stlMatched: true },
  { id: '8', rank: 8, name: 'Magnetic Parts Tray', source: 'Amazon BSR', platform: 'Amazon', platformVariant: 'amber', price: '$11.99', margin: 70, stlMatched: true }
]

export const apiHubItems = [
  { id: '1', name: 'Amazon PA API', status: 'Live', pulse: 'amber' },
  { id: '2', name: 'Etsy OpenAPI v3', status: 'Live', pulse: 'orange' },
  { id: '3', name: 'Jungle Scout', status: 'Sync', pulse: 'amber' },
  { id: '4', name: 'Google Trends', status: 'Live', pulse: 'blue' },
  { id: '5', name: 'Helium 10', status: 'Sync', pulse: 'amber' },
  { id: '6', name: 'Printables.com', status: 'Live', pulse: 'green' },
  { id: '7', name: 'Thingiverse', status: 'Paused', pulse: 'gray' },
  { id: '8', name: 'Bambu Cloud', status: 'Connected', pulse: 'green' }
]

export const printerFleet = [
  {
    id: 'x1c',
    name: 'Bambu Lab X1-C',
    status: 'Printing',
    statusVariant: 'green',
    pulse: 'green',
    detail: 'Articulated Dragon — Layer 210/460',
    progress: 45,
    progressClass: 'pf-green',
    metaLeft: '45%',
    metaRight: '~2h 24m left'
  },
  {
    id: 'mk4',
    name: 'Prusa i3 MK4',
    status: 'Idle',
    statusVariant: 'gray',
    pulse: 'gray',
    detail: 'Ready — Queue: 2 jobs',
    progress: 0,
    progressClass: 'pf-gray',
    metaLeft: 'Standby',
    metaRight: '—'
  },
  {
    id: 'p1s',
    name: 'Bambu Lab P1S',
    status: 'Heating',
    statusVariant: 'amber',
    pulse: 'amber',
    detail: 'Cable Clip — Queued / 45°C → 60°C',
    progress: 8,
    progressClass: 'pf-amber',
    metaLeft: 'Heating',
    metaRight: '~4m to start'
  }
]

export const navItems = [
  { id: 'dashboard', label: 'Trend Dashboard', route: '/dashboard', enabled: true },
  { id: 'financials', label: 'Financials', enabled: false },
  { id: 'stl-library', label: 'STL Library', badge: '94', enabled: false },
  { id: 'fleet', label: 'Device Fleet', enabled: false },
  { id: 'analytics', label: 'Analytics', enabled: false },
  { id: 'settings', label: 'Settings', enabled: false }
]

// Trend analytics — stacked bar chart (slate tonlari)
export const trendChartData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  datasets: [
    {
      label: 'Amazon',
      backgroundColor: '#475569',
      data: [4200, 5100, 4800, 6200, 5800, 7100, 6900, 8200, 7800, 9100, 8600, 9800]
    },
    {
      label: 'Etsy',
      backgroundColor: '#94a3b8',
      data: [2800, 3200, 3500, 4100, 3900, 4500, 4800, 5200, 5100, 5800, 5600, 6200]
    },
    {
      label: 'Google Trends',
      backgroundColor: '#e2e8f0',
      data: [1200, 1400, 1600, 1800, 1700, 2100, 2300, 2500, 2400, 2800, 2700, 3100]
    }
  ]
}

export const trendChartOptions = {
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: { usePointStyle: true, padding: 16 }
    }
  },
  scales: {
    x: { stacked: true, grid: { display: false } },
    y: { stacked: true, grid: { color: '#f1f5f9' } }
  }
}
