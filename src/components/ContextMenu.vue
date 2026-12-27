<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { NIcon } from 'naive-ui';
import type { MenuItem } from '../types/menu';

const props = defineProps<{
  open: boolean;
  x: number;
  y: number;
  label: string;
  items: MenuItem[];
  /** 指针打开时不要把焦点抢进菜单，避免关闭后闪出焦点环 */
  autoFocus?: boolean;
}>();

const emit = defineEmits<{
  close: [];
  select: [key: string];
}>();

const EDGE = 8;
const ITEM_SELECTOR = '[role="menuitem"]:not([disabled])';

const menu = ref<HTMLElement | null>(null);
const position = ref({ left: '0px', top: '0px', transformOrigin: 'top left' });
let restoreTarget: HTMLElement | null = null;
let listening = false;
let movedFocus = false;

const itemElements = () => Array.from(menu.value?.querySelectorAll<HTMLButtonElement>(ITEM_SELECTOR) ?? []);

/** 让菜单始终留在视口中，并从指针的方向展开 */
const place = async () => {
  await nextTick();

  const element = menu.value;
  if (!element) {
    return;
  }

  const rect = element.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const overflowsRight = props.x + rect.width > viewportWidth - EDGE;
  const overflowsBottom = props.y + rect.height > viewportHeight - EDGE;

  position.value = {
    left: `${Math.max(EDGE, Math.min(props.x, viewportWidth - rect.width - EDGE))}px`,
    top: `${Math.max(EDGE, Math.min(props.y, viewportHeight - rect.height - EDGE))}px`,
    transformOrigin: `${overflowsRight ? 'right' : 'left'} ${overflowsBottom ? 'bottom' : 'top'}`,
  };
};

const moveFocus = (step: 1 | -1 | 'first' | 'last') => {
  const items = itemElements();
  if (!items.length) {
    return;
  }

  movedFocus = true;

  if (step === 'first') {
    items[0]?.focus();
    return;
  }

  if (step === 'last') {
    items[items.length - 1]?.focus();
    return;
  }

  const current = items.indexOf(document.activeElement as HTMLButtonElement);
  const next = current === -1
    ? (step > 0 ? 0 : items.length - 1)
    : (current + step + items.length) % items.length;
  items[next]?.focus();
};

const choose = (key: string) => {
  emit('select', key);
  emit('close');
};

const onPointerOutside = (event: PointerEvent) => {
  const target = event.target as Node | null;
  if (target && menu.value?.contains(target)) {
    return;
  }

  emit('close');
};

const onViewportChange = () => emit('close');

const onKeydown = (event: KeyboardEvent) => {
  switch (event.key) {
    case 'Escape':
      event.preventDefault();
      emit('close');
      break;
    case 'ArrowDown':
      event.preventDefault();
      moveFocus(1);
      break;
    case 'ArrowUp':
      event.preventDefault();
      moveFocus(-1);
      break;
    case 'Home':
      event.preventDefault();
      moveFocus('first');
      break;
    case 'End':
      event.preventDefault();
      moveFocus('last');
      break;
    case 'Tab':
      event.preventDefault();
      emit('close');
      break;
    default:
      break;
  }
};

const attach = () => {
  if (listening) {
    return;
  }

  listening = true;
  document.addEventListener('pointerdown', onPointerOutside, true);
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('resize', onViewportChange);
  window.addEventListener('scroll', onViewportChange, true);
};

const detach = () => {
  if (!listening) {
    return;
  }

  listening = false;
  document.removeEventListener('pointerdown', onPointerOutside, true);
  document.removeEventListener('keydown', onKeydown);
  window.removeEventListener('resize', onViewportChange);
  window.removeEventListener('scroll', onViewportChange, true);
};

const restoreFocus = () => {
  const target = restoreTarget;
  restoreTarget = null;
  if (movedFocus && target?.isConnected) {
    target.focus({ preventScroll: true });
  }

  movedFocus = false;
};

watch(
  () => [props.open, props.x, props.y] as const,
  async ([open]) => {
    if (!open) {
      detach();
      restoreFocus();
      return;
    }

    if (!restoreTarget) {
      restoreTarget = document.activeElement as HTMLElement | null;
    }

    attach();
    await place();
    if (props.autoFocus !== false) {
      itemElements()[0]?.focus({ preventScroll: true });
      movedFocus = true;
    }
  },
  { flush: 'post' },
);

onBeforeUnmount(() => {
  detach();
  restoreFocus();
});
</script>

<template>
  <Teleport to="body">
    <Transition name="context-menu">
      <div
        v-if="open"
        ref="menu"
        class="context-menu"
        role="menu"
        :aria-label="label"
        :style="position"
        @contextmenu.prevent.stop
      >
        <template v-for="item in items" :key="item.key">
          <div v-if="item.separator" class="context-menu-separator" role="separator" />

          <button
            class="context-menu-item"
            type="button"
            role="menuitem"
            tabindex="-1"
            :disabled="item.disabled"
            @click="choose(item.key)"
          >
            <span class="context-menu-icon">
              <NIcon v-if="item.icon" :component="item.icon" :size="15" />
            </span>
            <span class="context-menu-label">{{ item.label }}</span>
          </button>
        </template>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.context-menu {
  position: fixed;
  z-index: 4000;
  min-width: 236px;
  max-width: 300px;
  padding: 5px;
  border: 0.5px solid var(--glass-border);
  border-radius: 12px;
  background: var(--glass-bg);
  box-shadow:
    0 12px 40px rgba(0, 0, 0, 0.18),
    0 1px 2px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 var(--glass-highlight);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
}

.context-menu-item {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  min-height: 28px;
  margin: 0;
  padding: 4px 9px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--label);
  font: inherit;
  font-size: 13px;
  line-height: 1.35;
  text-align: left;
  cursor: default;
}

.context-menu-icon {
  display: inline-grid;
  width: 15px;
  height: 15px;
  flex: 0 0 15px;
  place-items: center;
  color: var(--label-2);
}

.context-menu-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.context-menu-item:hover,
.context-menu-item:focus-visible {
  outline: none;
  background: var(--accent-fill);
  color: #ffffff;
}

.context-menu-item:hover .context-menu-icon,
.context-menu-item:focus-visible .context-menu-icon {
  color: rgba(255, 255, 255, 0.9);
}

.context-menu-item:disabled {
  color: var(--label-3);
  background: transparent;
}

.context-menu-item:disabled .context-menu-icon {
  color: var(--label-3);
}

.context-menu-separator {
  height: 0.5px;
  margin: 5px 9px;
  background: var(--separator);
}

.context-menu-enter-active,
.context-menu-leave-active {
  transition:
    opacity 0.12s ease,
    transform 0.12s cubic-bezier(0.32, 0.72, 0, 1);
}

.context-menu-enter-from,
.context-menu-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

@media (prefers-reduced-transparency: reduce) {
  .context-menu {
    background: var(--bg-elevated);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

/* 触屏上菜单项按 44 pt 高度排布 */
@media (pointer: coarse) {
  .context-menu-item {
    min-height: 44px;
    padding: 8px 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .context-menu-enter-active,
  .context-menu-leave-active {
    transition: none;
  }
}
</style>
