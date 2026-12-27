<script setup lang="ts">
import { computed, ref } from 'vue';
import { NIcon, NSkeleton, NTag, useMessage } from 'naive-ui';
import { Copy, Ellipsis, ExternalLink, FolderGit2, Tag } from '@lucide/vue';
import type { RepositoryState } from '../types/github';
import type { MenuItem } from '../types/menu';
import { groupRepositories } from '../services/grouping';
import {
  cloneUrl,
  copyText,
  openExternal,
  releasesUrl,
  repositoryPath,
  repositoryUrl,
} from '../services/repositoryLinks';
import ContextMenu from './ContextMenu.vue';

const props = withDefaults(defineProps<{
  states: RepositoryState[];
  groups?: string[];
}>(), {
  groups: () => [],
});

type MenuState = {
  open: boolean;
  x: number;
  y: number;
  key: string | null;
  autoFocus: boolean;
};

const FALLBACK_LOGO = 'https://cdn.micono.eu.org/icon/logo.png';
const LONG_PRESS_MS = 480;

const message = useMessage();

const emit = defineEmits<{
  select: [key: string];
}>();

const sections = computed(() => {
  const grouped = groupRepositories(props.states, props.groups);
  const hasGroups = grouped.length > 1 || props.states.some((state) => Boolean(state.config.group));

  return hasGroups ? grouped : grouped.map((group) => ({ ...group, name: '' }));
});

const menu = ref<MenuState>({ open: false, x: 0, y: 0, key: null, autoFocus: false });
const menuRepository = computed(() => {
  const key = menu.value.key;
  return key ? props.states.find((state) => state.key === key)?.config ?? null : null;
});
const menuLabel = computed(() => {
  const repository = menuRepository.value;
  return repository ? `${repository.name || repositoryPath(repository)} 的操作` : '更多操作';
});
const menuItems = computed<MenuItem[]>(() => [
  { key: 'open-repository', label: '打开 GitHub 仓库', icon: ExternalLink },
  { key: 'open-releases', label: '查看 Releases', icon: Tag },
  { key: 'copy-clone', label: '复制克隆地址', icon: Copy, separator: true },
  { key: 'copy-path', label: '复制仓库路径', icon: Copy },
]);

const getIconUrl = (state: RepositoryState) => (
  state.config.icon || state.repository?.owner.avatar_url || FALLBACK_LOGO
);

/** 图标加载失败时先退回 owner 头像，再退回通用占位图 */
const useFallbackLogo = (event: Event, state: RepositoryState) => {
  const image = event.target as HTMLImageElement | null;
  if (!image) {
    return;
  }

  const avatar = state.repository?.owner.avatar_url;
  if (state.config.icon && avatar && image.src !== avatar) {
    image.src = avatar;
    return;
  }

  if (image.src !== FALLBACK_LOGO) {
    image.src = FALLBACK_LOGO;
  }
};

const openMenu = (x: number, y: number, key: string, autoFocus = false) => {
  menu.value = { open: true, x, y, key, autoFocus };
};

const openMenuAtPointer = (event: MouseEvent, state: RepositoryState) => {
  event.preventDefault();
  openMenu(event.clientX, event.clientY, state.key);
};

const openMenuAtElement = (element: HTMLElement, state: RepositoryState) => {
  const rect = element.getBoundingClientRect();
  openMenu(rect.left, rect.bottom + 6, state.key);
};

const openMenuFromButton = (event: MouseEvent, state: RepositoryState) => {
  openMenuAtElement(event.currentTarget as HTMLElement, state);
};

const closeMenu = () => {
  menu.value = { ...menu.value, open: false };
};

const copyWithFeedback = async (text: string, done: string) => {
  const copied = await copyText(text);
  if (copied) {
    message.success(done);
  } else {
    message.error('复制失败，请手动选择地址');
  }
};

const onMenuSelect = (key: string) => {
  const repository = menuRepository.value;
  if (!repository) {
    return;
  }

  if (key === 'open-repository') {
    openExternal(repositoryUrl(repository));
  } else if (key === 'open-releases') {
    openExternal(releasesUrl(repository));
  } else if (key === 'copy-clone') {
    void copyWithFeedback(cloneUrl(repository), '已复制克隆地址');
  } else if (key === 'copy-path') {
    void copyWithFeedback(repositoryPath(repository), '已复制仓库路径');
  }
};

let longPressTimer: number | undefined;
let pressedAt = { x: 0, y: 0 };
let ignoreNextClick = false;

const clearLongPress = () => {
  window.clearTimeout(longPressTimer);
  longPressTimer = undefined;
};

const onPointerDown = (event: PointerEvent, state: RepositoryState) => {
  if (event.pointerType !== 'touch') {
    return;
  }

  pressedAt = { x: event.clientX, y: event.clientY };
  clearLongPress();
  longPressTimer = window.setTimeout(() => {
    ignoreNextClick = true;
    openMenu(pressedAt.x, pressedAt.y, state.key);
  }, LONG_PRESS_MS);
};

const onPointerMove = (event: PointerEvent) => {
  if (!longPressTimer) {
    return;
  }

  const distance = Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y);
  if (distance > 8) {
    clearLongPress();
  }
};

const onOpenClick = (state: RepositoryState) => {
  if (ignoreNextClick) {
    ignoreNextClick = false;
    return;
  }

  emit('select', state.key);
};

const onRowKeydown = (event: KeyboardEvent, state: RepositoryState) => {
  const opensMenu = event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');
  if (!opensMenu) {
    return;
  }

  event.preventDefault();
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  openMenu(rect.left, rect.bottom + 6, state.key, true);
};
</script>

<template>
  <section
    v-for="section in sections"
    :key="section.name || '__all__'"
    class="project-group"
    :class="{ 'project-group-flat': !section.name }"
  >
    <header v-if="section.name" class="group-head">
      <h2 class="group-title">{{ section.name }}</h2>
      <span class="group-count">{{ section.states.length }}</span>
    </header>

    <div class="project-list">
      <article v-for="state in section.states" :key="state.key" class="project-card">
        <button
          class="project-open"
          type="button"
          @click="onOpenClick(state)"
          @contextmenu="openMenuAtPointer($event, state)"
          @keydown="onRowKeydown($event, state)"
          @pointerdown="onPointerDown($event, state)"
          @pointermove="onPointerMove"
          @pointerup="clearLongPress"
          @pointercancel="clearLongPress"
        >
          <span class="project-icon">
            <img :src="getIconUrl(state)" alt="" loading="lazy" @error="useFallbackLogo($event, state)" />
          </span>

          <span class="project-main">
            <span class="project-title-line">
              <strong>{{ state.config.name || state.key }}</strong>
              <NTag v-if="state.loading" size="small" type="info">更新中</NTag>
            </span>

            <span v-if="state.repository" class="project-stats">
              <NIcon :component="FolderGit2" :size="14" />
              <span class="project-path">{{ state.repository.full_name }}</span>
            </span>

            <span v-else-if="state.loading" class="project-skeleton">
              <NSkeleton text width="180px" />
            </span>

            <span v-else-if="state.error" class="project-error">
              {{ state.error }}
            </span>
          </span>
        </button>

        <button
          class="project-more"
          type="button"
          :aria-label="`${state.config.name || state.key} 的更多操作`"
          aria-haspopup="menu"
          :aria-expanded="menu.open && menu.key === state.key"
          @click="openMenuFromButton($event, state)"
          @contextmenu="openMenuAtPointer($event, state)"
        >
          <NIcon :component="Ellipsis" :size="18" />
        </button>
      </article>
    </div>
  </section>

  <ContextMenu
    :open="menu.open"
    :x="menu.x"
    :y="menu.y"
    :label="menuLabel"
    :items="menuItems"
    :auto-focus="menu.autoFocus"
    @close="closeMenu"
    @select="onMenuSelect"
  />
</template>
