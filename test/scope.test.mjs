import {test} from 'node:test'
import assert from 'node:assert/strict'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/vercel.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}

test('The host alone controls the Vercel origin and project selector', () => {
  assert.equal(manifest.id,'vercel')
  assert.equal(manifest.minAidesVersion,'0.8.3')
  assert.deepEqual(connector.connections,[{id:'vercel',origin:'https://api.vercel.com'}])
  assert.deepEqual(connector.resources,[{id:'project',type:'resource'}])
  for (const op of connector.operations) {
    assert.deepEqual(op.effects,['read','outbound'])
    assert.deepEqual(op.resources,['project'])
    assert.equal(op.connection,'vercel')
    assert.equal(op.input.properties.resource.format,'resource')
    assert.equal(op.execution.adapter,'host')
    assert.deepEqual(op.execution.profile,{id:'vercel'})
    assert.equal(op.execution.version,1)
    for (const caller of ['agent','view','widget','script','automation']) {
      assert.ok(cases.some(c => c.operation === op.id && c.caller === caller &&
        c.expect === (op.availability.includes(caller) ? 'accept' : 'deny')))
    }
  }
})
test('Team project and domain reads are distinct, closed and interactive', () => {
  for (const name of ['project','domains']) {
    const op = connector.operations.find(op => op.id === name)
    assert.deepEqual(op.availability,name === 'project' ? ['agent','view'] : ['view'])
    assert.equal(op.execution.action,'read')
    assert.deepEqual(Object.keys(op.input.properties),['resource'])
    assert.equal(op.input.additionalProperties,false)
    assert.equal(op.output.additionalProperties,false)
    const rows = op.output.properties.items
    assert.equal(rows.maxItems,1)
    assert.equal(op.output.properties.next,undefined)
    assert.equal(op.output.properties.summary.items.properties.next,undefined)
    assert.equal(rows.items.additionalProperties,false)
    assert.ok(rows.items.required.includes(name === 'project' ? 'id' : 'verified'))
  }
})

test('Every selector projection fits the longest exact domain binding', () => {
  const shape = {type:'string',format:'resource',minLength:1,maxLength:456}
  for (const op of connector.operations) {
    const out = op.output.properties
    assert.deepEqual(op.input.properties.resource,shape)
    assert.deepEqual(out.resource,shape)
    if (out.summary) assert.deepEqual(out.summary.items.properties.resource,shape)
    if (['deployments','refresh'].includes(op.id)) assert.deepEqual(out.items.items.properties.resource,shape)
  }
  const domains = cases.filter(c=>c.operation==='domains')
  assert.ok(domains.some(c=>c.input.resource?.length===457 && c.expect==='deny'))
  const accepted = domains.filter(c=>c.output && c.expect==='accept')
  assert.ok(accepted.some(c=>c.input.resource?.length===456))
  for (const {caller,input,output} of accepted) {
    assert.equal(caller,'view')
    const [team,project,domain,...rest] = input.resource.split('/')
    assert.match(team,/^team_[A-Za-z0-9]{1,96}$/)
    assert.match(project,/^prj_[A-Za-z0-9]{1,96}$/)
    assert.equal(rest.length,0)
    assert.ok(domain.length<=253 && domain.includes('.'))
    for (const label of domain.split('.')) assert.match(label,/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/)
    assert.equal(output.resource,input.resource)
    const {items,...meta}=output
    delete meta.summary
    assert.deepEqual(output.summary,[meta])
    for (const item of items) {
      assert.equal(item.name,domain)
      assert.equal(item.id,domain)
      assert.equal(item.title,domain)
      assert.equal(item.detail,item.verified ? 'Verified' : 'Unverified')
    }
  }
})
