#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
if (args.includes('--help') || args.includes('-h')) {
  console.log('Usage: arnstack [--list] [--skill <name>...]\nInstalls globally for Codex, Claude Code, and Antigravity.')
  process.exit(0)
}

const source = fileURLToPath(new URL('../skills/', import.meta.url))
const cli = fileURLToPath(import.meta.resolve('skills/bin/cli.mjs'))
const defaults = ['--global', '--agent', 'codex', 'claude-code', 'antigravity-cli']
const result = spawnSync(process.execPath, [cli, 'add', source, ...defaults, ...args], {
  stdio: 'inherit',
})

if (result.error) console.error(result.error.message)
process.exitCode = result.status ?? 1
