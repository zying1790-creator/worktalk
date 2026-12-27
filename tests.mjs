import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import worker from './worker.mjs';

const src = ['lessons.js','coach.js'].map(file=>readFileSync(new URL(file,import.meta.url),'utf8')).join('\n');
const {lessons, steps, scores, advice, matchLine, respond, teachers} = runInNewContext(src+'\n;({lessons,steps,scores,advice,matchLine,respond,teachers})');
test('weekly plan and bilingual listening prompts',()=>{
  assert.equal(lessons.length,7);
  assert.equal(steps.reduce((a,r)=>a+r[2],0),35);
  for (const l of lessons){
    assert.equal(l.lines.length,4);
    for (const line of l.lines) assert.ok(line.length===5&&line.every(Boolean));
    for (const step of [0,2])for(let round=1;round<35;round++){
      const reply=respond('I am busy',{log:[],step,round,line:0},teachers[0],l);
      assert.ok(reply[0]&&reply[1]);
    }
  }
});
test('no invented scores for typing or short turns',()=>{
  assert.ok(scores({log:[{me:true,en:'hello'}]}).every(v=>v===null));
  const speech={me:true,en:'I agree with you',elapsed:1800,voice:true,match:94};
  const a=scores({log:[speech]});
  assert.equal(a[0],null);
  assert.equal(a[1],94);
  assert.equal(a[2],null);
  const b=scores({log:[speech,speech,speech,speech]});
  assert.ok(b.every(n=>n>=0&&n<=100));
});
test('word matching, common errors and corrections',()=>{
  assert.equal(matchLine('I’m fine!','I\'m fine.'),100);
  assert.equal(matchLine('I like it','I love it'),67);
  assert.equal(advice('I am agree with her.').better,'I agree with her.');
  assert.equal(advice('I agree with her.'),undefined);
});
test('optional coach requires the intended browser origin and access code',async()=>{
  const env={SITE_ORIGIN:'https://example.org',ACCESS_CODE:'test-only'};
  const call=(headers,method='POST')=>worker.fetch(new Request('https://example.org/coach',{method,headers}),env);
  assert.equal((await call({})).status,403);
  assert.equal((await call({Origin:env.SITE_ORIGIN})).status,403);
  assert.equal((await call({Origin:env.SITE_ORIGIN},'OPTIONS')).status,204);
  assert.equal((await call({Origin:env.SITE_ORIGIN,Authorization:'Bearer test-only'})).status,503);
});