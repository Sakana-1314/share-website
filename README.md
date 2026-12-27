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
icon = "https://raw.githubusercontent.com/vuejs/core/main/logo.png"
```

### 图标

- `icon` 写软件官方图标的 http/https 链接，可用 GitHub 原始文件地址（`raw.githubusercontent.com`）
  或官方站点地址。
- 不写 `icon`、或图标加载失败时，回退到仓库 owner 的 GitHub 头像；头像也失败才用内置占位图。
- 只存链接，不落地文件，也不内联 base64。

### 分组规则

- `groups` 决定分组标题的展示顺序；未写进 `groups` 的分组会按出现顺序追加在后面。
- 每个 `[[repositories]]` 用 `group` 指定所属分组。
- 没写 `group` 的仓库归入「未分组」，并始终排在最后。
- 当所有仓库都没有 `group` 时，页面按普通列表展示，不出现分组标题。

## 与仓库交互

每个项目卡片都能直接进入对应的 GitHub 仓库：

- **右键**卡片，或点卡片右侧的「⋯」，打开该项目的操作菜单：打开 GitHub 仓库 / 查看 Releases / 复制克隆地址 / 复制仓库路径。
- **键盘**：Tab 到卡片后按 `Shift + F10`（或菜单键）打开同一菜单，方向键选择，Enter 执行，Esc 关闭。
- **触屏**：长按卡片约 0.5 秒打开同一菜单。
- 详情页右上角同样有「在 GitHub 打开」。

菜单只放高频动作，并按「跳转 / 复制」分两组；同一批动作在详情页也能触达，符合
`context-menus.md › Best practices`「context menu 的项也要在主界面里可用」。

## 配色

颜色取自 Apple HIG 的语义色（`label`、`separator`、`systemGroupedBackground` 等），
只定义在两处：`src/styles.css` 的 `:root` 与 `:root[data-theme="dark"]`，以及
`src/services/appleTheme.ts`（把同一套值交给 Naive UI）。浅色与深色两套均通过
4.5:1 的文本对比度检查，并响应「提高对比度」「降低透明度」「减少动态效果」。

## 安装包推荐

列表按「系统 + 架构」排序，命中当前环境的那一条带「推荐」标签并排在最前：

- 系统：`navigator.userAgentData` → UA → `navigator.platform` 依次兜底。
- 架构：Chromium 走 `userAgentData.getHighEntropyValues(['architecture','bitness'])`；
  Safari / Firefox 拿不到位宽时视为未知，只按系统打分，不会乱标。
- 打分：平台匹配 > 架构（完全一致 > universal > 未标注 > 不一致），再看产物类型
  （安装包 > 压缩包）与封装形式（`setup.exe`/`msi`、`dmg`、`AppImage`、`apk` 等）。
- 源码包、调试符号、校验清单（如 `SHA256SUMS`）不参与推荐，校验文件直接从列表隐藏。
- 设置里可以手动指定「推荐安装包平台」和「系统架构」，覆盖自动检测。

## 自述文件里的图片

README 的相对路径图片会重写到 `raw.githubusercontent.com`：

- 支持 `<img src>` 以及 `<picture><source srcset>` 的深色/浅色变体（只用 `<picture>`
  时不再出现 404）。
- `srcset` 里的每个候选地址、`github.com/.../blob/...` 网页链接都会换成 raw 地址。
- `#gh-dark-mode-only` 这类主题标记会被去掉。
- 深色/浅色变体由 `prefers-color-scheme` 决定，跟随系统外观，不受站内主题开关影响。
