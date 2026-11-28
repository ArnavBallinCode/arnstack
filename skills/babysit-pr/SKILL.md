---
name: babysit-pr
description: Watch a pull request through CI and review, then notify the user when it is ready for them to merge. Use when the user asks to monitor, watch, or babysit a PR.
license: MIT
metadata:
  author: ArnavBallinCode
---

# Babysit PR

Keep watching until the current PR head passes the readiness checks below.
The user owns the merge. During babysitting, never merge, enable auto-merge,
or add the PR to a merge queue. If auto-merge is already enabled or the PR is
queued, tell the user before pushing fixes and get authorization before
changing that setting.

## Waiting

Never write your own watcher, polling loop, or `sleep` loop. Use one watcher
per PR: `watch_pull_request` in T3 Code, `pr-wait` everywhere else. Never run
both on the same PR. Every watcher on a GitHub account shares one rate limit.

### In T3 Code: `watch_pull_request`

Handle the existing checks and comments first. Then call
`watch_pull_request` and end your turn. T3 Code wakes you with a message when
a check fails, the required checks pass, someone comments or reviews, or the
branch conflicts.

- **Only the thread that owns the PR watches it.** If you are a delegated
  child task (a reviewer, an Antigravity review round, any `delegate_task` child), never call
  `watch_pull_request`. The parent owns the PR. Do not watch PRs you are not
  working on.
- **Check readiness on every wake.** A green CI event can arrive before review finishes.
- **Unwatch when you hand off.** A watched thread stays in Working and out of
  the user's inbox. When you stop (ready, blocked, or asking the user a question),
  call `unwatch_pull_request` first. A merge or close ends the watch on its
  own.
- **"Stopped watching, could not read it"** usually means GitHub's rate limit
  is used up. Run `gh api rate_limit --jq .resources.graphql` before you
  watch again. If `remaining` is near 0, wait for `reset` with one background
  command, then watch again. Never watch again in a tight loop.

### Everywhere else: `pr-wait`

Wait with `scripts/pr-wait` from this skill's directory (use its absolute
path).

```bash
pr-wait <pr> [--repo owner/name] [--until ready|green|any-change]
```

It prints one line per real event. It exits 0 when the `--until` condition is
met or the PR merges, 1 when it needs you (a required check failed, conflicts,
unresolved threads, PR closed), and 2 on bad input.

- `ready` (default): required checks green, Greptile or Macroscope reviewed the
  head, and no unresolved threads. Use this to babysit.
- `green`: required checks only. Use it when the repo has no Greptile or
  Macroscope.
- `any-change`: exit on the first event. Use this when CI is already green and you are waiting for review, comments, or another gate. Resume watching if the readiness checks still do not pass.

In Claude Code, run it with the Monitor tool (`timeout_ms: 3600000`), so each
line wakes you. Without a monitor, run it as one long command. It ends on its
own.

Start it again after you push, after you handle an exit 1, and after a resume.
It remembers what it already reported, so nothing that arrived in between is
lost. If it says another pid already watches the PR, do not start a second one.
Kill the old one only if its events do not reach you.

With either watcher: when an event needs no action, end your turn without a
message. Never post or say "still waiting".

## GitHub rate limits

`gh pr create`, `gh pr view`, and `gh pr checks` use GraphQL. When GraphQL is
used up, the REST limit is separate and usually still has room. Use
`gh api repos/<owner>/<repo>/pulls/<n>` to read a PR, and
`gh api repos/<owner>/<repo>/commits/<sha>/check-runs` for checks.

## Reviews

Check CI on the latest head. Review all open feedback, including threads
from earlier commits that still apply. Verify every bot finding against the
source before changing code. Fix real findings and CI
failures, distinguish repository failures from infrastructure flakes, and reply
with a written reason when dismissing false positives.

If the repo has `.macroscope/check-run-agents/*.md`, read those rules before you
reply to a Macroscope finding. Its findings cite them.

Wait for configured review bots that are expected to review this PR, including
advisory bots when their review is pending. Use the repository's configuration
and the PR's checks or review requests to determine which bots are expected.

If a review bot leaves feedback you believe is not worth addressing, reply with
a written reason and resolve the comment. Use the `leaving-pr-comments` skill
for every comment posted on the user's behalf.

Screenshots and videos help as well, when you have a way to upload them.

Keep the PR at the size the user's goal needs. Review loops tend to grow a
PR one cheap-looking fix at a time. Fix real bugs in the intended case.
Decline the rest with a written reason, and list them as follow-ups:
unneeded tests, guards for edge cases that do not matter, extra integration
or compatibility, and small performance costs. Prefer the fix that deletes or
narrows code.

## Ready for the user to merge

Before notifying the user, fetch the latest base and read the live PR again.
Confirm all of the following on the latest head:

- CI has finished and all required checks pass. Address failures in the PR's
  scope. Report any remaining non-required failures and their impact.
- Expected review bots have finished. Required approvals are in place.
  Address unresolved review comments and outstanding change requests. If a
  reviewer must confirm a fix or resolve a thread, keep watching for them.
- The PR is open, out of draft, and mergeable. It is neither behind nor in
  conflict with the base. If the base or head changed in a way that affects
  verification, get fresh proof and wait for checks and review again.

Watcher exit code 0 is a wake-up signal. If any gate is pending, keep watching.
If someone else merges or closes the PR, report that outcome. If an overlapping
PR makes the work obsolete, or a blocker requires a decision from the user,
report the blocker and the next action.

When all gates pass, stop the watcher and notify the user with **Ready to
merge**, the PR link, the verified head, and a short CI and review summary.
Leave the PR open for the user to merge.
