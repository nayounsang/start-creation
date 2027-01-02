import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { makeDraftExamples } from './dist/tools/dev/draftExamples.js'
import { randomUUID } from 'node:crypto'
import { access } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'

// Run from app/ after npm run build. Creates one planning session on the Desktop.
const [, , SAMPLE, MODE = 'accept'] = process.argv
assert(!process.env.FLOW_STATE_DIR)
assert(MODE === 'accept' || (MODE === 'change' && SAMPLE === '책갈피'))
const session_id = randomUUID()
const next = SAMPLE === '공개 산문집'
const sample = makeDraftExamples(session_id).find(x => x.name === (next ? '한 줄 일기' : SAMPLE))
assert(sample, 'SAMPLE 이름 확인')
const { purpose, revision: unused, ...draft } = sample
if (next) Object.assign(draft, {
  description: '검색이나 공유 링크로 들어와 공개 산문을 읽어요.',
  keywords: ['산문', '읽기'], audience: '짧은 글을 읽는 독자',
  problem: '글마다 공유할 주소가 없어요.', form_reason: '검색으로 글마다 바로 들어와요.',
  persona: {...draft.persona, story: '친구가 보낸 주소로 산문 한 편을 읽어요.'},
  requirements: '가입 없이 정적 글을 읽어요.',
  features: [{name:'글 읽기', description:'검색이나 공유 링크로 각 글의 공개 페이지에 바로 들어와요.'}]
})
draft.name = SAMPLE + ' QA ' + session_id.slice(0, 8)
const choice = SAMPLE === '책갈피' ? '1' : '0'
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
    purpose:next ? 'public' : purpose, idea:draft.description, name:draft.name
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
  console.log({session_id, name:draft.name, MODE})
} finally { await client.close() }
