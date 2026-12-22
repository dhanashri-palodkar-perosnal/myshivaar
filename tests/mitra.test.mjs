import test from 'node:test';
import assert from 'node:assert/strict';
import {answer,handle} from '../lib/mitra.mjs';
const post=(message,locale='en')=>handle(new Request('https://example.org',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message,locale})}));
test('local guides across languages',async()=>{
 for(const [message,locale,id] of [['drip irrigation','en','water'],['बियाणे','mr','seeds'],['मिट्टी परीक्षण','hi','services']]){
  const data=await (await post(message,locale)).json();
  assert.ok(data.matches.some(m=>m.id===id));
  assert.equal(data.mode,'catalogue');
 }
});
test('reject invalid requests and withhold sensitive input',async()=>{
 for(const message of ['',true,'x'.repeat(301)])assert.equal((await post(message)).status,400);
 assert.equal((await post('x','constructor')).status,400);
 assert.equal((await post('x'.repeat(5000))).status,413);
 assert.equal((await (await post('आधार १२३')).json()).mode,'privacy');
 assert.deepEqual((await (await post('What pesticide dose?')).json()).matches,[]);
});
test('no provider prose or unrelated categories',async()=>{
 const q={message:'seeds water',locale:'en'};
 for(const rank of [()=>{throw Error()},()=> 'schemes',()=> 'spray now'])
   assert.deepEqual(await answer(q,{rank}),await answer(q));
 assert.equal((await answer(q,{rank:()=> 'water'})).matches[0].id,'water');
});
