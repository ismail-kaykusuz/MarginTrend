<script setup>
import { ref } from 'vue'
import Card from 'primevue/card'
import Chart from 'primevue/chart'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import ProgressBar from 'primevue/progressbar'
import SelectButton from 'primevue/selectbutton'
import KpiCard from '../components/shell/KpiCard.vue'
import StatusBadge from '../components/shell/StatusBadge.vue'
import PulseDot from '../components/shell/PulseDot.vue'
import {
  kpiCards,
  trendRows,
  printerFleet,
  trendChartData,
  trendChartOptions
} from '../data/mock/dashboard.js'
import { useToast } from '../composables/useToast.js'

const { showToast } = useToast()

const chartData = ref(trendChartData)
const chartOptions = ref(trendChartOptions)

const periodOptions = [
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Yearly', value: 'yearly' }
]
const chartPeriod = ref('monthly')

function platformSeverity(variant) {
  if (variant === 'green') return 'success'
  if (variant === 'amber') return 'warn'
  if (variant === 'orange') return 'warn'
  if (variant === 'blue') return 'info'
  return 'secondary'
}

function onViewStl(row) {
  showToast(`Loading STL for: ${row.name}`, '')
}

function onPrint(row) {
  showToast(`Print job queued: ${row.name}`, 'success')
}

function onSendPrinter() {
  showToast('Print job sent to Bambu Lab X1-C via Local MQTT', 'success')
}

function onExport() {
  showToast('CSV export started', 'success')
}
</script>

<template>
  <div class="mt-dashboard-pv">
    <div class="mt-page-header">
      <div>
        <div class="mt-page-eyebrow">Overview</div>
        <h1 class="mt-page-title">Welcome to MarginTrend</h1>
      </div>
      <div class="mt-page-header-actions">
        <SelectButton
          v-model="chartPeriod"
          :options="periodOptions"
          option-label="label"
          option-value="value"
          :allow-empty="false"
        />
        <Button label="Download" icon="pi pi-download" severity="contrast" />
        <Button label="Send to Printer" icon="pi pi-print" @click="onSendPrinter" />
      </div>
    </div>

    <div class="mt-kpi-grid">
      <KpiCard v-for="kpi in kpiCards" :key="kpi.id" v-bind="kpi" />
    </div>

    <Card class="mt-chart-card">
      <template #title>Trend Analytics</template>
      <template #subtitle>Amazon · Etsy · Google Trends — stacked volume</template>
      <template #content>
        <div class="mt-chart-wrap">
          <Chart type="bar" :data="chartData" :options="chartOptions" />
        </div>
      </template>
    </Card>

    <div class="mt-two-col">
      <Card class="mt-table-card">
        <template #title>
          <div class="mt-card-header-row">
            <span>Live Trend Feed</span>
            <div class="mt-card-header-actions">
              <span class="mt-muted-text">148 products</span>
              <Button label="Export CSV" icon="pi pi-file-export" size="small" severity="secondary" @click="onExport" />
            </div>
          </div>
        </template>
        <template #content>
          <DataTable
            :value="trendRows"
            data-key="id"
            striped-rows
            size="small"
            :rows="8"
            paginator
          >
            <Column field="rank" header="#" style="width: 3rem" />
            <Column header="Product">
              <template #body="{ data }">
                <div class="mt-table-product-name">{{ data.name }}</div>
                <div class="mt-table-product-sub">{{ data.source }}</div>
              </template>
            </Column>
            <Column header="Platform" style="width: 7rem">
              <template #body="{ data }">
                <Tag :value="data.platform" :severity="platformSeverity(data.platformVariant)" />
              </template>
            </Column>
            <Column field="price" header="Avg Price" style="width: 6rem" />
            <Column header="Margin" style="width: 5rem">
              <template #body="{ data }">
                <Tag :value="`${data.margin}%`" severity="success" />
              </template>
            </Column>
            <Column header="STL" style="width: 6rem">
              <template #body="{ data }">
                <Tag
                  :value="data.stlMatched ? 'Match' : 'No match'"
                  :severity="data.stlMatched ? 'success' : 'secondary'"
                  :icon="data.stlMatched ? 'pi pi-check' : undefined"
                />
              </template>
            </Column>
            <Column header="Actions" style="width: 10rem" body-class="mt-actions-col">
              <template #body="{ data }">
                <div class="mt-table-actions">
                  <Button label="View STL" size="small" severity="secondary" @click="onViewStl(data)" />
                  <Button label="Print" size="small" @click="onPrint(data)" />
                </div>
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>

      <div class="mt-side-stack">
        <Card>
          <template #title>3D STL Preview</template>
          <template #content>
            <div class="mt-stl-preview-box">
              <svg width="90" height="90" viewBox="0 0 120 120">
                <g fill="none" stroke="#94A3B8" stroke-width="0.8">
                  <polygon points="60,8 104,82 16,82" fill="#F8FAFC" stroke="#CBD5E1" />
                  <polygon points="60,8 104,82 60,102" fill="#F1F5F9" stroke="#94A3B8" />
                  <polygon points="60,8 16,82 60,102" fill="#E2E8F0" stroke="#CBD5E1" />
                  <polygon points="16,82 104,82 60,102" fill="#E8EDF3" stroke="#94A3B8" />
                </g>
              </svg>
              <div class="mt-muted-text">Articulated Dragon v2.stl</div>
            </div>
            <div class="mt-stl-meta">
              <div class="mt-stl-meta-row">
                <span class="mt-stl-meta-key">Source</span>
                <StatusBadge variant="green" label="Printables.com" />
              </div>
              <div class="mt-stl-meta-row">
                <span class="mt-stl-meta-key">Downloads</span>
                <span class="mt-stl-meta-val">14,823</span>
              </div>
              <div class="mt-stl-meta-row">
                <span class="mt-stl-meta-key">Est. print time</span>
                <span class="mt-stl-meta-val">4h 22m</span>
              </div>
              <div class="mt-stl-meta-row">
                <span class="mt-stl-meta-key">Filament</span>
                <span class="mt-stl-meta-val">~38g PLA</span>
              </div>
            </div>
          </template>
        </Card>

        <Card>
          <template #title>Printer Fleet</template>
          <template #content>
            <div class="mt-printer-list">
              <div
                v-for="(printer, idx) in printerFleet"
                :key="printer.id"
                class="mt-printer-item"
                :class="{ 'mt-printer-item-border': idx > 0 }"
              >
                <div class="mt-printer-head">
                  <div class="mt-printer-name">
                    <PulseDot :variant="printer.pulse" style="width:6px;height:6px" />
                    {{ printer.name }}
                  </div>
                  <StatusBadge :variant="printer.statusVariant" :label="printer.status" />
                </div>
                <div class="mt-muted-text mt-printer-detail">{{ printer.detail }}</div>
                <ProgressBar :value="printer.progress" :show-value="false" class="mt-printer-progress" />
                <div class="mt-printer-progress-meta">
                  <span>{{ printer.metaLeft }}</span>
                  <span>{{ printer.metaRight }}</span>
                </div>
              </div>
            </div>
            <Button
              label="Send to Printer"
              icon="pi pi-print"
              fluid
              class="mt-printer-send-btn"
              @click="onSendPrinter"
            />
          </template>
        </Card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mt-dashboard-pv {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.mt-page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
.mt-page-eyebrow {
  font-size: 12px;
  color: var(--p-text-muted-color, #64748b);
  margin-bottom: 4px;
}
.mt-page-title {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--p-text-color, #0f172a);
}
.mt-page-header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.mt-chart-card :deep(.p-card-body) {
  padding-top: 0;
}
.mt-chart-wrap {
  height: 280px;
}
.mt-card-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
}
.mt-card-header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.mt-muted-text {
  font-size: 11px;
  color: var(--p-text-muted-color, #64748b);
}
.mt-table-product-name {
  font-weight: 500;
  color: var(--p-text-color, #0f172a);
}
.mt-table-product-sub {
  font-size: 11px;
  color: var(--p-text-muted-color, #64748b);
  margin-top: 2px;
}
.mt-table-actions {
  display: flex;
  gap: 0.35rem;
  justify-content: flex-end;
}
.mt-side-stack {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.mt-stl-preview-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  background: var(--p-surface-50, #f8fafc);
  border-radius: var(--p-content-border-radius, 8px);
}
.mt-stl-meta {
  margin-top: 0.75rem;
}
.mt-printer-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.mt-printer-item-border {
  border-top: 1px solid var(--p-content-border-color, #e2e8f0);
  padding-top: 0.75rem;
}
.mt-printer-detail {
  margin-bottom: 0.35rem;
}
.mt-printer-progress {
  height: 6px;
}
.mt-printer-progress-meta {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: var(--p-text-muted-color, #64748b);
  margin-top: 4px;
}
.mt-printer-send-btn {
  margin-top: 0.75rem;
}
</style>
