# OncoLocus（位点图谱）v1.0.5 新首页（Locus Console）动效还原、多语言补齐与发布计划

> **执行目标**：保留新版 IDE / 编辑部风格首页（`HeroSearchStage.tsx` + `src/utils/locusConsole.ts`）的整体视觉与当前的 `JetBrains Mono` 字体方案，完成 4 项关键打磨——（1）将癌种筛选条与关联结果列表的动效完整还原为原版 `v1.0.4` 的流畅动效；（2）补齐新首页 9 种语言完整国际化（消除 40+ 处硬编码中英文及 A4 年龄框 `e.g. 45` 残留）；（3）解除按癌种筛选时的 25 条静默截断；（4）清理冗余文件、升级至 `v1.0.5` 并同步到 GitHub 仓库。
>
> **严守红线**：
> - 保持 100% 纯本地离线运行，零外部网络请求，零虚构 GWAS 数值。
> - **保留当前的 `JetBrains Mono` 字体设置**（不要回退 `src/main.tsx` 或 `src/index.css` 的 `--font-mono`）。
> - 保留 `package.json`、`electron-builder.yml`、`.github/workflows/release.yml` 中的 `--publish never` / `publish: null` 配置，不要修改 `siri-ai-v4.conf`、`siri-ai-v5.conf`、`女性.txt`、`男性.txt`、`raw_data/`、`src/data/knowledge_zh.json`、`src/data/knowledge_en.json`。

---

## 一、还原原版癌种筛选条与关联结果列表动效（`src/components/HeroSearchStage.tsx`）

严格对照 `v1.0.4`（`HEAD:src/components/HeroSearchStage.tsx` 与 `LocusDataTable.tsx`）的 `motion/react` 动效参数，还原以下 3 处丝滑动效，并接入 `useReducedMotion()` 降级：

### 1.1 癌种筛选条：平滑滑动下划线 + 左右渐隐滚动箭头
- 将当前静态闪现的下划线 `<span>` 替换为共享 `layoutId` 动效下划线：
  ```tsx
  <motion.div
    layoutId="cancer-tab-underline"
    transition={{ duration: 0.24, ease: EASINGS.smoothOut }}
    className="absolute inset-x-2.5 bottom-0 h-[1.5px] bg-[#111113]"
  />
  ```
- 恢复原版左右渐隐滚动箭头按钮（监听 `scrollLeft` / `scrollWidth` / `clientWidth` 计算 `canScrollLeft` / `canScrollRight`，使用 `ChevronLeft` / `ChevronRight` 圆形按钮，点击平滑滚动 `±320px`），消除 25 癌种横向溢出时末尾文字被生硬裁切的问题。

### 1.2 关联结果列表：原版 `AnimatePresence` + Blur-Up 交错进场
- 用 `<AnimatePresence mode="wait" initial={false}>` 包裹 `<motion.tbody>`，key 设为 `` `${selectedCancerId}|${activeQueryText}|${sortKey}|${sortDir}` ``：
  - 退场动效：`exit={{ opacity: 0, y: -4 }}`，`transition={{ duration: 0.12, ease: EASINGS.smoothOut }}`。
- 每一条数据行改用 `<motion.tr>`，还原原版 **Blur-Up 交错进场**：
  - `initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, filter: 'blur(3px)' }}`
  - `animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}`
  - `transition={{ duration: 0.24, delay: Math.min(idx, 10) * 0.02, ease: EASINGS.smoothOut }}`
- 保留原有的微缩曼哈顿图与行内 SVG 条形增长动效，确保两者衔接自然不卡顿。

### 1.3 行内详情展开：平滑高度与透明度过渡
- 点击某一行展开下方详情面板时，内部容器用 `<AnimatePresence initial={false}>` + `<motion.div>` 实现平滑展开/收起：
  - `initial={{ opacity: 0, height: 0 }}`
  - `animate={{ opacity: 1, height: 'auto' }}`
  - `exit={{ opacity: 0, height: 0 }}`
  - `transition={{ duration: 0.22, ease: EASINGS.smoothOut }}`

---

## 二、补齐新首页与年龄占位符的 9 种语言完整国际化（i18n）

### 2.1 新增新首页统一 `UIStrings` 字典键
在 `src/i18n/ui.ts`、`src/i18n/uiZhTw.ts` 与 `src/i18n/localeDicts.ts`（覆盖 `zh`、`zh-TW`、`en`、`ja`、`ko`、`fr`、`de`、`es`、`pt`、`ru`）中新增新首页 `console*` 翻译键，全面替换 `HeroSearchStage.tsx` 中的 40+ 处硬编码 `lang === 'zh'` 判断：
- **顶部元信息**：`索引条目`、`关联记录`、`覆盖癌种`、`参考基因组`
- **左侧文件导入区**：`从文件导入`、`将文件拖到这里，或`、`浏览本地文件`、`松开以导入`、`自动识别格式并抽取 rsID 至右侧，或生成 A4 临床报告`、`正在读取…`、`识别为 Excel 工作簿 · 已载入 A4 校样队列`、`识别为 {fmt} · 抽取 {count} 个 rsID`、`打开 A4 校样 ({count})`、`已导入`
- **右侧 IDE 编辑器**：`粘贴 rsID 或检索基因 / 癌种`、`每行一个，或逗号 / 空格分隔`、`示例`、`清空`、`rsID 列表或检索词`、`个有效 rsID`、`行按关键词检索`、`行非 rsID 格式`、`检索`
- **Lead Signal & 指标栏**：`最强关联信号`、`没有命中的位点`、`命中 / 查询`、`全基因组显著`、`个位点`、`已加入报告`
- **结果表与状态栏**：`关联结果`、`条关联`、`未收录`、`复制为 TSV`、`打印`、`rsID · 表型`、`基因 · 区带`、`位置 GRCh38`、`参考 › 效应`、`报告`、`点击复制 rsID`、`已选`、`+ 报告`、`研究队列`、`文献来源`、`参考基因型`、默认关联解读文案、`完整专著详情`、`移出 A4 报告`、`加入 A4 报告`、`复制 rsID`、未收录行提示、底部 3 项图例、底部状态栏（`就绪`、`完成`、`已复制`、`行`、`检索`）。

### 2.2 细节清理
- 移除 `HeroSearchStage.tsx` 主标题旁硬编码的 `/ Locus lookup`，直接渲染本地化 `{ui.homeTitle}`。
- 检查 `src/i18n/localeDicts.ts` 中 7 种外语的 `subjectFields.agePlaceholder`（修正 A4 报告左侧年龄框在日文等模式下显示英文 `e.g. 45` 的残留，例如日文改为 `例：45`）。
- 确保 `HeroSearchStage.tsx` 内不再残留任何 `lang === 'zh'` 硬编码三元判断。

---

## 三、解除按癌种筛选时的 25 条静默截断

- **现状问题**：`HeroSearchStage.tsx` 筛选时写死了 `if (matched.length >= 25) break;`，超过 25 个位点会被静默截断且无提示。
- **修复方案**：
  1. 移除 `if (matched.length >= 25) break;`，保留完整匹配数组 `rows`（顶栏统计与微缩曼哈顿图基于完整 `rows` 计算）。
  2. 新增 `showAllRows` 状态（默认 `false`，切换癌种或重新检索时重置为 `false`）。
  3. 表格默认渲染前 25 条，当 `sortedRows.length > 25` 时在表格下方提供 9 语本地化的“展开全部 {total} 条关联 / 收起至前 25 条”按钮。

---

## 四、冗余文件清理、构建验证与发布 `v1.0.5`

1. 检查 `src/components/LocusDataTable.tsx` 和 `src/components/LocusInspectorDrawer.tsx` 是否在 `SearchResults.tsx` 等其余页面仍有引用；若彻底无引用则移除，否则保留。
2. 删除工作区根目录未跟踪的临时原型目录 `prototypes/`。
3. 运行 `npx tsc --noEmit` 与 `npm run build` 确认零报错。
4. 本地预览依次检查 `zh`、`zh-TW`、`ja`、`en`：
   - 切换癌种标签时底部黑线平滑滑动、列表呈现原版 Blur-Up 交错进场动效、点击行详情平滑展开
   - 首页与 A4 年龄框全语言无英文残留
   - 位点数 > 25 的癌种可展开查看全部
5. 将 `package.json` 和 `package-lock.json` 版本号更新为 `1.0.5`，重新运行一次 `npm run build`。
6. 仅暂存 `package.json`、`package-lock.json` 与 `src/` 目录下的正式代码变更（**不要提交** `POLISH_PLAN_*.md`、`PRISTINE_POLISH_PLAN.md`、`prototypes/` 以及本地 `vite.config.ts` 的临时穿透配置），提交变更（如 `chore(release): v1.0.5 restore motion, full console i18n & remove 25-row cap`），打上 `v1.0.5` 标签并同步推送 `main` 分支与 `v1.0.5` 标签到 GitHub 远端仓库 `origin`（`zhangchengxiang0571-hue/oncolocus-desktop`）。
7. 完成后向用户汇报新提交哈希、标签状态与验收结果。
