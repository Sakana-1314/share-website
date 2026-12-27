<script setup lang="ts">
import { computed } from 'vue';
import { NAlert, NIcon, NSkeleton, NTag } from 'naive-ui';
import { ChevronRight, FolderGit2 } from '@lucide/vue';
import type { RepositoryState } from '../types/github';
import { groupRepositories } from '../services/grouping';

const props = withDefaults(defineProps<{
  states: RepositoryState[];
  groups?: string[];
}>(), {
  groups: () => [],
});

const FALLBACK_LOGO = 'https://cdn.micono.eu.org/icon/logo.png';

const emit = defineEmits<{
  select: [key: string];
}>();

const sections = computed(() => {
  const grouped = groupRepositories(props.states, props.groups);
  const hasGroups = grouped.length > 1 || props.states.some((state) => Boolean(state.config.group));

  return hasGroups ? grouped : grouped.map((group) => ({ ...group, name: '' }));
});

const getAvatarUrl = (state: RepositoryState) => state.repository?.owner.avatar_url || FALLBACK_LOGO;

const useFallbackLogo = (event: Event) => {
  const image = event.target as HTMLImageElement | null;
  if (image && image.src !== FALLBACK_LOGO) {
    image.src = FALLBACK_LOGO;
  }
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
      <button
        v-for="state in section.states"
        :key="state.key"
        class="project-card"
        type="button"
        @click="emit('select', state.key)"
      >
        <span class="project-icon">
          <img :src="getAvatarUrl(state)" alt="" loading="lazy" @error="useFallbackLogo" />
        </span>

        <span class="project-main">
          <span class="project-title-line">
            <strong>{{ state.config.name || state.key }}</strong>
            <NTag v-if="state.loading" size="small" type="info">更新中</NTag>
          </span>

          <span v-if="state.repository" class="project-stats">
            <span>
              <NIcon :component="FolderGit2" />
              {{ state.repository.full_name }}
            </span>
          </span>

          <span v-else-if="state.loading" class="project-skeleton">
            <NSkeleton text width="180px" />
          </span>

          <NAlert v-else-if="state.error" type="error" :bordered="false" class="project-error">
            {{ state.error }}
          </NAlert>
        </span>

        <span class="project-enter">
          <NIcon :component="ChevronRight" />
        </span>
      </button>
    </div>
  </section>
</template>
