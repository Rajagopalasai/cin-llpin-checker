import {test} from 'node:test'
import assert from 'node:assert/strict'
import {check,batch,csv} from './dist/checker.mjs'
const example='L17110MH1973PLC019786'
test('decode the brief example',()=>{
  assert.deepEqual(check(' '+example.toLowerCase()+' '),{id:example,entity:'Company',listing:'Listed',state:'Maharashtra',year:'1973',type:'Public limited',errors:[]})
})
test('LLPIN does not imply a state or year',()=>{
  assert.deepEqual(check('aaa-1234'),{entity:'LLP',id:'AAA-1234',errors:[]})
})
test('LLPIN syntax',()=>{
  for(const id of ['AAA1234','AAA–1234','A1A-1234','AAA-12345','AAA-1O34','AAA-','AAA 1234','AAA-１２３４'])assert.ok(check(id).errors.length,id)
})
test('unknown fields and digit substitutions',()=>{
  const row=check('X17I10ZZ19X3XYZ01978O')
  assert.equal(row.errors.length,6)
})
test('length, spaces, unicode and blanks',()=>{
  for(const id of ['',example+'1',example.slice(1),example.replace('MH','M H'),example.replace('L','ℒ')]) assert.ok(check(id).errors.length)
})
test('state, type and listing',()=>{
  for(const type of ['OPC','GOI','SGC','PTC','NPL','FTC','FLC','ULT','ULL','GAT','GAP']){
    const r=check('U12345TG2021'+type+'000001')
    assert.equal(r.state,'Telangana')
    assert.equal(r.listing,'Unlisted')
    assert.ok(r.type)
  }
})
test('year boundary',()=>{
  for(const year of ['0000','1849','2027'])assert.ok(check(example.replace('1973',year),2026).errors.length)
  assert.equal(check(example.replace('1973','2026'),2026).errors.length,0)
})
test('preserve line numbers including duplicates',()=>{
  assert.deepEqual(batch('  \r\naaa-1234\n\nAAA-1234').map(r=>r.line),[2,4])
  assert.deepEqual(batch(' \n'),[])
})
test('batch limits',()=>{
  assert.equal(batch((example+'\n').repeat(10000)).length,10000)
  assert.throws(()=>batch('x\n'.repeat(10001)),/10,000/)
  assert.throws(()=>batch('x'.repeat(1000001)),/million/)
})
test('quote CSV and prefix formulas',()=>{
  assert.ok(csv(batch('=SUM(1,2)')).includes("'=SUM(1,2)"))
  assert.ok(csv(batch('a"b')).includes('A""B'))
})
