# TokLookup Growth & SEO Optimization PRD
版本 1.0 | 2026-12-09 | 执行者：Cursor（开发）、站长（运营）
 
## 1. 背景与目标
将 TokLookup 从依赖单一关键词的查询站发展为可靠的公开 TikTok 信息工具平台，同时保护已有 AI 推荐入口。先验证任务完成质量，再扩大搜索覆盖；不承诺恢复排名或获得 AI 推荐。
 
### 数据基线
来源：2026-12-09 GSC 四份导出（全站、首页、精确查询 tiktok region finder、toklookup；9/16–12/7），GA4 报告概况及流量获取（9/10–12/8），GitHub 最近提交。
- GSC 全站 889 点击/23,895 曝光；首页 884/23,853；核心词 345/16,214；品牌词 322/375。
- 10/11 核心词 888 曝光、18 点击、排名 9.4；10/12 仅 1 曝光、0 点击、排名 40。10/12–12/7 全站 289 点击，其中品牌词 261（90.3%），核心词 3。
- GA4 4,017 活跃用户、4,013 新用户、每活跃用户平均互动 57.15 秒。流量获取合计 5,392 会话、3,690 互动会话（68.43%）。
- AI Assistant 3,127 会话（58.0%）、互动率 76.37%、每会话互动 46.93 秒；Organic Search 957、73.15%、37.34 秒；Direct 1,032、45.93%、36.46 秒。关键事件为 0，不能据此判断查询成功。AI Assistant 是渠道组，不能直接等同全部 ChatGPT；来源报告另有 ChatGPT 归因。
- 英文标题 User Finder 7,798 浏览、3,975 活跃用户；Story Viewer 1,029/681；Repost Viewer 852/568；用户可重叠，浏览器翻译可能产生其他语言标题。
- GitHub 10/7 b3b35ee 增加 Plausible（afterInteractive）及隐私说明；10/2 fcd0be6 隐私插件说明；b47495f 修复 NVM/Node 部署。未发现 10/12 对应提交，但无法排除部署、服务器、接口、抓取或算法变化。
- 结论：非品牌词排名丢失是事实，原因未确认；AI 互动及回访是积极信号而非产品成功或排名因果证据。每日渠道明细尚缺。
 
## 2. 执行约束与里程碑
默认分阶段提交，先审查后修改；不一次性执行全部阶段。每阶段输出 docs/reports/phase-N-report.md（发现、证据、文件变更、测试、未解决项、上线/回滚建议），站长确认后进入下一阶段。先读仓库实际结构、package.json、现有路由/API/缓存/GA/Plausible、部署脚本；本 PRD 路径为建议，不假定尚未核实的实现。禁止无关重构、改变现有 API 契约、删除已有 URL、强制登录、自动批量生成低价值页、泄露密钥或用户查询。保持移动端、公开信息边界、现有扩展兼容。每次发布记录 commit、日期、变更 URL、指标基线；运行仓库实际 lint/typecheck/build/test，缺失测试须说明并补关键用例。生产部署由站长确认；文档提交可能触发现有 CI。
 
## Phase 0 — 审计与基线（1–2 天，P0）
开发：
- [ ] 建立 URL/关键词/功能清单：主页、Story、Repost、法律页、参数 URL；记录 title/H1/description/canonical/status/robots/sitemap/内部链接、SSR HTML、移动端渲染。
- [ ] 检查 robots.txt、meta robots、X-Robots-Tag、canonical、重定向、404/软404、sitemap 是否只含可索引 200 URL；查询参数（含 utm、用户名）不生成索引页面；不阻止必要 JS/CSS。
- [ ] 检查 Googlebot 与 OAI-SearchBot 正常公开访问（真实验证来源，不仅伪造 UA）；检查 CDN/WAF、Nginx、PM2、部署日志、5xx/429、超时、DNS/TLS；审查 10/7 部署与 10/12 前后记录，历史日志缺失则标未知。
- [ ] 检查移动端 Lighthouse、LCP/INP/CLS（实验室与真实数据区分）、第三方脚本、缓存、API 限流；不得因审计擅自改首页文案。
站长：
- [ ] GSC 人工处置、安全问题、网页索引、抓取统计、URL Inspection（首页及工具页）；记录 Google 选定 canonical、最近抓取；查官方搜索状态历史，不把时间重合当因果。
- [ ] GA4 Explore 导出 Date × Session source/medium × Sessions/Engaged sessions/Engagement rate/Avg engagement time；按周对照 10/12、11月初、12月初；检查时区、数据保留与缺失。
- [ ] Ahrefs 导出当前及历史外链、丢失链接、竞争词；保存当前 SERP（US/ID/SA 等实际目标地区、移动端、日期）。
验收：审计表每项有证据或未知标记；严重抓取/索引问题单独修复并复测；无证据不得宣布处罚或根因；站长批准 Phase 1。
 
## Phase 1 — 工具质量与可观测性（3–5 天，P0）
### 1A 埋点
复用现有 GA4；建立统一 track 函数，浏览器不可用/拒绝同意/脚本被拦截不影响工具。每次有效提交一次 lookup_submit，每次终态一次 lookup_success 或 lookup_failed；空输入单独 validation_error；重复点击/取消/过期响应去重。建议参数 tool_type=user/region/id/story/repost、duration_ms、error_type=not_found/private_or_unavailable/rate_limited/upstream/timeout/network/unknown、result_state=complete/partial/empty、entry_point；仅低基数枚举，时长可分桶；不发送用户名、URL 查询参数、ID、资料、原始错误文本；检查 GA 自动 page_location/referrer、Plausible URL 是否带用户输入，必要时清洗。不得为追踪增加指纹。
- region_found/region_missing：仅成功 profile 查询中有/无可信地区字段；未知不猜测。
- story_load_success/repost_load_success：接口成功且响应可解析；空列表与有内容分别记录；对应失败事件；lookup_retry、tool_switch、copy_result 可选。
- GA4 注册必要自定义维度；仅将真正完成任务的 success 标记关键事件，避免同时标记父子事件重复计数；DebugView/Realtime 验证每种路径，广告拦截和无同意测试。
- 指标：提交率=含有效提交的会话/工具着陆会话；成功率=成功终态/全部终态；终态覆盖率=终态/提交；地区可用率=region_found/(found+missing)；空结果率、错误分类、P50/P95 时延（后端日志或可计算明细）、渠道/设备分组；区分事件计数与会话计数。建立每周仪表盘及数据字典。
### 1B 功能质量
- [ ] 用 30–50 个公开、可核实或经同意的账号覆盖正常、无地区、无内容、改名、不存在、私密、限流、超时；与 2–3 个竞品对照，记录日期、结果、耗时、证据可信度；不把竞品一致当真值，不绕过访问限制。
- [ ] 用户名/公开 profile URL 解析、空格/@、非法输入、加载/取消/重试、移动端可用性；区分无内容、私密、接口失败；限制并发、退避、缓存 TTL、错误提示；不得暴露内部接口细节。
- [ ] Region 明确字段来源及限制，不声称实时位置、居住地、国籍或精确注册地，除非有证据；账号创建日期若为估算须标注依据与不确定性；不获取私密内容。
验收：所有测试场景通过；无 PII 泄漏、无重复终态；三工具正常/失败/空结果可观察；上线后收集至少 7–14 天且每主要工具尽量达到 100 次有效终态再评估；样本不足延长。目标为可用测试集成功率 ≥95%、终态覆盖 ≥95%（内部目标，非历史事实）；上游限制单独报告，不伪造成功。按基线制定时延和地区可用率目标。
 
## Phase 2 — 核心工具与 SEO 架构（5–7 天，P1）
### 2A 搜索意图验证（站长+Cursor）
- [ ] Ahrefs/SERP 调研 tiktok region finder、country finder、user id finder、profile viewer、account age checker、account creation date、bio viewer、story viewer、repost viewer；记录搜索量/KD/趋势、前10 URL、功能差异、页面类型、SERP 重叠、AI 提问场景、实现成本、数据可靠性。无真实数据不编造。
- [ ] 同意图合并；region/country 默认同页；account age/creation date 同页；profile viewer 若与首页重叠则不独立。若 SERP 与首页高度重叠且无法提供独立价值，先优化首页相关模块而非新增页。
### 2B Region Finder（优先候选）
建议 /tiktok-region-finder；通过 2A 审批后实施。复用 profile API 与缓存，首屏聚焦输入用户名/公开 URL → 地区名称、可用时显示旗帜/代码、字段解释、缺失状态；支持复制非敏感结果、返回综合查询；不展示无关数据，不声称定位。独立 title（如 TikTok Region Finder – Check Account Country or Region）、H1、真实使用说明、示例/限制、FAQ；实际功能与文案一致。
首页保留 User Finder 主定位、既有 URL 与核心内容；不立即改 Title/H1；新增上下文内链，后续基于 GSC 查询-页面矩阵决定是否调整。不得把首页 canonical 指向新页。
### 2C User ID Finder 与其他工具
建议 /tiktok-user-id-finder：突出数字 ID 与 username 区别、复制、用途及限制；仅在有独立意图和功能价值时开发。Account Age Checker 等作为后续候选，字段不可靠则暂停。现有 Story/Repost 优先优化空状态、错误、加载、导航与真实功能说明；不得保证匿名性超出可验证范围。
### 2D SEO 共性
SSR 可读正文、唯一 title/H1/description、自引用 canonical、OG、面包屑与相关工具内链、sitemap、真实可见内容对应的结构化数据（适用时 WebApplication/BreadcrumbList；不虚构评分、不承诺富结果）。工具首屏优先，避免大段 SEO 文案挡住输入；保持响应式、键盘可操作、可访问标签。
验收：每个新增页有 SERP/意图证据和独立功能；200/可索引/正确 canonical/内链/移动端通过；API 回归通过；站长提交 sitemap/URL 检查；上线后 14/28 天观察非品牌曝光、点击、查询-页面重叠、索引与成功率，出现持续互抢则复审而非立即重定向。
 
## Phase 3 — 内容集群与 GEO（5–7 天，P1）
开发：建立 /guides（如现有结构不同则复用），静态可抓取目录、文章模板、更新日期、作者/站点责任信息、相关工具链接；每篇有直接答案、操作步骤、真实截图（遮蔽账号信息）、结果解释、限制、故障排查及可靠来源。先发布 3–5 篇，经站长审稿：
1. How to Check a TikTok Account's Country or Region → Region Finder；解释不能推断当前位置。
2. How to Find a TikTok User ID → ID Finder 或首页；区分 username。
3. How to Find a TikTok User Without Logging In → 首页；公开资料边界。
4. How to View Public TikTok Reposts → Repost；空结果解释。
5. Why Can't I Find a TikTok Account's Region? → Region；缺失原因不编造。
后续 Public TikTok Stories、Profile Information、Account Age（有可靠数据才写）。不批量同义文章、不复制竞品、不编造测试或引用。
GEO 技术：检查 OAI-SearchBot 等搜索抓取许可与 CDN 可达性；训练爬虫许可由站长独立决定，不将训练许可视为推荐前提。明确站点实体、About/Contact/Privacy、功能、免费/登录条件、限制与更新日期；结构化数据与可见内容一致。llms.txt 可选实验，不作为排名或推荐保证；不提交虚假引用。
站长 GEO 实验：建立 20–30 条固定英文问题（每工具 3–5 条，含推荐型、操作型、限制型；例如 How can I check the country associated with a TikTok account? / What tools can find a TikTok user ID?），每周同一条件测试 ChatGPT、Perplexity、Gemini 等可用平台，记录日期、地区/语言、是否联网、品牌提及、引用 URL、竞品、答案准确性；每次独立会话，记录随机性，不用自己的诱导提示作为自然推荐证据。监测 AI 来源会话、着陆页、任务成功率、品牌查询；区分 referral 与真实提及。根据未覆盖问题改内容，不制造虚假口碑。
验收：3–5 篇人工审核文章上线，链接及截图有效；20+ 问题基线表、每周复测记录；AI 引用增长为观察指标非上线门槛。
 
## Phase 4 — 外链与品牌运营（并行，每周 2–4 小时，站长主责）
- [ ] Ahrefs 分析 tik.ninja 及 SERP 中 3–5 个直接竞品的 referring domains、具体来源页、锚文本、目标 URL、首次/最近发现、follow 属性、相关性、是否真实可获取；优先能带来目标用户的链接，不单看 DR。
- [ ] 建立 backlink tracker（domain、source URL、target URL、类型、联系人、获取方式、状态、日期、follow、真实访问、备注）；每周筛选 10–15 个机会，联系 5–10 个，目标 2–4 个真实相关引用/月（非保证）。
- [ ] 优先社媒工具资源页、创作者/营销工具清单、相关教程、真实产品目录（如 AlternativeTo）、开源/插件项目说明、独立开发者社区；仅在社区规则允许且能解决问题时分享；已有浏览器插件商店资料核实后链接官网，插件跳转可加非个人 UTM。
- [ ] 每月 1–2 篇有实质价值的外部内容：公开 TikTok 信息字段解释、工具查询失败排查、匿名查看的限制、开发者技术经验；自然引用对应工具页，品牌锚文本/自然描述为主；赞助链接适当标记。
- [ ] 禁止批量垃圾评论、PBN、购买传递排名权重链接、交换链接网络、伪造评价/账号、重复投递。联系模板：Hi [name], I noticed your guide covers [specific topic]. I built TokLookup, a tool for checking publicly available TikTok profile information. It may be useful for readers who need [specific task]. Here is the relevant page: [URL]. Happy to share details or screenshots if helpful. 无回复最多一次礼貌跟进。
验收：每周更新表；每月检查新增/丢失域名、目标页、referral/AI 提及与转化；以质量及真实用户为主，不把外链数当排名保证。
 
## Phase 5 — 多语言（5–7 天/首批，P2）
先验证阿拉伯语与印尼语（GA4 沙特城市信号、GSC 印尼曝光）；西语/法语后续。站长调研本地关键词、SERP、实际需求与翻译质量；浏览器自动翻译标题不等于已有独立语言页。优先单语言试点（由数据选择），先首页与 Region Finder，再扩展。
开发：沿用现有路由策略或 /ar、/id；独立 URL、正确 lang/dir（阿语 RTL）、本地化 title/H1/FAQ/错误/输入提示/导航；语言切换保留对应工具但不携带敏感查询；自引用 canonical、互相 hreflang、x-default、sitemap、无强制 IP 跳转；仅发布完整翻译页。人工母语或可靠审校，不直译关键词，不自动生成大规模薄页。
验收：双向 hreflang、RTL/移动端/查询功能/索引检查通过；观察 28 天当地非品牌曝光、AI 会话与成功率，再决定下一语言。
 
## Phase 6 — 商业化与持续增长（P2，数据驱动）
站长核实 AdSense 政策、公开内容使用权限、隐私/同意要求、站点导航及真实内容；通过审核不保证。开发仅在批准后接入 ads.txt、必要 CMP、广告位；不在输入/查询结果关键操作附近误导点击，不阻塞功能、不引入弹窗；移动端与 CLS 回归。先少量广告位，监测 RPM、收入、查询提交率/成功率、性能、回访变化；明显损害体验则回滚。后续付费/API 等仅在需求与上游许可验证后另立 PRD。
 
## 3. 30/60/90 天复盘
每周固定记录 GSC 非品牌点击/曝光（品牌变体规则明确，匿名查询单列）、核心词排名及着陆页、索引、GA4 AI/Organic/Direct 会话、互动率、任务提交/成功/地区可用率、P95、回访计数（不是留存率）、品牌搜索、外链与 GEO 引用。按相同周期和时区比较，记录发布及外部事件。
30 天：完成 P0、至少一项经验证的新工具/改进、3–5 篇指南、外链与 GEO 基线；60 天：根据数据迭代工具与内容，决定语言试点；90 天：评估非品牌流量恢复、AI 渠道稳定性、产品质量与变现。建议增长观察目标：非品牌曝光相对发布前 28 天提升 50%、AI 会话提升 20%，仅为内部实验目标，非承诺；低基数同时报告绝对值。不得因未达增长目标自动删除页面。
 
## 4. Cursor 启动指令
读取本 PRD 与现有代码，先执行 Phase 0，只做审计和必要的只读验证，输出 docs/reports/phase-0-report.md，列出证据、风险、建议修复、验收和需站长提供的数据。未经确认不进入 Phase 1、不修改核心功能或生产配置。后续每次仅执行指定阶段，提交前运行测试并报告差异；不得擅自扩大范围。运营任务由站长执行，Cursor 可提供模板与数据处理支持，不自动发布外链或提交第三方网站。
