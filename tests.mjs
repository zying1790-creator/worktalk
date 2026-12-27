import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import worker from './worker.mjs';

const src = ['lessons.js','coach.js','adaptive.js'].map(file=>readFileSync(new URL(file,import.meta.url),'utf8')).join('\n');
const {lessons, steps, scores, advice, matchLine, respond, teachers,courseOrder,roleQuestion,lessonLine,trainingProfile,startingBands,coursePlan}=runInNewContext(src+'\n;({lessons,steps,scores,advice,matchLine,respond,teachers,courseOrder,roleQuestion,lessonLine,trainingProfile,startingBands,coursePlan})');
test('calendar changes the remaining assignments but preserves completed days',()=>{
  const state={history:[],start:'2026/12/27'};
  assert.equal(coursePlan(state,0).recommended,7);
  state.placement={at:1,talk:2,ear:2};
  assert.equal(coursePlan(state,0).recommended,10);
  state.history=[{started:new Date('2026/12/27 12:30').getTime(),lesson:7,log:[{me:true}]}];
  const plan=coursePlan(state,0);
  assert.equal(plan.order[0],7);assert.equal(plan.recommended,10);
  for(const d of [-15,-1,0,1,13,14,15,28])assert.equal(new Set(coursePlan(state,d).order).size,14);
});
test('weekly plan and bilingual listening prompts',()=>{
  assert.equal(lessons.length,14);
  assert.equal(lessons[0].title,'会前闲聊');
  assert.equal(lessons[6].title,'会议收尾与跟进');
  assert.equal(new Set(courseOrder).size,14);
  assert.ok(lessons.every((_,i)=>courseOrder.includes(i)));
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
test('all three bands have complete bilingual prompts and numeric listening',()=>{
  for(const [id,l] of lessons.entries()){
    if(id>=7)assert.ok(l.quiz[2][l.quiz[3]]&&l.track&&l.brief&&l.challenge);
    for(const level of [0,1,2]){
      for(let i=0;i<8;i++)assert.ok(roleQuestion(l,id,i,level).every(Boolean));
      for(let i=0;i<4;i++){
        const row=lessonLine(l,{lesson:id,ear:level},i);
        assert.ok(row.length===2&&row.every(Boolean));
      }
    }
  }
  assert.equal(matchLine('18 out of 20 tests passed.','Eighteen out of twenty tests passed.'),100);
  assert.equal(matchLine('The gap is 50 leads.','The gap is fifty leads.'),100);
  assert.equal(matchLine('96% to 92%','ninety-six percent to ninety-two percent'),100);
  assert.ok(matchLine('eighteen units','eighty units')<100);
});
test('placement separates oral details from listening comprehension',()=>{
  const p=startingBands([0,0],['Delivery moved from Friday to Monday.','Two tests failed. I would delay the launch and retest on Thursday.']);
  assert.equal(p.talk,2);assert.equal(p.ear,0);
  const q=startingBands([1,2],['I am not sure.','Could you repeat that?']);
  assert.equal(q.talk,0);assert.equal(q.ear,2);
  assert.ok(startingBands([1,2],['Friday Monday delay','failed hold Thursday retest']).talk<2);
});
test('one unusual session does not move bands and repeated evidence does',()=>{
  const log=['We can deliver half the order by Monday afternoon.','We need to call the supplier because we are short.','I will check what we have in the north warehouse first.'].map(en=>({me:true,en,step:2,voice:true}));
  const h=started=>({lesson:7,log,started,quizFirst:0});
  const p=trainingProfile({history:[h(1)]});
  assert.equal(p.talk,0);assert.equal(p.ear,0);
  const both=trainingProfile({history:[h(2),h(1)]});
  assert.equal(both.talk,1);assert.equal(both.ear,1);
  const q=trainingProfile({history:[h(1),h(2),{...h(3),quizFirst:1,effort:0}]});
  assert.equal(q.ear,1);assert.equal(q.weak,7);assert.equal(q.talk,1);
  const r=trainingProfile({history:[h(1),h(2),...[3,4].map(i=>({...h(i),effort:0,quizFirst:1}))]});
  assert.equal(r.talk,0);assert.equal(r.ear,0);
  const typing=trainingProfile({history:[1,2].map(i=>({...h(i),log:log.map(m=>({...m,voice:false}))}))});
  assert.equal(typing.talk,0);assert.equal(typing.ear,1);
  const reset=trainingProfile({placement:{at:4,talk:1,ear:2},history:[h(1),h(2)]});
  assert.equal(reset.talk,1);assert.equal(reset.ear,2);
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
