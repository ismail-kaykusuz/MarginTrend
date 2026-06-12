<script setup>
import AppSidebar from './AppSidebar.vue'
import AppTopbar from './AppTopbar.vue'
</script>

<template>
  <div class="mt-app">
    <AppSidebar />
    <div class="mt-main-area">
      <AppTopbar />
      <div class="mt-content">
        <RouterView />
      </div>
    </div>
  </div>
</template>
