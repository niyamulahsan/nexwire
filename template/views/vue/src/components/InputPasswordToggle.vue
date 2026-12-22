<!-- ./src/resources/src/components/InputPasswordToggle.vue -->

<template>
  <div :class="topclass">
    <div class="position-relative">
      <label :for="inputId" class="d-flex align-items-center mb-1" :class="{ 'd-none': !inputLabel }">
        <div class="position-relative">
          <span class="text-capitalize" v-html="inputLabel"></span>
          <span class="position-absolute text-danger rounded-circle bg-danger must" :class="{ 'd-none': !props.must }"></span>
        </div>
      </label>

      <div class="position-relative flex-grow-1">
        <div class="input-group">
          <input
            ref="inputRef"
            class="form-control rounded-end-0"
            :type="showPassword ? 'text' : 'password'"
            :value="props.modelValue"
            :maxlength="maxLengthAttr"
            v-bind="$attrs"
            @input="updateModel"
            :aria-describedby="toggleId"
          >
          <button :id="toggleId" class="input-group-text" type="button" @click="togglePassword" aria-label="Toggle password visibility">
            <i :class="showPassword ? 'bi bi-eye' : 'bi bi-eye-slash'"></i>
          </button>
        </div>
        <div class="position-absolute bottom-0 end-0 max text-muted" :class="{ 'd-none': !max }">
          {{ maxCounter }}
        </div>
      </div>
      <div :id="`${inputId}Help`" class="form-text text-danger" :class="{ 'd-none': !props.err }">
        {{ props.err }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useAttrs } from "vue";

defineOptions({ name: "InputPasswordToggle", inheritAttrs: false });

const $attrs = useAttrs();
const inputRef = ref<HTMLInputElement | null>(null);

interface InputPasswordProps {
  focus?: boolean;
  must?: boolean;
  err?: string | boolean;
  modelValue?: string | number;
}

const props = withDefaults(defineProps<InputPasswordProps>(), {
  err: false,
  modelValue: ""
});

const uid = Math.random().toString(36).slice(2, 9);
const topclass = computed(() => ($attrs.topclass as string | undefined) || "");
const inputId = computed(() => ($attrs.id as string | undefined) || `pw-${uid}`);
const inputLabel = computed(() => ($attrs.label as string | undefined) || "");
const toggleId = computed(() => `${inputId.value}-toggle`);

const max = computed<number | null>(() => {
  const raw = $attrs.maxlength as string | number | undefined;
  return raw != null ? Number(raw) : null;
});
const maxLengthAttr = computed<number | undefined>(() => max.value ?? undefined);
const maxCounter = computed(() => (max.value == null ? "" : max.value - String(props.modelValue).length));

const emit = defineEmits<(event: "update:modelValue", value: string | number) => void>();
const updateModel = (e: Event) => {
  emit("update:modelValue", (e.target as HTMLInputElement).value);
};

const showPassword = ref(false);
const togglePassword = () => {
  showPassword.value = !showPassword.value;
};

onMounted(async () => {
  await nextTick();
  if (props.focus) {
    inputRef.value?.focus();
  }
});
</script>

<style lang="scss" scoped>
.max {
  font-size: 0.6rem;
  z-index: 5;
  padding-right: 2.75rem;
}

input {
  &::placeholder {
    color: #bfbfbf;
  }
}

.form-text {
  font-size: 0.75rem;
}

.must {
  width: 4px;
  height: 4px;
  margin-left: 2px;
  margin-top: 5px;
}

label,
input {
  cursor: pointer;
}

button.input-group-text:focus,
button.input-group-text:focus-visible {
  outline: none;
  box-shadow: none;
  border-color: var(--bs-border-color);
  background-color: var(--bs-tertiary-bg);
  color: var(--bs-primary);
}
</style>
