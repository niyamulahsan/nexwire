<!-- ./src/resources/src/components/Radio.vue -->

<template>
  <div class="form-check" :class="props.topclass">
    <input
      :id="String(props.id ?? '')"
      v-model="model"
      class="form-check-input shadow-none"
      type="radio"
      :name="props.name"
      :value="props.value"
      :disabled="props.disabled"
      v-bind="$attrs"
    />
    <label v-if="props.label" class="form-check-label" :for="String(props.id ?? '')">
      {{ props.label }}
    </label>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: "Radio", inheritAttrs: false });

interface RadioProps {
  id?: string | number;
  label?: string;
  name?: string;
  value?: string | number | boolean;
  disabled?: boolean;
  topclass?: string;
}

const props = defineProps<RadioProps>();

const model = defineModel<string | number | boolean | null>({ default: null });
</script>

<style scoped></style>
