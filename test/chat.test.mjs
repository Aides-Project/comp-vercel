import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cpSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import panel from '../component/views/panel.json' with {type:'json'}
import widget from '../component/widgets/recent.json' with {type:'json'}
import connector from '../component/connector/vercel.json' with {type:'json'}
import fixtures from './fixtures/contracts-chat.json' with {type:'json'}

const [card] = panel.chat
const op = connector.operations.find(op=>op.id===card.operation)
const skill = readFileSync(new URL('../component/skills/diagnose/SKILL.md',import.meta.url),'utf8')

test('Chat shows only the host project/environment title, build state, deployment ID and creation time', () => {
  assert.deepEqual(panel.chat,[{
    mode:'summary',connector:'vercel',operation:'deployments',layout:'list',
    fields:['items.title','items.state','items.id','items.created']
  }])
  assert.equal(widget.chat,undefined)
  assert.deepEqual(panel.dataSources,[])
  const sample = fixtures.find(f=>f.output.status==='ok' && f.expect==='accept')
  assert.equal(sample.caller,'agent')
  assert.equal(sample.input.resource,sample.output.resource)
  const rows = sample.output.items.map(item=>card.fields.map(path=>item[path.split('.')[1]]))
  assert.deepEqual(rows,[
    ['sample · preview','READY','dpl_Ready','2026-01-08T01:00:00Z'],
    ['sample · production','ERROR','dpl_Error','2026-01-07T00:00:00Z']
  ])
  for (const item of sample.output.items) assert.equal(item.title,sample.output.project+' · '+item.environment)
  assert.doesNotMatch(JSON.stringify(rows),/team_A|demo\/sample|aaaa|https:/)
})

test('Static attribution identifies synthetic data even when no deployment rows are visible', () => {
  assert.ok(panel.layout.some(n=>n.type==='text' && n.text==='@l10n:chat.credit' && !n.source && !n.visibleWhen))
  assert.match(en['chat.credit'],/Vercel.*synthetic.*disabled/)
  assert.match(zh['chat.credit'],/Vercel.*合成.*禁用/)
  assert.equal(panel.emptyState,'@l10n:empty')
  for (const locale of [en,zh]) {
    assert.ok(locale.empty.includes('empty'))
    for (const path of card.fields) assert.ok(locale['field.'+path.split('.')[1]])
    const states = op.output.properties.items.items.properties.state.enum
    const labels = states.map(code=>locale['ui.state.'+code])
    assert.ok(labels.every(Boolean))
    assert.equal(new Set(labels).size,states.length)
  }
  for (const status of ['empty','restricted','unavailable']) {
    const result = fixtures.find(f=>f.output.status===status && f.expect==='accept')
    assert.deepEqual(result.output.items,[])
  }
  assert.match(skill,/If the\s+result expires or access changes, stop/)
  assert.match(skill,/Label each preview as synthetic test data/)
})

test('CLI refuses scope leakage, new raw fields, View-only sources and automatic reloads',
  {skip:!process.env.AIDES_COMPONENT_CLI}, t => {
    const dir = mkdtempSync(join(tmpdir(),'vercel-chat-'))
    t.after(()=>rmSync(dir,{recursive:true,force:true}))
    const copy = join(dir,'component')
    cpSync(new URL('../component/',import.meta.url),copy,{recursive:true})
    for (const [change,code] of [
      [{fields:['resource']},'chat'],
      [{fields:['items.logs']},'chat'],
      [{operation:'domains',fields:['items.name']},'dependency'],
      [{operation:'refresh'},'dependency'],
      [{connector:'other'},'dependency'],
      [{autoRefresh:true},null]
    ]) {
      writeFileSync(join(copy,'views/panel.json'),JSON.stringify({...panel,chat:[{...card,...change}]}))
      const run = spawnSync(process.execPath,[process.env.AIDES_COMPONENT_CLI,'validate',copy,'--json'],{encoding:'utf8'})
      assert.notEqual(run.status,0,JSON.stringify(change))
      const result = JSON.parse(run.stdout || run.stderr)
      assert.equal(result.ok,false)
      assert.match(result.field,/panel.json.*chat/)
      if (code) assert.equal(result.code,code)
    }
})
