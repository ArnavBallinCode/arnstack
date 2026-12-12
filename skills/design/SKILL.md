---
name: design
description: Design or implement a user-facing interaction with visual and usability checks.
license: Apache-2.0
metadata:
  author: ArnavBallinCode
---

# Design

Adapted by arnstack from Kiro Crew for scoped assignments.

Trace the user goal through the existing screens and design system. Reuse established components and tokens. For an unresolved product choice, show a focused option before a costly implementation. Include loading, empty, error, retry and success states.

Check responsive layouts, keyboard order, focus visibility and accessible names. Examine the rendered result with authorized host tools. Give any independent reviewer only the goal and how to open the UI.

- **Discoverability**: can a first-time user find this feature without
  being told where it is?
- **Plain language**: do labels, empty states, and messages make sense
  without developer jargon?
- **Zero-context comprehension**: does the screen explain itself to
  someone who never read the PR, the docs, or this conversation?

Report the tested viewports, evidence and missing checks. Never claim visual verification from source inspection alone.
