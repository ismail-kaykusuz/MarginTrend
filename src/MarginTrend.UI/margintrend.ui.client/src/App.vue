<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Toast from 'primevue/toast'
import AppShell from './layouts/AppShell.vue'

const route = useRoute()
const isLogin = computed(() => route.name === 'login')
</script>

<template>
  <Toast position="top-right" />
  <AppShell v-if="!isLogin" />
  <RouterView v-else />
</template>
