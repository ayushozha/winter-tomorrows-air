import test from 'node:test'
import assert from 'node:assert/strict'
import './current.js'
const {fresh,option,borrow,sail,docked,settle,last,ending,mayBorrow}=Tide
const route=(s,lanes)=>[...lanes].reduce((state,n)=>sail(state,Number(n)),s)

test('the advance changes today’s route and costs capacity the following day',()=>{
  const started=sail(fresh(),0)
  assert.equal(option(started,1).short,1)
  assert.equal(sail(started,1),started)
  const extended=borrow(started)
  assert.equal(extended.air,6)
  assert.equal(borrow(extended),extended)
  const finished=route(extended,'10')
  assert.equal(finished.stones,14)
  assert.equal(finished.air,0)
  assert.equal(borrow(finished),finished)
  const next=settle(finished)
  assert.equal(next.air,3)
  assert.equal(next.stones,14)
  assert.equal(option(next,1).short,2)
})
test('a sunstone exchange restores the three borrowed units',()=>{
  const full=route(borrow(fresh()),'010')
  const restored=settle(full,true)
  assert.equal(restored.air,6)
  assert.equal(restored.stones,11)
  assert.equal(restored.records[0].trade,true)
  assert.deepEqual(full.path,[0,1,0])
})
test('a conservative expedition can light the beacon without a loan',()=>{
  const one=route(fresh(),'001')
  const two=route(settle(one),'100')
  const three=route(settle(two),'111')
  assert.equal(three.stones,27)
  assert.equal(ending(three),'The beacon shines')
})
test('limited routes can end with a lantern and a visible shortfall',()=>{
  let s=route(fresh(),'101')
  s=route(settle(s),'010')
  s=route(settle(s),'101')
  assert.equal(s.stones,11)
  assert.equal(ending(s),'A lantern at dusk')
})
test('early, duplicate and post-expedition commands do not change state',()=>{
  const s=fresh()
  assert.equal(settle(s),s)
  assert.equal(sail(s,2),s)
  assert.equal(ending(s),null)
  const a=route(s,'101')
  assert.equal(settle(a,true),a)
  assert.equal(sail(a,0),a)
  const b=settle(route(settle(a),'010'))
  assert.equal(borrow(b),b)
  const c=route(b,'101')
  assert.equal(settle(c),c)
})
test('every reachable choice leaves a route to the bell and the best total is 34',()=>{
  const scores=new Set()
  function visit(s){
    assert.ok(s.air>=0&&s.air<=9)
    if(docked(s)){
      if(last(s)){scores.add(s.stones);return}
      visit(settle(s))
      if(s.borrowed)visit(settle(s,true))
      return
    }
    const lanes=[0,1].map(i=>sail(s,i)).filter(next=>next!==s)
    assert.ok(lanes.length>=1)
    for(const choice of lanes)visit(choice)
    if(mayBorrow(s))visit(borrow(s))
  }
  visit(fresh())
  assert.equal(Math.max(...scores),34)
  assert.ok(scores.has(25))
})
