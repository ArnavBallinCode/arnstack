---
name: agy-loop
description: Review a code change with a Gemini model from Antigravity, fix confirmed findings, and re-review until the final diff is approved or the review budget ends. Use for "agy loop" or when full-send calls it.
license: MIT
metadata:
  author: ArnavBallinCode
---

# Antigravity review loop

Use one Gemini reviewer through Antigravity. The parent owns edits, checks, and publication. The reviewer reads code and reports findings.

1. Record the task intent, changed paths, base SHA, and checks. For a PR, use its actual base repository and branch. For local work, use the merge base with the intended target. Include relevant untracked files and leave unrelated work out. Keep a snapshot of the exact diff for each round.
2. In T3 Code, check orchestration capabilities before the first delegation. Select an enabled Antigravity instance and a Gemini model it advertises. Honor any named model. Otherwise pick an available general-purpose Gemini review model. Use a fresh asynchronous `delegate_task` with the review role for each round. Pass the repository path, base SHA, head, scope, checks, and where to read any uncommitted files. Follow the tool's continuation instructions. Outside T3 Code, use a configured Antigravity review integration if it can access the exact same diff. If Antigravity or the requested model is unavailable, report the blocker.
3. Ask for an independent read-only review of correctness, regressions, and the task's acceptance criteria. Have Gemini trace side effects through existing consumers beyond the diff and cite the regression coverage or gaps. For UI impact, ask for the closest existing screen, whether shared components and interaction patterns are reused, and evidence for any inconsistency. Prohibit edits, commits, PR activity, and further delegation. Ask for `APPROVE` or `CHANGES` and stable finding IDs, severity, file and line, concrete impact, and a suggested minimal fix. Keep the scoped files steady while the reviewer reads.
4. Verify findings against the code. Fix confirmed issues with the smallest change and rerun covering checks. Record disputes and scope decisions with evidence. Give each new reviewer the ledger and the latest diff. Review the full scope in round one, then focus on changed behavior and open findings.
5. Use up to three rounds by default. Stop on approval of the current behavior diff when material findings are resolved. If review fails, confirm any failed task is stopped before retrying. Timeouts, stale approvals, unresolved issues, or budget exhaustion leave the review incomplete.

Report the actual Gemini model, rounds, verdict, and unresolved findings. Return control to the calling workflow. A blocked review cannot satisfy full-send's review step.
