# Phase 1 Report — 工具质量与可观测性

| 字段 | 值 |
| --- | --- |
| PRD | `docs/TOKLOOKUP_GROWTH_OPTIMIZATION_PRD.md` Phase 1 |
| 日期 | 2026-12-09 |
| 前提 | 站长批准进入 Phase 1（对话确认） |
| 范围 | **1A 埋点 + URL 清洗**；**1B 解析/边界审查 + 35 例公开探针**；未改首页 Title/H1；未进入 Phase 2+ |
| 生产代码 | **尚未部署**（本机改动待站长合并/推送后由 Actions 发布） |

---

## 1. 结论摘要

1A 已落地：统一 `track()`、三工具终态事件、GA4 `page_location`/`page_path` 清洗、Plausible `transformRequest` 去掉 `username`/`q`。数据字典见 `docs/analytics-data-dictionary.md`。

1B：公开样本校正后 **35/35** 达到预期终态；**Region 在当前 TikTok 公开嵌入数据中经常缺失**（样本 0/20），且页面里的 `"region":"US"` 属于 `webapp.app-context`（爬取侧语境），**禁止**当作账号地区。私密号、竞品并排、移动端实验室、GA DebugView **未在本机完成**，需站长上线后验证。

---

## 2. 文件变更

| 文件 | 变更 |
| --- | --- |
| `lib/analytics/types.ts` | 新增事件/属性类型 |
| `lib/analytics/sanitize.ts` | 分析 URL 清洗 |
| `lib/analytics/track.ts` | 统一 `track` / 时长分桶 |
| `lib/analytics/lookup.ts` | 提交/成功/失败/地区/Story/Repost 助手 + 请求去重门闩 |
| `components/GoogleAnalytics.tsx` | 清洗后的 `page_location` / `page_path`；`anonymize_ip` |
| `components/PlausibleAnalytics.tsx` | `transformRequest` 删除敏感 query |
| `components/LookupTool.tsx` | User Finder 埋点 |
| `components/StoryLookupTool.tsx` | Story 埋点 |
| `components/RepostLookupTool.tsx` | Repost 埋点 |
| `components/CopyButton.tsx` | 可选 `copy_result` |
| `components/ProfileCard.tsx` | Region / Account created 限制说明；复制埋点 |
| `tests/analytics.test.ts` | 新增 |
| `tests/parser.test.ts` | 用户名边界用例增强 |
| `scripts/quality-probe.ts` | 1B 探针 |
| `docs/analytics-data-dictionary.md` | 指标与 GA/Plausible 配置 |
| `docs/reports/phase-1-quality-matrix.md` | 质量矩阵 |
| `docs/reports/phase-1-quality-probe*.json/log` | 探针原始结果 |
| `package.json` | test 纳入 analytics；`quality:probe` |

---

## 3. 1A 埋点设计（已实现）

### 事件流

- 空输入 → 仅 `validation_error`（无 `lookup_submit`）
- 有效提交 → `lookup_submit` → 恰好一次 `lookup_success` **或** `lookup_failed`
- 进行中再次提交 → `lookup_retry`；旧响应用序号门闩丢弃（防双终态）
- User 成功 → 额外 `region_found` / `region_missing`（不猜测）
- Story/Repost → 额外 `*_load_success` / `*_load_failed`；空列表用 `result_state=empty` 且仍计 `lookup_success`
- 复制 User ID → `copy_result`（无字段内容）

### 隐私

- Props 白名单：`tool_type`、`entry_point`、`error_type`、`result_state`、`duration_bucket`、`duration_ms`
- 不发送用户名 / 原始错误 / 资料
- GA 与 Plausible 均清洗 `username`、`q`

### 关键事件建议

**仅**将 `lookup_success` 标为 GA4 关键事件（见数据字典）。不要同时标记 `story_load_success` 等子事件。

---

## 4. 1B 质量结果

详见 `phase-1-quality-matrix.md`。

| 指标 | 值 |
| --- | --- |
| 校正后探针通过率 | **35/35 = 100%**（内部目标 ≥95%） |
| Profile 成功时延 | 约 1.1–3.2s |
| 样本地区可用率 | **0/20 = 0%**（上游字段缺失，非把 app-context 当账号地区） |
| 单元测试 | **24/24 pass**（含 analytics + username） |
| `tsc --noEmit` | 通过（无 TS error） |
| eslint（改动文件） | 仍有 3 处既有 `set-state-in-effect`（recent searches 读取）；本阶段未重构 |

### 未覆盖 / 未知

- 经同意的私密账号
- 主动 429/超时压测
- 移动端真机 / Lighthouse
- 与 2–3 竞品并排截图
- 生产环境 DebugView / 广告拦截实机（需部署后）

---

## 5. 验收对照

| 验收项 | 状态 |
| --- | --- |
| 统一 track；脚本不可用不影响工具 | **代码完成**；生产待验证 |
| 有效提交 / 终态各一次；空输入 validation；去重 | **代码完成** |
| 无 PII 进事件；清洗 page URL | **代码完成** |
| region_found/missing；story/repost load 事件 | **代码完成** |
| 测试场景通过；成功率目标 | 公开探针 **通过**；私密/竞品/移动 **未完** |
| 上线后 7–14 天 × ≥100 终态/工具 | **待部署后** |
| 数据字典与仪表盘说明 | **已写**；GA 自定义维度需站长后台注册 |

---

## 6. 测试命令

```bash
npm test
npx tsc --noEmit -p .
npm run quality:probe
# ONLY_IDS=n01,n02 BASE_URL=http://localhost:3000 npm run quality:probe
```

---

## 7. 上线 / 回滚

1. 审查 diff → 合并 `master` → 现有 Actions 部署 PM2。  
2. 站长按数据字典配置 GA4 维度与关键事件；Realtime/DebugView 走通：空输入、成功、not_found、深链。  
3. 回滚：还原本报告「文件变更」所列提交即可恢复无埋点行为；分析脚本清洗亦可一并回滚。  
4. **不要**为提高地区可用率而改读 `webapp.app-context.region`。

---

## 8. 建议基线目标（上线 14 天后复盘）

| 指标 | 建议内部目标 | 备注 |
| --- | --- | --- |
| 终态覆盖率 | ≥95% | submit 与终态事件比 |
| 可用测试集成功率 | ≥95% | 已达；线上另计 |
| 地区可用率 | **观测、不设虚高目标** | 本样本 0%；随上游变化 |
| P95 `duration_ms` | 先建基线再定 | 事件分桶已具备 |

---

## 9. 需站长立即配合

1. 合并并部署本 Phase 1 代码。  
2. GA4：注册自定义维度；关键事件仅 `lookup_success`。  
3. DebugView 验证三工具路径 + 带 `?username=` 着陆页的 `page_location` 无句柄。  
4. Plausible：确认 Top Pages 无 username query；自定义事件可见。  
5. （可选）提供经同意私密号、竞品并排记录，补全 1B 缺口。  
6. 确认是否批准 **Phase 2**（搜索意图调研后再动 Region Finder 页）。

**状态：Phase 1 开发与探针完成，等待部署验证与站长确认后再进入 Phase 2。**
