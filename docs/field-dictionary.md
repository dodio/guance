# Field Dictionary

## task_journals
- `status`: `OPEN | IN_PROGRESS | BLOCKED | DONE | ARCHIVED`
- `title`: 事项标题
- `brief_md`: 事项背景与目标（支持 markdown 文本）
- `scope`: 事项分类/来源（默认 `task-journal`）
- `tags_json`: 标签数组 JSON
- `created_by`: 创建人（可空）
- `started_at` / `ended_at`: 生命周期时间；当状态为 `DONE/ARCHIVED` 时可写 `ended_at`

## reports
- `filepath`: 相对 `REPORTS_DIRECTORY` 的安全路径
- `theme`: 主题分类（空字符串表示未分类）
- `has_read`: `0 | 1`，是否已读
- `tags_json`: 标签数组 JSON

## task_journal_entries
- `entry_type`: `MEMO | LOG | DECISION | ACTION`
- `source_type`: `AI | HUMAN | SYSTEM`
- `message`: 记录正文
- `payload_json`: 结构化扩展信息（可选上下文、引用、参数等）
- `event_time`: 事件发生时间（可由调用方指定，默认当前时间）

## proposals
- `status`: `PENDING | WITHDRAWN | REJECTED | APPROVED`
- `note`: 人工审批备注/修正意见（可空）
