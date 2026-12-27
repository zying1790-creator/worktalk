
// Speech and turn-taking
const synth=window.speechSynthesis;
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,utterance=null,interim='',base='',lastAudio=0,heardAt=0,silence,voiceStart=0,listenStart=0;
function paint(){
  if(!page&&$('#video')){
    $('#video').innerHTML=video();$('#console').innerHTML=controls();
    if($('#answer'))$('#answer').value=typing;
  }
}
function stopVoice(){
  clearTimeout(silence);hearing=false;
  if(rec){const r=rec;rec=null;r.onend=r.onerror=r.onresult=null;try{r.abort()}catch{}}
}
function stopSpeaking(){
  utterance=null;speaking=false;
  if(synth)synth.cancel();
}
function stopMedia(){
  if(task){task.abort();task=null}
  thinking=false;stopVoice();stopSpeaking();autoListen=false;
}
function speak(text,continueChat=false,t=teacher()){
  stopVoice();stopSpeaking();
  if(!synth||!window.SpeechSynthesisUtterance){toast('没有可用的语音朗读，请查看字幕。');if(continueChat)listen();return}
  let u=utterance=new SpeechSynthesisUtterance(text);
  const english=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith('en'));
  const matches=english.filter(v=>v.lang.replace('_','-').toLowerCase()===t.lang.toLowerCase());
  const voice=matches.find(v=>t.voice.test(v.name))||matches[t.id==='maya'&&matches.length>1?1:0]||english.find(v=>t.voice.test(v.name))||english[0];
  if(voice)u.voice=voice;
  u.lang=voice?.lang||t.lang;u.rate=db.speed;u.pitch=t.pitch;speaking=true;paint();
  u.onend=u.onerror=ev=>{
    if(utterance!==u)return;
    speaking=false;utterance=null;paint();
    if(ev.type==='error')toast('未能朗读，请检查设备上的英语语音包。');
    if(continueChat&&autoListen&&!paused&&!page&&!sheet.open&&!keyboard&&!stageDue&&!(blind()&&lesson().quiz?.[0]===s.line))listen();
  };
  try{synth.speak(u)}catch{u.onerror({type:'error'})}
}
synth?.getVoices();
function useKeyboard(msg='可在下方输入回答'){
  stopMedia();keyboard=true;paint();$('#answer')?.focus();toast(msg);
}
function listen(resume=false){
  if(!Recognition){useKeyboard('此浏览器不支持语音识别，已切换到键盘。');return}
  stopSpeaking();stopVoice();keyboard=false;autoListen=true;
  if(!resume){voiceStart=Date.now();heardAt=0;lastAudio=0}
  base=typing.trim();interim='';hearing=true;paint();
  const r=rec=new Recognition();listenStart=Date.now();
  r.lang=teacher().lang;r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
  const queue=()=>{
    clearTimeout(silence);
    if(db.mode&&typing.trim()){
      const long=tokens(typing).length>=42&&s.step!==1&&s.round%3===0;
      silence=setTimeout(()=>{if(hearing&&db.mode)submitVoice(long)},long?550:1550);
    }
  };
  r.onspeechstart=()=>{if(!heardAt)heardAt=Date.now();clearTimeout(silence)};
  r.onspeechend=()=>{lastAudio=Date.now();queue()};
  r.onresult=ev=>{
    if(rec!==r)return;
    if(!heardAt)heardAt=voiceStart;
    lastAudio=Date.now();
    interim=Array.from(ev.results,x=>x[0].transcript.trim()).join(' ');
    typing=[base,interim].join(' ').trim().slice(0,1500);
    if($('#draft'))$('#draft').textContent=typing;
    queue();
  };
  r.onerror=ev=>{
    if(rec!==r||ev.error==='aborted')return;
    if(ev.error==='no-speech'&&typing.trim())return;
    if(ev.error==='no-speech'){stopVoice();paint();toast('没有听到声音，准备好后点麦克风重试。');return}
    useKeyboard(({network:'语音识别服务连接失败，请检查网络或使用键盘。','not-allowed':'未获得麦克风权限，请在浏览器中允许麦克风，或使用键盘。','audio-capture':'没有检测到可用麦克风，请检查设备。'})[ev.error]||'语音识别暂不可用，已切换到键盘。');
  };
  r.onend=()=>{
    if(rec!==r)return;
    rec=null;
    if(db.mode&&typing.trim()){queue();return}
    if(typing.trim()&&Date.now()-listenStart>500&&Date.now()-voiceStart<90000&&Date.now()-lastAudio<12000){
      setTimeout(()=>{if(hearing&&!rec&&!page&&!sheet.open)listen(true);else if(hearing&&!rec){stopVoice();keyboard=true;paint()}},220);
    }else{
      stopVoice();keyboard=!!typing.trim();paint();
      toast(keyboard?'已保留你的回答，可继续说或点发送。':'点麦克风重新开始。');
    }
  };
  try{r.start()}catch{useKeyboard('无法启动语音识别，可用键盘继续。')}
}
function submitVoice(long=false){
  const value=typing.trim(),elapsed=Math.max(550,(lastAudio||Date.now())-(heardAt||voiceStart));
  stopVoice();
  if(!value){autoListen=false;paint();toast('没有识别到内容，请再试一次。');return}
  reply(value,elapsed,long);
}
function teacherLine([en,zh],talk=true){
  s.log.push({en,zh,t:teacher().id,at:s.seconds,step:s.step});
  detect(en);save();render();
  if(talk)speak(en,autoListen);
}
function moveStep(i,line=0){
  const voice=autoListen;
  stageDue=false;stopMedia();autoListen=voice&&!keyboard;begin();s.step=i;s.round=0;s.line=line;tab=0;s.revealed=false;
  const l=lesson();
  if(i===1){remember(l.lines[line]);if(line===l.quiz?.[0])s.quizChoice=null;teacherLine(lessonLine(l,s,line));return}
  if(i===2){teacherLine(roleQuestion(l,s.lesson,0,s.talk??1));return}
  if(i===3){teacherLine(l.challenge||['What’s one phrase you’d like to use at work tomorrow?','明天上班时，你最想用今天学到的哪一句？']);return}
  if(s.log.length===1){render();speak(current().en,autoListen)}
  else teacherLine(intro(l,teacher()));
}
function next(){
  if(s.step===3){finish();return}
  if(s.step===1&&s.line<3){moveStep(1,s.line+1);return}
  if(!s.done.includes(s.step))s.done.push(s.step);
  moveStep(s.step+1);
}
async function reply(text,elapsed=0,long=false){
  if(!text||thinking)return;
  stopSpeaking();stopVoice();begin();typing='';tab=0;
  const l=lesson(),t=teacher();
  const message={me:true,en:text,t:t.id,voice:!!elapsed,elapsed,at:s.seconds,step:s.step};
  const count=s.log.filter(m=>m.me).length;
  const canCorrect=!db.feedback&&(count-(s.lastCorrection??-3)>=3);
  if(s.step===1){
    const target=lessonLine(l,s,s.line)[0];
    s.revealed=true;
    if(elapsed){message.match=matchLine(text,target);message.target=target}
    else message.zh='可以听原句后用麦克风跟读，键盘输入不评分。';
  }else if(db.feedback!==2)message.fix=advice(text);
  s.log.push(message);s.round++;detect(text);save();
  if(s.step===1){
    autoListen=false;render();
    toast(elapsed?'跟读匹配度 '+message.match+'% · 可以重听或练下一句。':'可用麦克风跟读原句。');return;
  }
  let answer;
  if(long)answer=['Mind if I jump in? What’s the key point you want us to remember?','我插一句可以吗？你最希望大家记住哪一点？'];
  else if(s.step===3){
    const a=l.lines[Math.floor((s.round-1)/2)%l.lines.length];remember(a);
    answer=s.round%2?['How would you use “'+a[0]+'” in a sentence?', '用 “'+a[0]+'” 造个句子吧。']:['Here’s one way to put it. '+a[2],a[3]];
  }
  if((deviceModel||accessCode&&db.endpoint)&&!long){
    const req=task=new AbortController();
    thinking=true;render();
    const alarm=setTimeout(()=>req.abort(),15000);
    try{
      const correction=db.feedback===1||canCorrect;
      const r=deviceModel?await deviceReply(s,t,l,req.signal,correction):
        await openReply(s,t,l,accessCode,db.endpoint,req.signal,correction);
      if(task!==req)return;
      answer=[r.en.slice(0,250),r.zh.slice(0,240)];
      if(correction&&r.better&&r.note)message.fix={better:String(r.better),note:String(r.note)};
      if(Array.isArray(r.phrase)&&r.phrase.length===5&&r.phrase.every(v=>typeof v==='string')&&!s.extras.some(a=>a[0]===r.phrase[0])){s.extras.push(r.phrase);remember(r.phrase)}
    }catch{
      if(task!==req)return;
      toast('智能服务未返回有效回复，本轮已使用内置课程。');
    }finally{clearTimeout(alarm);if(task===req){task=null;thinking=false}}
  }
  if(message.fix&&canCorrect){message.show=true;s.lastCorrection=count;toast('有一条表达建议，已放进对话记录。')}
  if(!answer)answer=respond(text,s,t,l);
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
  if(!stageDue&&s.stageSeconds[s.step]===steps[s.step][2]*60)stageDue=true;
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
  if(hearing){submitVoice();return}
  const initial=!active(),resume=paused,interrupt=speaking||thinking;
  stopMedia();begin();keyboard=false;autoListen=true;render();
  if(!Recognition){useKeyboard('当前浏览器不支持语音识别，已打开文字对话。');if(initial)speak(current().en);return}
  if((initial||resume)&&!interrupt&&!typing)speak(current().en,true);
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
      h.effort=n;if(!active())s=blank(s.lesson);
      save();render();summary(h);break;
    }
    case 'retry-quiz':
      if(active()){toast('先结束当前课堂，再开始复听。');break}
      choose(n);moveStep(1,lesson().quiz[0]);break;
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
    case 'device':enableLocal(button);break;
    case 'connect':{
      try{
        const url=new URL($('#endpoint').value);
        if((url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)))||url.username||url.password||url.search||url.hash||!$('#access').value.trim())throw Error();
        releaseLocal();db.endpoint=url.href;accessCode=$('#access').value.trim();save();closeSheet();toast('已启用个人服务，下次回答时连接。');
      }catch{$('#endpoint').focus();$('#endpoint').setCustomValidity('请填写 HTTPS 地址及访问码。');$('#endpoint').reportValidity();$('#endpoint').setCustomValidity('')}
      break;
    }
    case 'disconnect':releaseLocal();accessCode='';db.endpoint='';save();settingSheet();break;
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
    case 'preview':speak(['Hi, I’m Emma! Let’s work on your English together.','Hi, I’m James. Shall we get started?','Hey, I’m Maya! What would you like to chat about?'][db.tutor]);break;
    case 'pause':
      if(!active()){toast('开始对话后自动计时。');break}
      paused=!paused;stopMedia();if(typing)keyboard=true;save();paint();break;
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
    case 'practice':closeSheet();moveStep(1,n);break;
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
    case 'continue':paused=false;closeSheet();paint();break;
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
