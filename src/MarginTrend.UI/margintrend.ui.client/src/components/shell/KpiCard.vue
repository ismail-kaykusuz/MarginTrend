<script setup>
import Card from 'primevue/card'

defineProps({
  label: { type: String, required: true },
  value: { type: String, required: true },
  valueSuffix: { type: String, default: '' },
  delta: { type: String, default: '' },
  deltaNegative: { type: Boolean, default: false },
  deltaAmber: { type: Boolean, default: false },
  sparkColor: { type: String, default: '#475569' },
  sparkPoints: { type: String, default: '' }
})
</script>

<template>
  <Card class="mt-kpi-card-pv">
    <template #content>
      <div class="mt-kpi-label">{{ label }}</div>
      <div class="mt-kpi-value">
        {{ value }}<span v-if="valueSuffix" class="mt-kpi-suffix">{{ valueSuffix }}</span>
      </div>
      <div
        v-if="delta"
        class="mt-kpi-delta"
        :class="{ neg: deltaNegative && !deltaAmber, amber: deltaAmber }"
      >{{ delta }}</div>
      <svg v-if="sparkPoints" class="sparkline mini-chart" width="100%" height="32" viewBox="0 0 200 32">
        <polyline
          :points="sparkPoints"
          fill="none"
          :stroke="sparkColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </template>
  </Card>
</template>

<style scoped>
.mt-kpi-card-pv :deep(.p-card-body) {
  padding: 16px;
}
.mt-kpi-card-pv :deep(.p-card-content) {
  padding: 0;
}
.mt-kpi-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--p-text-muted-color, #64748b);
  margin-bottom: 6px;
}
.mt-kpi-value {
  font-size: 26px;
  font-weight: 600;
  color: var(--p-text-color, #0f172a);
  line-height: 1.1;
}
.mt-kpi-suffix {
  font-size: 14px;
  font-weight: 400;
  color: var(--p-text-muted-color, #64748b);
}
.mt-kpi-delta {
  font-size: 11px;
  color: var(--p-green-600, #16a34a);
  margin-top: 4px;
}
.mt-kpi-delta.neg { color: var(--p-red-500, #ef4444); }
.mt-kpi-delta.amber { color: var(--p-amber-600, #d97706); }
.sparkline { margin-top: 10px; }
</style>
