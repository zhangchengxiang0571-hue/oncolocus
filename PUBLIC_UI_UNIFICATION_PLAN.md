# OncoLocus 大众版 UI / 交互统一重构方案（对齐科研版工作台架构）

> **执行对象**：WorkBuddy  
> **工作目录**：`/Users/zhangchengxiang/Claude-backup-restore-subscription-20261101-013743/Antigravity`  
> **目标**：让大众版（`src/consumer/`，`npm run build:public`）在**整体布局结构、视觉风格、基础 UI 交互、按钮位置与动效节奏**上与科研版（`src/App.tsx` + `src/components/*`）高度一致，同时保持**面向普通人的零术语表达、极简黑白灰配色与少小字原则**。

---

## 1. 红线约束（严禁触碰）

1. **纯离线运行**：禁止引入任何外部 CDN、字体、统计脚本或远端 API 请求。
2. **保护文件零改动**：严禁修改 `siri-ai-v4.conf`、`siri-ai-v5.conf`、`女性.txt`、`男性.txt`、`raw_data/`、`src/data/knowledge_zh.json`、`src/data/knowledge_en.json`、`src/data/gwas_catalog_verified.json`。
3. **科研版零回归**：严禁破坏 `src/App.tsx`、`src/components/*`、`npm run build` 及 Electron 桌面端构建；所有改造严格限定在 `src/consumer/` 目录下（可只读复用 `glisse`、`src/lib/motion.ts`、`src/ui/*`、`src/index.css` 中的公共样式类）。
4. **色彩与文案克制**：
   - 全站严格采用纯白底（`#FFFFFF`）、极浅灰表面（`#FAFAFA` / `#F7F7F8`）、黑墨主色（`#0F1115` / `#111113`）、中性灰次色（`#52525B` / `#71717A`）与 `1px` 细线（`border-black/[0.09]`）。
   - 仅在「重点关注 / 风险升高」的细微指示点或关键数值上允许克制点缀（`#B45309` 或 `#C2362B`），禁止大面积彩色底块、彩色徽章或渐变光晕。
   - **彻底移除对普通人不可读的裸位点快捷词**（如 `rs4488809 CC ↑`），快捷示例词全部使用日常口语/体检词（如 `抽烟`、`胃镜`、`乳腺癌`、`肠镜`）。

---

## 2. 科研版 vs 大众版 架构对齐映射表

| 模块 | 科研版参考实现 | 大众版目标实现（`src/consumer/`） |
|---|---|---|
| **顶层壳层与顶部渐变模糊** | `src/App.tsx`（`mac-titlebar-drag`、`dock-aurora-halo`、`top-progressive-blur`、`LayoutGroup`、`AnimatePresence`） | `src/consumer/ConsumerApp.tsx`：复用完全一致的顶部 `top-progressive-blur`、`dock-aurora-halo` 与 `MotionConfig` / `LayoutGroup` 页面切换动效 |
| **主导航 Dock** | `src/components/LiquidGlassDock.tsx`（**顶部居中 `fixed top-8`**，Glisse `SegmentedControl` 3 项 + 右侧圆形玻璃 `Search` 按钮 + `+1` 浮动脉冲） | `src/consumer/ConsumerDock.tsx`：改为**顶部居中 Glisse 液态玻璃 Dock**，3 段为 `报告解读`、`早筛图鉴`、`就医清单 (N)`，右侧配 1 枚圆形玻璃搜索按钮（`⌘K`），取消底部导航栏 |
| **快捷命令面板 (`⌘K`)** | `src/components/CommandPalette.tsx` | `src/consumer/ConsumerCommandPalette.tsx`（新增）：复用简洁居中弹窗，支持搜口语词/癌种、快速跳转「上传报告」「示例报告」「早筛图鉴」「就医清单」「打印 PDF」 |
| **首页主工作台** | `src/components/HeroSearchStage.tsx`（紧凑单行 Header + 左 `340–360px` 控制栏 + 右可独立滚动内容画布） | `src/consumer/ConsumerHomeStage.tsx`：从“居中营销落地页”重构为**科研版同款双栏工作台**（桌面端 `lg:h-screen lg:overflow-hidden` 左右独立滚动，移动端自动单栏堆叠） |
| **早筛图鉴页** | `src/components/CatalogView.tsx`（零卡片纯白细线两栏网格 + 胶囊搜索框 + 黑色滑动性别切换条） | `src/consumer/BodyAtlasView.tsx`：重构为**零卡片细线两栏列表**，保留身体部位/性别筛选与一键「加入清单」 |
| **就医沟通单页** | `src/components/A4ProofingStudio.tsx`（`pt-24` 顶部留空，左配置侧栏 + 右 A4 预览画布，无多余返回顶栏） | `src/consumer/CheckupSheetStudio.tsx`：对齐顶距、控件圆角（`rounded-[7px]` / `rounded-[10px]`）与按钮层次 |
| **详情页 / 解读结果页** | `src/App.tsx` 的 Docked Top Bar（左上品牌 + 返回圆钮 + 吸顶搜索栏）+ `SearchResults.tsx` | `src/consumer/LaymanCancerDetail.tsx` & `ConsumerResultView.tsx`：对齐 `pt-24` 顶距、返回圆钮位置与细线排版 |

---

## 3. 分阶段执行计划

### Phase 1：顶部液态玻璃 Dock 与全局壳层对齐

1. **改造 `src/consumer/ConsumerDock.tsx`**
   - 参照 `src/components/LiquidGlassDock.tsx`，引入 `glisse` 的 `SegmentedControl` 和 `Button`，固定在 **`fixed top-8 left-1/2 z-50 -translate-x-1/2`**（不再放在底部 `bottom-4`）。
   - 三段标签保持通俗简短：`报告解读`（`home`）、`早筛图鉴`（`atlas`）、`就医清单 (N)`（`sheet`，数字带 `AnimatePresence` 滚动动效 + 加入项目时的 `+1` 浮动徽章脉冲 `pulseKey`）。
   - 复用 `ResizeObserver` 自动测量 `--lg-tab-width`，防止中文标签挤压。
   - 右侧保留 1 枚圆形玻璃搜索按钮（`Search` 图标，点击或按 `⌘K` 打开快捷搜索面板）；大众版仅中文，不放多语言地球按钮。
   - 移动端（`< 640px`）保持 `max-w-[calc(100vw-24px)]`，避免横向溢出。

2. **更新 `src/consumer/ConsumerApp.tsx`**
   - 参照 `src/App.tsx`，包一层 `MotionConfig reducedMotion="user"` → `ToastProvider` → `LayoutGroup`。
   - 添加与科研版一致的顶部视觉层：`mac-titlebar-drag`、`dock-aurora-halo`（`data-glisse-backdrop=""`）、4 层 `top-progressive-blur`（`tpb-1` ~ `tpb-4`）。
   - 维护 `dockPulseKey`（每次成功加入就医清单时自增，触发 Dock 的 `+1` 反馈）与 `paletteOpen`（监听 `⌘K` / `Ctrl+K`）。
   - 页面切换使用 `AnimatePresence mode="wait"` + `opacity / scale(0.992)`（`0.18s`, `EASINGS.smoothOut`），与科研版手感一致。

3. **新增 `src/consumer/ConsumerCommandPalette.tsx`**
   - 轻量居中模态框，样式对齐 `CommandPalette.tsx`（纯白卡片、细线分割、键盘上下选择与 `Esc` 关闭）。
   - 输入框支持搜癌种、体检项目、生活习惯（复用 `searchLayman`），空输入时展示常用快捷项：`抽烟`、`胃镜`、`乳腺癌`、`肠镜`、`加载示例报告`、`上传基因报告`、`打印就医清单`。

---

### Phase 2：首页重构为科研版同款双栏工作台（`ConsumerHomeStage.tsx`）

彻底抛弃营销页式居中大图排版，直接对齐 `src/components/HeroSearchStage.tsx` 的操作台布局：

1. **顶部紧凑单行 Header Bar（`max-w-[1380px] pt-24 pb-5 border-b border-black/[0.09]`）**
   - **左侧**：主标题 `看懂基因报告`（`font-serif-display text-[30px] sm:text-[38px] font-bold tracking-[-0.03em]`）+ 一句话副标题 `输入关心的问题或上传报告，离线获取通俗筛查建议。`
   - **右侧**：科研版同款单行 `<dl>` 元数据条，用竖线分隔：`25 种常见肿瘤` | `本地离线解析` | `数据不上传`（纯中性灰/黑墨，无彩色胶囊）。

2. **双栏主体网格（`lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]`，桌面端左右独立滚动）**

   - **左栏（Control Rail，对齐科研版 3 张功能卡片）**：
     1. **统一输入卡（`rounded-[10px] border border-black/[0.12] bg-white`）**
        - 顶部 2 段切换 Tab（对齐 `editor` / `file`）：`搜索 / 粘贴` | `上传报告`。
        - **「搜索 / 粘贴」Tab**：
          - 紧凑工具栏：`示例报告 | 清空`（左）+ `⌘K` 快捷键按钮（右）。
          - 文本输入框（高度 ~140px）：placeholder 写 `输入癌种、体检项目或生活习惯，例如：胃镜、抽烟、乳腺癌；也可直接粘贴报告内容`。
          - 下方 4 个纯日常快捷词按钮：`抽烟`、`胃镜`、`乳腺癌`、`肠镜`（点击直接检索，**严禁出现 `rs4488809 CC ↑` 等编号**）。
          - 底部全宽黑墨主按钮：`开始解读`（`bg-[#111113] h-[38px] rounded-[7px]` + `⌘↵`）。
        - **「上传报告」Tab**：
          - 复用科研版 `lc-drop` 四角标线拖拽区，支持 `.xlsx / .xls / .csv / .txt / .tsv`，底部显示紧凑格式标签与单行解析进度条。
     2. **30 秒早筛筛选卡（对齐科研版「信号筛选」卡，`rounded-[10px] border border-black/[0.09] bg-[#FAFAFA]/70 p-4`）**
        - 替代原本占满整屏的巨大自查表单，改造成左栏紧凑筛选器，**选择后右侧列表实时过滤更新**（无需跳转，操作逻辑与科研版完全一致）：
          - 标题 `按个人情况筛选` + 右上角 `重置` 按钮（有选中项时显示）。
          - **性别分段器**（3 列白底胶囊，`bg-[#111113] text-white` 选中态）：`全部` / `男性` / `女性`。
          - **年龄分段器**（3 列）：`35 岁以下` / `35–49 岁` / `50 岁以上`。
          - **生活习惯标签**（紧凑圆角按钮，可多选）：复用 `SELF_CHECK_TRIGGERS`（如 `抽烟`、`喝酒`、`家族史`、`胃部不适` 等）。
     3. **就医沟通单队列卡（对齐科研版「报告队列」卡，`rounded-[10px] border border-black/[0.09] bg-white p-4`）**
        - 顶部：`就医沟通单` + 右侧 `N 项`。
        - 按钮 1（白底细框 `h-[36px] rounded-[7px]`）：`+ 全部加入当前列表`（仅当右侧有未加入项时显示）。
        - 按钮 2（黑墨实心 `h-[36px] rounded-[7px] bg-[#111113]`）：`打开就医沟通单 (N)`（有项目时显示）。

   - **右栏（Canvas，对齐科研版右侧主画布）**：
     1. **顶部细线横向分类条（对齐科研版 25 癌种横向 Tab 条）**：
        - `border-b border-black/[0.09]` + 左右滚动箭头（`ChevronLeft` / `ChevronRight`）+ `motion.div layoutId` 2px 黑墨下划线。
        - 选项为：`全部` + `BODY_SYSTEMS`（消化、呼吸、乳腺与妇科、泌尿与男性、血液与免疫、头颈与皮肤等）。
        - 当用户上传了报告或粘贴了位点时，顶部展示一条简洁的报告状态条（文件名/位点来源 + `切换回全部浏览` 按钮）。
     2. **统一概览卡（对齐科研版 Signal Overview Card，`rounded-[10px] border border-black/[0.09] bg-white px-5 py-4`）**：
        - **左侧**：当前视图的一句话核心结论（例如上传报告后显示：`发现 N 项重点关注方向`，副行显示`风险升高不等于一定会患病，建议结合常规体检`；未上传报告时显示当前筛选条件下的核心体检建议）。
        - **右侧**：科研版同款 3 列 KPI 数字条（`font-mono text-[22px] tabular-nums`）：
          - 报告模式：`匹配癌种` / `重点关注` / `已入清单`
          - 浏览/自查模式：`当前筛出` / `核心筛查` / `已入清单`
     3. **高可读性细线列表 + 点击展开手风琴（对齐科研版 6 列表格的视觉与交互）**：
        - 顶部工具栏：列表标题 + 条数统计 + 右侧即时过滤搜索框（`搜癌种或检查项目…`）+ `打印` 按钮。
        - 列表行（`border-b border-black/[0.07] hover:bg-[#F7F7F8]`，点击整行展开/收起详情）：
          - **列 1（序号）**：`01`、`02` 等宽浅灰数字。
          - **列 2（癌种与一句话）**：癌种名（`15px font-semibold`）+ 性别标签（如女性专属）+ 1 句大白话说明。
          - **列 3（核心筛查项目）**：金标准体检项目（如 `低剂量螺旋 CT`、`胃镜`）+ 简短适用人群提示。
          - **列 4（关注度 / 风险提示）**：报告模式下显示风险点 + `重点关注` / `常规` / `保护倾向` + 极简风险刻度条；自查模式下显示匹配原因（如 `与「抽烟」相关`）。
          - **列 5（右侧操作，与科研版完全同位）**：固定宽度 `min-w-[72px] rounded-[6px]` 的 `加入清单` / `已加入` 切换按钮 + 旋转 90° 的 `ChevronRight` 展开箭头。
        - **行内展开面板（`bg-[#F7F7F8]`，平滑高度动画）**：
          - 左侧 2–3 列结构化信息：`建议筛查与频率`、`遗传与习惯要点`、`需要留意的身体信号`。
          - 右侧（竖线分隔）：一句话提醒 + 操作按钮组（`查看完整科普`、`加入/移出沟通单`，报告模式下额外提供可折叠的 `展开专业位点表` 供医生查看 OR / 95% CI / P 值 / 文献）。
     4. **底部状态脚注（对齐科研版 Footer）**：
        - 左侧极简图例 + 一句话免责声明：`仅供健康科普与就医沟通，不替代临床诊断`；右侧：`纯离线本地运行`。

---

### Phase 3：早筛图鉴页、详情页与就医沟通单对齐

1. **改造 `src/consumer/BodyAtlasView.tsx`（对齐 `CatalogView.tsx`）**
   - 顶距改为 `pt-24`（配合顶部 Liquid Glass Dock），移除顶部重复的返回按钮与品牌顶栏（由顶部 Dock 统一导航）。
   - Header 采用 `border-b border-black/[0.08] pb-6` 单行标题 + 右侧统计数（`25 种肿瘤`），下方左侧为圆角搜索框（`rounded-full bg-[#F7F7F8]`），右侧为黑色滑动胶囊性别切换（`layoutId="consumer-atlas-sex-pill"`，`bg-[#111113] text-white`）。
   - 部位筛选改为单行紧凑标签条，下方**取消阴影大卡片**，改用科研版同款**纯白细线两栏网格**（`grid sm:grid-cols-2`，`border-b border-black/[0.08]`，左列带 `sm:border-r`）：
     - 每行左侧：癌种名 + 1 句解释 + 核心筛查项目（小灰字）。
     - 每行右侧：`加入清单` 切换按钮 + `ArrowRight` 跳转完整科普页。

2. **调整 `src/consumer/LaymanCancerDetail.tsx` 与 `ConsumerResultView.tsx`**
   - 详情页顶部采用科研版同款 Docked Top Bar（`pt-24`，左上圆角返回按钮 `h-10 w-10 rounded-full` + 标题，不重复放品牌和隐私大胶囊）。
   - 保持 4 段核心内容（认识它 / 遗传与环境 / 留意信号 / 体检与预防）及折叠「科学依据」，卡片边框与圆角统一为 `rounded-[10px] border-black/[0.09]`，去除冗余阴影。
   - 当首页工作台已承接所有报告解析、粘贴与搜索结果后，`ConsumerResultView.tsx` 可保留作为深层搜索结果或未命中兜底视图，确保按钮位置与顶距（`pt-24`）同样一致。

3. **调整 `src/consumer/CheckupSheetStudio.tsx`（对齐 `A4ProofingStudio.tsx`）**
   - 顶距改为 `pt-24`，移除页面顶部多余的「返回 + 品牌 + 隐私胶囊」顶栏，让顶部 Liquid Glass Dock 成为唯一全局导航。
   - 左侧配置栏宽度与圆角对齐科研版（`lg:grid-cols-[340px_minmax(0,1fr)]`，`rounded-[10px] border-black/[0.09]`），输入框与按钮圆角统一为 `rounded-[7px]`，打印按钮使用黑墨实心样式（`bg-[#111113] text-white`）。
   - 确保 A4 打印样式（`@media print`）下顶部 Dock 和左侧栏均带 `no-print`，默认输出 1 页 A4，勾选附录后输出 2 页 A4。

4. **清理 `src/consumer/ConsumerSelfCheckCard.tsx` 与 `ConsumerUI.tsx`**
   - 若自查能力已完整内嵌进首页左栏筛选卡，可移除首页底部重复的独立自查大区块，避免同一页面出现两套入口。
   - `ConsumerUI.tsx` 中统一按钮尺寸、圆角（`rounded-[6px]` / `rounded-[7px]`）与极简黑白灰 token，移除不再使用的旧样式。

---

## 4. 验收清单（WorkBuddy 完成后必跑）

1. **构建验证**：
   ```bash
   export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
   npm run build:public && npm run build
   ```
   确保 TypeScript 0 报错，`dist-public/` 与 `dist/` 均正常产出。
2. **核心交互回归（桌面 1440×900 & 移动 390×844）**：
   - 顶部 Glisse 液态玻璃 Dock 居中显示，3 段切换流畅，加入项目时出现 `+1` 脉冲动画；点击右侧放大镜或按 `⌘K` 正常打开快捷命令面板。
   - 首页呈现左控栏 + 右画布双栏工作台，无营销落地页残留，无 `rs4488809 CC ↑` 等专业编号快捷词。
   - 左栏切换「搜索 / 粘贴」与「上传报告」Tab 正常；点击日常快捷词（`抽烟` / `胃镜` / `乳腺癌` / `肠镜`）、点击「示例报告」、上传 `.xlsx`/`.txt` 报告均能在右栏即时呈现结果。
   - 左栏按性别 / 年龄 / 生活习惯筛选时，右侧列表实时过滤，KPI 数字同步更新；点击列表行可平滑展开/收起结构化科普与专业位点表，右侧「加入清单」按钮与顶部 Dock 计数同步。
   - 「早筛图鉴」为纯白细线两栏布局，性别/部位筛选与搜索正常，点击可进入完整科普详情页。
   - 「就医清单」支持增删癌种、填选受检人信息、开关专业附录、打印/保存 PDF（1–2 页 A4），打印时无多余 UI 残留。
3. **无回归与红线检查**：
   - `git status --short` 确认保护文件与 `src/data/*.json` 零修改，科研版 `src/App.tsx` 与 `src/components/*` 零破坏。
   - 浏览器 Console 0 报错，Network 0 外部请求，移动端 375px 无横向滚动条。
