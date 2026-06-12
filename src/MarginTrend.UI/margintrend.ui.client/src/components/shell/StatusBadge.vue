<script setup>
import Tag from 'primevue/tag'

defineProps({
  variant: { type: String, default: 'gray' },
  label: { type: String, required: true }
})

const severityMap = {
  green: 'success',
  amber: 'warn',
  orange: 'warn',
  blue: 'info',
  gray: 'secondary'
}
</script>

<template>
  <Tag :value="label" :severity="severityMap[variant] || 'secondary'" />
</template>
