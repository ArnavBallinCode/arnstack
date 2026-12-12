# Two-pass review

Adapted from gstack's pre-landing checklist. The reviewer reports findings only. Skip checks unrelated to the changed behavior. Treat prompts, templates and skill Markdown as executable instructions when assessing impact.

## Establish scope

Review the merge-base diff from the caller, including its selected uncommitted and new source. Use the caller's detected base, not a hardcoded branch. If the requested checkout or revision is unavailable, report the gap. Classify changes as documentation, CI and infrastructure, tooling, application or mixed. Check the actual shipped artifact and the acceptance criteria. A plan review instead checks coverage, dependencies, ownership, decisions and rollback before implementation.

## Pass one — correctness and data safety

- Check permissions, tenant boundaries and consent at each entry point, including cached results and retries. Treat model and tool outputs as untrusted data. Check validation before writes and external actions.
- Check state transitions for read-check-write races, duplicate events and late results. Concurrent updates can skip or double-apply transitions. Check cancellation while a request is pending, replay after a lost response and recovery after a partial write.
- Verify migrations, defaults, empty values, backwards compatibility and rollback. Trace every reader of a new enum value. Check that approval and evidence belong to the delivered revision.
- Look for a disabled check, weakened assertion or new bypass. Verify the failure case still fails. Check unbounded retries or paid work that can outlive a budget.

## Pass two — regressions and maintainability

- Check special values, module initialization, environment changes and ordering of side effects relative to early returns and errors. Compare widened or narrowed guards with the task.
- Trace repeated queries, nested scans, payload growth and avoidable model calls through representative inputs. Check error, loading and empty UI states, keyboard access and focus restoration when applicable.
- Verify new files reach the distribution, commands run on supported platforms, CI covers the path and tests distinguish a regression from a timing failure.
- For each confirmed problem inspect sibling commands, consumers and equivalent paths. Group related instances into one finding. Cite the highest demonstrated impact and the smallest correction. State which paths could not be verified.

A clean report requires the relevant checks above. Never invent findings to satisfy a quota. Leave edits and publication with the parent.
