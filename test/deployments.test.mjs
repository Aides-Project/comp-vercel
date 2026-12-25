import {test} from 'node:test'
import assert from 'node:assert/strict'
import data from '../component/connector/vercel.json' with {type:'json'}

const operations = Object.fromEntries(data.operations.map(op => [op.id,op]))
const {deployments,events,refresh} = operations

test('The deployment surface has no write, raw log or automation escape', () => {
  assert.deepEqual(Object.keys(operations),['project','domains','deployments','events','refresh'])
  for (const op of data.operations) {
    assert.equal(op.execution.action,op === refresh ? 'refresh' : 'read')
    assert.equal(op.execution.capability,op === refresh ? 'sync' : 'service')
    assert.deepEqual(op.availability,op === refresh ? ['automation'] :
      op === deployments ? ['agent','view','widget'] : op === operations.domains ? ['view'] : ['agent','view'])
    for (const shape of [op.input,op.output,op.output.properties.items.items]) {
      assert.equal(shape.additionalProperties,false)
      assert.doesNotMatch(Object.keys(shape.properties).join(' '),/token|command|url|payload|raw|secret|logs/i)
    }
  }
  assert.deepEqual(Object.keys(refresh.input.properties),['resource'])
  assert.deepEqual(refresh.output.properties.items,deployments.output.properties.items)
})

test('Filters use API values and durations remain optional', () => {
  const {days,environment,state} = deployments.input.properties
  assert.deepEqual(days.enum,['1','7','30'])
  assert.deepEqual(environment.enum,['all','production','preview'])
  assert.deepEqual(state.enum,['all','ERROR'])
  const rows = deployments.output.properties.items
  assert.equal(rows.maxItems,20)
  assert.equal(rows.items.required.includes('durationMs'),false)
  assert.ok(rows.items.properties.state.enum.includes('CANCELED'))
  assert.ok(rows.items.properties.environment.enum.includes('unknown'))
})

test('Events require a deployment and only fixed diagnostic categories', () => {
  assert.deepEqual(events.input.required,['id'])
  assert.deepEqual(Object.keys(events.input.properties),['resource','id'])
  const rows = events.output.properties.items
  assert.equal(rows.maxItems,20)
  assert.deepEqual(rows.items.required,['title','detail','id','created','type','category'])
  assert.ok(rows.items.properties.category.enum.includes('withheld'))
  assert.equal(rows.items.properties.category.enum.length,13)
})
