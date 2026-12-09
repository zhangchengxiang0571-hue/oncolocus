# OncoLocus 双版本多语言翻译规范与整改清单（I18N Rules）

> 目标执行者：WorkBuddy  
> 项目路径：`/Users/zhangchengxiang/Claude-backup-restore-subscription-20261101-013743/Antigravity`  
> 适用范围：科研版（`src/components/*`、`src/i18n/*`、`src/ui/*`）与大众科普版（`src/consumer/*`）全部 10 种语言

---

## 0. 核心铁律（必须 100% 遵守）

1. **禁止 `Partial` 静默回退英文**：支持列表 `LOCALE_LIST` 中的全部 10 种语言（`zh`、`zh-TW`、`en`、`ja`、`ko`、`es`、`fr`、`de`、`ru`、`pt`）必须在所有 UI 字典中**全键完整覆盖**（使用 `Record<LocaleCode, ...>` 强类型约束，由 TypeScript 编译期拦截缺键）。
2. **禁止在组件里写 `isZh ? ... : ...` 二元偷懒**：视图组件（`.tsx`）中不得直接写中英文三元表达式或硬编码中文/英文文案；所有可见文本、占位符、按钮、眉标（`Eyebrow`）、提示、空状态、错误信息、A4 打印文案一律从字典函数读取。
3. **术语统一、符合母语习惯**：
   - 医学与体检术语要地道自然（例如 `zh-TW` 用「大腸鏡 / 胃鏡 / 乳癌 / 健檢 / 醫師 / 列印」，`zh` 用「肠镜 / 胃镜 / 乳腺癌 / 体检 / 医生 / 打印」，`ja` 用「大腸内視鏡 / 胃内視鏡 / 乳がん / 検診 / 医師」，`ko` 用「대장내시경 / 위내시경 / 유방암 / 검진 / 의사」）。
   - 严禁机器直译腔、严禁出现未翻译的中文或英文残留。
   - 界面短标签（导航栏、按钮、筛选 Chip、表头）需控制长度，确保德语/俄语/法语/西班牙语/葡萄牙语下不换行、不溢出、不撑爆液态玻璃 Dock。
4. **受保护文件绝对零改动**：
   - 不得修改 `src/data/knowledge_zh.json`、`src/data/knowledge_en.json`、`src/data/gwas_catalog_verified.json` 及根目录 `.conf` / `.txt` / `raw_data/`。
   - 知识库长文本（`cancer.overview`、`etiology`、`symptoms`、`diagnosis`、`prevention`、`scientific_basis`、`references`）继续按 `zh` / `zh-TW` 读取 `knowledge_zh.json`、其余 8 种语言读取 `knowledge_en.json`，这是预期行为；**除此之外的所有界面、筛查建议、生活方式建议、风险等级、术语解释、A4 沟通单与报告模板必须 100% 跟随当前语言**。
5. **100% 纯离线**：不得引入任何在线翻译 API、外部 CDN 或网络请求。

---

## 1. 逐文件排查与必改清单

### 1.1 大众版核心字典补全
1. **`src/consumer/consumerI18n.ts`**
   - 将 `LOCALE_OVERRIDES` 升级为完整的 `Record<LocaleCode, ConsumerUI>`（补齐 `ja`、`ko`、`es`、`fr`、`de`、`ru`、`pt` 的全部字段，以及 `zh-TW` 中仍沿用简体字的任何字段）。
   - 将 `BODY_SYSTEM_*`（6 大身体部位分组）与 `TRIGGER_SHORT_*`（8 项生活习惯短标签）升级为 `Record<LocaleCode, Record<...>>`，覆盖全部 10 种语言。
   - 为 `ConsumerHomeStage.tsx` 中原本硬编码的动态文案补充格式化函数（如 `reasonTrigger(label)`、`reasonAge(age)`、`reasonDefault`、`headlineReportFound(n)`、`headlineReportNone`、`headlineFocus(label, n)`、`headlineFiltered(n)`、`headlineDefault(n)`、`sublineReport`、`sublineFocus`、`sublineFiltered`、`sublineDefault`、`errNoLociFound`、`atlasCoverageLabel`）。

2. **`src/consumer/cancerScreeningMeta.ts`**
   - 为 25 个癌种的 `oneLiner`、`screeningAction.exam`、`screeningAction.audience` 与 8 项 `LIFESTYLE_TRIGGERS`（`label`、`advice`）提供按 `LocaleCode` 返回的完整多语言数据（或拆分为独立本地化文件 `src/consumer/screeningMetaI18n.ts` 按 `LocaleCode` 映射，确保全部 10 种语言均有自然翻译，彻底消除切换非中文语言后工作台展开面板与 A4 沟通单第 01/02 节中英混杂）。

3. **`src/consumer/laymanFormatter.ts`**
   - 将 `RISK_TONE_META`（`label`、`shortLabel`）、`describeOddsRatio` 与 `LAYMAN_GLOSSARY`（术语词条与大白话解释）扩展为完整 `Record<LocaleCode, ...>`，覆盖全部 10 种语言。

4. **`src/consumer/laymanSynonyms.ts`**
   - 确保 10 种语言下的首页快捷词（`ui.quickTerms`）点击后都能在 `searchLayman` 中准确命中对应癌种，而不是跳到「未找到」。

### 1.2 清理组件内残留的硬编码与 `isZh` 二元判断
5. **`src/consumer/ConsumerHomeStage.tsx`**
   - 移除第 257–325 行及组件内所有 `isZh ? ... : ...` 和硬编码中文，全部改为调用 `getConsumerUI(lang)`。
   - 修复 `audienceStartAge` 的正则，使其兼容中英文及多语言年龄提取（直接基于 `cancerScreeningMeta.ts` 的基准年龄字段或数字提取，避免换语言后年龄筛选失效）。
   - 将 `<Eyebrow>` 中的文案纳入多语言字典。

6. **`src/consumer/BodyAtlasView.tsx`**
   - 移除第 84 行 `lang === 'zh' || lang === 'zh-TW' ? '覆盖癌种' : 'Cancers'` 等硬编码；统一走 `consumerI18n.ts`（含 `<Eyebrow>`）。

7. **`src/consumer/ConsumerApp.tsx`**
   - 移除第 161 行硬编码错误提示，改走 `consumerI18n.ts`。
   - 将当前所选 `lang` 持久化到 `localStorage`（如 `oncolocus_public_lang`），刷新页面保持用户语言选择。

8. **`src/consumer/consumerParser.ts` & `src/consumer/selfCheck.ts`**
   - 移除默认 sheet 名（`'粘贴的位点'`）、示例文件名（`'示例基因检测报告.txt'`）、自查摘要性别/年龄段硬编码中文，改由调用方传入本地化文案或接受 `lang`。

9. **`src/consumer/CheckupSheetStudio.tsx` & `src/consumer/CheckupPrintDocument.tsx` & `src/consumer/LaymanCancerDetail.tsx`**
   - 核查所有 `<Eyebrow>`、`aria-label`、按钮文案、空状态、表头、页脚与第 01/02/03 节内容，确保 10 种语言下零中英混杂。

### 1.3 科研版多语言查漏补缺
10. **`src/i18n/localeDicts.ts` & `src/i18n/ui.ts`**
    - 检查科研版全部 10 种语言是否对 `UIStrings` 的每个键都有准确翻译（特别是近期重构新增的字段与 `<Eyebrow>` 眉标文案）。
11. **`src/components/HeroSearchStage.tsx`**
    - 第 752 行 `placeholder="rs1805007&#10;rs78378222&#10;TP53 / 肺癌"` 改为从 `ui` 读取本地化 placeholder（例如英文用 `TP53 / Lung cancer`，日语用 `TP53 / 肺がん`）。
    - 检查第 612 / 912 / 995 行 `<Eyebrow>` 是否全部走 `ui`。
12. **`src/components/CatalogView.tsx` & `src/components/A4ProofingStudio.tsx`**
    - 检查新增 `<Eyebrow>`（`ATLAS` / `STUDIO` 等）及所有按钮/标签是否全部走 `ui`。
13. **`src/ui/GenomicHelixArt.tsx`**
    - 移除第 107 / 114 / 116 行的 `isZh ? ... : ...` 二元判断，改为接收本地化文案 Props。

---

## 2. 自动化验收标准（全部通过方可交付）

1. **强类型与双构建通过**：
   ```bash
   npm run build && npm run build:public
   ```
   TypeScript 0 报错，`dist/` 与 `dist-public/` 均成功产出。
2. **硬编码中文零残留扫描**：
   运行脚本扫描 `src/components/*.tsx`、`src/consumer/*.tsx`、`src/ui/*.tsx`（排除注释与正则/搜索关键词白名单），确认**0 处面向用户的硬编码中文或 `isZh ?` 二元判断**。
3. **10 语言字典完整性校验**：
   通过 `Record<LocaleCode, ...>` 静态类型检查确认 10 种语言在科研版与大众版所有字典中 100% 无缺键、无英文残留。
4. **真机 / Playwright 抽检（至少覆盖 `zh`、`zh-TW`、`en`、`ja`、`ko`、`de`、`ru`）**：
   - 顶部 Dock 切换语言后自动重算宽度，无换行、无裁切；
   - 点击首页快捷词均可命中结果，不跳「未找到」；
   - 工作台列表、展开面板、早筛图鉴、癌种详情、A4 就医沟通单与科研版 A4 报告均无中英混杂；
   - 桌面端（1440×900）与移动端（390×844）零横向滚动，Console 0 报错，Network 0 外部请求。
5. **保护文件零改动**：
   `git status --short` 确认未改动任何受保护文件与 `src/data/*.json`。
