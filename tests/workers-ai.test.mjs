import {test} from 'node:test';
import assert from 'node:assert/strict';
import {infer,configured} from '../lib/workers-ai.mjs';
import {handle} from '../lib/mitra.mjs';
import {passage} from '../lib/farming.mjs';
const env={SHIVAAR_CF_ACCOUNT_ID:'a'.repeat(32),SHIVAAR_CF_AI_TOKEN:'test-only'};
const input={message:'How to conserve moisture?',locale:'en'};
const mock=content=>async()=>Response.json({success:true,result:{choices:[{message:{content}}]}});
test('real REST request contract with simulated inference and local citations',async()=>{
 for(const locale of ['mr','hi','en']){
  const r=await infer({...input,locale},env,async(url,init)=>{
    assert.ok(url.endsWith('/ai/run/@cf/qwen/qwen3.8-27b'));
    assert.equal(JSON.parse(init.body).messages[1].content,input.message);
    return mock('["retain","sand"]')();
  });
  assert.equal(r.via,'workers-ai');
  assert.equal(r.text,passage('retain',locale).text);
  assert.deepEqual(r.related,[passage('sand',locale)]);
 }
});
test('declines, invented claims, bad IDs and unavailable service',async()=>{
 assert.equal(configured({}),false);
 assert.equal(configured({...env,SHIVAAR_AI_DISABLED:'true'}),false);
 assert.equal((await infer(input,env,mock('[]'))).via,'ai-abstained');
 for(const send of [mock('["constructor"]'),mock('["sand","sand"]'),mock('spray'),mock('{"url":"x"}'),async()=>new Response('',{status:429}),async()=>{throw Error()}])
   assert.equal(await infer(input,env,send),null);
});
test('privacy and explicit cloud opt-in precede inference',async()=>{
 let calls=0;
 const ask=async (data)=> (await handle(new Request('https://example.com',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}),async()=>{calls++;return null})).json();
 for(const data of [input,{...input,ai:false},...['दवा','औषध','dose','my password','१२३'].map(message=>({...input,message,ai:true}))])await ask(data);
 assert.equal(calls,0);
 assert.equal((await ask({...input,ai:true})).via,'local-fallback');
 assert.equal(calls,1);
});
