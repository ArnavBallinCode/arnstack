# arnstack

Agent skills for shipping code, preparing fork PRs, and teaching. Maintained by ArnavBallinCode.

## Install

Install the tagged GitHub version with Node.js 22.20 or newer:

```sh
npx --yes github:ArnavBallinCode/arnstack#v0.3.1
```

The installer uses the Skills CLI to install globally for Codex, Claude Code, and Antigravity. It keeps a shared copy in `~/.agents/skills/` and links it into provider folders. Skills with the same installed names may be replaced. Pass `--list` to see the catalog or `--skill teach` to install an individual skill. Install the whole pack for workflows that call other skills.

In T3 Code, use **Restart agent session** after an install, then type `$` to find the skills for the active provider.

## Skills

| Skill | What it does |
| --- | --- |
| `takeover` | Continues an existing branch, PR, or agent handoff. |
| `leaving-pr-comments` | Guides GitHub review comments and replies. |
| `file-pr` | Opens a concise PR. |
| `full-send` | Takes a proven, reviewed change through to merge when explicitly requested. |
| `full-stop` | Prepares the PR for the user to merge. |
| `babysit-pr` | Watches CI and review, then tells you when the PR is ready for you to merge. |
| `modernise` | Revisits an older PR and rebases it when the change still makes sense. |
| `agy-loop` | Runs bounded review rounds with Gemini through Antigravity. |
| `work-later` | Solves an upstream issue in a fork-only PR and leaves it ready for later promotion. |
| `in-your-own-words` | Restates the user's goal and the problem they want to solve. |
| `handoff` | Writes a context handoff for the next session. |
| `improve` | Audits a repo and plans improvements for an implementer. |
| `plan` | Walks through a feature end to end, then files an approved GitHub epic and linked sub-issues. |
| `reconcile-epic` | Reviews open PRs and updates progress across a partially delivered GitHub epic. |
| `teach` | Starts with a high-level design and teaches the codebase through real execution paths. |
| `teach-coursework` | Tutors university subjects and guides assignments from first principles. |

`agy-loop` needs a configured Antigravity Gemini reviewer. In T3 Code, the provider must support review delegation. The PR workflows need GitHub access, and the standalone PR watcher uses Python 3.

## Versioned npm installs

Once the package is published to npm, use `npx arnstack` for a one-off install. To track package versions in a project, add arnstack as a dev dependency and run its local installer:

```sh
npm install --save-dev arnstack
npm exec -- arnstack
```

Commit the manifest and lockfile. Enable npm version updates for that directory in the consuming repository's Dependabot configuration. After accepting an update, rerun the installer to refresh the agents' skills. A one-off `npx` invocation adds no dependency for Dependabot to track.

## Release

Bump the version, commit the updated manifest and lockfile, and push a matching `v<version>` tag. Publish the first version with an authorized npm account or configure an [npm trusted publisher](https://docs.npmjs.com/trusted-publishers/) for `publish.yml`. For tagged releases, the workflow validates the tag and package before publishing.

See [NOTICE](NOTICE.md) for upstream credits and license notices.
