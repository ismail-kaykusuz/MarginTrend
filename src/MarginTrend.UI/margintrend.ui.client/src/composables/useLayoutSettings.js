import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'

const STORAGE_KEY = 'margintrend-layout-fullwidth'

const FULLWIDTH_ROUTES = ['system-flow']

function loadFullwidth() {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === '1' || v === 'true'
  } catch {
    return false
  }
}

const fullwidth = ref(loadFullwidth())

watch(fullwidth, (val) => {
  try {
    localStorage.setItem(STORAGE_KEY, val ? '1' : '0')
  } catch {}
}, { immediate: false })

export function useLayoutSettings() {
  const route = useRoute()
  const effectiveFullwidth = computed(() =>
    FULLWIDTH_ROUTES.includes(route.name) || fullwidth.value
  )
  function toggleFullwidth() {
    fullwidth.value = !fullwidth.value
  }
  return { fullwidth, effectiveFullwidth, toggleFullwidth }
}
