# Misaka 文件下载站

一个 Vue 3 + Vite + Naive UI 的 GitHub Release 文件下载页。

## 配置仓库

编辑 `public/config.toml`：

```toml
title = "Misaka 文件下载站"

# 分组顺序（可选）：声明过但为空的组不会展示
groups = ["开发运维", "系统工具", "娱乐", "代理", "AI Agent"]

[[repositories]]
repo = "vuejs/core"
name = "Vue Core"
group = "开发运维"
```

### 分组规则

- `groups` 决定分组标题的展示顺序；未写进 `groups` 的分组会按出现顺序追加在后面。
- 每个 `[[repositories]]` 用 `group` 指定所属分组。
- 没写 `group` 的仓库归入「未分组」，并始终排在最后。
- 当所有仓库都没有 `group` 时，页面按普通列表展示，不出现分组标题。
