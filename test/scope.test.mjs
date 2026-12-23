import {test} from 'node:test'
import assert from 'node:assert/strict'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/vercel.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}

test('The host alone controls the Vercel origin and project selector', () => {
  assert.equal(manifest.id,'vercel')
  assert.equal(manifest.minAidesVersion,'0.8.0')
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
test('Account and domain reads are distinct, closed and interactive', () => {
  for (const name of ['project','domains']) {
    const op = connector.operations.find(op => op.id === name)
    assert.deepEqual(op.availability,['agent','view'])
    assert.equal(op.execution.action,'read')
    assert.deepEqual(Object.keys(op.input.properties),name === 'project' ? ['resource'] : ['resource','cursor'])
    assert.equal(op.input.additionalProperties,false)
    assert.equal(op.output.additionalProperties,false)
    const rows = op.output.properties.items
    assert.equal(rows.maxItems,name === 'project' ? 1 : 20)
    assert.equal(rows.items.additionalProperties,false)
    assert.ok(rows.items.required.includes(name === 'project' ? 'id' : 'verified'))
  }
})
