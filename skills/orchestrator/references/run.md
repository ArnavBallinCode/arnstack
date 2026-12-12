# BRD to delivery

Use the known local arnstack CLI. If absent, substitute `node /absolute/path/to/orchestrator/scripts/run.mjs` using the installed skill directory. This helper requires Node.js 22.20+ and no package install. The user only needs to give the brief or say resume. The parent runs these commands. Add `--goal name` consistently for a named run.

1. Start with `arnstack run BRD.md --compact` or recover with `arnstack resume --compact`. Reuse an existing matching run. Get the BRD path from the request or launcher. Recover it from the private full record only if needed. Inspect the BRD, project instructions and relevant facts from `arnstack memory show` when enabled. Resolve material ambiguity in one short question. Preserve the user's budget, scope and delivery terms. Never echo secrets or store raw requirements, personal data or logs in summaries.
2. Extract stable requirement IDs, user outcomes, constraints, failure paths and exclusions. Map each in-scope requirement to a checkable item. Include at-risk existing behavior in its acceptance condition and identify comparable screens for UI work. Use section identifiers when the document has no IDs. Decide interfaces, storage, migration and rollback in a short design. Follow any required plan approval. Keep GitHub writes separate.
3. Decide whether the goal needs [phases](phases.md). A BRD with more than one subsystem or more than about six items usually does. Submit `phases` instead of `items` and handle tracking as that reference describes. Submit the plan once, with prerequisites first. Include integration work after dependent changes. A team-lead item represents a subsystem with its own scoped briefs. The CLI adds plan review for multiple items and independent review and test for the integrated outcome.

```sh
arnstack flow plan <<'JSON'
{"design":"Use an idempotency key at the order boundary.","items":[
 {"id":"api","requirement":"BRD 2.1","condition":"Repeated requests create one order"},
 {"id":"ui","mode":"design","requirement":"BRD 2.2","condition":"Retry after failure succeeds","after":["api"]}
]}
JSON
```

4. Follow the returned next IDs up to available capacity. Use `arnstack flow brief api` for one assignment. Do not reload the whole plan. Reconcile real host handles before a retry. The parent is the only writer. Follow [dispatch and recovery](dispatch.md). Reserve before launching with `arnstack flow reserve api --compact` and bind the returned handle with `arnstack flow attach api 1 SESSION`. Wait on the host's completion signal. No polling. Use the attempt number shown by reserve.
5. Record `arnstack flow report api 1 "short evidence location"`. Check the result independently. Then use `arnstack flow accept api 1 "verified result and revision"`. Use `block` for external blockers or `reject` for failed evidence in place of accept. Pass `--tokens N` once per known incremental usage, including failed attempts. Never guess missing usage. Stop optional calls at the budget. Only change it with user authorization. Limits based on delayed usage are advisory.
6. After rejecting a plan review, pipe a corrected multi-item plan to `arnstack flow revise` before implementation. Resolve blocked work with `arnstack flow reopen api`. For integration defects, reject the failed check, settle active dependent sessions, reopen the affected implementation, fix and rerun dependent checks. Reconcile changed plans before a new goal. Review and test must use separate fresh sessions on the same final checkout. Review reports findings only. Test exercises behavior without editing product code. Review the final diff, verify all requirement IDs and run relevant integration checks. A changed checkout invalidates stale checks.
7. For a phased goal, deliver and `flow ship` each phase before its successor starts, then update the epic and phase issue. In delivery use the user's explicit workflow, for example full-stop, work-later or full-send, with its own approval, review and merge rules. Otherwise hand back the local diff. If delivery changes code, repeat affected checks. Use `arnstack flow finish "local handoff or approved delivery URL and proof"` only after actual delivery. Private learning refreshes supported facts. Summarize what passed and any remaining limitations in a few lines.

Budget effort by task. Economy serializes work. Balanced allows two concurrent assignments. Thorough allows four. Avoid extra model calls for unchanged state, confirmations already given, redundant reviews or routine parsing. Keep logs out of the parent unless a check fails.
