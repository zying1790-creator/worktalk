'use strict';
function paint(){
  if(!page&&$('#video')){
    $('#video').innerHTML=video();$('#console').innerHTML=controls();
    if($('#answer'))$('#answer').value=typing;
  }
}
function teacherLine([en,zh,cue,note,fromKimi],talk=true){
  if(note&&s.log.filter(x=>!x.me).slice(-1)[0]?.note&&!conversationHelp.test(s.log.at(-1)?.en||''))note=null;
  s.log.push({en,zh,t:teacher().id,at:s.seconds,step:s.step,cue,note,...(fromKimi?{kimi:true}:{}),...(s.drill?{drill:true}:{})});
  if(note){
    if(!lesson().lines.concat(s.extras).some(a=>a[0]===note[0]))s.extras.push(note);
    remember(note);
  }
  if(!lesson().starter)detect(en);save();render();
  if(talk)speak(en,autoListen);
}
function moveStep(i,line=0,drill=false){
  const voice=autoListen;
  stageDue=false;stopMedia();autoListen=voice&&!keyboard;begin();s.step=i;s.round=0;s.line=line;tab=0;s.revealed=false;s.drill=drill;
  const l=lesson();
  if(drill){remember(l.lines[line]);if(line===l.quiz?.[0])s.quizChoice=null;teacherLine(l.starter?l.lines[line].slice(2,4):lessonLine(l,s,line));return}
  if(l.starter){
    const id=s.lesson-firstDay;
    if(i===0){teacherLine(intro(l,teacher()));return}
    if(i===1){teacherLine(starterQuestion(...nextCue(s,...cueOf(current(),l))));return}
    if(i===2){teacherLine(starterQuestion(id,2,'Hey, good to see you!','嗨，见到你真好！'));return}
    const earlier=s.log.find(m=>m.note);
    if(earlier){
      const [a,b]=cueOf(earlier,l);
      teacherLine(starterQuestion(a,b,earlier.note[2],earlier.note[3],earlier.note));return;
    }
    teacherLine(starterQuestion(id,3));return;
  }
  if(i===1){teacherLine(l.warm?.[0]||l.open);return}
  if(i===2){teacherLine(roleQuestion(l,s.lesson,0,s.talk??1));return}
  if(i===3){teacherLine(['What would you tell a friend about today?','今天的事，你想怎么和朋友聊？']);return}
  if(s.log.length===1){render();speak(current().en,autoListen)}
  else teacherLine(intro(l,teacher()));
}
function next(){
  if(s.step===3){finish();return}
  if(s.drill&&s.line<3){moveStep(1,s.line+1,true);return}
  if(!s.done.includes(s.step))s.done.push(s.step);
  moveStep(s.step+1);
}
async function reply(text,elapsed=0){
  if(!text||thinking)return;
  stopSpeaking();stopVoice();begin();typing='';tab=0;
  const l=lesson(),t=teacher(),prev=current();
  const cmd=tokens(text).join(' ').replace(/^(?:please |could you |can you )/,'').replace(/ please$/,'');
  if(/^(repeat( that)?|say (it|that) again|pardon|come again|slower|slow down|say (it|that) more slowly)$/.test(cmd)||/^(没听清|再说一遍|请说慢点)$/.test(text)){
    speak(prev.en,autoListen,t,.75);return;
  }
  if(/^(pause|pause the lesson|take a break)$/.test(cmd)){pauseChat();return}
  if(/^(next (one|part|step)|let.s move on)$/.test(cmd)&&s.step!==3){next();return}
  const message={me:true,en:text,t:t.id,voice:!!elapsed,elapsed,at:s.seconds,step:s.step,drill:!!s.drill,help:conversationHelp.test(text)};
  const count=s.log.filter(m=>m.me).length;
  const canCorrect=!db.feedback&&(count-(s.lastCorrection??-3)>=3);
  if(s.drill){
    const target=l.starter?l.lines[s.line][2]:lessonLine(l,s,s.line)[0];
    s.revealed=true;
    if(elapsed){message.match=matchLine(text,target);message.target=target}
  }else if(db.feedback!==2&&!message.help)message.fix=advice(text);
  s.log.push(message);s.round++;if(!l.starter)detect(text);save();
  if(s.drill){
    toast(elapsed?'跟读匹配度 '+message.match+'%':'听完了，可以回到聊天。');
    if(autoListen&&s.line!==l.quiz?.[0]){next()}else{autoListen=false;render()}
    return;
  }
  let answer;
  const useKimi=kimi.on;
  if(useKimi||deviceModel||accessCode&&db.endpoint){
    const req=task=new AbortController();
    thinking=true;render();
    const alarm=setTimeout(()=>req.abort(),useKimi?25000:15000);
    try{
      const correction=!message.help&&(db.feedback===1||canCorrect);
      const r=useKimi?await kimi.respondTo(s,t,l,req.signal,correction):deviceModel?await deviceReply(s,t,l,req.signal,correction):
        await openReply(s,t,l,accessCode,db.endpoint,req.signal,correction);
      if(task!==req)return;
      answer=[r.en.slice(0,250),r.zh.slice(0,240)];
      if(useKimi)answer[4]=true;
      if(correction&&r.better&&r.note)message.fix={better:String(r.better),note:String(r.note)};
      if(Array.isArray(r.phrase)&&r.phrase.length===5&&r.phrase.every(v=>typeof v==='string'&&v.trim())&&
        (!l.starter||r.en.toLowerCase().includes(r.phrase[0].toLowerCase()))&&!s.extras.some(a=>a[0]===r.phrase[0]))answer[3]=r.phrase;
    }catch(err){
      if(task!==req)return;
      if(useKimi)kimi.fallback(err);
      else toast('智能服务未返回有效回复，本轮已使用内置课程。');
    }finally{clearTimeout(alarm);if(task===req){task=null;thinking=false}}
  }
  if(message.fix&&canCorrect){message.show=true;s.lastCorrection=count;toast('有一条表达建议，已放进对话记录。')}
  if(!answer)answer=l.starter?starterReply(text,s,t,l):respond(text,s,t,l);
  teacherLine(answer);
  if(keyboard)$('#answer')?.focus({preventScroll:true});
}
let stageDue=false;
setInterval(()=>{
  if(page||!active()||paused||sheet.open||document.hidden)return;
  s.seconds++;s.stageSeconds[s.step]++;
  if($('#clock'))$('#clock').textContent=displayTime(s.seconds);
  if($('#stepTime'))$('#stepTime').textContent=displayTime(s.stageSeconds[s.step]);
  if(s.seconds%5===0)save();
  if(!stageDue&&s.stageSeconds[s.step]===steps[s.step][2]*60){
    if(lesson().starter&&s.step<3&&!s.drill){
      // Keep the current question on stage. No timed change of subject mid-chat.
      if(!s.done.includes(s.step))s.done.push(s.step);
      s.step++;s.round=0;save();render();
    }else stageDue=true;
  }
  if(stageDue&&!thinking&&!speaking&&!hearing&&!typing.trim()){
    stageDue=false;if(!s.done.includes(s.step))s.done.push(s.step);
    if(s.step===3)finish();else moveStep(s.step+1);
  }
},1000);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&active()){stopMedia();paused=true;keyboard=!!typing;save();paint()}
});
window.addEventListener('pagehide',()=>{if(active())save();stopMedia()});
function mic(){
  if(hearing){pauseChat();return}
  const initial=!active(),resume=paused,interrupt=speaking||thinking;
  stopMedia();begin();keyboard=false;autoListen=true;render();
  if(!Recognition){useKeyboard('当前浏览器不支持语音识别，已打开文字对话。');if(initial)speak(current().en);return}
  if((initial||resume||s.log.length===1&&s.seconds===0)&&!interrupt&&!typing)speak(current().en,true);
  else listen();
}

// User actions
function options(kind,label,key,opts){
  openSheet(kind,label,'<div class="choices">'+opts.map(([v,k])=>btn('set:'+key+':'+k,v+(db[key]===k?icon('Check',18):''),db[key]===k?'active':'')).join('')+'</div>');
}
document.addEventListener('click',ev=>{
  const button=ev.target.closest('button[data-act]');
  if(!button)return;
  const [op,arg,extra]=button.dataset.act.split(':');
  const n=Number(arg);
  if(['placement','manual','band'].includes(op)||op.startsWith('test-')){testAction(op,arg,extra);return}
  switch(op){
    case 'effort':{
      const h=db.history.find(h=>h.started===review?.started);
      if(!h)break;
      h.effort=n;h.effortAt=Date.now();if(!active())s=blank(lessonToday());
      save();render();summary(h);break;
    }
    case 'retry-quiz':
      if(active()){toast('先结束当前课堂，再开始复听。');break}
      choose(n);moveStep(1,lesson().quiz[0],true);break;
    case 'close':closeSheet();break;
    case 'nav':
      if(page!==n){stopMedia();if(active())paused=true;expanded=false;search='';page=n;render();window.scrollTo(0,0)}break;
    case 'settings':if(hearing){stopVoice();keyboard=!!typing;paint()}settingSheet();break;
    case 'profile':if(hearing){stopVoice();keyboard=!!typing;paint()}profile();break;
    case 'switch':switchScene();break;
    case 'track':switchScene(n);break;
    case 'example':stopMedia();paint();example();break;
    case 'quiz':
      if(!blind()||lesson().quiz?.[0]!==s.line)break;
      stopMedia();s.quizFirst??=n;s.quizChoice=n;s.revealed=true;db.caption=0;save();render();break;
    case 'choose':case 'again':choose(n);break;
    case 'confirm':finish(false);choose(n);break;
    case 'kimi-check':kimi.check(button);break;
    case 'kimi-on':kimi.start();break;
    case 'kimi-off':kimi.reset();settingSheet();render();break;
    case 'device':kimi.reset();enableLocal(button);break;
    case 'connect':{
      try{
        const url=new URL($('#endpoint').value);
        if((url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)))||url.username||url.password||url.search||url.hash||!$('#access').value.trim())throw Error();
        kimi.reset();releaseLocal();db.endpoint=url.href;accessCode=$('#access').value.trim();save();closeSheet();toast('已启用个人服务，下次回答时连接。');
      }catch{$('#endpoint').focus();$('#endpoint').setCustomValidity('请填写 HTTPS 地址及访问码。');$('#endpoint').reportValidity();$('#endpoint').setCustomValidity('')}
      break;
    }
    case 'disconnect':kimi.reset();releaseLocal();accessCode='';db.endpoint='';save();settingSheet();render();break;
    case 'set':{
      const v=Number(extra);
      if(!['speed','mode','caption','feedback'].includes(arg))break;
      db[arg]=v;save();
      if(modal==='settings')settingSheet();else closeSheet();
      render();if(arg==='speed'&&speaking)speak(current().en,autoListen);break;
    }
    case 'speed':options('speed','老师语速','speed',rateOptions);break;
    case 'captions':options('captions','课堂字幕','caption',captionOptions);break;
    case 'teacher':{
      stopMedia();db.tutor=n;
      if(!active())s=blank(s.lesson);else if(s.log.length===1){const [en,zh]=intro(lesson(),teacher());Object.assign(s.log[0],{en,zh,t:teacher().id})}
      save();render();toast(teacher().name+' · '+teacher().style);break;
    }
    case 'preview':speak(intro(lesson(),teacher())[0]);break;
    case 'turn':turnMode=n;try{localStorage.setItem('wt-turn-v2',String(n))}catch{}settingSheet();break;
    case 'resume-talk':moveStep(0);break;
    case 'help':if(!thinking){if(kimi.on)reply('I don’t know. Could you give me two options?');else{begin();teacherLine(supportLine(lesson(),current()))}}break;
    case 'drills':openSheet('drills','听一听 · 自选跟读',lesson().lines.map((a,i)=>'<div class="flex sample"><b>'+e(a[0])+'</b>'+btn('practice:'+i,lesson().quiz?.[0]===i?'听力小测':'盲听','textbtn')+'</div>').join(''));break;
    case 'pause':
      if(!active()){toast('开始对话后自动计时。');break}
      if(paused&&!keyboard)mic();else if(paused){paused=false;paint()}else pauseChat();break;
    case 'expand':expanded=!expanded;render();break;
    case 'mic':mic();break;
    case 'cancelVoice':typing='';stopMedia();paint();break;
    case 'type':
      stopMedia();keyboard=!keyboard;paint();if(keyboard)$('#answer').focus();break;
    case 'replay':speak(current().en,autoListen&&!keyboard);break;
    case 'read':speak(decodeURIComponent(arg));break;
    case 'speak':{const m=(modal==='review'?review:s).log[n];speak(m.en,false,tutorOf(m.t));break}
    case 'step':moveStep(n);if(innerWidth<771)window.scrollTo({top:0,behavior:'smooth'});break;
    case 'next':next();break;
    case 'reveal':s.revealed=true;db.caption=0;save();render();break;
    case 'practice':closeSheet();moveStep(1,n,true);break;
    case 'hint':hint();break;
    case 'tab':tab=n;render();if(tab)$('#transcript').scrollTop=0;break;
    case 'auto':db.autoSave=!db.autoSave;if(db.autoSave)s.studied.forEach(a=>remember(a));save();render();toast(db.autoSave?'遇到课内重点表达时自动收藏':'已关闭自动收藏');break;
    case 'star':{
      const a=JSON.parse(decodeURIComponent(arg)),on=saved(a[0]);
      if(on){db.book=db.book.filter(b=>b[0]!==a[0]);s.saved=s.saved.filter(b=>b[0]!==a[0])}
      else{db.book.unshift(a);if(!page&&modal!=='review')s.saved.push(a)}
      save();
      if(page===2)$('#matches').innerHTML=matches();else button.outerHTML=star(a);
      if(!sheet.open)toast(on?'已取消收藏':'已加入生词本');break;
    }
    case 'add':
      openSheet('add','添加到生词本','<form id="newWord"><label for="phrase">英文单词、短语或整句</label><input required maxlength="300" id="phrase"><label for="meaning">中文释义或笔记</label><input required maxlength="300" id="meaning"><div class="row"><button class="primary">保存</button></div></form>');break;
    case 'end':
      stopMedia();paused=true;if(typing)keyboard=true;paint();
      openSheet('end','结束今天的课堂？','<p>已练习 '+displayTime(s.seconds)+'。结束后自动保存对话和总结，可随时回顾或下载。</p><div class="row">'+btn('continue','继续练习','secondary')+btn('finish','结束并总结','primary')+'</div>');break;
    case 'continue':closeSheet();if(keyboard){paused=false;paint()}else mic();break;
    case 'finish':finish();break;
    case 'review':summary(db.history[n]);break;
    case 'doc':
      button.disabled=true;
      wordFile(review).catch(()=>{button.textContent='下载失败，点此重试'}).finally(()=>button.disabled=false);break;
    case 'backup':download(JSON.stringify({format:'worktalk-1',book:db.book,history:db.history,placement:db.placement}),'WorkTalk-backup.json','application/json');break;
    case 'restore':$('#restore').click();break;
  }
});
document.addEventListener('input',ev=>{
  if(ev.target.id==='answer')typing=ev.target.value;
  if(ev.target.id==='accent'){
    try{localStorage.setItem('wt-voice-'+teacher().id,ev.target.value)}catch{}
    speak(intro(lesson(),teacher())[0]);
  }
  if(ev.target.id==='animate'){
    animated=ev.target.checked;try{localStorage.setItem('wt-animate',animated?'on':'off')}catch{}paint()
  }
  if(ev.target.id==='find'){search=ev.target.value;$('#matches').innerHTML=matches()}
  if(ev.target.id==='automatic'){db.autoSave=ev.target.checked;if(db.autoSave)s.studied.forEach(a=>remember(a));save();render()}
});
document.addEventListener('submit',ev=>{
  ev.preventDefault();
  if(ev.target.id==='composer'&&typing.trim())reply(typing.trim());
  if(ev.target.id==='newWord'){
    const w=$('#phrase').value.trim(),z=$('#meaning').value.trim();
    if(w&&z){if(!saved(w))db.book.unshift([w,z]);closeSheet();search='';save();render()}
  }
});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&expanded&&!sheet.open){expanded=false;render()}});
render();
