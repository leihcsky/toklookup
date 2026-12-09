# Phase 0 Report — TokLookup 技术审查与数据基线

| 字段 | 值 |
| --- | --- |
| PRD | `docs/TOKLOOKUP_GROWTH_OPTIMIZATION_PRD.md` v1.0 |
| 审计日期 | 2026-12-09 |
| 生产站点 | https://toklookup.click |
| 仓库分支 | `master` @ `ab471d8`（PRD 文档提交）；生产线上次功能提交为 `b3b35ee`（2026-10-07） |
| 范围 | **仅 Phase 0**：只读审查与基线记录；未改首页 Title/H1/核心文案；未进入 Phase 1+ |
| 结论摘要 | 公开页可索引基础健康（200、自引用 canonical、sitemap 与页面一致、SSR 正文可读）。**未发现可证实的人工处罚或 10/12 排名骤降的代码根因**。主要缺口：任务级可观测性缺失、Story meta description 超 160、查询参数可能进入分析 URL、真实 Googlebot/OAI 抓取与实验室/真实性能数据待站长补齐。 |

---

## 1. 验收对照（Phase 0）

| 验收项 | 状态 | 说明 |
| --- | --- | --- |
| URL/关键词/功能清单含 title/H1/description/canonical/status/robots/sitemap/内链/SSR | **通过（本报告 §2–§3）** | 基于代码 + 生产 HTML 抽样 |
| robots / meta robots / X-Robots-Tag / canonical / 重定向 / 404 / sitemap 仅含可索引 200 URL | **基本通过** | 无 X-Robots-Tag（见发现）；参数 URL 有自引用 canonical；`/api` 未禁止爬取 |
| Googlebot / OAI-SearchBot **真实**可达 | **未知** | 仅伪造 UA 返回 200；需 GSC / Cloudflare 日志 |
| CDN/WAF/Nginx/PM2/部署/5xx/429/DNS/TLS；10/7 与 10/12 前后 | **部分完成** | Cloudflare + PM2 部署有证据；VPS Nginx/历史日志/10/12 运维记录 **未知** |
| 移动端 Lighthouse、LCP/INP/CLS（实验室 vs 真实） | **未执行 / 未知** | 本阶段未跑 Lighthouse；无 CrUX/RUM 接入证据 |
| 审计表每项有证据或未知标记；无证据不宣布处罚/根因 | **通过** | 见 §6–§8 |
| 站长批准后再进 Phase 1 | **待站长确认** | 本报告结束于等待批准 |

---

## 2. URL / 功能 / SEO 清单

### 2.1 可索引页面（生产实测 + 代码）

| Path | 功能/意图 | Title（生产） | H1 | Description 长度 | Canonical（生产） | meta robots | HTTP | Sitemap | 主要内链 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | TikTok User Finder（User ID、region、公开资料） | `TikTok User Finder \| See User ID & Region, No Login` | TikTok User Finder | 144 | `https://toklookup.click` | `index, follow` | 200 | 是 (prio 1) | Header/Footer；RelatedTools → Story/Repost |
| `/tiktok-story-viewer` | 公开 Story 预览/下载 | `TikTok Story Viewer \| Watch Public Stories Anonymously` | TikTok Story Viewer | **166（>160）** | `…/tiktok-story-viewer` | `index, follow` | 200 | 是 (0.8) | RelatedTools → Home/Repost |
| `/tiktok-repost-viewer` | 公开转发列表与站内播放 | `TikTok Repost Viewer \| See Public Reposts, No Login` | TikTok Repost Viewer | 157 | `…/tiktok-repost-viewer` | `index, follow` | 200 | 是 (0.8) | RelatedTools → Home/Story |
| `/terms` | 服务条款 | `Terms of Service \| TokLookup` | Terms of Service | 88 | `…/terms` | `index, follow` | 200 | 是 (0.3) | Footer |
| `/privacy` | 隐私（含 GA + Plausible） | （代码：`Privacy Policy` + 模板） | Privacy Policy | 96 | `…/privacy` | （同 pageMetadata） | 200 | 是 | Footer |
| `/data-removal` | 数据删除请求 | Data Removal | Data Removal | 92 | `…/data-removal` | 同左 | 200 | 是 | Footer |
| `/contact` | 联系 | `Contact \| TokLookup` | Contact | 73 | `…/contact` | `index, follow` | 200 | 是 | Footer |

**证据**

- SEO 配置：`lib/seo.ts`、`lib/brand.ts`（`SITE.url = https://toklookup.click`）
- Sitemap：`app/sitemap.ts`；生产 `GET /sitemap.xml` → 200，含上述 7 个 URL，`lastModified` 为当日动态时间
- Robots：`app/robots.ts` → `User-Agent: *` / `Allow: /` / `Host` / `Sitemap`
- 页面 metadata + H1：`app/page.tsx`、`app/tiktok-story-viewer/page.tsx`、`app/tiktok-repost-viewer/page.tsx`、法律页 + `components/LegalPage.tsx`
- 生产 HTML 抽样（2026-12-09）：首页/Story/Repost/`?username=tiktok`/contact/terms 的 title、canonical、robots、H1 与上表一致；SSR HTML 含主文案（如 “No login”），体积约 21–59 KB

### 2.2 参数化 / 深链 URL（不单独进 sitemap）

| URL 形态 | 行为 | 索引风险 | 证据 |
| --- | --- | --- | --- |
| `/?username=` / `/?q=` | 客户端 `useSearchParams` 自动触发 profile 查询 | SSR HTML **与无参首页相同**；canonical 仍为 `https://toklookup.click` | `components/LookupTool.tsx`；生产 `/?username=tiktok` → 200，canonical 无 query |
| `/tiktok-story-viewer?username=` | 同上，拉 stories | 预期同模式（canonical 无参） | `StoryLookupTool.tsx` |
| `/tiktok-repost-viewer?username=` | 同上，拉 reposts | 同上 | `RepostLookupTool.tsx` |
| 扩展跳转 | 隐私页说明扩展会打开带 username 的新标签 | 同参数 URL | `app/privacy/page.tsx` Browser extension 节 |

**结论**：参数页不生成独立 SEO 文档；自引用 canonical 正确。**但** GA/Plausible 默认可能把完整 `page_location` / URL（含 username）记入分析——见发现 P1-OBS-02。

### 2.3 API（非 HTML 工具后端）

| Endpoint | 作用 | 缓存 | 限流 | 生产抽样 |
| --- | --- | --- | --- | --- |
| `GET /api/tiktok/profile` | 公开资料 | 成功/not_found/private：**6h** 进程内存 | 10 req / IP / 60s | 200 JSON（`@tiktok`） |
| `GET /api/tiktok/stories` | 当前公开 Story | **10m** | 同上（经 stories 流程） | 200 JSON |
| `GET /api/tiktok/stories/media` | Story 媒体同源代理 | 依赖 story 缓存 | — | 未在本报告逐条测 Range |
| `GET /api/tiktok/stories/download` | Story 下载 | 同上 | — | 未逐条测 |
| `GET /api/tiktok/reposts` | 转发分页 | session/page **10m**；空首页不缓存 | 同上 | 200 JSON，体较大 |
| `GET /api/tiktok/reposts/media` | 转发视频代理 | media **30m** | — | 未逐条测 |

**证据**：`app/api/tiktok/**`、`lib/cache/{memory,stories,reposts}.ts`、`lib/rate-limit/index.ts`。  
`robots.txt` **未** Disallow `/api`；API 响应未见 `X-Robots-Tag`。

### 2.4 不存在的路径（生产）

| Path | Status | 备注 |
| --- | --- | --- |
| `/nonexistent-page-xyz` | **404** | 非软 404（有真实 404 状态） |
| `/about` | 404 | 无独立 About；Contact/Privacy 承担部分信任信息 |
| `/guides` | 404 | Phase 3 候选，当前不存在 |
| `/llms.txt` | 404 | Phase 3 可选 |
| `/ads.txt` | 404 | Phase 6 候选 |

### 2.5 关键词 / 意图映射（站点自有文案，非搜索量断言）

| 意图 | 当前着陆 | 代码/文案证据 | 备注 |
| --- | --- | --- | --- |
| tiktok user finder | `/` | Title/H1/`SITE.product` | 核心页 |
| user id / region | `/` 字段与文案 | `PROFILE_FIELDS`、intro 含 “region finder” 语义 | 无独立 Region/ID 页（Phase 2） |
| story viewer / anonymous view | `/tiktok-story-viewer` | STORY_SEO + FAQ | — |
| repost viewer | `/tiktok-repost-viewer` | REPOST_SEO + FAQ | — |
| 品牌 tokllookup | 全站 | GSC 基线见 PRD §1 | 本阶段未复拉 GSC |

---

## 3. 抓取 / 索引 / 重定向审查

### 3.1 robots / meta / headers

| 检查项 | 结果 | 证据 |
| --- | --- | --- |
| `robots.txt` | Allow `/`；Sitemap；Host | 生产正文与 `app/robots.ts` 一致 |
| meta robots | 工具页与法律页 `index, follow` | `lib/seo.ts` `pageMetadata.robots`；生产 HTML |
| `X-Robots-Tag` | **未设置**（空） | 生产响应头抽样 |
| JS/CSS 阻挡 | robots 未 Disallow 静态资源 | `robots.ts` 仅 Allow `/` |
| 必要脚本 | GA + Plausible `afterInteractive` 注入 HTML | `GoogleAnalytics.tsx`、`PlausibleAnalytics.tsx`；HTML 含 gtag/plausible |

### 3.2 Canonical / 主机规范化

| 检查项 | 结果 | 证据 |
| --- | --- | --- |
| 自引用 canonical | 工具页与法律页正确 | 生产 HTML |
| 参数 URL canonical | 去 query，指向干净工具 URL | `/?username=tiktok` → `https://toklookup.click` |
| HTTP→HTTPS | **301** → `https://toklookup.click/` | 生产 |
| www→apex | **301** → `https://toklookup.click/` | 生产 |
| `metadataBase` | `SITE.url` | `app/layout.tsx` |

### 3.3 Sitemap 一致性

Sitemap 7 URL ⊆ 已验证 200 可索引页；无 API、无带参 URL、无 `/about`。`lastModified` 每次构建/请求为 `new Date()`（非内容真实变更时间）——低优先级卫生项。

### 3.4 结构化数据

首页 / Story / Repost 含 `WebApplication` + `FAQPage` JSON-LD（页面内 `jsonLd`）。**未验证** Google 富结果资格；未发现虚假 AggregateRating。无 BreadcrumbList（Phase 2 共性项）。

---

## 4. 基础设施、部署与爬虫可达性

### 4.1 已证实

| 项 | 发现 | 证据 |
| --- | --- | --- |
| CDN | **Cloudflare**（`Server: cloudflare`，`CF-Ray`，边缘 IP） | 响应头；DoH A：`172.67.135.254`、`104.21.78.165`；AAAA 属 `2606:4700::/32` |
| 应用 | Next.js（`x-powered-by: Next.js`），HTML `cache-control: s-maxage=31536000`，`cf-cache-status: DYNAMIC` | 生产头 |
| 部署 | GitHub Actions SSH → `/var/www/toklookup` → `npm install` → `npm run build` → `pm2 reload toklookup`（fallback `PORT=3004`） | `.github/workflows/deploy.yml` |
| Node | 工作流强制 ≥20.9（NVM） | 同文件；对应提交 `b47495f`（2026-10-02） |
| TLS | HTTPS 可用；证书链细节未做独立 openssl 审计 | 站点可访问 |
| 合成爬虫 UA | 伪造 Googlebot / OAI-SearchBot UA → **200**，HTML 长度与普通访问同量级 | 本机请求；**不等于**真实 bot 验证 |

### 4.2 未知 / 无法从仓库验证

| 项 | 状态 | 需要 |
| --- | --- | --- |
| 真实 Googlebot / OAI-SearchBot 抓取成功与所选 canonical | **未知** | GSC URL Inspection、抓取统计；OpenAI 爬虫侧无对等控制台则标未知 |
| Cloudflare WAF / Bot Fight / 国家规则是否误拦爬虫 | **未知** | Cloudflare Analytics / Security 事件 |
| 源站 Nginx/Caddy 配置、5xx、上游超时 | **未知** | 仓库无 nginx 配置；需 VPS |
| PM2 历史、10/11–10/12 部署与错误日志 | **未知** | `pm2 logs`、syslog、Actions run 历史 |
| HSTS / CSP / X-Frame-Options / Referrer-Policy | **生产响应未见这些头** | 可能未配；安全加固非本阶段必改 |
| 本机系统 DNS | 曾解析到 `198.18.0.36`（典型本地代理假 IP） | 以 Cloudflare DoH 为准 |

### 4.3 与 10/12 排名事件的时间线（代码侧）

| 日期 (仓库作者时区 +0800) | Commit | 内容 |
| --- | --- | --- |
| 2026-09-18 | `d636f6f` 等 | 上线、GA、文案、Story |
| 2026-10-02 | `bbc5b90` … `b47495f` | Repost、自动部署、NVM/Node 修复 |
| 2026-10-03 | `fcd0be6` | 隐私/插件说明 |
| **2026-10-07** | **`b3b35ee`** | **Plausible + 隐私披露** |
| 2026-10-08 … 10/12 | — | **无仓库提交** |
| 2026-12-09 | `ab471d8` | 本增长 PRD |

PRD 已述：10/11→10/12 核心词曝光/排名骤变。**仓库侧无法把 10/12 归因到当日代码变更**；不能排除部署环境、TikTok 上游、Cloudflare、搜索算法或未入库运维操作。**不得宣布人工处罚。**

---

## 5. 性能、缓存、限流、分析与测试基线

### 5.1 第三方脚本

| 脚本 | 加载 | ID/URL | 自定义事件 |
| --- | --- | --- | --- |
| GA4 | `afterInteractive` | 默认 `G-BH8QHKNRV0`（`NEXT_PUBLIC_GA_ID` 可覆盖） | **无**业务 `gtag('event', …)`；仅 `config` |
| Plausible | `afterInteractive` + `plausible.init()` | `pa-JoFObJyKSSaKS34KZFLD_.js` | **无**自定义事件封装 |

与 PRD/GA 概况一致：关键事件为 0 → **无法从分析判断查询成功**。

### 5.2 缓存与限流

- Profile：6h；Story/Repost：约 10m；Repost media：30m；**均为单进程内存 Map** → `pm2 reload` 丢缓存。
- 限流：每 IP 每分钟 10 次（`x-forwarded-for` / `x-real-ip` / `cf-connecting-ip`）。在 Cloudflare 后依赖正确转发；多实例 PM2 时限流不共享（当前工作流像单进程 reload）。
- 429 映射：`rate_limited` → HTTP 429（profile route）。

### 5.3 客户端可观测性缺口（Phase 1 输入）

工具提交路径（如 `LookupTool.handleSubmit`）无统一 track；无 `lookup_submit` / `lookup_success` / `lookup_failed`；失败仅 UI message。  
深链带 `username` 时，默认 pageview URL **可能含用户输入**（GA `page_location`、Plausible 路径）——需 Phase 1 清洗验证，本阶段未在浏览器 DevTools 抓包确认 Plausible 净路径行为。

### 5.4 测试与质量门禁

| 命令 | 仓库现状 |
| --- | --- |
| `npm test` | 仅 parser 单测：`tests/parser|stories-parser|reposts-parser.test.ts` |
| E2E / API 集成 / 性能 | **缺失** |
| Lint/typecheck/build | 存在脚本；**本 Phase 0 未强制重跑全量 build**（只读审计）；若站长要求可在批准后补跑并记入附录 |

### 5.5 Lighthouse / CrUX / INP

| 数据 | 状态 |
| --- | --- |
| 实验室 Lighthouse（移动） | **未执行** |
| CrUX / Search Console 核心网页指标 | **未知（站长）** |
| 真实 INP/LCP/CLS | **未知** |

---

## 6. 发现清单（优先级 + 建议）

优先级：P0 阻塞索引/安全/合规或严重误导；P1 影响增长决策或隐私/可观测；P2 卫生/优化；P3 记录。

| ID | 优先级 | 发现 | 证据 | 建议修复（**不在本阶段执行**） | 建议验收 |
| --- | --- | --- | --- | --- | --- |
| P1-SEO-01 | P1 | Story `description` **166 字符**，超过常见 160 建议上限 | `lib/seo.ts` `STORY_SEO`；生产 meta | 在批准的 SEO 小改中缩短至 ≤160，不改 H1/Title 除非单独批准 | 生产 meta 长度 ≤160；GSC 片段抽查 |
| P1-OBS-01 | P1 | 无任务级事件；无法算提交率/成功率 | 全库无 lookup_*；GA 关键事件 0（PRD） | Phase 1A 统一 track + GA4 维度 | DebugView 覆盖三工具成功/失败/空 |
| P1-OBS-02 | P1 | `?username=` 可能进入分析 URL（PII/查询泄漏风险） | 工具深链；GA 默认 config 无 `page_location` 清洗 | Phase 1 清洗 page_path；检查 Plausible | Realtime/Plausible 无 username query |
| P1-SEO-02 | P1 | `/api/*` 可被爬且无 `X-Robots-Tag`/`Disallow` | robots Allow `/`；API 200 JSON | 评估 `Disallow: /api/` 或 API `noindex`；避免爬虫耗尽限流 | robots/头变更后抽查；限流日志 |
| P2-SEC-01 | P2 | 缺少 HSTS/CSP/XFO 等安全头 | 生产头为空 | Cloudflare 或 Next headers 渐进加固 | 头存在且不破坏分析/字体 |
| P2-OPS-01 | P2 | 内存缓存 + 单机限流；reload 冷启动 | `lib/cache/*`、`rate-limit`、deploy.yml | 文档化；监控 502/429；必要时共享存储（后期） | 发布后错误率基线 |
| P2-SEO-03 | P2 | 无 `/about`；实体/信任信息分散 | `/about` 404 | Phase 3 GEO 时补 About 或加强 Contact | 索引与内链 |
| P2-SEO-04 | P2 | Sitemap `lastModified` 恒为请求时刻 | `app/sitemap.ts` `new Date()` | 改为内容真实日期或省略 | sitemap 稳定 |
| P3-INFRA-01 | P3 | 合成 bot UA ≠ 真实爬虫 | 本报告 §4 | 站长 GSC/CF 验证 | Inspection 截图入库 |
| P3-PERF-01 | P3 | 无实验室/真实性能基线 | 未跑 LH | 补移动 LH + GSC CWV | 报告附录数值 |
| — | — | **10/12 排名骤降根因** | 无 10/12 提交 | **保持未知**；交叉 GSC/CF/PM2/上游 | 有日志再说，不猜处罚 |

**本阶段未改代码。** 本地工作区另有未提交改动：`components/DataRemovalForm.tsx`、`components/LegalPage.tsx`（与 Phase 0 无关；提交前请站长确认）。

---

## 7. 数据基线（引用 PRD + 本审计增量）

### 7.1 来自 PRD（2026-12-09 站长导出，此处不重新计算）

- GSC 全站约 889 点击 / 23,895 曝光；首页主导；核心词 10/12 后接近归零；品牌词占比在后期点击中极高。
- GA4：约 4,017 活跃用户；AI Assistant 渠道组会话占比高、互动较好；**关键事件 0**。
- 页面浏览：User Finder ≫ Story > Repost（标题可能含浏览器翻译变体）。

### 7.2 本审计新增技术基线（2026-12-09）

| 指标 | 值 |
| --- | --- |
| 可索引 HTML 路由数（sitemap） | 7 |
| 工具数 | 3（profile / stories / reposts） |
| 分析脚本 | GA4 + Plausible（双计） |
| 边缘 | Cloudflare |
| 部署 | Actions → VPS → PM2 |
| 最近功能部署提交 | `b3b35ee` 2026-10-07 |
| 真实 CWV / LH | 未采集 |
| 任务成功率 | **不可测**（无事件） |

---

## 8. 需站长配合提供的数据 / 动作

请将下列材料存入可追溯位置（建议 `docs/baselines/2026-12/`），并在确认 Phase 0 时勾选：

1. **GSC**  
   - 人工处置、安全问题、网页索引、抓取统计截图  
   - URL Inspection：`/`、`/tiktok-story-viewer`、`/tiktok-repost-viewer`（Google 选定 canonical、最近抓取、是否可索引）  
   - 官方搜索状态历史（避免把时间重合当因果）

2. **GA4 Explore**  
   - Date × Session source/medium × Sessions / Engaged sessions / Engagement rate / Avg engagement time  
   - 时区、数据保留设置；按周对照 10/12、11 月初、12 月初  
   - 确认关键事件是否仍为 0

3. **Plausible**  
   - 同期访客/来源摘要；是否记录带 `username` 的 URL

4. **Ahrefs（或同类）**  
   - 当前与历史外链、丢失链接、竞争词导出

5. **SERP 快照**  
   - 目标地区（如 US/ID/SA）移动端：核心词与品牌词，注明日期

6. **Cloudflare**  
   - 10/11–10/13 与近 28 天：WAF、Bot、5xx、流量异常  
   - 是否对 Googlebot / AI 爬虫有挑战页

7. **VPS / PM2 / Actions**  
   - 10/7 部署是否成功；10/8–10/13 有无手动操作、OOM、TikTok 上游大面积失败  
   - 若日志已轮转，明确标注 **未知**

8. **性能**  
   - GSC 核心网页指标；可选：PageSpeed/Lighthouse 移动端 PDF

完成以上后，书面回复是否 **批准进入 Phase 1（1A 埋点优先）**。

---

## 9. 上线 / 回滚建议（本阶段）

- **无生产代码变更**；无需回滚。  
- 注意：向 `master` 推送（含仅文档）会触发 `.github/workflows/deploy.yml` 全量 `npm install && build && pm2 reload`。若仅合入本报告，请站长知悉一次无功能差异的发布窗口。  
- 进入 Phase 1 前保持：**不改首页 Title/H1/核心定位文案**；不改 API 契约；不删 URL。

---

## 10. 文件变更（本阶段）

| 文件 | 动作 |
| --- | --- |
| `docs/reports/phase-0-report.md` | **新增**（本报告） |

未修改：`app/page.tsx`、工具功能、`lib/seo.ts` 中的首页 Title/H1 相关配置、API、部署密钥。

---

## 11. 下一步（待批准）

1. 站长审阅本报告并补齐 §8。  
2. 确认无 P0 抓取/索引事故（若 GSC 显示异常，先开紧急修复分支，仍不算 Phase 1 功能开发）。  
3. 批准后执行 **Phase 1A 埋点**，再 1B 功能质量测试集。  

**状态：Phase 0 技术审计完成，等待站长审查确认。**
