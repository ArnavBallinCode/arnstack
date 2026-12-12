#!/usr/bin/env node
// The installed skill can run without a global CLI or dependencies.
import { orchestrate } from './orchestrate.mjs'
import { projectCommand } from './project.mjs'

const args = process.argv.slice(2)
try {
  if (['run', 'resume', 'status', 'flow'].includes(args[0])) {
    const response = orchestrate(args)
    if (response) console.log(response)
  } else if (['memory', 'checkpoint', 'init'].includes(args[0])) {
    console.log(JSON.stringify(projectCommand(args)))
  } else {
    throw Error('Use run <BRD>, status, resume or flow.')
  }
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Invalid JSON input or state.' : error.message)
  process.exitCode = 1
}
