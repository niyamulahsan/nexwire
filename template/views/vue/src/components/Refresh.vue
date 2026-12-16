<!-- ./src/resources/src/components/Refresh.vue -->

<template>
  <Teleport v-if="target" :to="target">
    <slot />
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";

defineOptions({ name: "Refresh", inheritAttrs: false });

const target = ref<HTMLElement | null>(null);
onMounted(() => {
  // grab the header container once it's in the DOM
  target.value = document.getElementById("refresh");
});
</script>
