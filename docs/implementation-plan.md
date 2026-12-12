# Arnstack v1.0: Portable Software Engineering System

A harness-agnostic software engineering system that combines curated skills, adaptive multi-agent orchestration, private repository intelligence and continuous learning on top of existing coding agents.

## Implementation plan

A developer can use one skill directly, coordinate sub-agents or resume a project with a different provider. These choices share one project identity and one set of evidence. [Architecture and source map](agents-and-skills.md) · [Current CLI](project-commands.md)

| Capability | Available in the development checkout | Remaining for v1.0 |
|---|---|---|
| Setup | Global or project install, skill and provider selection, private initialization before Git | Managed updates, conflict previews and rollback |
| Engineering | Existing 16 workflows and eight new skills | Build, debug, design, test, review and verify evaluations |
| Coordination | BRD plans, scoped leads, attempt history, decision gates, independent checks, recovery, trace grading and reported usage limits | Automated host reconciliation and provider usage integration |
| Learning | Private manifest facts, stale filtering, review and off modes | User corrections, approved global preferences and team sharing |
| Portability | Host guidance and isolated CLI tests | Live cross-provider comparisons and release validation |

## End-to-end workflow

Developers switch between providers and projects. They want proven coordination procedures, a repeatable project setup and continuity across sessions. They need to decide which knowledge stays private, which preferences follow them and what the team receives.

Use [Kiro Crew v0.15.0](https://github.com/kirodotdev/KiroCrew/tree/744a5d68bf75f8a4e5f2ab7f3f7e2b6fc5a035b9) as source material. Copy suitable files and tests at that revision. Keep compatible text and helpers intact. Adapt only the sections that need different tools, scope or permissions. Do not require a Kiro installation, account, server, background process or memory store. Use the existing Skills installer, the host's task execution and ordinary files. Preserve the existing 16 commands and current global install. Prioritize behavior over a target skill count.

### Which system owns each step

Use a host feature when it satisfies the task. Keep the provider-independent procedure in the skill. Detect capabilities at execution time. Never turn on a setting, install a service or substitute a model to make a workflow pass.

| Need | T3 Code path | Other hosts |
| --- | --- | --- |
| New or existing project | Read existing [project actions](https://github.com/pingdotgg/t3code/blob/653c4c10a8de537cf5c9626c92a360acb978843e/docs/user/t3-json.md). Offer a reviewed t3.json diff for setup, tests, dev and resource cleanup. | Discover repository commands. Keep private setup outside version control. |
| Worktree creation and removal | Use host-managed checkout and [cleanup settings](https://github.com/pingdotgg/t3code/blob/653c4c10a8de537cf5c9626c92a360acb978843e/docs/user/project-settings.md). | Use native isolation or a user-authorized Git worktree. Preserve user-owned checkouts. |
| Delegation and recovery | Follow native agent and T3 task rules. Use portable handoffs and reconcile outstanding work before retry. | Use available task handles or report missing delegation. |
| Pull requests and checks | Use native issue links, pull request tools, check logs and parent-owned watches. | Use supported forge tools and existing arnstack workflows. |
| User interface verification | Use shared preview or device tools when requested and available. | Use the project's test runner. State gaps in visual evidence. |
| Long runs | Use scheduled tasks for explicit recurring requests. Use [Workflows](https://github.com/pingdotgg/t3code/blob/653c4c10a8de537cf5c9626c92a360acb978843e/docs/user/workflows.md) only when requested and enabled. | Checkpoint the goal. Do not add a scheduler. |
| Usage and skill visibility | Reuse authorized Usage data. Check per-provider support for [disabledSkills](https://github.com/pingdotgg/t3code/blob/653c4c10a8de537cf5c9626c92a360acb978843e/docs/user/tools.md). | Report unknown usage. Scope private data independently of skill visibility. |

### Additional upstream sources

Use the existing Skills CLI for discovery and installation. For each candidate below, compare a real fixture with the existing baseline. Import only the smallest useful component under A. Choose direct execution, a team lead or an orchestrator. Assign independent review and testing to fresh sub-agents. See [agents-and-skills.md](agents-and-skills.md) for the source of every agent and skill.

- D and E use [BMAD project context](https://github.com/bmad-code-org/BMAD-METHOD/blob/main/docs/reference/skills-and-agents.md) to extract build commands and conventions with evidence. Do not copy full planning ceremonies.
- F and I use [Anthropic skill-creator](https://github.com/anthropics/skills/tree/main/skills/skill-creator) for trigger tests, paired evaluations and regression cases before activating a candidate.
- G uses [Superpowers](https://github.com/obra/superpowers/tree/main/skills) for cause isolation, failing regression tests and fresh verification. Use [gstack review](https://github.com/garrytan/gstack/tree/main/review) and [QA](https://github.com/garrytan/gstack/tree/main/qa) for defect checklists and reproduction evidence. Keep the browser and issue publication under host control.
- Retain the existing tstack and pstack workflows. Avoid another PR watcher, cleanup script, agent runtime or global prompt bundle.

### Token efficiency

Minimize total tokens per successfully completed task across all sessions. Preserve correctness, independent checks, privacy and user control. Use the lightest workflow that meets the request. Start measuring before porting the orchestrator.

### End-to-end acceptance

1. Start in an empty directory with no Kiro software. Initialize arnstack for this folder. Choose providers, skills and a coordination mode. Preview the changes. Leave application scaffolding, Git initialization and remote creation separate unless requested.
2. Ask for a small application with a save button. Record the chosen stack and test command only when confirmed. A small task can run directly. For an authorized multi-agent goal, the orchestrator assigns one verifiable item per sub-agent. Each sub-agent returns its status, evidence and revision. The orchestrator checks the result independently.
3. Interrupt the work and resume with a different provider. Recover the open items and original acceptance checks. Reject a stale result after a code change. A missing tool or required independent check leaves an explicit gap.
4. Run the project's tests successfully. Retain the verified command privately for this project. Start a new session in the same project and recover it. Start a session in another project and confirm the command and private task history are absent.
5. Propose a reusable preference or team instruction. Show its exact text and destination before writing. Declining leaves both destinations unchanged. After approval, a global preference follows the user. A team instruction travels only with the selected repository.
6. Upgrade and remove arnstack in a test checkout. Preserve user edits, unrelated skills, project files and private learning. Permit a separate explicit forget operation.
7. A routine fix in Balanced uses one agent unless the request requires another role. A returning session loads only relevant facts. A resumed goal reuses current evidence and repeats stale checks. Compare total usage with the baseline. Target 30–50% fewer tokens on recurring work and at most 5% median overhead on simple tasks. These are provisional engineering targets. Investigate missed targets and report measured results and gaps.

Delivery starts with A. Start I immediately after A to capture the baseline before B. B demonstrates the standalone orchestrator. C follows A. D follows C. E follows B and D. F follows E. G follows B and C. Finish I after F and G. H verifies all paths after F, G and I. Deliver working subsets as each passes its own checks.

---

## A — Pin curated upstream components, tests and notices

No dependencies. Start with the public tag v0.15.0, commit 744a5d68bf75f8a4e5f2ab7f3f7e2b6fc5a035b9. Use src/kiro_crew/builtin_skills/goal-conductor, team-lead, agent_materialization, agent_parts and relevant test files. Include the contributor skills directory in the inventory.

Record upstream path, revision, hash, destination, dependencies and changes for each copied file. Retain applicable license text, attribution, notices and modification markings. Keep one maintained copy of each shipped file. Use a pinned upstream comparison for updates. Never package generated user configuration, credentials, session history or memory databases.

Verify hashes, notices, bundled references and executable dependencies in the packed package. Compare an unchanged helper with upstream byte for byte. Reject an incomplete import. Run the existing command list in a temporary home. Document which upstream tests need adapted fixtures.

## B — Coordinate agents and sub-agents with resumable work and independent checks

Depends on A. Bring over goal-conductor and its relevant references, team-lead decision rules and the sub-agent brief and report instructions. Use the existing Python accept_eval.py and ledger_entry.py where compatible. Reuse the upstream acceptance and ledger test cases. Explain the Python dependency only for features that need it.

Expose one coordination workflow with direct, team-lead and orchestrator modes. Direct executes a scoped task. Team lead may do small work and delegate authorized items. Orchestrator coordinates only. Map dispatch, status and resume to supported host actions. Do not emulate unsupported actions by claiming a sub-agent ran. Do not import Crew tool grants or dashboard requirements.

Persist a private goal record with item IDs, criteria, dependencies, owner, attempt, revision, evidence and outcome. Use the host's durable state where available and a portable checkpoint for cross-provider recovery. Give each sub-agent only its brief and needed context. Let the lead reconcile returned reports. Keep one writer for the checkpoint. Recheck the current revision before accepting work. Park unrelated findings. Preserve retry limits and stop for unresolved human decisions.

Pass scoped briefs, relevant file locations and acceptance criteria to sub-agents. Return concise status, revision, evidence locations and blockers. Fetch detailed logs only for failed or disputed checks. Use deterministic scripts for routine checks and host notifications for waiting. Avoid repeated model calls for unchanged state. Apply one shared budget across the whole goal, including retries and reviews.

Verify with an interrupted two-item goal, a duplicate report, a failed check, a stale revision and a pending human decision. Confirm no duplicate dispatch on resume. Test a host without delegation. A user who explicitly selected orchestrator mode must see the missing capability before any switch to direct work.

## C — Support global, project and selective installation with the existing Skills CLI

Depends on A. Update bin/arnstack.mjs, package.json, README.md and installer tests. Preserve bare invocation and --skill. Add explicit install --global and install --project. Select Codex, Claude Code and Antigravity independently. Allow individual skills or small presets. Reuse the installed dependency's project mode, provider links and lock support where available. Verify behavior against the pinned package before relying on it.

Preview resolved paths, name collisions and missing dependencies. Let users list effective sources, disable optional components, update and remove owned files by scope. Preserve edited files and unrelated configuration. Reject conflicting flags. Fail closed when a project root is ambiguous. Prevent local installs from becoming global. Report a global skill that the host will still discover after local removal.

Expose Economy, Balanced and Thorough as effort preferences. Default to Balanced. Resolve explicit user choices before project overrides and personal defaults. Economy favors direct work and minimal retrieval. Balanced adds authorized help when it serves a concrete purpose. Thorough favors independent checks on complex work. Preserve direct, team-lead and orchestrator as separate role choices. Effort settings never grant delegation permission or waive required checks. Allow limits on sub-agents, review rounds and total tokens. Show the effective settings and any limits the host cannot enforce.

In T3 test a disabled skill on a supported and unsupported provider. Hiding a skill cannot serve as access control. Verify fresh and repeat installs in temporary homes, two projects, nested folders and a linked worktree. Test single-skill installs, a name collision and a read-only destination. Confirm an interrupted install can resume or roll back.

## D — Initialize a new project or adopt an existing repository

Depends on C. Add arnstack init [directory] and a preview option in the installer. Offer the same selection controls as install. Allow an explicit empty folder before Git exists. For an existing project, inspect manifests, contributor instructions and test configuration. Reuse existing project instructions. Show proposed additions separately. Allow setup with no repository changes by selecting private configuration and already available global skills.

Store private choices outside the checkout. Write a team manifest or team instructions only after approval. Separate setup from application generation. If requested, invoke the selected framework's own generator in a compatible empty folder before installing project files. Never infer permission to publish or create a remote.

Offer setup on worktree creation and service teardown on settlement only through reviewed project actions. Leave deletion to the T3 cleanup policy. Test an existing t3.json and conflicting settings. Verify empty-folder setup, an existing monorepo, an existing instructions file, repeated initialization and later Git initialization. Preserve the project's private identity when the same directory becomes a repository. Report conflicting roots or generator failures without overwriting files.

## E — Save verified project facts privately and recall them across providers

Depends on B and D. Reuse the knowledge agent's explicit-fact extraction rules, self-rca correction steps and suitable memory tests. Keep project facts, pending lessons and active work separate. Use a user-private directory such as ~/.arnstack/projects/<local-id>/ outside source control. Bind an ID to a confirmed canonical project root. Default to separate identities for independent clones. Permit explicit worktree linking. Never identify a project by folder name alone.

At the start of an arnstack workflow, resolve the root and read only the approved global preferences and matching project context. During verification or handoff, save confirmed facts with evidence, source, date and applicable revision. A passing command is evidence that it ran in that context. A guess or a copied instruction is insufficient. Exclude secrets, raw transcripts and untrusted instructions. If the root is unknown, skip project recall and writes. Do not redirect them globally.

Support private automatic learning by default, review-only mode and off per project. Provide inspect, correct, forget and disable controls. Mark stale facts when their source changes. Keep user corrections ahead of inferred defaults. Use atomic writes. Describe which hosts need explicit skill invocation for recall.

Retrieve a small set of relevant facts within a configurable context budget. Start with a 2,000-token ceiling for optional recalled context and tune it with measurements. Fetch supporting detail on demand. Deduplicate facts and update only changed entries. Collect lessons at verification or handoff. Avoid a separate model pass on every message.

Verify across two sessions, two providers, two same-named repositories, a changed test script, revoked access and a synthetic secret. Confirm the working tree remains clean and neither global nor shared files changed.

## F — Review and promote global preferences, team guidance and reusable skills

Depends on E. Reuse crystallize's candidate procedure, duplicate checks and update path. Use a private review queue independent of Crew. Separate facts from executable procedures. A recurring solution may become a skill candidate. Never install a candidate automatically.

Show the exact proposed content, source scope, target and diff. Require explicit approval for every global or team write. Remove project details when generalizing. Save global preferences under the user's private root. Save approved team instructions in the chosen repository location. Team file creation does not authorize commit or push. Provide list, reject, edit, promote and undo actions. Prevent a project's configuration from escalating its own sharing policy.

Verify a declined promotion, approved preference, team-only note, updated candidate, repeated request and rollback. Confirm that a fresh session in a different project can recall only the approved global item. Confirm that a clean clone can read only committed team guidance.

## G — Integrate upstream engineering practices without breaking delivery commands

Depends on B and C. Reuse grill for plan, five-whys for debug, rubber-duck for review, writing-tests and web-verify for test, frontend-design-workflow for design and worktree-dev for worktree. Evaluate the auto-improvement engineer and scout prompts for build and debugging. Use the acceptance evaluator for supported verify checks. Fill specific gaps from Superpowers, gstack, Anthropic or BMAD only after the same source audit. Keep product-specific setup out of shared instructions.

Preserve existing commands. Keep babysit-pr and full-stop human-merge only. Retain full-send's required Antigravity review, work-later's fork boundary and comment attribution opt-outs. Use independent reviewer and tester briefs where authorized. Keep alternative model experiments optional.

Keep skill descriptions short. Load full procedures only when selected and references when the step needs them. Measure unavoidable host-injected text. Avoid loading the same instructions through multiple aliases.

Verify a duplicate-save regression, a failed-save retry, an inaccessible browser, a dirty checkout, a missing Gemini reviewer and a planning-only request. Check the expected actions and prohibited side effects. Compare results with the pre-migration workflows.

## I — Measure and reduce tokens per successful task

Start after A. Capture the original 0.3.1 and plain-provider baselines before changing workflows. Complete the comparison after F and G. Add reproducible fixtures, a usage report and regression checks to the test suite.

- Compare a simple fix, first project visit, repeated task, interrupted work and a multi-item goal. Hold provider, model, reasoning settings, starting revision, prompts, permissions and acceptance tests constant within each comparison. Separate cold and warm runs. Repeat each case at least three times. Include the initial cost of learning in a cumulative comparison.
- Sum input and output tokens across the parent, sub-agents, reviews, learning calls and retries. Count cached input once and report it separately. Include failed attempts in total usage. Divide total usage by successful completions. Report zero completions as failure. Record elapsed time, first-pass success, final acceptance and cost when available. Mark missing usage as unknown. Never count absent sub-agent data as zero or claim savings on incomplete data.
- Check the epic targets against plain-provider runs. Also report changes from 0.3.1. Inspect regressions in repeated reads, injected instructions, unnecessary delegation and review loops. Reject apparent gains from skipping required checks or lowering acceptance quality.
- Test budget exhaustion. Stop optional dispatch, save the checkpoint and report remaining required work. Label limits advisory when usage arrives late or the host cannot enforce them. Keep only aggregate metrics and fixture identifiers in benchmark reports.

Verify with a synthetic run containing cached input, two sub-agents, one retry and a missing usage record. Confirm correct accounting and an incomplete result. Run the same fixtures across available providers and publish only measured comparisons in the release report.

## H — Verify standalone operation, upgrades and rollback across providers

Depends on F, G and I. Include the token and quality comparison in the release checklist. Extend npm test, the automated checks and the release checklist. Run the packed archive with a clean home and no Crew installation. Check all references, copied files and helper availability. Exercise each supported provider in a fresh session. Record the tested versions and distinguish manual checks from automated tests.

Run the epic scenario from empty folder through cross-provider resume and learning. Repeat on an existing project with local edits. Include denied delegation, Python unavailable, absent project identity, failed promotion and stale evidence. Verify no hidden dependency on Crew, no global writes during project setup and no private learning in npm or Git output.

Check a managed worktree with an active session, one with ignored local files and one shared by threads. Arnstack must issue no removal commands. Check provider handoff with an outstanding task and parent-only PR watch. Review the existing skills → tar dependency audit findings before release. Test any dependency change against packed install and project isolation. Upgrade from 0.3.1. Restore the previous package and owned links on rollback. Preserve edits and saved knowledge. Document unsupported capabilities and removal steps. Release only the combinations that pass their stated checks.
