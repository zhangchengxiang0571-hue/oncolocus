# OncoLocus 大众版：就医沟通单字号优化 & 完整多语言适配执行计划

> 目标执行者：Antigravity  
> 仓库路径：`/Users/zhangchengxiang/Claude-backup-restore-subscription-20261101-013743/Antigravity`  
> 背景：基础版字号上调与顶部 `Globe` 语言选择器已初步接入（见 `src/consumer/consumerI18n.ts`、`ConsumerDock.tsx`、`CheckupPrintDocument.tsx`），但筛查建议内容、术语标签、状态徽章及 A4 真机打印分页仍需完整补齐与视觉验收。

---

## 0. 红线约束（必须严格遵守）

1. **100% 纯离线**：禁止引入任何外部 CDN、在线字体、远端 API 或数据上传逻辑。
2. **保护文件零改动**：不得修改 `siri-ai-v4.conf`、`siri-ai-v5.conf`、`女性.txt`、`男性.txt`、`raw_data/`、`src/data/knowledge_zh.json`、`src/data/knowledge_en.json`、`src/data/gwas_catalog_verified.json`。
3. **科研版零破坏**：不得破坏 `src/App.tsx`、`src/components/*`、`npm run build`（输出 `dist/`）与 Electron 打包。
4. **视觉基调一致**：保持纯白底 + 曜石黑单色克制风格（仅在“重点关注”风险点保留 `#B45309` 极小圆点），避免多余彩色装饰。

---

## 1. 任务一：就医沟通单（A4）字号、排版与分页精修

### 1.1 目标文件
- `src/consumer/CheckupPrintDocument.tsx`
- `src/consumer/CheckupSheetStudio.tsx`

### 1.2 具体要求
1. **确认屏幕与打印字号层级清晰易读**：
   - 页眉品牌名：`18px`，副标：`12px`；右上角标题与日期：`12px`
   - 主标题 `H1`：`26px`，导语：`13.5px`（行高 `1.65`）
   - 受检人信息栏（称呼 / 性别 / 年龄 / 日期）：标签 `12px`，内容 `13.5px`
   - 分节标题（`01` / `02` / `03`）：编号 `12px`，标题 `16px`
   - 第 01 节筛查清单：癌种名 `14px`、筛查项目 `13px`、适用人群/频率 `12px`，勾选框 `18×18px`
   - 第 02 节生活方式与第 03 节医生 3 问：`13px`（行高 `1.65–1.7`），圆点统一为 `#14191F` 单色
   - 底部重要说明：标题 `12.5px`，正文 `11.5px`；页脚 `11px`
   - 第 2 页专业位点附录：标题 `16px`，说明 `12px`，表头 `11px`，表格单元格 `11.5px`
2. **避免顶部渐进模糊裁切**：
   - 确认 `CheckupSheetStudio.tsx` 顶部留白（`pt-28`）在 1440×900 与 390×844 下不会让「就医沟通单」「A4 预览」进入顶部渐进模糊区。
3. **验证 A4 打印分页（关键）**：
   - 字号放大后，检查空清单与加入 4–6 个常见癌种时，默认状态是否仍能稳定控制在 **1 页 A4** 内不溢出到空白第 2 页；
   - 勾选「附带专业位点明细附录」后，检查附录是否干净换页并在 **第 2 页 A4** 完整呈现；
   - 如加入 5–6 项时出现轻微溢出，微调 `@media print` 下的块间距（`mt-*` / `py-*`），**不要缩回过小字号**。

---

## 2. 任务二：与科研版完全一致的多语言切换与全链路本地化

### 2.1 顶部 Dock 语言选择器核对（`src/consumer/ConsumerDock.tsx`）
- 与 `src/components/LiquidGlassDock.tsx` 保持完全一致的结构和交互：
  - 主胶囊 3 分段 + 右侧圆形 `Search`（`⌘K`）按钮 + 最右侧圆形 `Globe` `Menu`（Glisse 液态玻璃下拉菜单，支持 `LOCALE_LIST` 全部 10 种语言：`zh`、`zh-TW`、`en`、`ja`、`ko`、`es`、`fr`、`de`、`ru`、`pt`）。
  - 选中项右侧显示 `Check` 图标（单色 `#111113`）。
  - 切换语言时 `useLayoutEffect` 重新测量 `.lg-tab-text` 宽度并更新 `--lg-tab-width`，确保英语、德语、俄语等较长文案不换行、不裁切、滑块对齐准确。
  - 可选：将用户选择的语言持久化到 `localStorage`（如 `oncolocus_public_lang`），刷新后保持当前语言。

### 2.2 补齐目前仍为纯中文的数据与组件（重点）
目前切到 `en` / `ja` / `ko` / 欧洲语言后，导航和标题已切换，但以下模块仍输出中文，需要一并本地化（`zh` / `zh-TW` / `en`，其余 7 种语言优先复用 `en` 专业筛查文案 + 本地化界面与癌种名）：

1. **`src/consumer/cancerScreeningMeta.ts`**：
   - 为 25 个癌种的 `oneLiner`、`screeningAction.exam`、`screeningAction.audience` 提供英文版（`en`）与繁体版（或 `getLocalizedScreeningMeta(cancerId, lang)` 辅助函数）。
   - 为 `LIFESTYLE_TRIGGERS` 8 项的 `label` 与 `advice` 提供英文版（`getLocalizedLifestyleAdvice(triggers, lang)`），确保切换到英文后，**工作台展开面板**和**就医沟通单第 01 / 02 节**不再中英混杂。
2. **`src/consumer/laymanFormatter.ts`**：
   - 为 `RISK_TONE_META` 的 `shortLabel` / `label` 与 `GLOSSARY` 提供按 `lang` 返回的辅助函数（如 `getRiskToneLabel(level, lang)`），确保结果页和附录「提示」列随语言切换。
3. **`src/consumer/ConsumerUI.tsx`**：
   - `SexBadge`、`AddSheetButton`、`RiskPill`、`GlossaryTip` 接收 `lang`（或本地化文案），避免英文模式下仍显示「仅限女性」「已加入」「重点关注」。
4. **`src/consumer/ConsumerResultView.tsx`**：
   - 补齐 `RiskScale`（「低于平均 / 平均 / 高于平均」）、`MatchGroupCard`、`PlainCancerCard`、底部汇总条的多语言文案，使用 `getLocalizedCancerName(cancer, lang)`。
5. **`src/consumer/consumerI18n.ts`**：
   - 补齐 10 种语言在导航、主标题、按钮、筛查工作台、图鉴、就医沟通单上的常用文案，确保切到 `ja` / `ko` / `es` / `fr` / `de` / `ru` / `pt` 时核心 UI 自然切换、无键名泄露或布局撑爆。
6. **同义词与英文检索（`src/consumer/laymanSynonyms.ts`）**：
   - 补充常见英文口语/体检词映射（如 `smoking`、`gastroscopy`、`colonoscopy`、`mammogram`、`psa`、`hpv`、`ultrasound`、`ldct`），保证英文模式下点击首页快捷词（`Smoking`、`Gastroscopy`、`Breast Cancer`、`Colonoscopy`）都能准确命中对应癌种，而不是跳到「未找到」。

---

## 3. 验证清单（Antigravity 执行后逐项验收）

1. **双构建通过**：
   ```bash
   npm run build:public && npm run build
   ```
   TypeScript 0 报错，产物 `dist-public/` 与 `dist/` 均正常生成。
2. **真机 / Playwright 验收（桌面 1440×900 + 移动 390×844）**：
   - 顶部 Dock：`报告解读 / 早筛图鉴 / 就医清单` + `Search` + `Globe` 均不换行、不溢出；
   - 切换 `简体中文 → English → 日本語 → Deutsch`：
     - 首页快捷词点击均可命中癌种；
     - 工作台列表、展开详情、早筛图鉴、癌种详情页、就医沟通单均无中英混杂；
     - 沟通单 A4 预览字号清晰，标题不被顶部渐进模糊遮挡；
   - 打印 PDF 验收（Playwright `page.pdf` 或打印预览）：
     - 默认沟通单（空 & 加入 4–5 项）为 **1 页 A4**；
     - 勾选专业位点附录后为 **2 页 A4**；
   - Console **0 错误**，Network **0 外部请求**。
3. **保护文件检查**：
   - `git status --short` 确认未改动任何受保护文件、`src/data/*.json` 及科研版代码。
