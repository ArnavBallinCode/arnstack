---
name: test
description: Exercise acceptance criteria and regressions independently, or add focused tests when requested.
license: MIT
metadata:
  author: ArnavBallinCode
---

# Test

Adapted by arnstack from Superpowers for scoped assignments.

As an independent sub-agent, leave source and test files unchanged. Reproduce the stated scenario on the supplied revision with disposable data. Include a failure and recovery path. Use existing runners and authorized browser or device tools. Distinguish missing infrastructure from failing behavior.

When assigned to write regression tests, run the failing test against the old behavior, check the failure reason and repeat after the fix.

- [ ] Watched each test fail before implementing
- [ ] Each test failed for expected reason (feature missing, not typo)
- [ ] Tests use real code (mocks only if unavoidable)
- [ ] Edge cases and errors covered

Report the command, revision, observed result, failure reproduction and skipped coverage. Do not change the acceptance criteria.
