# Private goal checkpoints

Use one stable, lowercase goal ID per goal. The parent is the only writer. Use the known arnstack CLI from this project or the user's installation. Never download a CLI to read private state.

1. On resume run `arnstack checkpoint show <goal-id>`. Check active handles with the host before restarting anything. If the checkpoint is unavailable, recover the outstanding work from the host. Do not assume it finished.
2. Save all items together. Start with version 0 for a new goal. For further saves use the exact version returned by show. Keep summaries short. Never include secrets, raw logs or chat history.

```sh
arnstack checkpoint save checkout-fix <<'JSON'
{"version":0,"items":[
  {"id":"fix","mode":"build","condition":"A double click creates one order","status":"running","handle":"sub-agent-1"},
  {"id":"check","mode":"test","condition":"A failed order can be retried","status":"queued"}
]}
JSON
```

3. For a running item record its actual host handle. Use reported when a sub-agent claims completion. Record accepted only after checking the evidence, with evidence and revision fields. Other statuses are queued, blocked and rejected.
4. On a version conflict read again and reconcile before saving. A changed or unavailable Git revision requires rechecking the affected items. Even when HEAD is unchanged, confirm pending edits and host task state. A stored verdict is a record of an earlier check. It never grants permission to publish or merge.
