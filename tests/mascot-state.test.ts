import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mascotEyeReducer as step,initialEyeState} from '../lib/mascot-state';
test('decorative idle cycle alternates blinks and glances without answer inputs',()=>{
 let state=step(initialEyeState,{type:'TICK'});assert.equal(state.mode,'blink');
 state=step(state,{type:'DONE'});assert.deepEqual(state,{mode:'idle',cycle:1});
 state=step(state,{type:'TICK'});assert.equal(state.mode,'glance');
 state=step(state,{type:'DONE'});assert.deepEqual(state,{mode:'idle',cycle:2});
});
test('interaction interrupts either idle animation and stale completion never overrides tracking',()=>{
 for(const mode of ['idle','glance','blink'] as const){
  const tracking=step({mode,cycle:4},{type:'FOLLOW'});assert.equal(tracking.mode,'track');
  assert.equal(step(tracking,{type:'TICK'}),tracking);
  assert.equal(step(tracking,{type:'DONE'}),tracking);
  assert.deepEqual(step(tracking,{type:'REST'}),{mode:'idle',cycle:4});
 }
});
test('suspending returns all states to neutral without advancing the decorative cycle',()=>{
 for(const mode of ['idle','glance','blink','track'] as const)assert.deepEqual(step({mode,cycle:2},{type:'SUSPEND'}),{mode:'idle',cycle:2});
});
