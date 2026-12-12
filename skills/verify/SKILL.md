---
name: verify
description: Verify completion claims against current execution evidence before accepting work or handing it off.
license: MIT
metadata:
  author: ArnavBallinCode
---

# Verify

Adapted by arnstack from Superpowers for scoped assignments.

Map each requirement to an observable check. Run the relevant check on the actual integrated revision. Read the full result, exit status and failures. Recheck affected behavior after edits.

| Claim | Requires | Not Sufficient |
|-------|----------|----------------|
| Tests pass | Test command output: 0 failures | Previous run, "should pass" |
| Linter clean | Linter output: 0 errors | Partial check, extrapolation |
| Build succeeds | Build command: exit 0 | Linter passing, logs look good |
| Bug fixed | Test original symptom: passes | Code changed, assumed fixed |
| Regression test works | Red-green cycle verified | Test passes once |
| Agent completed | VCS diff shows changes | Agent reports "success" |
| Requirements met | Line-by-line checklist | Tests passing |

Keep unavailable checks open. Give the parent the shortest evidence that supports each verdict. Never infer permission to publish from verification.
