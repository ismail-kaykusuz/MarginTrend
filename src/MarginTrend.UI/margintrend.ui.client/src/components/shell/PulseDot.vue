<script setup>
defineProps({
  variant: { type: String, default: 'green' }
})
</script>

<template>
  <span class="mt-pulse-dot" :class="variant" />
</template>
