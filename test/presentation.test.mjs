import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,cpSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import view from '../component/views/panel.json' with {type:'json'}
import widget from '../component/widgets/recent.json' with {type:'json'}
import fixture from './fixtures/recent.json' with {type:'json'}
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/vercel.json' with {type:'json'}

function flatten(nodes) { return nodes.flatMap(n => [n,...flatten(n.children || [])]) }

test('View, Widget and Skill share the chosen connector and have bilingual copy', () => {
  for (const item of [...manifest.views,...manifest.widgets,...manifest.skills]) {
    assert.deepEqual(item.requires,['connector:vercel'])
  }
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for (const page of [view,widget]) {
    assert.equal(page.presentationVersion,4)
    assert.ok(page.accessibility && page.errorState && page.emptyState)
    assert.ok(flatten(page.layout).some(n => n.text === '@l10n:access'))
    for (const [,key] of JSON.stringify(page).matchAll(/@l10n:([\w.-]+)/g)) {
      assert.ok(en[key] && zh[key],key)
    }
  }
  assert.match(en.access,/Do not enter a token/)
  assert.match(zh.access,/请勿输入令牌/)
})

test('View filters and event selection are explicit. Each action displays its scope and status', () => {
  assert.deepEqual(view.dataSources,[])
  const controls = flatten(view.layout)
  const ops = Object.fromEntries(view.actions.map(a => [a.operation,a.input]))
  assert.deepEqual(Object.keys(ops).sort(),['deployments','domains','events','project'])
  for (const [op,input] of Object.entries(ops)) {
    assert.equal(input.resource,'$state.resource')
    assert.ok(controls.find(n => n.action === op && n.type === 'button'))
    const header = controls.find(n => n.action === op && n.itemsKey === 'summary')
    for (const f of ['status','resource','source','asOf','retryAfter']) assert.ok(header.fields.includes(f))
  }
  for (const f of ['days','environment','state']) {
    const c = controls.find(n => n.id === f)
    assert.deepEqual(c.options,connector.operations.find(op => op.id === 'deployments').input.properties[f].enum)
    assert.equal(c.options.length,c.optionLabels.length)
    assert.equal(ops.deployments[f],'$state.'+f)
  }
  assert.equal(ops.deployments.cursor,'$state.deploycursor')
  assert.deepEqual(ops.domains,{resource:'$state.resource'})
  assert.doesNotMatch(JSON.stringify([view,en,zh]),/domaincursor/i)
  assert.ok(controls.find(n => n.action==='deployments' && n.itemsKey==='summary').fields.includes('next'))
  assert.ok(!controls.find(n => n.action==='domains' && n.itemsKey==='summary').fields.includes('next'))
  for (const locale of [en,zh]) {
    assert.ok(locale.scope.includes('team_A/prj_Example'))
    assert.ok(locale.domainScope.includes('team_A/prj_Example/sample.test'))
  }
  assert.equal(ops.events.id,'$state.id')
  for (const f of ['id','resource']) assert.ok(controls.find(n => n.id === f).required)
})

test('Widget requests only deployments in separate all and ERROR windows', () => {
  assert.equal(widget.target,manifest.views[0].id)
  assert.deepEqual(widget.actions,[])
  assert.deepEqual(widget.dataSources.map(s => s.input.state),['all','ERROR'])
  for (const source of widget.dataSources) {
    assert.equal(source.operation,'deployments')
    assert.equal(source.input.days,'7')
    assert.equal(source.input.environment,'all')
    const fields = flatten(widget.layout).filter(n => n.source === source.id).flatMap(n => n.fields)
    assert.deepEqual(fields,['title','state','id','created','status','resource','asOf','retryAfter'])
    assert.equal(fixture[source.id].items[0].state,source.input.state === 'all' ? 'READY' : 'ERROR')
  }
})

test('Skill bounds diagnosis, source attribution and sharing', () => {
  const body = readFileSync(new URL('../component/'+manifest.skills[0].entry,import.meta.url),'utf8')
  for (const phrase of ['Never request tokens','Do not fetch events','CANCELED is not ERROR',
    'source, resource, start, end, timezone and asOf','five pages','Ask separately','full']) {
    assert.ok(body.includes(phrase),phrase)
  }
})

test('CLI discovers a partial third locale without a manifest change', {skip:!process.env.AIDES_COMPONENT_CLI}, t => {
  const tmp = mkdtempSync(join(tmpdir(),'aides-vercel-'))
  t.after(()=>rmSync(tmp,{recursive:true,force:true}))
  const path = join(tmp,'component')
  cpSync(new URL('../component/',import.meta.url),path,{recursive:true})
  writeFileSync(join(path,'locales/fr.json'),JSON.stringify({'widget.recent.name':'Derniers déploiements'}))
  const report = JSON.parse(execFileSync(process.execPath,[process.env.AIDES_COMPONENT_CLI,'locales',path,'--json']))
  assert.deepEqual(report.locales.coverage['zh-Hans'].missing,[])
  assert.equal(report.locales.coverage.fr.translated,1)
  assert.ok(report.locales.coverage.fr.missing.includes('access'))
  assert.deepEqual(report.locales.unused,[])
})

test('The View explains API approval and separate grants without exposing a credential field', () => {
  assert.equal(manifest.description,en['component.description'])
  assert.equal(manifest.skills[0].name,en['skill.diagnose.name'])
  assert.equal(manifest.widgets[0].name,en['widget.recent.name'])
  assert.deepEqual(flatten(view.layout).filter(n=>n.type==='input').map(n=>n.id),['resource','deploycursor','id'])
  for (const key of ['access','setup','permissions']) assert.ok(view.layout.some(n=>n.text==='@l10n:'+key))
  assert.match(en.access,/disabled without approval/)
  assert.match(zh.access,/未经批准.*禁用/)
  assert.match(en.setup,/Settings → Accounts/)
  assert.match(zh.setup,/设置 → 账户/)
  assert.match(en.permissions,/domain.*deployment.*event/)
  assert.match(zh.permissions,/域名.*部署.*事件/)
  assert.equal(widget.layout[1].text,'@l10n:widget.unavailable')
  assert.match(en['widget.unavailable'],/disabled/)
  assert.match(zh['widget.unavailable'],/暂不支持/)
  const skill = readFileSync(new URL('../component/'+manifest.skills[0].entry,import.meta.url),'utf8')
  for (const phrase of ['Live Vercel access from Chat is disabled','Never query domains','synthetic data']) {
    assert.ok(skill.includes(phrase),phrase)
  }
})
