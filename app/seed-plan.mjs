import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { draftSchema } from './dist/server/idea.js'
import { randomUUID } from 'node:crypto'
import { access, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'

// Run from app/ after npm run build. Creates one planning session on the Desktop.
const [, , id] = process.argv
assert.match(id ?? '', /^(A3|G[1-6])$/, 'Use A3 or G1 to G6')
const preset = id === 'A3' ? 'G3' : id
const { purpose, draft, choice: index } = JSON.parse(
  await readFile(new URL(`./presets/${preset}.json`, import.meta.url), 'utf8')
)
draftSchema.parse(draft)
assert(Number.isInteger(index) && draft.designs[index])
const choice = String(index)
const MODE = id === 'A3' ? 'change' : 'accept'
assert(!process.env.FLOW_STATE_DIR)
const session_id = randomUUID()
draft.name += ' QA ' + session_id.slice(0, 8)
const client = new Client({name:'app-qa', version:'1'})
await client.connect(new StdioClientTransport({
  command: process.execPath, args: [resolve('dist/server/server.js')]
}))
async function call(name, args = {}) {
  const r = await client.callTool({name, arguments:{session_id, ...args}})
  if (r.isError) throw Error(r.content[0].text)
  return r
}
try {
  await call('submit_step', {stage:'idea', answers:{
    purpose, idea:draft.description, name:draft.name
  }})
  const revision = (await call('show_draft', {draft})).structuredContent.draft.revision
  await call('submit_step', {stage:'draft', answers: MODE === 'change'
    ? {revision, section:'features', decision:'change', feedback:'동점이면 재투표 없이 공동 우승. 익명 유지'}
    : {revision, section:'next', decision:'accept', choice}})
  const {answers, needs_review} = JSON.parse((await call('read_flow')).content[0].text)
  assert.equal(needs_review.length, 0)
  assert.equal(answers.draft.decision, MODE)
  if (MODE === 'accept') {
    assert.equal(answers.summary.design.name, draft.designs[Number(choice)].name)
    for (const file of ['tokens.json','specimen.css'])
      await access(join(answers.elements.design_path, file))
  } else assert(!answers.summary)
  console.log(JSON.stringify({id, preset, session_id, name:draft.name, decision:MODE, design_path:answers.elements?.design_path}))
} finally { await client.close() }
