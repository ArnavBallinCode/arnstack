import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'

const cli = resolve('bin/arnstack.mjs')
const spec = { design: 'Keep order IDs stable', items: [
  { id: 'api', requirement: 'R1', condition: 'One order per key' },
  { id: 'ui', mode: 'design', requirement: 'R2', condition: 'Retry on error', after: ['api'] },
] }
function fixture(t) {
  const temp = mkdtempSync(join(tmpdir(), 'arn-flow-'))
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  const cwd = join(temp, 'new project')
  mkdirSync(cwd)
  const env = { PATH: process.env.PATH, HOME: temp, DISABLE_TELEMETRY: '1', CI: '1' }
  const write = (file, text) => writeFileSync(join(cwd, file), text)
  write('brief.md', '# Order form\nR1 one order. R2 retry. Confidential fixture.')
  const call = (command, input, error) => {
    const result = spawnSync(process.execPath, [cli, ...command.split(' ')], {
      cwd, env, input: input && JSON.stringify(input), encoding: 'utf8', timeout: 10000,
    })
    if (error) {
      assert.equal(result.status, 1, command)
      return assert.match(result.stderr, error)
    }
    assert.equal(result.status, 0, command + result.stderr)
    return result.stdout.trim()
  }
  const state = () => JSON.parse(call('resume --json'))
  const pass = (id, handle, attempt = 1) => {
    call(`flow start ${id} ${handle}`)
    call(`flow report ${id} ${attempt} observed`)
    call(`flow accept ${id} ${attempt} verified`)
  }
  return { call, write, state, pass, temp, cwd }
}

test('BRD through handoff with real Git, recovery, independent checks and stale working tree', t => {
  const { call, pass, state, write, cwd, temp } = fixture(t)
  execFileSync('git', ['init', '-q', cwd])
  execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.org','commit','--allow-empty','-qm','base'], { cwd })
  call('init --mode conductor')
  assert.equal(JSON.parse(call('memory show')).mode, 'orchestrator')
  const first = call('run brief.md')
  assert.ok(first.length < 100 && !first.includes('Confidential'))
  call('run brief.md', null, /exists/)
  call('flow plan', spec)
  call('flow start api a', null, /waiting/)
  pass('plan-review', 'planner')
  assert.deepEqual(state().next, ['api'])
  call('flow start api a')
  assert.equal(state().active[0].handle, 'a')
  call('flow start api b', null, /waiting/)
  call('flow report api 1 ready')
  call('flow report api 1 duplicate', null, /duplicate/)
  call('flow accept api 1 integration-pass')
  assert.equal(JSON.parse(call('flow brief ui')).dependencies[0][2], 'integration-pass')
  pass('ui', 'b')
  call('flow start review a', null, /independent/)
  call('flow finish done', null, /open/)
  pass('review', 'c')
  call('flow start test c', null, /independent/)
  pass('test', 'd')
  assert.equal(state().phase, 'delivery')
  write('checkout.js', 'new behavior')
  assert.deepEqual(state().next, ['review', 'test'])
  call('flow finish stale', null, /open/)
  pass('review', 'e', 2)
  pass('test', 'f', 2)
  write('checkout.js', 'new behavior again')
  assert.deepEqual(state().next, ['review', 'test'])
  pass('review', 'g', 3)
  pass('test', 'h', 3)
  call('flow finish local-handoff')
  assert.equal(state().phase, 'delivered')
  const store = join(temp, '.arnstack/projects')
  assert.ok(!readFileSync(join(store, readdirSync(store)[0], 'run-main.json'), 'utf8').includes('Confidential'))
  write('brief.md', 'changed requirements')
  call('resume', null, /BRD changed/)
})

test('budget, retry limit, dependency validation and stale attempts', t => {
  const { call, state } = fixture(t)
  call('run brief.md --budget 100')
  call('flow plan', { ...spec, items: spec.items.slice(1) }, /Dependencies/)
  call('flow plan', { ...spec, items: spec.items.slice(0,1) })
  call('flow start api alpha')
  call('flow reject api 1 failure --tokens 100')
  assert.equal(state().paused, true)
  call('flow start api beta', null, /budget/)
  call('flow budget 200')
  call('flow start api beta')
  call('flow report api 1 stale', null, /Stale/)
  call('flow reject api 2 failure')
  call('flow start api gamma')
  call('flow reject api 3 failure')
  assert.deepEqual(state().blocked, ['api'])
  assert.equal(state().reportedTokens, 100)
})

test('host bridge passes a short instruction and keeps the goal after failure', t => {
  const { call, temp, state } = fixture(t)
  const host = join(temp, 'host')
  writeFileSync(host, '#!/bin/sh\ncat\n', { mode: 0o700 })
  const prompt = call('run brief.md --host ' + host)
  assert.match(prompt, /\$orchestrator/)
  assert.ok(!prompt.includes('Confidential'))
  call('resume --host /usr/bin/false', null, /Host stopped/)
  assert.equal(state().phase, 'plan')
})

test('README export plan schedules six assignments in four rounds with two slots', t => {
  const { call, write } = fixture(t)
  const readme = readFileSync('README.md', 'utf8')
  const [, start, submit, input] = readme.match(/^(arnstack run BRD\.md --goal orders .+)\n(arnstack flow plan --goal orders) <<'JSON'\n([^]*?)\nJSON$/m)
  const expected = readme.match(/^orders · (work|delivery) · .+$/gm)
  write('BRD.md', 'R1 filtered orders. R2 retry. R3 integration.')
  call(start.slice('arnstack '.length))
  call(submit.slice('arnstack '.length), JSON.parse(input))
  const status = () => call('status --goal orders')
  const actual = []
  for (const round of [['plan-review'], ['api', 'ui'], ['integrate'], ['review', 'test']]) {
    actual.push(status())
    for (const id of round) call(`flow start ${id} session-${id} --goal orders`)
    for (const id of round) {
      call(`flow report ${id} 1 observed --goal orders`)
      call(`flow accept ${id} 1 verified --goal orders`)
    }
  }
  actual.push(status())
  assert.deepEqual(actual, expected)
  assert.match(call('flow finish local-handoff --goal orders'), /delivered/)
})
