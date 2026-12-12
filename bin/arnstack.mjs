#!/usr/bin/env node
import { orchestrate } from '../skills/orchestrator/scripts/orchestrate.mjs'
import { projectCommand, projectRoot } from '../skills/orchestrator/scripts/project.mjs'
import { spawnSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
if (args[0] === 'install') args.shift()
if (args.includes('--help') || args.includes('-h')) {
  console.log(`arnstack run BRD.md [--goal name] [--parallel N] [--budget tokens] [--host program]
arnstack status | resume [--goal name] [--json]
arnstack flow plan|revise|brief|start|report|accept|reject|block|reopen|budget|finish
arnstack [install] [--global | --project] [--list] [--skill <name>...] [--agent <name>...]
Defaults to global installation for Codex, Claude Code and Antigravity.
--project installs at the nearest initialized project or Git root.
arnstack init [directory] [--dry-run] [--mode direct|team-lead|orchestrator]
              [--effort economy|balanced|thorough] [--learning private|review|off]
arnstack memory show|scan [--approve <fingerprint>]|forget
arnstack checkpoint save|show <goal-id>`)
  process.exit(0)
}

try {
  if (['run', 'status', 'resume', 'flow'].includes(args[0])) {
    const response = orchestrate(args)
    if (response) console.log(response)
  } else if (['init', 'memory', 'checkpoint'].includes(args[0])) {
    console.log(JSON.stringify(projectCommand(args), null, 2))
  } else if (!args.length || args[0].startsWith('-')) {
    await install(args)
  } else {
    throw Error('Unknown command. Run arnstack --help.')
  }
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Invalid JSON input or state.' : error.message)
  process.exitCode = 1
}

async function install(args) {
  const project = args.includes('--project')
  args = args.map(arg => arg === 'conductor' ? 'orchestrator' : arg.replace(/^--skill=conductor$/, '--skill=orchestrator'))
  // Match the Skills CLI's option names, including compact short options.
  const { values } = parseArgs({
    args, strict: false, allowPositionals: true,
    options: {
      global: { type: 'boolean', short: 'g' },
      list: { type: 'boolean', short: 'l' },
      yes: { type: 'boolean', short: 'y' },
      agent: { type: 'string', short: 'a', multiple: true },
      skill: { type: 'string', short: 's', multiple: true },
    },
  })
  if (project && values.global) {
    console.error('Choose either --project or --global.')
    process.exit(1)
  }

  let cwd = process.cwd()
  if (project) {
    cwd = projectRoot()
    if (!cwd) {
      console.error('Project installation requires a Git working tree or arnstack init. No skills installed.')
      process.exit(1)
    }
  }

  // The Skills CLI otherwise offers a second scope selector, including global.
  if (project && !values.list && !values.yes) {
    if (!process.stdin.isTTY) {
      console.error('Use --yes to confirm project installation, or --list to inspect the catalog.')
      process.exit(1)
    }
    const prompt = createInterface({ input: process.stdin, output: process.stdout })
    const answer = await prompt.question(`Install selected skills (default: all) in ${cwd}? Matching skills may be replaced. [y/N] `)
    prompt.close()
    if (!/^y(es)?$/i.test(answer.trim())) process.exit(1)
    args.push('--yes')
  }

  const source = fileURLToPath(new URL('../skills/', import.meta.url))
  const cli = fileURLToPath(import.meta.resolve('skills/bin/cli.mjs'))
  const scope = project ? [] : ['--global']
  const agents = values.agent
    ? [] : ['--agent', 'codex', 'claude-code', 'antigravity-cli']
  const options = args.filter(arg => !['--project', '--global', '-g'].includes(arg))
  const result = spawnSync(process.execPath, [cli, 'add', source, ...scope, ...agents, ...options], {
    cwd, stdio: 'inherit',
  })

  if (result.error) console.error(result.error.message)
  process.exitCode = result.status ?? 1
}
