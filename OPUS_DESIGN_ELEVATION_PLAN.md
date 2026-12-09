# OncoLocus 双版本美学与交互重塑计划（Design Elevation Brief）

> 目标执行者：Opus 5.5  
> 项目路径：`/Users/zhangchengxiang/Claude-backup-restore-subscription-20261101-013743/Antigravity`  
> 范围：科研版（`src/App.tsx` + `src/components/*`）与大众科普版（`src/consumer/*`）及共享样式（`src/index.css`、`src/lib/motion.ts`、`src/ui/*`）

---

## 1. 现状诊断：为什么现在「干净但缺乏设计感」？

当前两个版本功能完备、排版整齐，但整体仍停留在**「礼貌的通用 SaaS 后台」**层面，缺少让人眼前一亮的作品感：

1. **视觉平庸（安全但无记忆点）**：大量同质化的 `rounded-[10px] border-black/[0.09]` 灰框卡片与常规后台表格，缺乏主次张力、视觉锚点与品牌辨识度。
2. **字体与比例缺少戏剧性**：仓库已经本地打包了 `Noto Serif SC`、`Inter Variable`、`JetBrains Mono`，但目前只是常规字号平铺，没有发挥「大号衬线标题 × 极细等宽标注 × 高密度数据表」的出版物级对比。
3. **缺少专属的视觉语言**：肿瘤基因位点与早筛健康本身具有极强的视觉隐喻（染色体坐标刻度、位点分布标尺、体检沟通折页、医学专著目录），目前几乎没有转化为克制而高级的定制 SVG / 排版细节。
4. **动效停留在「能动」而非「有质感」**：目前主要是基础显隐和折叠，缺少有物理阻尼的微交互、共享元素形变、数字/刻度过渡、入场编排和纸面质感反馈。

---

## 2. 总体美学方向（定气质，不锁死具体画法）

两个版本共享同一套高端极简血统（浅色优先、大留白、液态玻璃顶部 Dock），但在温度与锋利度上拉开层次：

### A. 科研版（Research Edition）——「精密科学仪器 × 瑞士学术专著」
- **气质参考**：Nature Monograph / Braun / Linear / 瑞士国际主义平面设计。
- **材质与光影**：极微冷调纸白底、锋利 1px 发丝线、精密坐标刻度与编号系统、通透的液态玻璃浮层（Dock、Inspector 抽屉、`⌘K` 面板）。
- **核心追求**：让研究者打开页面时感觉像在操作一台极精密的光学/基因组仪器，而不是在填一个普通网页表单。

### B. 大众科普版（Public Edition）——「静奢健康出版物 × 安心的诊前手册」
- **气质参考**：Kinfolk / Aesop 包装印刷排版 / Apple Health 的从容克制。
- **材质与光影**：极微暖调棉纸底、克制的曜石墨色与极少量语义色、更舒展的字号与行距、有纸张分量的 A4 就医沟通单。
- **核心追求**：零技术压迫感，让普通人打开就觉得「高级、专业、值得信赖、愿意打印带去医院」。

---

## 3. 高价值重塑维度（鼓励大胆重构，不必迁就旧布局）

1. **首屏与空间架构（Spatial Architecture）**
   - 打破平淡的「左灰框 + 右列表」后台感，重新设计页头、留白比例、网格节奏与视觉焦点，让首屏一进来就有杂志封面或精密控制台的气场。
2. **排版系统与字号戏剧性（Editorial Typography）**
   - 充分利用本地已打包的 `Noto Serif SC`、`Inter Variable`、`JetBrains Mono`，建立更有张力的标题尺度、索引编号、眉标、表格对齐与留白呼吸感。
3. **定制视觉符号与数据微图形（Bespoke Visual Grammar）**
   - 用纯离线手写 SVG / CSS 打造极克制但一眼惊艳的专属细节（例如：位点坐标刻度尺、OR 风险光谱标尺、精修的 DNA / 图谱徽记、早筛图鉴的出版物级目录编排、A4 校样台裁切标记与纸张光影）。
4. **物理感动效与微交互编排（Choreographed Motion）**
   - 充分利用已安装的 `motion`（v15）与 `glisse`：设计统一的弹簧物理曲线、视图切换编排、列表/卡片交错入场、共享 `layoutId` 滑块、风险刻度/数字过渡、悬停微光与按压回弹，同时完整尊重 `prefers-reduced-motion`。
5. **A4 打印文档的印刷品级打磨（Print & Folio Craft）**
   - 让科研版 A4 临床报告与大众版 A4 就医沟通单在屏幕预览和导出 PDF 时，都具备「顶级诊所 / 期刊专页」的印刷版式质感（字号舒展、层级锐利、严格控制页数）。

---

## 4. 执行阶段建议

1. **Phase 1 — 视觉审计与设计语言定稿**：通读科研版与大众版核心页面及 `src/index.css`，提炼一套高辨识度的双版本视觉与动效方案（先用简短设计宣言明确改动重心）。
2. **Phase 2 — 全局材质、排版与动效底座升级**：重构 `src/index.css`、`src/lib/motion.ts` 及共享视觉原语。
3. **Phase 3 — 科研版重塑**：升级 `HeroSearchStage`、`CatalogView`、`LocusInspector`、`BatchReportStudio` 等核心视图与交互细节。
4. **Phase 4 — 大众版重塑**：升级 `ConsumerHomeStage`、`BodyAtlasView`、`LaymanCancerDetail`、`CheckupSheetStudio` 与 `CheckupPrintDocument`，做到同源审美但温度更亲和。
5. **Phase 5 — 双端构建与视觉验收**：在真实浏览器/Playwright 下检视桌面端（1440×900）、移动端（390×844）、多语言切换与 A4 打印预览，修掉所有细节瑕疵。

---

## 5. 仅有的工程底线（不可突破）

1. **100% 纯离线**：禁止任何外部 CDN、外链字体、外链图片或网络请求；所有字体与图形必须来自本地依赖或内联 SVG/CSS。
2. **受保护数据零改动**：不修改根目录 `.conf` / `.txt`、`raw_data/`、`src/data/*.json`。
3. **双构建与既有能力完好**：`npm run build`（`dist/`）与 `npm run build:public`（`dist-public/`）均 0 报错通过；保留现有多语言切换、离线报告解析、`⌘K` 搜索、就医清单增删与 A4 打印隔离。
