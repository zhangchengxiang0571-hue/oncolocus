# OncoLocus 大众科普与个人早筛网页端开发计划（供 DeepSeek Harness / dsh 执行）

> **目标项目根目录**：`/Users/zhangchengxiang/Claude-backup-restore-subscription-20261101-013743/Antigravity`  
> **核心目标**：在**完全复用现有 OncoLocus 底座**（`Vite + React 19 + TypeScript + Tailwind CSS v4 + motion + glisse + xlsx`、纯白极简设计语言、25 癌种 / 327 位点本地知识库）的前提下，新增一套面向**零生物学基础普通人**的纯前端离线网页版（Public Edition），帮助普通用户看懂基因检测报告、做 30 秒个人早筛自查、按人体部位查肿瘤科普，并一键导出 1–2 页 A4「体检与就医沟通单」。  
> **红线约束**：
> 1. **100% 纯离线**：零外部 CDN 字体/图片/图标/API，所有用户数据仅在本地浏览器内存中解析，绝不发起任何网络上传请求。
> 2. **保护文件零改动**：严禁修改根目录保护文件（`siri-ai-v4.conf`、`siri-ai-v5.conf`、`女性.txt`、`男性.txt`）、`raw_data/`、`src/data/knowledge_zh.json`、`src/data/knowledge_en.json`、`src/data/gwas_catalog_verified.json`。
> 3. **科研版零回归**：现有科研版（`App.tsx`、`npm run build`、Electron 桌面端）必须保持 100% 兼容与可用，大众版以独立入口与独立目录隔离开发。
> 4. **医疗合规与防焦虑**：所有风险提示必须明确“基因只占一部分，风险升高 ≠ 一定会患病，不可替代临床诊断”，且每条风险提示必须紧跟可执行早筛检查或生活方式建议。

---

## 1. 架构与构建隔离方案（同仓双构建）

- **共享底层（直接复用，不破坏既有签名）**：
  - `src/data/knowledge_zh.json`、`src/data/knowledge_en.json`、`src/data/gwas_catalog_verified.json`
  - `src/types/knowledge.ts`
  - `src/utils/excel.ts`、`src/utils/search.ts`、`src/utils/locusMetrics.ts`
  - `src/ui/`、`src/lib/motion.ts`、`src/index.css`（纯白极简风 + `@media print` A4 打印隔离）
- **新增大众版目录**：`src/consumer/`（所有大众版专用数据映射、解析器、页面组件统一放于此目录）
- **构建入口切换**：
  - 在 `package.json` 新增脚本：
    - `"dev:public": "VITE_APP_EDITION=public vite"`
    - `"build:public": "tsc -b && VITE_APP_EDITION=public vite build --outDir dist-public"`
    - `"preview:public": "vite preview --outDir dist-public"`
  - 在 `src/main.tsx` 根据 `import.meta.env.VITE_APP_EDITION === 'public'` 条件挂载 `ConsumerApp`（动态导入或静态分流均可，确保科研版 `npm run build` 产物体积不受明显影响；优先使用 `React.lazy` 或条件入口）。
  - 同时支持在开发时通过 URL 参数 `?edition=public` 快速预览大众版（仅当未强制锁定时）。

---

## 2. 分阶段执行任务清单

### Phase 1：人话翻译层、同义词检索与消费级数据解析
在 `src/consumer/` 下建立纯数据与逻辑层（无 UI 耦合）：

1. **`src/consumer/cancerScreeningMeta.ts`**
   - 为 `knowledge_zh.json` 中的全部 **25 个癌种**补充轻量结构化元数据（不复制长文本）：
     - `bodySystem`：归类到 6 大通俗部位/人群分组：`respiratory_head`（呼吸与头颈）、`digestive`（消化系统）、`blood_immune`（血液与免疫）、`skin`（皮肤）、`female_only`（女性专属）、`male_only`（男性专属）。
     - `oneLiner`：一句话大白话说明该癌种是什么。
     - `screeningAction`：核心早筛检查名称 + 建议筛查人群/年龄（例如肺癌 → 低剂量螺旋 CT、结直肠癌 → 粪便隐血与结肠镜、宫颈癌 → HPV + TCT、前列腺癌 → 血清 PSA 检测）。
     - `lifestyleTriggers`：关联的生活习惯标签数组（`smoking` / `alcohol` / `diet_salt_oil` / `sun_uv` / `family_history` / `hpv_virus` / `hbv_liver` / `general_checkup`），用于 30 秒自查向导匹配。
2. **`src/consumer/laymanSynonyms.ts`**
   - 建立口语词 / 常见症状 / 体检项目到 25 癌种 ID 的映射表（如“抽烟、肺结节、咳嗽、CT”→`lung_cancer`，“大肠癌、肠镜、便血”→`colorectal_cancer`，“幽门螺杆菌、胃镜、烧心”→`gastric_cancer`，“黑痣、防晒”→`melanoma`，“白血病、淋巴结肿大”→`cll` / `lymphoma` 等）。
   - 提供 `searchLayman(kb, query)`：优先识别 rsID/多 rsID（复用 `search.ts`），其次命中口语同义词与癌种名，最后兜底基因名。
3. **`src/consumer/laymanFormatter.ts`**
   - **风险倍比人话化**：将 `OR` 转换为易懂表达（如 `OR >= 1.5` → “在人群研究中相对风险明显高于平均水平（约 X.XX 倍）”；`1.05 < OR < 1.5` → “略高于平均水平（约 X.XX 倍），属于常见微弱遗传差异”；`OR < 0.95` → “略低于平均水平，提示一定保护倾向”）。
   - **术语解释字典（`LAYMAN_GLOSSARY`）**：为 `rsID`、基因型、全基因组关联分析（GWAS）、假阳性/假阴性、参考基因型提供 1–2 句无门槛解释，供前端 `Tooltip` / 点击气泡复用。
4. **`src/consumer/consumerParser.ts`**
   - 复用 `parseUploadedWorkbook`、`parsePastedLociText`、`matchImportedLoci`（来自 `src/utils/excel.ts`）。
   - 新增支持消费级基因检测原始文本文件（`.txt` / `.tsv`，如 23andMe / 微基因 / 魔方 4 列格式：`# rsid  chromosome  position  genotype`，自动跳过 `#` 注释行并过滤仅命中本地 327 位点的行，避免大文件卡顿）。

### Phase 2：核心页面「看懂报告」与「30 秒早筛自查」
沿用纯白极简美学（`#FFFFFF` 主底、`#F7F7F8` 浅灰卡片、`rgba(0,0,0,0.08)` 细边框），风险配色改用更温和的**琥珀色 `#D97706`（重点关注/建议筛查）**、**青绿色 `#059669`（常规/保护性）**、**中性灰 `#6B7280`（未标注）**，避免刺眼大红引发焦虑。

1. **`src/consumer/ConsumerDock.tsx`**
   - 复用底部居中 `LiquidGlassDock` 风格（兼容桌面与移动端），仅保留 **3 个大白话入口**：
     - `看懂报告`（首页检索 + 粘贴/上传 + 30 秒自查）
     - `早筛图鉴`（按部位/性别查 25 种肿瘤科普）
     - `就医清单`（带勾选计数徽标，进入个人早筛与就医沟通单）
2. **`src/consumer/ConsumerHomeStage.tsx`**
   - **顶部隐私信任条**：简洁胶囊提示「100% 本地浏览器离线处理 · 基因数据绝不上传服务器」。
   - **三合一零门槛输入区**：
     - 统一大输入框：支持直接搜口语词（如“胃镜”“抽烟”“乳腺癌”）、粘贴报告中的位点行（如 `rs4488809 CC ↑`），并提供常见快捷示例标签一键体验。
     - 拖拽/点击上传区：支持 `.xlsx / .xls / .csv / .txt / .tsv`，并附带「试试示例报告」按钮，让没有文件的用户也能立即体验完整解读流程。
   - **「没有报告也能用」30 秒早筛自查卡片**：
     - 3 步轻选择：① 性别（男 / 女）→ ② 年龄段（<35 / 35–49 / 50+）→ ③ 关注的生活习惯或情况（可多选：吸烟或二手烟、饮酒、肿瘤家族史、高盐/腌制饮食、常晒太阳/多痣、仅做常规体检规划）。
     - 提交后立即生成个性化推荐关注癌种与筛查建议，支持一键将推荐项目加入「就医清单」。
3. **`src/consumer/ConsumerResultView.tsx`**
   - 展示单/多位点查询、文件导入解析结果或口语检索结果：
     - **顶部防焦虑横幅**：明确“基因变异只是众多因素之一，风险升高 ≠ 一定会患病”。
     - **直观风险刻度条 + 人话解读卡**：按癌种分组展示，优先突出「重点关注（建议结合体检筛查）」与「可执行筛查动作」。
     - **专业详情默认折叠**：点击「展开专业数据（供医生/科研人员参考）」后才显示 rsID、基因名、参考基因型、OR/95% CI/P 值与 PMID 文献。
     - 支持一键将关注的癌种或全部匹配结果「加入我的就医沟通单」。

### Phase 3：部位图鉴与「体检/就医沟通单」
1. **`src/consumer/BodyAtlasView.tsx`**
   - 顶部提供「全部 / 仅看男性适用 / 仅看女性适用」性别切换（自动过滤 `applicableSex`）+ 6 大人体部位分组筛选。
   - 卡片清晰呈现：癌种名称 + 一句话看懂 + 核心筛查手段标签 + 「加入就医清单」按钮。
2. **`src/consumer/LaymanCancerDetail.tsx`**
   - 将 `knowledge_zh.json` 的癌种内容重组为普通人最易读的 **4 张卡片**：
     1. **一句话看懂它**（`oneLiner` + `overview`）
     2. **遗传占多少，习惯占多少**（将 `etiology` 清晰拆分为先天遗传 vs. 后天环境/习惯）
     3. **身体出现哪些信号要就医**（`symptoms` 结构化分条）
     4. **体检应该做什么检查 & 日常怎么防**（置顶 `screeningAction` 金标准检查 + `diagnosis` + `prevention`）
   - 底部折叠区：「查看科学依据、局限性与参考文献（供医生参考）」。
3. **`src/consumer/CheckupSheetStudio.tsx` & `CheckupPrintDocument.tsx`**
   - 复用 `@media print` A4 打印隔离机制，默认生成 **1–2 页紧凑、温暖、可直接带去体检中心或门诊的 A4「个人早筛与就医沟通单」**：
     - **受检人简表**（可选填：称呼、性别、年龄、日期，不强制）
     - **重点关注癌种与建议筛查清单**（带可勾选方框 `□`，方便纸面打勾）
     - **合并去重的生活方式改善要点**
     - **带去门诊可向医生提问的 3 个参考问题**
     - **醒目免责声明**（非临床诊断，具体筛查方案请遵医嘱）
     - **可选开关**：「附带专业基因位点明细附录（供医生参考）」（默认关闭，开启后追加精简位点表）。
   - 提供「一键打印 / 保存 PDF」按钮。

### Phase 4：移动端优先适配与全链路回归验证
1. **移动端响应式优化**（考虑普通用户大概率在手机浏览器/微信内打开）：
   - 全页面确保在 `375px` 宽度下零横向滚动条、触控按钮高度 `>= 40px`、底部 Dock 在窄屏下文字不折行不截断。
   - 30 秒自查向导与 A4 沟通单预览在移动端自动切换为单列阅读视图，打印时依然输出标准 A4 纸面布局。
2. **双构建与浏览器真机验收**：
   - 运行 `npm run build`（验证原科研版零报错、零破坏）。
   - 运行 `npm run build:public`（验证大众版独立打包通过、零 TypeScript / Vite 报错）。
   - 启动 `npm run preview:public`，在真实浏览器（桌面端 `1440×900` + 移动端 `390×844`）中逐项验证：
     1. 首页隐私提示可见、Console 零报错、无任何外部网络请求；
     2. 输入口语词（如“抽烟”“胃镜”“大肠癌”）、粘贴位点（`rs4488809 CC ↑`）、点击「试试示例报告」、上传 `.txt` 模拟消费级数据均能正确解析并输出人话解读；
     3. 30 秒自查选择「男性 / 50+ / 吸烟」时，不会出现卵巢癌/宫颈癌等女性专属癌种，且能一键加入就医清单；
     4. 部位图鉴按性别与部位筛选正常，单癌种 4 张人话卡片排版清晰，专业数据默认折叠且可展开；
     5. 就医沟通单支持增删项目、切换“附带专业位点附录”开关，且 `@media print` 打印预览完整清晰、无 UI 悬浮栏残留；
     6. 确认所有根目录保护文件与 `src/data/*.json` 零改动。

---

## 3. 交付标准

- 完成 Phase 1–4 全部代码实现并通过上述浏览器真机验证；
- `npm run build`（科研版）与 `npm run build:public`（大众版）均零报错通过；
- 输出一份简明交付摘要，列出新增文件、实测结果与移动端/桌面端验证情况。
