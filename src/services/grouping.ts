import type { RepositoryState } from '../types/github';

export type RepositoryGroup = {
  name: string;
  states: RepositoryState[];
};

export const UNGROUPED_LABEL = '未分组';

/**
 * 按 config.toml 中声明的分组顺序整理仓库。
 * - 声明过的分组即使为空也会被过滤掉（不展示空分组）
 * - 未在 `groups` 中声明的分组，按出现顺序追加在已声明分组之后
 * - 没有 group 字段的仓库归入「未分组」，并始终排在最后
 */
export const groupRepositories = (
  states: RepositoryState[],
  order: string[] = [],
): RepositoryGroup[] => {
  const buckets = new Map<string, RepositoryState[]>();

  for (const name of order) {
    const trimmed = name.trim();
    if (trimmed && !buckets.has(trimmed)) {
      buckets.set(trimmed, []);
    }
  }

  for (const state of states) {
    const name = state.config.group?.trim() || UNGROUPED_LABEL;
    const bucket = buckets.get(name);

    if (bucket) {
      bucket.push(state);
    } else {
      buckets.set(name, [state]);
    }
  }

  const groups = [...buckets.entries()]
    .filter(([, items]) => items.length > 0)
    .map(([name, items]) => ({ name, states: items }));

  return [
    ...groups.filter((group) => group.name !== UNGROUPED_LABEL),
    ...groups.filter((group) => group.name === UNGROUPED_LABEL),
  ];
};
