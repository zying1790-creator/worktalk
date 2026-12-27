import test from 'node:test';
import assert from 'node:assert/strict';
import {createCoach,MIN_BALANCE,MODEL} from './supabase/functions/worktalk-kimi/coach.mjs';

const origin='https://zying1790-creator.github.io';
const chat={action:'reply',teacher:'emma',starter:true,step:0,correct:false,
  context:[{role:'assistant',content:'How was your day?'},{role:'user',content:'Tired'}]};
function fixture(options={}){
  const calls=[];
  const env={SUPABASE_URL:'https://worktalk.example',SUPABASE_PUBLISHABLE_KEYS:'{"default":"public"}',WORKTALK_KIMI_KEY:'test-placeholder'};
  if(options.noKey)delete env.WORKTALK_KIMI_KEY;
  const send=async(url,init)=>{
    calls.push({url,init});
    if(url.endsWith('/user'))return Response.json(options.loggedOut?{}:{id:'learner',email_confirmed_at:'2026-01-01'});
    if(url.includes('worktalk_profiles'))return Response.json(options.enrolled===false?[]:[{user_id:'learner'}]);
    if(url.endsWith('/balance')){
      if(options.unreachable)throw Error('timeout');
      return Response.json({status:true,data:{available_balance:options.funds??9,cash_balance:options.cash??9}});
    }
    if(options.fail)return Response.json({error:{message:'private upstream details'}},{status:429});
    const en='Long day? What helps you wind down?';
    const body=options.incomplete?'bad':JSON.stringify({en,zh:'今天很累吧？你怎么放松？',
      phrase:['wind down','放松','I read to wind down.','我读书放松。','睡前或下班后用。'],better:'unused',note:'unused',debug:'unused'});
    return Response.json({choices:[{message:{content:body},finish_reason:'stop'}]});
  };
  const coach=createCoach(k=>env[k],send);
  const request=(body=chat,params={})=>coach(new Request('https://worktalk.example/functions/v1/worktalk-kimi',{
    method:'POST',headers:{origin,Authorization:'Bearer sample-user-jwt','Content-Type':'application/json',...params},body:JSON.stringify(body)
  }));
  return {calls,request,modelCalls:()=>calls.filter(r=>r.url.endsWith('/completions'))};
}
test('authentication, profile and key are checked before any external request',async()=>{
  for(const [opts,headers,expected] of [[{},{origin:'https://example.com'},403],[{},{Authorization:''},401],[{loggedOut:true},{},403],[{enrolled:false},{},403],[{noKey:true},{},503]]){
    const f=fixture(opts);
    assert.equal((await f.request(chat,headers)).status,expected);
    assert.ok(f.calls.every(c=>c.url.startsWith('https://worktalk.example/')));
  }
});
test('a balance check does not call the model or expose account credentials',async()=>{
  const f=fixture();
  assert.deepEqual(await (await f.request({action:'balance'})).json(),{allowed:true,minimum:MIN_BALANCE,balance:9,model:MODEL});
  assert.equal(f.modelCalls().length,0);
  assert.equal(f.calls.at(-1).url,'https://api.moonshot.cn/v1/users/me/balance');
});
test('fails closed on low funds, wrong field type, debt or unreachable wallet',async()=>{
  for(const opts of [{funds:1},{funds:0},{funds:-1},{cash:-1},{funds:'10'},{unreachable:true}]){
    const f=fixture(opts);
    assert.ok(!(await f.request()).ok);
    assert.equal(f.modelCalls().length,0);
  }
});
test('a checked bilingual response has no model metadata and uses a fixed server-side endpoint',async()=>{
  const f=fixture();
  const r=await f.request({...chat,model:'ignored',target:'https://example.com',max_tokens:4000});
  const data=await r.json();
  assert.ok(data.en&&data.zh);
  assert.equal(data.phrase[0],'wind down');
  assert.deepEqual(Object.keys(data).sort(),['en','phrase','zh']);
  const call=f.modelCalls()[0],req=JSON.parse(call.init.body);
  assert.equal(f.calls.at(-2).url,'https://api.moonshot.cn/v1/users/me/balance');
  assert.equal(call.url,'https://api.moonshot.cn/v1/chat/completions');
  assert.equal(req.max_tokens,768);assert.equal(req.model,'kimi-k3');
  assert.ok(!JSON.stringify(call).includes('sample-user-jwt'));
  assert.match(req.messages[0].content,/Absolute beginner/);
  assert.equal(req.messages.at(-1).content,'Tired');
  assert.equal(f.calls[0].init.headers.apikey,'public');
});
test('no silent retries, raw provider errors, or unconstrained message injection',async()=>{
  for(const opts of [{fail:true},{incomplete:true}]){
    const f=fixture(opts),r=await f.request();
    assert.equal(r.status,502);assert.equal(f.modelCalls().length,1);assert.doesNotMatch(await r.text(),/private upstream/);
  }
  const f=fixture();
  for(const context of [[],Array(9).fill({role:'user',content:'hello'}),[{role:'system',content:'hi'}]]){
    assert.equal((await f.request({...chat,context})).status,400);
  }
  assert.equal(f.calls.length,0);
});
