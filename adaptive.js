'use strict';
// The settings describe classroom support, not certified language proficiency.
const speakingBands=['短句引导','独立表达','临场答辩'];
const hearingBands=['短句精听','完整原句','连续两句'];
const speakingGoals=['先说清一个事实，再补一句时间或数量。','先讲结论，补充影响和下一步。','先做 30 秒简报，再回应质疑，解释取舍。'];
// Short parallel examples retain the same facts as the full listening questions.
const easier=[
  ['Pretty good so far.|目前挺好的。','My meetings are back-to-back.|我的会议一个接一个。','Let’s catch up.|咱们聊聊近况吧。','Shall we get started?|我们开始吧？'],
  ['We’re on track.|我们进展顺利。','Let’s wrap up the review.|我们把审核收个尾吧。','We’ve run into a snag.|我们碰到了小麻烦。','I’ll send it by end of day.|我会在下班前发过去。'],
  ['Can I jump in?|我能插一句吗？','I didn’t catch that.|我没听清。','Walk me through it, please.|请给我讲一遍。','Just to clarify, did you say fifty?|确认一下，你说的是五十吗？'],
  ['I see your point.|我理解你的观点。','Can I push back a little?|我能提点不同意见吗？','What if we tried it first?|要不我们先试试？','Can we meet halfway?|我们可以各退一步吗？'],
  ['Something came up.|临时有点事。','Can we push it back?|能推迟一点吗？','Does three work for you?|三点你方便吗？','I’ll send over the invite.|我会发邀请。'],
  ['I’ll take it easy.|我会放松一下。','I’m into hiking.|我喜欢徒步。','I’ll give it a try.|我会试试。','I should get back to it.|我该回去接着忙了。'],
  ['To recap, we picked option two.|总结一下，我们选了方案二。','I’ll take the lead.|我来牵头。','I’ll follow up with Sam.|我会找 Sam 跟进。','Are we on the same page?|我们的理解一致吗？'],
  ['Is Tuesday the delivery date?|周二是到货日吗？','Can we get two hundred units by Friday?|周五前能收到两百件吗？','Tuesday works for the rest.|剩下的周二到就行。','Please confirm in writing by three.|请在三点前书面确认。'],
  ['We have enough through Wednesday.|我们够用到周三结束。','We’re eighty units short on Thursday.|周四缺八十件。','The parts arrive on Friday morning.|零件周五早上到。','I’ll check with the north warehouse by noon.|我会在中午前和北仓核实。'],
  ['The parts won’t arrive until Monday.|零件周一才会到。','Air freight adds two thousand dollars.|整单空运多花两千美元。','Sending fifty by air costs six hundred dollars extra.|空运五十件多花六百美元。','Can you approve that by two?|你能在两点前批准吗？'],
  ['The rate fell from ninety-six percent to ninety-two percent.|这一比率从 96% 降至 92%。','Two shipments were late.|有两批货延误。','Three customers were affected.|有三个客户受到影响。','I’ll report back next Friday.|我会在下周五汇报。'],
  ['We can deliver ninety units by Friday.|周五前我们能交九十件。','We’re aiming for Monday for the last thirty.|剩下的三十件争取周一交。','The carrier hasn’t confirmed yet.|承运商还没确认。','I’ll update you by four today.|今天四点前我会通知你进展。'],
  ['Eighteen out of twenty tests passed.|二十项测试通过了十八项。','Two claims got stuck.|两笔报销卡住了。','Let’s hold off for now.|我们先暂缓吧。','We’ll retest on Thursday.|周四我们会复测。'],
  ['The gap is fifty leads.|相差五十条线索。','The cutoff times are different.|截止时间不同。','We need to check for duplicates.|我们得查有没有重复记录。','I’ll check the numbers by two.|两点前我会核对数据。']
];
const challenges=[
  ['Everyone’s in a rush. How would you make a friendly start without wasting time?','大家都很忙，如何友好又简短地开场？'],
  ['Your deadline just moved up. What can you still deliver, and what would you cut?','截止日提前了。你还能交付什么，打算舍弃什么？'],
  ['We’re almost out of time. Can you interrupt and check the quantity and date in one question?','时间快到了。能插句话，在一个问题里核对数量和日期吗？'],
  ['The director disagrees with you. Can you defend your idea and offer a compromise?','主管不认同。你能说明理由，再提折中方案吗？'],
  ['Nobody can meet at the same time. What would you suggest instead?','大家凑不出共同的时间。你有什么替代方案？'],
  ['You’ve just met a new colleague. How would you find common ground and then excuse yourself?','刚认识新同事，你会怎么找共同点，再礼貌告辞？'],
  ['Two teams think the other owns the task. Can you settle that before we wrap up?','两个团队都以为任务归对方。能在散会前把分工敲定吗？'],
  ['We can only guarantee a hundred units by Friday. What would you like us to do about the rest?','我们只能保证周五前交一百件。其余的你希望怎么处理？'],
  ['The north warehouse is out too. What’s your backup plan for Thursday?','北仓也没货。周四有什么备选方案？'],
  ['I can only approve four hundred dollars. What else could we do?','我只能批四百美元。还有什么办法？'],
  ['Why should I expect daily check-ins to improve delivery? What would you measure?','每天核对进度为什么能改善交付？你会跟踪什么指标？'],
  ['Sales has already promised Monday. What will you say to the customer if the carrier can’t confirm?','销售已经承诺周一交货。如果承运商无法确认，你怎么向客户解释？'],
  ['Why delay the whole rollout over two failed tests? Could we launch in stages?','只有两项测试没通过，为什么推迟整个上线？能分阶段上线吗？'],
  ['The meeting starts in five minutes. Which figure can I use, and what caveat should I add?','会议五分钟后开始。我可以用哪个数字，需要加什么说明？']
];
const simpleQuestions=[
  ['Is Tuesday okay?','How many do you need by Friday?','When can we send the rest?','When do you need confirmation?'],
  ['How long will our stock last?','How many are we short?','When will the parts arrive?','Who will you check with?'],
  ['When would the parts arrive?','How much extra for the whole order?','What’s the cheaper option?','When do you need approval?'],
  ['Did the rate go up or down?','What went wrong?','How many customers?','When will you report back?'],
  ['How many can we promise by Friday?','What about the rest?','Is Monday confirmed?','When will you update me?'],
  ['How many tests passed?','What went wrong?','Should we launch now?','When will you test again?'],
  ['How big is the gap?','What’s different?','What else should we check?','When can you check the numbers?']
];
const shortTranslations=[["周二可以吗？","周五前要多少件？","余下的什么时候可以发？","你要何时确认？"],["库存还能用多久？","缺多少件？","零件何时到？","你会找谁核实？"],["零件什么时候到？","整单要多花多少钱？","便宜些的方案是什么？","什么时候要批准？"],["指标升了还是降了？","哪里出了问题？","多少个客户？","何时汇报进展？"],["周五前能保证交多少？","余下的呢？","周一确认了吗？","何时给我进展？"],["通过了多少项测试？","哪里出了问题？","现在应该上线吗？","何时复测？"],["差异是多少？","有什么不同？","还要检查什么？","何时核对数字？"]];
function easyLine(id,i){if(lessons[id].starter)return lessons[id].lines[i].slice(2,4);return easier[id][i].split('|')}
function usablePlacement(p){
  return p&&Number.isSafeInteger(p.at)&&p.at>0&&[0,1,2].includes(p.talk)&&[0,1,2].includes(p.ear);
}
function oralEvidence(h){
  const responses=h.log.filter(m=>m.me&&m.voice&&!m.drill&&!m.help&&m.match==null&&
    (m.step===0||m.step===2||m.step===1&&m.drill===false)&&tokens(m.en).length>=3);
  const words=responses.flatMap(m=>tokens(m.en));
  if(responses.length<2||words.length<10)return null;
  const detail=/\b(because|since|if|but|so|until|by|before|after|first|then|while|instead|which|when|however|unless)\b/i;
  const detailed=responses.filter(m=>tokens(m.en).length>=7&&detail.test(m.en)).length;
  const strong=responses.length>=3&&words.length>=27&&new Set(words).size>=14&&detailed>=2;
  // A learner's own report of difficulty takes priority over a long transcript.
  return h.effort===0?-1:strong?1:0;
}
function trainingProfile(state){
  const p=usablePlacement(state.placement)?state.placement:{at:0,talk:0,ear:0};
  let talk=p.talk,ear=p.ear;
  const speech=[],listening=[];
  let speechCount=0,earCount=0,lastMove='';
  const toReview=new Set();
  function update(buffer,level,value,skill){
    buffer.push(value);if(buffer.length>3)buffer.shift();
    const two=v=>buffer.filter(r=>r===v).length>=2;
    const delta=value===1&&two(1)&&level<2?1:value===-1&&two(-1)&&level>0?-1:0;
    if(delta){lastMove=skill+(delta>0?'提高一档':'增加引导');buffer.length=0}
    return level+delta;
  }
  const history=state.history.filter(h=>h.started>p.at).sort((a,b)=>a.started-b.started);
  for(const h of history){
    const evidence=oralEvidence(h);
    if(evidence!=null){speechCount++;talk=update(speech,talk,evidence,'口语')}
    const q=lessons[h.lesson]?.quiz;
    if(q&&Number.isInteger(h.quizFirst??h.quizChoice)&&q[2][h.quizFirst??h.quizChoice]){
      earCount++;
      const passed=q[3]===(h.quizFirst??h.quizChoice);
      ear=update(listening,ear,passed?1:-1,'听力');
      toReview.delete(h.lesson);
      if(!passed)toReview.add(h.lesson);
    }
  }
  return {talk,ear,speechCount,earCount,weak:[...toReview].at(-1)??null,lastMove};
}
function coursePlan(state,day){
  const beginner=starterProgress(state.history);
  if(beginner.recommended!==undefined)return beginner;
  const completed=state.history.filter(h=>lessons[h.lesson]?.starter).reduce((d,h)=>Math.max(d,h.started),0);
  const start=new Date(completed);start.setHours(0,0,0,0);
  const offset=Math.round((start-new Date(state.start))/86400000);
  return workPlan({...state,start,history:state.history.filter(h=>h.started>completed)},day-offset);
}
function workPlan(state,day){
  const {talk,ear}=trainingProfile(state);
  const path=[courseOrder,[11,10,1,12,7,3,9,0,8,13,2,4,5,6],[10,12,9,13,11,3,7,8,2,1,4,0,5,6]][talk];
  const slot=(day%path.length+path.length)%path.length;
  // Keep lessons already completed in this cycle in their slots. Adapt the rest.
  const start=new Date(state.start);
  const cycleStart=day-slot;
  const fixed=new Map(),used=new Set();
  for(const h of [...state.history].sort((a,b)=>a.started-b.started)){
    const d=new Date(h.started);d.setHours(0,0,0,0);
    const relative=Math.round((d-start)/86400000)-cycleStart;
    if(h.lesson>=firstDay||relative<0||relative>slot||fixed.has(relative)||used.has(h.lesson))continue;
    if(!h.log.some(m=>m.me)&&!Number.isInteger(h.quizFirst))continue;
    fixed.set(relative,h.lesson);used.add(h.lesson);
  }
  const remain=path.filter(i=>!used.has(i));
  if(ear===0&&talk>0&&remain.length>1){
    const numeric=remain.findIndex(i=>[7,8,10,12].includes(i));
    if(numeric>0)remain.unshift(...remain.splice(numeric,1));
  }
  const order=path.map((_,i)=>fixed.get(i)??remain.shift());
  return {order,slot,recommended:order[fixed.has(slot)?(slot+1)%order.length:slot],completed:fixed.has(slot)};
}
function roleQuestion(l,id,turn,band){
  if(l.starter)return l.role[turn%4];
  if(band===2&&turn===0)return challenges[id];
  const i=turn-(band===2?1:0);
  if(l.track&&band===0&&i<4)return [simpleQuestions[id-7][i],shortTranslations[id-7][i]];
  if(i<4)return l.role[i];
  return l.track?casePrompt(l,i):challenges[id];
}
function lessonLine(l,session,i){
  const a=l.lines[i];
  const level=session.ear??1;
  if(level===0)return easyLine(session.lesson,i);
  if(level===2){
    const next=l.lines[i+1];
    if(next)return [a[2]+' '+next[2],a[3]+next[3]];
    const end=l.extra?[l.extra,'相比整单空运可以节省一千四百美元。']:
      (l.track?['Does that work for you?','这样安排你觉得可以吗？']:['Thanks for your time.','谢谢你抽出时间。']);
    return [a[2]+' '+end[0],a[3]+end[1]];
  }
  return [a[2],a[3]];
}
const listeningCheck=[
  ['We can ship on Tuesday, but it won’t arrive until Friday.','哪天到货？',['周二','周五','周一'],1,'ship 指发出，arrive 才是送达。'],
  ['Fifteen tests passed. We still need to rerun the other three before we go live.','上线前还要复测多少项？',['15 项','50 项','3 项'],2,'听清 the other three，前面说的是已通过的数量。']
];
const speakingCheck=[
  ['向销售说明交期变化','原定周五到货，现在推迟到周一。请用英语告诉销售同事。','The delivery has been moved from Friday to Monday.',
    [['原日期',/\b(fri|friday)\b/],['新日期',/\b(mon|monday)\b/],['变动',/\b(delay\w*|mov\w+|push\w*|instead|until|now|from|late|postpon\w+|reschedul\w*|change\w*|slipp\w*|won.t|rather)\b/]]],
  ['向经理建议暂缓上线','两项测试没通过。请说明为什么要暂缓上线，并提出周四复测。','Two tests failed, so I’d hold off on the rollout and retest on Thursday.',
    [['测试问题',/\b(fail\w*|issue\w*|problem\w*|bug\w*|didn.t pass|not pass\w*|haven.t passed)\b/],['暂缓建议',/\b(hold|wait|delay\w*|postpon\w*|push\w*|defer\w*|paus\w*|stop|not ready|shouldn.t|can.t|reschedul\w*|put off)\b/],['周四',/\b(thu|thurs|thursday)\b/],['复测',/\b(re.?test\w*|rerun|re-run|again|run the tests|another test|repeat\w*)\b/]]]
];
function spotDetails(i,text){
  const said=text.toLowerCase().replaceAll('’',"'");
  return speakingCheck[i][3].filter(([,re])=>re.test(said)).map(([name])=>name);
}
function startingBands(choices,spoken){
  const ear=choices.reduce((n,a,i)=>n+Number(a===listeningCheck[i][3]),0);
  const hits=spoken.map((a,i)=>spotDetails(i,a).length);
  // Reward complete, concise updates without treating a list of dates as one.
  const complete=hits[0]===3&&hits[1]>=3&&spoken.every(v=>new Set(tokens(v)).size>=5);
  const talk=complete?2:hits[0]+hits[1]>=3?1:0;
  return {ear,talk};
}

// Placement responses remain in memory. Save only the two chosen starting bands and date.
let testRun=null,testMic=null,testTimer;
function endTestMic(){
  clearTimeout(testTimer);
  if(!testMic)return;
  const r=testMic;testMic=null;r.onend=r.onresult=r.onerror=null;
  try{r.abort()}catch{}
}
function exitPlacement(){
  endTestMic();stopSpeaking();testRun=null;paint();
}
function levelButtons(key,names){
  return '<div class="segment">'+names.map((label,i)=>btn('band:'+key+':'+i,label,testRun[key]===i?'active':'')).join('')+'</div>';
}
function placementScreen(){
  const a=testRun,i=a.index;
  if(i===-1){
    openSheet('placement','找到你的练习起点',`<p>约 3 分钟，先听两段工作对话，再用英语回答两道题。只保存你确认的两档难度，测试原话不进学习档案。</p>
      <div class="soft">口语根据识别到的要点给建议，可能漏掉同义表达。你可以自己调整，也可以跳过，直接开始短句练习。</div>
      <p>请用虚构数据作答。浏览器可能通过其语音服务识别声音。</p>
      <div class="row">${btn('test-manual','自己选难度','secondary')}${btn('test-start','开始摸底','primary')}</div>`);return;
  }
  if(i<2){
    const [,q,options]=listeningCheck[i];
    openSheet('placement','听力理解 · '+(i+1)+' / 2',`<p>点播放，用正常语速盲听。可以重听。</p>
      <div class="row">${btn('test-play',icon('Volume2',18)+'播放原句','primary')}</div>
      <h3>${q}</h3><div class="choices">${options.map((v,n)=>btn('test-pick:'+n,v+icon('ChevronRight',16))).join('')}</div>
      <p id="testStatus" role="status"></p><div class="row">${btn('test-skip','无法播放，跳过听力','secondary')}</div>`);return;
  }
  if(i<4){
    const [heading,task]=speakingCheck[i-2];
    openSheet('placement','口语表达 · '+(i-1)+' / 2',`<h3>${heading}</h3><p>${task}</p>
      <div class="soft" id="testWords">${e(a.spoken[i-2]||'点击麦克风后说英语，可以重录。')}</div>
      <p id="testStatus" role="status"></p>
      <div class="row">${btn('test-mic',icon('Mic',17)+'开始说话','primary')}${btn('test-next',i===3?'查看建议':'下一题','secondary')}</div>
      <div class="row">${btn('test-nospeech','跳过口述，自己选难度','textbtn')}</div>`);return;
  }
  const details=a.manual?'':`<p>听力 ${a.skipEar?'已跳过，沿用已有设置。':a.earScore+' / 2 题答对。'}口语${a.skipTalk?'已跳过，沿用已有设置。':'按识别到的信息点估计。'}</p>
    <details><summary>看答案和建议</summary>
    ${a.skipEar?'':listeningCheck.map(([en,q,opts,answer,tip],j)=>'<h3>'+(j+1)+' · '+q+' '+opts[answer]+'</h3><p>'+en+'</p><p>'+tip+'</p>').join('')}
    ${a.skipTalk?'':a.spoken.map((v,j)=>'<h3>'+speakingCheck[j][0]+'</h3><p>识别到的要点：'+e(spotDetails(j,v).join('、')||'暂无')+'</p><p>参考表达　'+speakingCheck[j][2]+'</p>').join('')}</details>`;
  openSheet('placement',a.manual?'选择练习起点':'你的练习建议',`${details}
    <label>口语任务</label>${levelButtons('talk',speakingBands)}<p>${speakingGoals[a.talk]}</p>
    <label>听力材料</label>${levelButtons('ear',hearingBands)}
    <p>保存后以此为新起点，之后按表现自动调整。已开始的课保持原难度。</p>
    <div class="row">${btn('close','暂不调整','secondary')}${btn('test-save','更新学习计划','primary')}</div>`);
}
function finishPlacement(){
  const a=testRun,{talk,ear}=startingBands(a.choices,a.spoken);
  if(!a.skipEar)a.ear=ear;
  if(!a.skipTalk)a.talk=talk;
  a.earScore=ear;a.index=4;placementScreen();
}
function testRecording(){
  const a=testRun,i=a.index-2;
  const status=$('#testStatus'),mic=$('[data-act="test-mic"]');
  function done(msg){endTestMic();mic.innerHTML=icon('Mic',17)+'重新录音';status.textContent=msg}
  if(testMic){done('可以核对识别结果后继续。');return}
  if(!Recognition){status.textContent='浏览器不支持语音识别，可跳过口述并自行选档。';return}
  const r=testMic=new Recognition();
  r.lang=teacher().lang;r.continuous=true;r.interimResults=true;
  mic.textContent='停止录音';status.textContent='正在听，停顿后会自动结束录音。';
  a.spoken[i]='';$('#testWords').textContent='…';
  r.onresult=ev=>{
    a.spoken[i]=Array.from(ev.results,item=>item[0].transcript).join(' ').trim();
    $('#testWords').textContent=a.spoken[i];
    clearTimeout(testTimer);testTimer=setTimeout(()=>{if(testMic===r)done('可以核对识别结果后继续。')},turnDelay(a.spoken[i],1));
  };
  r.onend=()=>done(a.spoken[i]?'可以核对识别结果后继续。':'没有听到回答，可以重试。');
  r.onerror=()=>done('识别失败，请检查麦克风和网络，或跳过口述。');
  try{r.start()}catch{done('无法启动麦克风，可跳过口述。')}
}
function testAction(op,arg,extra){
  if(op==='placement'||op==='manual'){
    if(thinking){toast('请等老师回答后再调整。');return}
    stopMedia();if(typing)keyboard=true;paint();
    testRun={...trainingProfile(db),index:op==='manual'?4:-1,manual:op==='manual',choices:[],spoken:['','']};
    placementScreen();return;
  }
  const a=testRun;
  if(!a)return;
  if(op==='test-play'){
    if(!synth){$('#testStatus').textContent='无法播放，建议跳过听力。';return}
    a.played=false;stopSpeaking();
    const u=new SpeechSynthesisUtterance(listeningCheck[a.index][0]);
    u.lang=teacher().lang;u.rate=1;
    u.onstart=()=>{a.played=true;if($('#testStatus'))$('#testStatus').textContent='请听完整句话，再选答案。'};
    u.onerror=ev=>{if(ev.error!=='canceled'&&ev.error!=='interrupted'&&$('#testStatus'))$('#testStatus').textContent='播放失败，请重试或跳过。'};
    synth.speak(u);return;
  }
  if(op==='test-mic'){testRecording();return}
  if(op==='test-save'){
    db.placement={at:Date.now(),talk:a.talk,ear:a.ear};
    if(!active())s=blank();
    save();closeSheet();render();toast('已更新练习起点，之后会根据课堂表现调整。');return;
  }
  if(op==='test-next'){
    endTestMic();
    if(!a.spoken[a.index-2]){$('#testStatus').textContent='请先说出回答，或者跳过口述。';return}
    if(a.index===3){finishPlacement();return}
    a.index++;
  }else if(op==='test-nospeech'){endTestMic();a.skipTalk=true;finishPlacement();return}
  else if(op==='test-pick'){
    if(!a.played){$('#testStatus').textContent='请先播放原句。';return}
    stopSpeaking();a.played=false;a.choices.push(Number(arg));a.index++;
  }else if(op==='test-skip'){stopSpeaking();a.skipEar=true;a.index=2}
  else if(op==='test-start')a.index=0;
  else if(op==='test-manual'){a.index=4;a.manual=true}
  else if(op==='band'&&['talk','ear'].includes(arg))a[arg]=Number(extra);
  else return;
  placementScreen();
}
function adaptationPanel(){
  const a=trainingProfile(db);
  const plan=learningSchedule();
  return `<section class="card adaptive"><div class="flex"><h2>当前练习难度</h2>${btn('manual','调整难度','textbtn')}</div>
    <div class="bands"><b>口语 · ${speakingBands[a.talk]}</b><b>听力 · ${hearingBands[a.ear]}</b></div>
    <p>${speakingGoals[a.talk]} ${a.lastMove?'最近调整 · '+a.lastMove+'。':''}</p>
    <p>本轮已参考 ${a.speechCount} 节口语练习和 ${a.earCount} 次听力小测。每节课后更新。</p>
    <p>${['从交期、闲聊和客户承诺开始。','优先练跨部门沟通和独立汇报。','优先练管理层答辩、上线决策和成本取舍。'][a.talk]}${a.ear===0&&a.talk>0?'听力优先练日期和数字。':''}</p>
    <div class="row">${btn('choose:'+plan.recommended,(plan.completed?'下一课':'今日推荐')+' · '+lessons[plan.recommended].title+icon('ArrowRight',16),'secondary')}</div>
    <div class="row">${btn('placement',icon('Headphones',17)+(db.placement?'重新摸底':'3 分钟摸底'),'primary')}
    ${a.weak!==null?btn('retry-quiz:'+a.weak,'优先复听 · '+lessons[a.weak].title,'secondary'):''}</div>
    <details><summary>计划如何调整</summary><p>每节至少两次自由口述、共 10 词才计入口语观察。最近三节中两节能说出至少三次回答，合计 27 词、14 个不同词，并有两句包含时间、原因等细节，就会增加挑战。两次课后选择「吃力」会增加引导。听力按最近三次首次作答表现独立升降，两次答对加难，两次答错减难。每次调整后重新积累依据。</p>
    <p>这是练习建议，语音识别可能有误。跟读和键盘输入不会提高口语难度。摸底或手动调档后从新起点继续。</p></details></section>`;
}
