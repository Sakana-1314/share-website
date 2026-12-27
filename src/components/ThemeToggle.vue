<script setup lang="ts">
import { computed } from 'vue';
import { NIcon } from 'naive-ui';
import { Moon, Sun } from '@lucide/vue';

const props = defineProps<{
  dark: boolean;
}>();

const emit = defineEmits<{
  'update:dark': [value: boolean];
}>();

const model = computed({
  get: () => props.dark,
  set: (value: boolean) => emit('update:dark', value),
});
</script>

<template>
  <button
    class="icon-button"
    type="button"
    aria-label="切换深色模式"
    :aria-pressed="model"
    @click="model = !model"
  >
    <NIcon :size="17">
      <Moon v-if="model" />
      <Sun v-else />
    </NIcon>
  </button>
</template>
