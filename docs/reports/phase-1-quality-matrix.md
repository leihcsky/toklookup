# Phase 1B Quality Matrix

| 字段 | 值 |
| --- | --- |
| 日期 | 2026-12-09 |
| 目标 | https://toklookup.click |
| 方法 | `scripts/quality-probe.ts`（延迟 6.5–7s，遵守约 10 req/min） |
| 竞品对照 | **未执行**（无自动化、未人工并排记录） |
| 私密号 | **未测**（无经同意的私密账号样本） |

## 汇总

| 批次 | 用例 | 通过 | 说明 |
| --- | --- | --- | --- |
| 初跑 | 35 | 30（85.7%） | 5 个「不存在」句柄超过 24 字符，被规范成 `invalid_username`（探针缺陷，非产品回归） |
| 重跑 `n01–n03,s04,r04` | 5 | 5（100%） | 改用 ≤24 字符虚构句柄后均为 `not_found` |
| **校正后有效集** | **35** | **35（100%）** | 用重跑结果替换初跑失败行 |

Profile 成功 20/20 公开样本；其中 **region 字段全部缺失**（见下）。Story 样本多为 `no_stories`（允许）；Repost 样本 3/3 `success`。

原始 JSON：`phase-1-quality-probe.json`、`phase-1-quality-probe-retry.json`。

## Region 可用性（重要）

| 观察 | 证据 |
| --- | --- |
| 生产 API `@tiktok` → `region: null`，但有 `userId` / `createdAt` | 实测 `GET /api/tiktok/profile?username=tiktok` |
| 服务端拉取的 `__UNIVERSAL_DATA_FOR_REHYDRATION__` 中 `userInfo.user` **无** `region` 键 | `scripts/debug-region` 一次性探测（已删）；`userHasRegionKey: false` |
| HTML 中出现的 `"region":"US"` 来自 `webapp.app-context.region`（**请求/浏览语境**，不是账号国家） | 同次 HTML 上下文截取 |
| **结论** | 当前公开页嵌入数据经常不包含账号 `user.region`。不得把 `app-context.region` 当作账号地区。地区可用率基线按本样本为 **0/20**；`region_found`/`region_missing` 埋点用于持续观测，不编造地区。 |

## 场景覆盖

| 场景 | 结果 |
| --- | --- |
| 正常公开资料 | Pass（20） |
| `@` / URL / 首尾空格 | Pass（p03/p11/p12） |
| 非法输入 / 过短 / 非 TikTok URL | Pass（i02–i04）；空输入仅客户端校验 |
| 不存在用户（合法长度） | Pass（重跑） |
| 无活跃 Story | Pass（`no_stories`） |
| 有公开 Repost | Pass |
| 私密账号 | **未覆盖** |
| 限流 / 超时 | **未主动压测**（避免伤生产） |
| 移动端手工可用性 | **未执行** |
| 竞品并排 | **未执行** |

## 时延（初跑成功 profile，ms）

约 1.1–3.2s；中位大约 2.1–2.2s（粗算，非严格 P50 库）。Story/Repost 首屏约 2.1–3.7s。建议上线后用 `duration_bucket` / `duration_ms` 事件重算 P50/P95。

## 文案与边界（代码审查）

| 项 | 状态 |
| --- | --- |
| Region 来源说明 | ProfileCard hint 已写明公开 `region` 字段、非 GPS/国籍；FAQ 一致 |
| Account created | 已注明来自公开 `createTime`，空白=不可用而非估算 |
| 错误提示 | 使用 `USER_MESSAGES` / `STORY_MESSAGES` / `REPOST_MESSAGES`，无内部堆栈 |
| 不获取私密内容 | 维持既有 private / 无登录边界 |
