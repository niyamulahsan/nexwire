<!-- ./src/layouts/AuthLayout.vue -->

<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useAdminUiStore } from "@/stores/admin-ui";

const ui = useAdminUiStore();

onMounted(() => {
  ui.initTheme();
});
</script>
