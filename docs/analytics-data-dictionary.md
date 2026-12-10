# TokLookup Analytics Data Dictionary（Phase 1A）

最后更新：2026-12-09

## 原则

- 埋点失败不得影响查询工具。
- **不发送**用户名、完整查询 URL、User ID、资料正文、原始错误文案。
- 仅低基数枚举与时长分桶；`duration_ms` 为整数毫秒（可用于分布，不作用户标识）。
- 仅写入 GA4；广告拦截 / 无脚本时静默跳过。

## 站长配置（上线后必做）

### GA4

1. 管理 → 自定义定义 → 自定义维度（事件范围）注册：
   - `tool_type`、`entry_point`、`error_type`、`result_state`、`duration_bucket`
2. 自定义指标（可选）：`duration_ms`
3. **关键事件**：仅标记 `lookup_success`（不要同时把 `story_load_success` / `repost_load_success` / `region_found` 标成关键事件，避免重复计数）
4. DebugView / Realtime 验证：空输入、成功、not_found、network（断网）、深链 `?username=`
5. 确认自动收集的 `page_location` 在带 `username`/`q` 的着陆页上已被清洗（代码侧 `gtag config`）

## 事件

| 事件 | 何时触发 | 建议用途 |
| --- | --- | --- |
| `validation_error` | 空输入提交 | 表单质量；**不计入**提交率分母的有效提交 |
| `lookup_submit` | 每次有效非空提交（含深链/最近搜索） | 提交率分子 |
| `lookup_success` | 每次成功终态（含空结果 `no_stories` / `no_reposts`） | **唯一**建议关键事件；成功率分子 |
| `lookup_failed` | 每次失败终态 | 成功率分母的失败部分 |
| `lookup_retry` | 上一请求未结束时再次提交 | 体验/急躁点击 |
| `region_found` / `region_missing` | 仅 User Finder **成功**拿到 profile 后（`profile.region`） | 账号地区可用率 |
| `posting_country_found` / `posting_country_missing` | 仅 User Finder **成功**拿到 profile 后（是否有 `postingCountry`；不发送国家码） | 发帖国可用率 |
| `story_load_success` / `story_load_failed` | Story API 可解析成功或失败 | 工具细分；勿标关键事件 |
| `repost_load_success` / `repost_load_failed` | Repost 首屏同理 | 同上 |
| `copy_result` | 复制 User ID 等（无字段内容） | 可选参与度 |

## 属性枚举

| 属性 | 取值 |
| --- | --- |
| `tool_type` | `user` \| `region` \| `story` \| `repost` |
| `entry_point` | `form` \| `deep_link` \| `recent` |
| `error_type` | `not_found` \| `private_or_unavailable` \| `rate_limited` \| `upstream` \| `timeout` \| `network` \| `unknown` |
| `result_state` | `complete` \| `partial` \| `empty` |
| `duration_bucket` | `0_100` \| `100_300` \| `300_800` \| `800_2000` \| `2000_5000` \| `5000_plus` \| `unknown` |

## 指标公式

| 指标 | 公式 | 计数单位 |
| --- | --- | --- |
| 提交率 | 含 ≥1 次 `lookup_submit` 的会话 / 工具着陆会话 | 会话 |
| 成功率 | `lookup_success` / (`lookup_success`+`lookup_failed`) | 事件（亦可做会话版） |
| 终态覆盖率 | (`lookup_success`+`lookup_failed`) / `lookup_submit` | 事件 |
| 地区可用率 | `region_found` / (`region_found`+`region_missing`) | 事件 |
| 发帖国可用率 | `posting_country_found` / (`posting_country_found`+`posting_country_missing`) | 事件 |
| 空结果率 | `lookup_success` 且 `result_state=empty` / 全部 `lookup_success` | 事件 |

上游限流（`error_type=rate_limited`）与 `upstream` **单独报告**，不并入“产品逻辑失败”叙事。

## 每周仪表盘建议

1. 三工具：submit / success / failed / 终态覆盖率  
2. `error_type` 分布  
3. `duration_bucket` 与（若启用）`duration_ms` 百分位  
4. 渠道：GA4 Session source/medium × 上述事件  
5. 地区可用率趋势  

上线后收集 **7–14 天**，每主要工具尽量 ≥100 次有效终态再评估（样本不足则延长）。
