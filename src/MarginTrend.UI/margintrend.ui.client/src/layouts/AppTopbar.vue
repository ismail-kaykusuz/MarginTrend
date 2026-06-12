<script setup>
import { ref } from 'vue'
import SelectButton from 'primevue/selectbutton'
import Button from 'primevue/button'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Avatar from 'primevue/avatar'
import OverlayBadge from 'primevue/overlaybadge'
import { useToast } from '../composables/useToast.js'

defineProps({
  breadcrumb: { type: String, default: 'Trend Dashboard' },
  showPeriodPills: { type: Boolean, default: true }
})

const periodOptions = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' }
]

const period = ref('weekly')
const search = ref('')
const { showToast } = useToast()

function onRefresh() {
  showToast('Feed refreshed', 'success')
}

function onNotify() {
  showToast('No new notifications', '')
}
</script>

<template>
  <div class="mt-topbar">
    <div class="mt-breadcrumb">
      <span>MarginTrend</span>
      <span class="mt-breadcrumb-sep">›</span>
      <span class="mt-breadcrumb-current">{{ breadcrumb }}</span>
    </div>

    <div class="mt-topbar-right">
      <IconField v-if="showPeriodPills" class="mt-topbar-search">
        <InputIcon class="pi pi-search" />
        <InputText v-model="search" placeholder="Search trends..." />
      </IconField>

      <SelectButton
        v-if="showPeriodPills"
        v-model="period"
        :options="periodOptions"
        option-label="label"
        option-value="value"
        :allow-empty="false"
        class="mt-period-select"
      />

      <OverlayBadge value="2" severity="danger">
        <Button icon="pi pi-bell" severity="secondary" text rounded @click="onNotify" />
      </OverlayBadge>

      <Button icon="pi pi-refresh" severity="secondary" text rounded title="Refresh" @click="onRefresh" />

      <Avatar label="MT" shape="circle" class="mt-topbar-avatar-pv" />
    </div>
  </div>
</template>

<style scoped>
.mt-breadcrumb-sep {
  color: var(--p-surface-300, #cbd5e1);
}
.mt-topbar-search {
  min-width: 200px;
}
.mt-period-select :deep(.p-togglebutton) {
  font-size: 12px;
  padding: 0.35rem 0.75rem;
}
.mt-topbar-avatar-pv {
  background: var(--p-primary-600, #475569);
  color: #fff;
  font-size: 12px;
}
</style>
