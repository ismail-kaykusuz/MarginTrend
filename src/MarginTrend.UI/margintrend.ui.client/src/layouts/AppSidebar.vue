<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Tag from 'primevue/tag'
import { apiHubItems, navItems } from '../data/mock/dashboard.js'

const route = useRoute()
const router = useRouter()
const signalrConnected = true

const activeId = computed(() => route.name === 'dashboard' ? 'dashboard' : '')

function onNavClick(item) {
  if (!item.enabled || !item.route) return
  router.push(item.route)
}

function pulseSeverity(pulse) {
  if (pulse === 'green') return 'success'
  if (pulse === 'amber' || pulse === 'orange') return 'warn'
  if (pulse === 'blue') return 'info'
  return 'secondary'
}

const navIcons = {
  dashboard: 'pi pi-chart-line',
  financials: 'pi pi-wallet',
  'stl-library': 'pi pi-box',
  fleet: 'pi pi-server',
  analytics: 'pi pi-chart-bar',
  settings: 'pi pi-cog'
}
</script>

<template>
  <aside class="mt-sidebar">
    <div class="mt-sidebar-logo">
      <div class="mt-logo-box"><span>MT</span></div>
      <span class="mt-logo-title">MarginTrend</span>
      <Tag value="v1.0" severity="secondary" class="mt-logo-tag" />
    </div>

    <div class="mt-nav-section">Workspace</div>
    <nav class="mt-nav-list">
      <button
        v-for="item in navItems"
        :key="item.id"
        type="button"
        class="mt-nav-item-pv"
        :class="{ active: activeId === item.id }"
        :disabled="!item.enabled"
        @click="onNavClick(item)"
      >
        <i :class="navIcons[item.id] || 'pi pi-circle'" />
        <span>{{ item.label }}</span>
        <Tag v-if="item.badge" :value="item.badge" severity="info" class="mt-nav-badge-tag" />
      </button>
    </nav>

    <div class="mt-api-hub-title">Live API Hub</div>
    <div class="mt-api-hub">
      <div v-for="api in apiHubItems" :key="api.id" class="mt-api-row">
        <i class="pi pi-circle-fill mt-api-dot" :class="`mt-pulse-${api.pulse}`" />
        <span class="mt-api-name">{{ api.name }}</span>
        <Tag :value="api.status" :severity="pulseSeverity(api.pulse)" />
      </div>
    </div>

    <div class="mt-sidebar-footer">
      <div class="mt-signalr-status">
        <i class="pi pi-circle-fill mt-api-dot mt-pulse-green" />
        <div>
          <div class="mt-signalr-title">
            {{ signalrConnected ? 'SignalR Active' : 'SignalR Offline' }}
          </div>
          <div class="mt-signalr-sub">Real-time feed on</div>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.mt-logo-tag {
  margin-left: auto;
  font-size: 10px;
}
.mt-nav-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 8px;
}
.mt-nav-item-pv {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: var(--p-content-border-radius, 8px);
  background: transparent;
  color: var(--p-text-muted-color, #64748b);
  font-size: 13px;
  cursor: pointer;
  text-align: left;
}
.mt-nav-item-pv i {
  width: 16px;
  text-align: center;
}
.mt-nav-item-pv:hover:not(:disabled) {
  background: var(--p-content-hover-background, #f1f5f9);
  color: var(--p-text-color, #0f172a);
}
.mt-nav-item-pv.active {
  background: var(--p-primary-600, #475569);
  color: #fff;
}
.mt-nav-item-pv:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.mt-nav-badge-tag {
  margin-left: auto;
  font-size: 10px;
}
.mt-api-dot {
  font-size: 8px;
}
.mt-pulse-green { color: var(--p-green-500, #22c55e); }
.mt-pulse-amber { color: var(--p-amber-500, #f59e0b); }
.mt-pulse-orange { color: var(--p-orange-500, #f97316); }
.mt-pulse-blue { color: var(--p-blue-500, #3b82f6); }
.mt-pulse-gray { color: var(--p-surface-400, #94a3b8); }
.mt-signalr-title {
  font-size: 11px;
  font-weight: 500;
  color: var(--p-green-700, #15803d);
}
.mt-signalr-sub {
  font-size: 10px;
  color: var(--p-green-600, #16a34a);
}
</style>
