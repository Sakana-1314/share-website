<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { NIcon, NTag } from 'naive-ui';
import { Download, FileArchive, HardDrive } from '@lucide/vue';
import { getVisibleAssets } from '../services/assetFilters';
import { proxifyDownloadUrl } from '../services/downloadProxy';
import { detectArch, detectPlatform, type ArchId, type PlatformId } from '../services/platformDetect';
import { rankAssets } from '../services/assetMatching';
import type { DownloadPreferences } from '../services/localPreferences';
import type { GitHubAsset } from '../types/github';

const props = defineProps<{
  assets: GitHubAsset[];
  preferences: DownloadPreferences;
}>();

const formatBytes = (value: number) => {
  if (!Number.isFinite(value) || value <= 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
  const size = value / 1024 ** index;
  return `${size.toFixed(size >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
};

const detectedPlatform = ref<PlatformId>(detectPlatform());
const detectedArch = ref<ArchId>('unknown');

const target = computed(() => ({
  platform: props.preferences.platform === 'auto' ? detectedPlatform.value : props.preferences.platform,
  arch: props.preferences.arch === 'auto' ? detectedArch.value : props.preferences.arch,
}));

const rankedAssets = computed(() => rankAssets(
  getVisibleAssets(props.assets, props.preferences.ignoreTextMarkdownAssets),
  target.value,
));

const getDownloadUrl = (url: string) => proxifyDownloadUrl(url, props.preferences.downloadProxy);

onMounted(async () => {
  detectedArch.value = await detectArch();
});
</script>

<template>
  <div class="asset-list">
    <a
      v-for="entry in rankedAssets"
      :key="entry.asset.id"
      class="asset-item"
      :href="getDownloadUrl(entry.asset.browser_download_url)"
      target="_blank"
      rel="noreferrer"
    >
      <span class="asset-icon">
        <NIcon :component="FileArchive" />
      </span>
      <span class="asset-main">
        <span class="asset-name">{{ entry.asset.name }}</span>
        <span class="asset-meta">
          <NIcon :component="HardDrive" />
          {{ formatBytes(entry.asset.size) }}
          <span>{{ entry.asset.download_count.toLocaleString() }} 次下载</span>
        </span>
      </span>
      <span class="asset-tags">
        <NTag v-if="entry.asset.state !== 'uploaded'" size="small" type="warning">
          {{ entry.asset.state }}
        </NTag>
        <NTag
          v-if="entry.recommended"
          size="small"
          type="success"
          :title="entry.hint || undefined"
        >
          推荐
        </NTag>
      </span>
      <span class="asset-download" aria-hidden="true">
        <NIcon :component="Download" />
        <span>下载</span>
      </span>
    </a>
  </div>
</template>
