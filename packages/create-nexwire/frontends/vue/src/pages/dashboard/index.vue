<!-- ./src/resources/src/pages/dashboard/index.vue -->

<template>
  <Pagebar title="Dashboard" />

  <div class="container-fluid p-0">
    <div class="row g-2 mb-2">
      <div class="col-12 col-md-4">
        <div class="placeholder-card shadow-sm"></div>
      </div>
      <div class="col-12 col-md-4">
        <div class="placeholder-card shadow-sm"></div>
      </div>
      <div class="col-12 col-md-4">
        <div class="placeholder-card shadow-sm"></div>
      </div>
      <div class="col-12">
        <div class="placeholder-panel shadow-sm"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useHead } from "@unhead/vue";
import Pagebar from "@/components/Pagebar.vue";

useHead({ title: "Dashboard" });
// const hardRefresh = () => window.location.reload();
</script>

<style scoped>
.placeholder-card,
.placeholder-panel {
  border-radius: var(--bs-border-radius);
  background-color: var(--app-surface);
  border: 1px dashed var(--app-border);
}

.placeholder-card {
  min-height: 140px;
}

.placeholder-panel {
  min-height: 520px;
}
</style>
