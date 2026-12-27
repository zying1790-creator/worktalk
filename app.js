'use strict';
const $=q=>document.querySelector(q);
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=escapeHTML;
const icon=(key,size=20,fill='none')=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${fill}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
const btn=(act,label,cls='',title='')=>`<button type="button" data-act="${e(act)}" class="${cls}" ${title?'title="'+e(title)+'" aria-label="'+e(title)+'"':''}>${label}</button>`;
const ib=(act,key,label,cl='iconbtn',size=19)=>btn(act,icon(key,size),cl,label);
const displayTime=n=>[Math.floor(n/60),Math.floor(n%60)].map(a=>String(a).padStart(2,'0')).join(':');
const dateKey=ms=>{const d=new Date(ms);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('/')};
const today=()=>dateKey(Date.now());
let storageKey='worktalk-v1';
const defaults={speed:1,mode:0,feedback:0,caption:0,tutor:0,autoSave:false,start:today(),book:[],history:[],session:null,endpoint:''};
let db={...defaults};
try{Object.assign(db,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{}
const learningSchedule=()=>{
  const days=Math.round((new Date(today())-new Date(db.start))/86400000);
  return coursePlan(db,days);
};
const lessonToday=()=>learningSchedule().recommended;
function requestedLesson(){
  const id=lessons.findIndex(l=>l.slug&&'#'+l.slug===location.hash);
  return id<0?lessonToday():id;
}
const teacher=()=>teachers[db.tutor];
const tutorOf=id=>teachers.find(t=>t.id===id)||teacher();
const portrait=(t,cls='avatar')=>`<span class="${cls} faceIcon ${t.id}" role="img" aria-label="${t.name}" style="background-image:url(assets/${t.id}-class.jpg)"></span>`;
const nav=[['AudioLines','口语课堂'],['CalendarDays','学习计划'],['BookMarked','生词本'],['History','课堂回顾'],['ChartNoAxesCombined','学习报告']];
const speedValues=[.75,1,1.2],speedNames=['慢速','正常','快速'];
const captions=['双语字幕','英文字幕','关闭字幕'];
const intro=hello;
function blank(n=requestedLesson()){
  const [en,zh]=intro(lessons[n],teacher());
  const {talk,ear}=trainingProfile(db);
  return {lesson:n,talk,ear,started:0,seconds:0,step:0,stageSeconds:[0,0,0,0],line:0,round:0,revealed:false,log:[{en,zh,t:teacher().id,step:0}],studied:[],extras:[],saved:[],done:[]};
}
let s=db.session||blank(),tab=0,page=0,expanded=false,paused=!!s.started,modal='',keyboard=false;
let speaking=false,hearing=false,thinking=false,autoListen=false,typing='',toastTimer,accessCode='',task=null;
let search='',review=null;
const lesson=()=>lessons[s.lesson];
const current=()=>s.log.filter(m=>!m.me).at(-1);
const active=()=>!!s.started;
const blind=()=>s.drill&&!s.revealed;
function toast(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').classList.add('in');toastTimer=setTimeout(()=>$('#toast').classList.remove('in'),3400)}
function save(){
  db.session=active()?s:null;
  try{worktalkCloud?.applyDeferred();localStorage.setItem(storageKey,JSON.stringify(db));worktalkCloud?.changed()}catch{toast('浏览器存储空间不足或不可用，请下载备份。')}
}
function render(){
  document.body.classList.toggle('expanded',expanded);
  $('#top').innerHTML=`<div class="frame bar">
  <button data-act="nav:0" class="brand"><img src="assets/mark.svg" alt="">WorkTalk</button>
  <nav>${nav.map(([k,v],i)=>btn('nav:'+i,icon(k)+v,page===i?'active':'')).join('')}</nav>
  <div class="user">${worktalkCloud?.badge()||''}${ib('settings','Settings','设置','iconbtn',22)}<span></span><button data-act="profile" aria-label="学习档案"><img src="assets/me.svg" alt="学习档案"></button></div></div>`;
  $('#page').className='frame';
  $('#page').innerHTML=[room,plan,book,historyPage,report][page]();
  afterRender();
}
function afterRender(){
  const list=$('#transcript');
  if(list&&!tab)list.scrollTop=list.scrollHeight;
  if($('#answer'))$('#answer').value=typing;
}
function room(){
  return `<div class="heading">
  <div class="topic"><h1>${lesson().title}</h1><span lang="en">${lesson().en}</span>${btn('switch',icon('ArrowLeftRight',15)+'<span>切换场景</span>','switch','切换场景')}</div>
  <div class="headingTools">${active()?btn('end',icon('PhoneOff',16)+'结束课堂','end'):''}${btn('settings',icon('SlidersHorizontal',17)+'<span>课堂设置</span>','setup','课堂设置')}</div></div>
  <div class="columns"><div class="left ${active()?'studying':''}"><section class="stage card">
  <div id="video">${video()}</div><div id="console">${controls()}</div></section>
  <section class="card below"><div class="tabs">${['对话记录','地道表达'].map((n,i)=>btn('tab:'+i,n+(i?'<small>'+(lesson().lines.length+s.extras.length)+'</small>':''),tab===i?'active':'')).join('')}
  <div class="grow"></div>${!tab?btn('hint',icon('Lightbulb',16)+'回答提示','tiplink'):btn('auto',icon(db.autoSave?'BookmarkCheck':'Bookmark',16)+(db.autoSave?'自动收藏中':'自动收藏'),'tiplink')}</div>
  <div id="transcript" class="${tab?'words':''}">${tab ? lesson().lines.concat(s.extras).map((a,i)=>expression(a,i)).join(''):transcript(s)}</div></section></div>
  <aside><section class="card tutors"><div class="cardtitle"><h2>选择外教</h2>${btn('preview',icon('Volume2',16)+'试听','textbtn')}</div>
  <div class="teacherrow">${teachers.map((t,i)=>btn('teacher:'+i,`<div class="pic">${portrait(t)}${db.tutor===i?'<span class="picked">'+icon('Check',12)+'</span>':''}</div><b>${t.name}</b><small>${t.region}</small>`,db.tutor===i?'pickedTutor':'',t.name+' · '+t.style)).join('')}</div>
  </section>${agenda()}</aside></div>`;
}
function video(){
  const t=teacher(),line=current(),l=lesson(),hidden=blind()||db.caption===2;
  const cue=cueOf(line,l),note=line.note;
  const copy=reading||line.en;
  const sentence=Array.from(copy.matchAll(/[A-Za-z0-9’']+|[^A-Za-z0-9’']+/g),m=>/^[A-Za-z0-9’']/.test(m[0])?'<span data-index="'+m.index+'">'+e(m[0])+'</span>':e(m[0])).join('');
  const title=s.drill?'听一听':kimi.on?'Kimi 对话':s.step===0?(l.starter?l.track:'随便聊聊'):steps[s.step][1];
  const face='<div class="portrait '+t.id+'" role="img" aria-label="'+t.name+' 老师"><div class="actor '+(animated?'animate':'')+'"><div id="lips" data-pose="'+lipFrame+'"></div><div class="eyes"></div></div><b>'+t.name+'</b></div>';
  const tags=btn('pause',icon(active()&&!paused?'Pause':active()?'Play':'Clock3',15)+'<span id="clock">'+displayTime(s.seconds)+'</span>','clock',active()?(paused?'继续课堂':'暂停课堂'):'练习计时')+ib('expand',expanded?'Minimize':'Maximize',expanded?'还原画面':'放大画面','iconbtn',17);
  let foot='';
  if(!hidden&&note)foot='<div class="chalk"><div class="flex"><b>'+e(note[0])+'</b>'+star(note)+'</div>'+(db.caption===0?'<p>'+e(note[1])+'</p>':'')+'</div>';
  else if(!hidden&&l.starter&&!s.drill&&!line.kimi){
    const pair=choicePair(beginnings[cue[0]][cue[1]+3]);
    foot='<div class="seeds">'+pair.map(([w,z])=>'<span>'+e(w)+(db.caption===0?'<small>'+e(z)+'</small>':'')+'</span>').join('')+'</div>';
  }
  return face+`<section class="board"><div class="boardBar"><b>${icon('MessagesSquare',16)} ${title}</b><span class="grow"></span>${tags}</div>
  <div class="writing" aria-live="polite">
  ${thinking?'<div class="ink">Hmm…</div>':blind()?btn('reveal',icon('Ear',18)+'听完了，查看原文','secondary'):hidden?'<div class="ink">'+e(t.name)+'</div><p>字幕已关闭</p>':
    '<div lang="en" class="ink '+(copy.length>115?'dense':copy.length>62?'long':'')+'">'+sentence+'</div>'+(db.caption===0&&copy===line.en?'<div class="translation">'+e(line.zh)+'</div>':'')}${foot}</div>
    <div class="tray"><i></i><i></i></div></section>`;
}
function briefing(){
  const l=lesson();
  if(!l.starter&&active()&&paused)return '<div class="gentle"><span>上次的课堂已暂停。可以继续，也可以从日常闲聊开始。</span>'+btn('choose:'+firstDay,'聊聊天气','textbtn')+'</div>';
  if(!s.drill&&(l.starter||s.step===0)){
    const note=current().note;
    const guidance=note&&db.caption===0?note[4]:l.starter?(active()?'说一两个词也可以。想不到时，说 “I don’t know”。':'从一个词开始就好。老师会等你说完，再接着聊。'):'先随便聊聊，熟悉了再进入今天的话题。';
    return '<div class="gentle"><span>'+icon('Lightbulb',16)+e(guidance)+'</span>'+(l.starter?btn('help','给我选项','textbtn'):btn('choose:'+firstDay,'从天气开始','textbtn'))+'</div>';
  }
  if(!l.track||l.starter){
    if(s.step===2&&s.talk===0&&s.round<4)return '<div class="brief"><b>短句提示</b><p>'+e(easyLine(s.lesson,s.round)[0])+'</p></div>';
    return '';
  }
  if(s.drill){
    const [line,q,options,answer,why]=l.quiz;
    if(line!==s.line)return '';
    if(blind())return `<div class="brief"><b>听力小测 · ${q}</b><div class="answers">${options.map((v,i)=>btn('quiz:'+i,e(v),'secondary')).join('')}</div></div>`;
    const outcome=s.quizChoice==null?'参考答案':s.quizChoice===answer?'听对了':'再听一次';
    return `<div class="brief"><b>${outcome} · ${options[answer]}</b><p>${why}</p></div>`;
  }
  return `<div class="brief">
    <div class="flex"><b>${l.track} · 对话对象是${l.audience}</b>${btn('example',icon('BookOpen',15)+'看示范','textbtn')}</div>
    <p>${l.brief}</p>
    ${s.step===0?btn('step:2','直接练情景对话'+icon('ArrowRight',14),'textbtn'):s.step===2?'<small>'+(s.talk===0&&s.round<4?'短句提示 · '+e(easyLine(s.lesson,s.round)[0]):s.talk===2?'临场答辩 · 说明你的选择和理由':s.round<4?'第 '+(s.round+1)+' 轮 · 点「回答提示」查看参考句':'试着用 30 秒讲清结论、影响和下一步')+'</small>':''}
  </div>`;
}
function example(){
  const l=lesson();
  const lines=l.lines.map((a,i)=>`<div class="sample"><small>${i+1} · ${e(l.role[i][1])}</small>
    <div class="flex"><div lang="en">${e(a[2])}</div><div class="options">${ib('read:'+encodeURIComponent(a[2]),'Volume2','听示范')}${star(a)}</div></div>
    <p>${e(a[3])}</p></div>`).join('');
  openSheet('example',l.title+' · 四轮示范','<p>'+e(l.brief)+'</p>'+lines+
    (l.extra?'<p>还可以补充节省的费用</p><p>'+e(l.extra)+'</p>':'')+
    '<div class="row">'+btn('read:'+encodeURIComponent(modelBrief(l)),icon('Volume2',17)+'连起来听','secondary')+btn('close','回课堂练习','primary')+'</div>',true);
}
function controls(){
  const label=hearing?'暂停对话':speaking?'打断老师':thinking?'打断':!active()?'开始聊天':paused?'继续聊天':'开麦聊天';
  const side=(act,k,title)=>btn(act,icon(k,22)+'<span>'+title+'</span>','tool');
  const panel=active()&&s.drill&&s.revealed;
  return `<div class="toolbar">
  ${side('replay','RotateCcw','再听一次')}${side('captions','Captions',captions[db.caption])}
  ${btn('mic',icon(hearing?'Pause':'Mic',22)+label,'primary mic '+(hearing?'record':'') )}
  ${side('speed','Gauge',db.speed===1?'正常语速':db.speed+'× 语速')}${side('type',keyboard?'Mic':'Keyboard',keyboard?'语音输入':'键盘输入')}</div>
  ${hearing?'<div class="listening"><span class="dot"></span><span id="draft">'+e(typing||'我在听，你慢慢说…')+'</span>'+ib('cancelVoice','X','取消录音')+'</div>':''}
  ${speaking&&rec?'<div class="barge">麦克风已开启 · 可以直接开口打断</div>':''}
  ${keyboard?'<form id="composer"><input id="answer" aria-label="回答" maxlength="700" placeholder="英文或中文都可以，回车发送" autocomplete="off"><button class="primary" aria-label="发送">'+icon('Send',18)+'</button></form>':''}
  ${briefing()}
  ${active()?`<div class="lessonbar">${panel?'<div class="explain">'+(s.ear===0?'短句练完，试试这句完整表达。<br>'+e(lesson().lines[s.line][2])+'<br>':'')+e(lesson().lines[s.line][4])+'</div>':''}
    <div class="flex"><span>${paused?'计时已暂停':steps[s.step][1]} · <span id="stepTime">${displayTime(s.stageSeconds[s.step])}</span> / ${steps[s.step][2]} 分钟</span>
    ${s.drill?btn('resume-talk','回到聊天','textbtn'):''}${btn('next',(s.step===3?'结束并总结':s.drill&&s.line<3?'下一句':'下一环节')+icon('ChevronRight',15),'textbtn')}</div></div>`:''}`;
}
function agenda(){
  return `<section class="card agenda"><div class="cardtitle"><h2>今日学习计划</h2><span class="time">${icon('Clock3',15)}35 分钟</span></div>
  <div class="flex levelrow"><span>${lesson().starter?'入门 · 从一个词开始':speakingBands[s.talk??1]+' · '+hearingBands[s.ear??1]}</span>${btn('drills',icon('Headphones',15)+'选练听力','textbtn')}</div>
  <div class="timeline">${steps.map(([k,title,min],i)=>btn('step:'+i,`
  <span class="stepicon">${icon(s.done.includes(i)?'Check':k,20)}</span>
  <b>${title}</b><span>${min} 分钟</span>`,'line c'+i+(s.step===i?' on':''))).join('')}</div>
  ${btn('nav:1','查看完整计划'+icon('ArrowRight',16),'more')}</section>`;
}
function transcript(data){
  return data.log.map((m,i)=>{
    const t=tutorOf(m.t);
    const hide=data===s&&blind()&&m===current();
    return `<div class="message ${m.me?'mine':''}">${m.me?'<img src="assets/me.svg" class="avatar" alt="">':portrait(t)}
    <div class="bubble"><div class="who">${m.me?'我':t.name} <small>${displayTime(m.at||0)}</small></div>
    ${hide?btn('reveal','揭晓这句话','textbtn'):`<div lang="en">${e(m.en)}</div>${m.zh&&(data!==s||db.caption===0)?'<p>'+e(m.zh)+'</p>':''}`}
    ${m.note&&!hide&&db.caption===0?'<p class="asideNote">'+e(m.note[0])+' · '+e(m.note[1])+'</p>':''}
    ${m.match!=null?'<p>跟读匹配度 '+m.match+'% · '+(m.match>=85?'试着不看字幕再跟读一遍。':'再听一遍，特别留意漏掉的词和弱读。')+'</p>':''}
    ${m.fix&&(data!==s||m.show)?'<div class="fix">更自然的说法　'+e(m.fix.better)+'<p>'+e(m.fix.note)+'</p></div>':''}
    </div><div class="options">${ib('speak:'+i,'Volume2','朗读')}${m.me||hide?'':star([m.en,m.zh])}</div></div>`;
  }).join('');
}
function saved(w){return db.book.some(a=>a[0]===w)}
function star(a){
  const on=saved(a[0]);
  return btn('star:'+encodeURIComponent(JSON.stringify(a)),icon('Bookmark',18,on?'currentColor':'none'),'iconbtn '+(on?'blue':''),on?'取消收藏':'加入生词本');
}
function expression(a,i,full=false){
  const [w,meaning,en,zh,note]=a;
  return `<article class="expression"><div class="flex"><b lang="en">${e(w)}</b>
  <div class="options">${ib('read:'+encodeURIComponent(en||w),'Volume2','播放例句')}${star(a)}</div></div><p>${e(meaning)}</p>
  ${en?`<details ${full?'open':''}><summary>例句与听音提示</summary><div lang="en">${e(en)}</div><p>${e(zh)}</p><p class="note">${e(note)}</p></details>`:''}</article>`;
}
function title(main,sub,extra=''){return `<div class="heading pagehead"><div><h1>${main}</h1><p>${e(sub)}</p></div>${extra}</div>`}
function switchScene(track=trackNames.indexOf(lesson().track||'通用职场')){
  const tabs=trackNames.map((name,i)=>btn('track:'+i,name,track===i?'active':'')).join('');
  const choices=lessons.map((l,i)=>(l.track||'通用职场')===trackNames[track]?
    `<button data-act="choose:${i}" class="day"><div><b>${l.title}</b><p>${l.goal}</p></div>${icon(i===s.lesson?'Check':'ChevronRight',17)}</button>`:'').join('');
  openSheet('switch','切换场景','<div class="segment tracks">'+tabs+'</div>'+choices,true);
}
function plan(){
  const schedule=learningSchedule();
  return title('学习计划',schedule.starter?'从日常闲聊到认识同事 · 每天 35 分钟，按自己的节奏来':'供应链、跨部门和系统项目 · 每天 35 分钟')+`
  ${schedule.starter?starterPanel(schedule):adaptationPanel()}<section class="card plan"><div class="planIntro">${steps.map(([k,v,m],i)=>'<div class="c'+i+'"><span class="stepicon">'+icon(k)+'</span><b>'+v+'</b><small>'+m+' 分钟</small></div>').join('')}</div>
  ${schedule.order.map((i,day)=>`<button class="day ${day===schedule.slot?'today':''}" data-act="choose:${i}"><span>${schedule.starter?'课':'DAY'} ${String(day+1).padStart(2,'0')}</span>
    <div><b>${lessons[i].title}</b> ${day===schedule.slot?'<small>推荐</small>':''}<p>${lessons[i].track||'通用职场'} · ${lessons[i].goal}</p></div>
    ${db.history.some(h=>h.lesson===i)?'<span class="practiced">已练习</span>':''}${icon('ChevronRight')}</button>`).join('')}</section>`;
}
function book(){
  return title('生词本','已收藏 '+db.book.length+' 条表达和句子',btn('add',icon('Plus',17)+'添加','primary'))+
    `<div class="searchbox">${icon('Search',18)}<input id="find" type="search" placeholder="搜索单词、短语或中文释义" value="${e(search)}"></div><section class="card wordlist" id="matches">${matches()}</section>`;
}
function matches(){
  const expressions=db.book.filter(a=>a.join(' ').toLowerCase().includes(search.toLowerCase()));
  return expressions.length?expressions.map((a,i)=>expression(a,i,true)).join(''):empty('Bookmark',search?'没有找到匹配的表达':'收藏你想用在工作中的表达','课堂中点书签，可以收藏表达、例句或整句对话。');
}
function empty(k,h,p){return `<div class="empty">${icon(k,35)}<h2>${h}</h2><p>${p}</p>${btn('nav:0','进入课堂','primary')}</div>`}
function historyPage(){
  return title('课堂回顾','每次结束课堂后，复习双语对话、收藏和反馈。')+`<section class="card">${db.history.length?db.history.map((h,i)=>`<button class="day" data-act="review:${i}">${portrait(tutorOf(h.log.at(-1).t))}
    <div><b>${lessons[h.lesson].title}</b><p>${new Date(h.started).toLocaleString('zh-CN')} · ${displayTime(h.seconds)} · 回答 ${h.log.filter(m=>m.me).length} 次</p></div>${icon('ChevronRight')}</button>`).join(''):empty('History','还没有完成的课堂','结束一次练习后，这里就会出现你的课堂笔记。')}</section>`;
}
const scoreNames=['流利度','发音参考','词汇丰富度'];
function report(){
  const sessions=db.history.filter(a=>a.log.some(m=>m.voice)).slice(0,10).reverse();
  const total=db.history.reduce((a,h)=>a+h.seconds,0);
  return title('学习报告','累计练习 '+Math.floor(total/60)+' 分钟 · 完成 '+db.history.length+' 次课堂 · 收藏 '+db.book.length+' 条表达')+
  `<div class="graphs">${scoreNames.map((n,i)=>{
    const points=sessions.map((h,x)=>[30+x*250/Math.max(1,sessions.length-1),h.scores[i]]).filter(p=>p[1]!=null);
    return `<section class="card graph"><h2>${n}</h2><strong>${points.at(-1)?.[1]??'—'}<small> / 100</small></strong>
    <svg viewBox="0 0 305 148" role="img" aria-label="${n}趋势">${[0,50,100].map(y=>`<path d="M30 ${125-y}H292" stroke="#e4e8f1" stroke-dasharray="4 4"/><text x="2" y="${129-y}" fill="#8b94a9" font-size="11">${y}</text>`).join('')}
    <polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${points.map(([x,v])=>x+','+(125-v)).join(' ')}"/>
    ${points.map(([x,v])=>`<circle cx="${x}" cy="${125-v}" r="4" fill="currentColor"/><text x="${x}" y="${115-v}" font-size="11" text-anchor="middle" fill="currentColor">${v}</text>`).join('')}</svg>
    <p>${points.length?'最近 10 次语音课堂内的有效分数':i===1?'完成语音跟读后显示':'每次课堂至少需要 15 个口述单词'}</p></section>`}).join('')}</div>
    <section class="card guide"><h2>如何看这些分数</h2>
    <p>流利度根据识别到的语速和填充词估算，约每分钟 130 词达到上限。词汇丰富度是每 15 个连续口述单词中不同单词的平均占比。</p>
    <p>发音参考只比较跟读原句和识别文本的单词匹配度，不能判断音素、重音或口音。环境噪音和识别错误都会影响结果。文字回答不参与评分，缺少数据时留空。</p></section>`;
}

// Dialogs and data
const sheet=$('#sheet');
function openSheet(kind,heading,content,wide=false) {
  if(!sheet.open&&(hearing||speaking||rec||thinking)){stopMedia();if(typing)keyboard=true;paint()}
  modal=kind;
  sheet.classList.toggle('wide',wide);
  sheet.innerHTML='<div class="cardtitle"><h2 id="dialogTitle">'+heading+'</h2>'+ib('close','X','关闭')+'</div>'+content;
  sheet.setAttribute('aria-labelledby','dialogTitle');
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
}
function closeSheet(){if(modal==='placement')exitPlacement();if(['review','hint','example'].includes(modal)){stopSpeaking();paint()}modal="";sheet.close()}
sheet.addEventListener('cancel',()=>{if(modal==='placement')exitPlacement();modal=''});
sheet.addEventListener('click',ev=>{
  if(ev.target===sheet){const r=sheet.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)closeSheet()}
});
const captionOptions=captions.map((a,i)=>[a,i]);
const rateOptions=speedValues.map((a,i)=>[speedNames[i]+' '+a+'×',a]);
const correctionOptions=[['按需纠正',0],['课后再说',1],['只练对话',2]];
const modeOptions=['自然接话','多等一会儿'];
function segment(key,opts){return '<div class="segment">'+opts.map(([label,value])=>btn('set:'+key+':'+value,label,db[key]===value?'active':'')).join('')+'</div>'}
function settingSheet(){
  openSheet('settings','课堂设置',`
  ${kimi.panel()}
  <label>对话节奏</label><div class="segment">${modeOptions.map((v,i)=>btn('turn:'+i,v,turnMode===i?'active':'')).join('')}</div>
  <p>${turnMode?'停顿约 2.8 秒后接话。适合想词时慢慢说。':'停顿约 1.5 秒后接话。部分电脑可以直接开口打断老师，建议戴耳机。' }说到 um 或 because 会多等一会儿。也可以点「打断老师」。</p>
  <label><input type="checkbox" id="animate" ${animated?'checked':''}> 老师说话时显示口型和眨眼</label>
  <label for="accent">${teacher().name} 的音色 · 当前设备</label>${voiceChoices().length?voiceMenu():'<p>使用系统默认英语音色</p>'}
    <label>纠正频率</label>${segment('feedback',correctionOptions)}
  <p>${['每三次回答最多提示一次，更多建议会留到课后。','练习中专注聊天，结束后统一看建议。','不做语法纠正，保留跟读反馈。'][db.feedback]}</p>
  <label>老师语速</label>${segment('speed',rateOptions)}
  <label>课堂字幕</label>${segment('caption',captionOptions)}
  <label><input type="checkbox" id="automatic" ${db.autoSave?'checked':''}> 自动收藏课堂中遇到的重点表达</label>
  <h3>智能对话 <small>可选</small></h3>
  <p id="localStatus">支持本机模型和英中翻译的浏览器可以离线生成回答。首次启用可能下载数 GB 的模型，请在 Wi-Fi 下操作。</p>
  <div class="row">${btn('device','启用本机 AI','secondary')}${btn('disconnect','使用内置课程','secondary')}</div>
  <details><summary>语音隐私与个人 AI 服务</summary>
  <p>虚拟老师根据朗读进度切换口型和表情。默认用本地情景脚本和规则接话，语音来自设备，实际音色取决于系统。浏览器可能将语音发到其识别服务，请避免说出敏感工作内容。本站不保存录音。</p>
  <p>如已部署个人 AI 服务，可开启自由对话。最近 10 条课堂文字会发往该地址。只填写你信任的服务，访问码仅本页有效。不要填写模型 API 密钥。</p>
  <label for="endpoint">个人服务地址</label><input id="endpoint" placeholder="https://…/coach" value="${e(db.endpoint)}">
  <label for="access">课堂访问码</label><input id="access" type="password" autocomplete="off" placeholder="由个人服务设置">
  <div class="row">${btn('connect','开启智能对话','secondary')}</div></details>
  <p>${kimi.on?'Kimi 已开启':deviceModel?'本机 AI 已开启':accessCode?'智能对话已开启':'当前使用内置情景课程'} · ${btn('profile','本机数据与备份','textbtn')}</p>
  <div class="row">${btn('close','完成','primary')}</div>`);
}
function profile(){
  openSheet('profile','学习档案',`<p>练习天数 ${new Set(db.history.map(h=>dateKey(h.started))).size} 天 · 收藏 ${db.book.length} 条 · 课堂 ${db.history.length} 次</p>
  ${worktalkCloud?.draw()||''}
  <h3>手动备份</h3><p>备份文件可以跨设备导入，导入时会合并生词和已结束的课堂。未登录时，记录只保存在此浏览器。</p>
  <div class="row">${btn('backup',icon('Download',17)+'下载备份','primary')}${btn('restore',icon('Upload',17)+'导入备份','secondary')}</div>
  <p>备份包含对话文字，请妥善保管。未结束的课堂不会导出。</p>
  <h3>关于 WorkTalk</h3><p>照片为生成的虚拟老师形象。默认使用浏览器语音、本地课程和情景对话。录音可能由浏览器的语音服务处理。</p>`);
}
function download(data,name,mime){
  const link=document.createElement('a');
  const url=URL.createObjectURL(mime?new Blob([data],{type:mime}):data);
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),45000);
}
function validateRecords(data){
  const lines=a=>Array.isArray(a)&&a.every(r=>Array.isArray(r)&&r.length>=2&&r.length<=5&&r.every(v=>typeof v==='string'));
  const entry=h=>h&&typeof h==='object'&&Number.isFinite(h.started)&&Number.isFinite(h.seconds)&&Number.isInteger(h.lesson)&&lessons[h.lesson]&&
    Array.isArray(h.log)&&h.log.length&&h.log.every(m=>m&&typeof m.en==='string'&&(!m.zh||typeof m.zh==='string')&&(!m.match||Number.isFinite(m.match))&&(!m.at||Number.isFinite(m.at)))&&
    Array.isArray(h.scores)&&h.scores.length===3&&h.scores.every(v=>v===null||Number.isFinite(v))&&lines(h.studied)&&lines(h.saved)&&Array.isArray(h.stageSeconds)&&h.stageSeconds.length===4&&h.stageSeconds.every(Number.isFinite);
  if(!lines(data.book)||!Array.isArray(data.history)||!data.history.every(entry))throw Error('format');
}
function importData(data){
  if(data.format!=='worktalk-1')throw Error('format');
  validateRecords(data);
  const merged={...db,book:[...new Map([...data.book,...db.book].map(a=>[a[0],a])).values()],history:[...new Map([...data.history,...db.history].map(h=>[h.started,h])).values()].sort((a,b)=>b.started-a.started)};
  if(usablePlacement(data.placement)&&data.placement.at>(db.placement?.at||0))merged.placement={at:data.placement.at,talk:data.placement.talk,ear:data.placement.ear};
  localStorage.setItem(storageKey,JSON.stringify(merged));db=merged;if(!active())s=blank(s.lesson);worktalkCloud?.changed();
}
$('#restore').onchange=async ev=>{
  const file=ev.target.files[0];if(!file)return;
  try{if(file.size>8e6)throw Error();importData(JSON.parse(await file.text()));render();closeSheet();toast('已合并课堂记录和生词本')}
  catch{closeSheet();toast('导入失败，请确认备份格式和存储空间。')}
  ev.target.value='';
};
function summaryText(h){
  if(lessons[h.lesson].starter)return starterSummary(h);
  const replies=h.log.filter(m=>m.me),readings=replies.filter(m=>Number.isFinite(m.match));
  const used=h.studied.filter(a=>replies.some(m=>tokens(m.en).join(' ').includes(tokens(a[0]).join(' '))));
  const missed=readings.slice().sort((a,b)=>a.match-b.match)[0];
  const target=h.studied.find(a=>!used.includes(a))||lessons[h.lesson].lines.find(a=>!used.some(u=>u[0]===a[0]));
  const next=missed&&missed.match<85?'建议再听一次 “'+missed.target+'”，先慢速分段听，再回到正常语速。':target?'下次试着把 “'+target[0]+'” 用到自己的工作中。例如 “'+target[2]+'”':'下次试着关掉字幕，用两句话概括今天的情景。';
  const quiz=lessons[h.lesson].quiz;
  const result=quiz&&h.quizChoice!=null?'听力小测 · '+(h.quizChoice===quiz[3]?'答对了。':'建议复听。')+quiz[1]+' '+quiz[2][quiz[3]]+'。'+quiz[4]:'';
  return ['本次练习 '+displayTime(h.seconds)+'，回答 '+replies.length+' 次，其中语音 '+replies.filter(m=>m.voice).length+' 次，跟读 '+readings.length+' 次。',used.length?'你用到了 '+used.map(a=>'“'+a[0]+'”').join('、')+'。':'本课目标是'+lessons[h.lesson].goal+'。',result,next].filter(Boolean);
}
function summary(h){
  review=h;
  const l=lessons[h.lesson];
  const a=trainingProfile(db);
  const words=[...new Map([...h.saved,...h.studied].map(a=>[a[0],a])).values()];
  openSheet('review',l.title+' · 课堂总结',`
  <p>${new Date(h.started).toLocaleString('zh-CN')}</p><div class="row">${btn('doc',icon('Download',17)+'下载 Word 笔记','primary')}${btn('again:'+h.lesson,'再练一次','secondary')}</div>
  <div class="soft">${summaryText(h).map(e).join('<br>')}</div>
  ${db.history[0]?.started===h.started&&l.starter?`<label>这节课聊得怎么样？</label><div class="segment">${['吃力','刚好','轻松'].map((v,i)=>btn('effort:'+i,v,h.effort===i?'active':'')).join('')}</div>
    <p>接下来 · ${e(lessons[lessonToday()].title)}</p>`:db.history[0]?.started===h.started?`<h3>下一课 · ${speakingBands[a.talk]} / ${hearingBands[a.ear]}</h3>
    <p>${speakingGoals[a.talk]}${a.weak!==null?' 学习计划里可以优先复听「'+lessons[a.weak].title+'」。':''}</p>
    ${oralEvidence(h)!==null?'<label>这节课说起来怎么样？</label><div class="segment">'+['吃力','刚好','轻松'].map((v,i)=>btn('effort:'+i,v,h.effort===i?'active':'')).join('')+'</div>':'<p>每课至少两次自由口述、合计 10 个词才会影响口语难度。</p>'}`:''}
  ${l.starter?'':`<div class="scores">${scoreNames.map((k,i)=>'<div><b>'+(h.scores[i]??'—')+'</b><small>'+k+'</small></div>').join('')}</div>
  <p>发音参考为跟读文本匹配度。数据不足时不打分。</p>`}
  ${words.length?'<h3>本次遇到的表达</h3>'+words.map((a,i)=>expression(a,i)).join(''):''}
  <h3>完整对话与反馈</h3>${transcript(h)}
  <div class="row">${btn('doc',icon('Download',17)+'下载 Word 笔记','secondary')}${btn('close','完成','primary')}</div>`,true);
}
async function wordFile(h){
  if(!window.docx)await new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='assets/docx.js';script.onload=resolve;script.onerror=reject;document.head.appendChild(script);
  });
  const {Document,Paragraph,TextRun,Packer}=window.docx;
  const items=[],l=lessons[h.lesson];
  function add(text,level=0){
    if(!text)return;
    items.push(new Paragraph({spacing:{before:level?200:40,after:80},keepNext:!!level,children:[
      new TextRun({text:String(text),bold:!!level,size:[22,28,38][level],color:level?'3451D8':'253449',font:{ascii:'Calibri',eastAsia:'Microsoft YaHei'}})]}));
  }
  add('WorkTalk   /   '+l.title,2);add(l.en+'    ·    '+new Date(h.started).toLocaleString('zh-CN'));
  summaryText(h).forEach(x=>add(x));
  if(!l.starter){
    add('学习报告',1);add(scoreNames.map((k,i)=>k+' '+(h.scores[i]??'—')).join('     '));
    add('发音参考仅反映语音识别与跟读原句的匹配度。');
  }
  add('重点表达与收藏',1);
  const lines=[...new Map([...h.studied,...h.saved].map(a=>[a[0],a])).values()];
  if(!lines.length)add('建议下次练习的表达');
  for(const [w,meaning,en,zh,note] of lines.length?lines:l.lines.slice(0,1)){
    add(w+'   '+meaning,1);add(en);add(zh);add(note);
  }
  if(l.track&&!l.starter){
    add('岗位练习 · '+l.audience,1);add(l.brief);
    l.role.forEach((q,i)=>{add(q[0]);add(l.lines[i][2]);add(l.lines[i][3]);});
    if(l.extra)add(l.extra);
    add('30 秒挑战',1);add(l.challenge[0]);add(l.challenge[1]);
  }
  add('课堂对话与反馈',1);
  for(const m of h.log){
    add((m.me?'我':tutorOf(m.t).name)+'   '+m.en);add(m.zh);
    if(m.fix){add('推荐说法   '+m.fix.better);add(m.fix.note)}
    if(m.match!=null)add('跟读匹配度   '+m.match+'%');
  }
  download(await Packer.toBlob(new Document({creator:'WorkTalk',title:l.title,sections:[{children:items}]})),
    'WorkTalk-'+dateKey(h.started).replaceAll('/','-')+'-'+l.title+'.docx');
}
function remember(a,enabled=true){
  if(!s.studied.some(x=>x[0]===a[0]))s.studied.push(a);
  if(db.autoSave&&enabled&&!saved(a[0])){db.book.unshift(a);s.saved.push(a)}
}
function detect(text){
  const phrase=tokens(text).join(' ');
  lesson().lines.concat(s.extras).forEach(a=>{
    if(phrase.includes(tokens(a[0]).join(' '))||a[2]===text)remember(a);
  });
}
function begin(){
  if(!active()){s.started=Date.now();if(!lesson().starter)detect(s.log[0].en)}
  paused=false;save();
}
function finish(show=true){
  stageDue=false;stopMedia();kimi.reset();
  if(active()){
    const h={...s,scores:scores(s)};
    db.history.unshift(h);s=blank(lessonToday());paused=false;tab=0;expanded=false;keyboard=false;typing='';save();
    if(show)summary(h);
  }
  render();
}
function choose(n){
  if(active()&&s.lesson!==n){
    openSheet('choose','切换练习场景','<p>会先保存当前课堂和总结，再进入「'+lessons[n].title+'」。</p><div class="row">'+btn('close','继续当前课堂','secondary')+btn('confirm:'+n,'保存并切换','primary')+'</div>');return;
  }
  stopMedia();closeSheet();if(!active())s=blank(n);
  if(location.hash)history.replaceState(null,'',location.href.split('#')[0]);
  tab=page=0;keyboard=false;typing='';render();window.scrollTo(0,0);
}
function hint(){
  if(current().kimi){
    const m=current();
    openSheet('hint','接着这个话题聊','<p>'+e(m.en)+'</p><p>'+e(m.zh)+'</p>'+
      (m.note?expression(m.note,0,true):'')+'<p>说一个词，或者直接问 “Could you give me two options?”</p>');return;
  }
  if(lesson().starter){
    const m=current(),[i,j]=cueOf(m,lesson());
    const choices=choicePair(beginnings[i][3+j]).map(([en,zh])=>e(en)+' · '+e(zh)).join('　/　');
    const a=m.note||lessons[firstDay+i].lines[j];
    openSheet('hint','从一个词开始','<p>'+e(m.zh)+'</p><div class="soft">'+choices+'</div><p>可以选一个，也可以说自己的想法。</p>'+expression(a,0,true)+'<div class="row">'+btn('close','接着聊','primary')+'</div>');return;
  }
  const l=lesson(),turn=s.round-(s.talk===2?1:0);
  if(l.track&&s.step===2&&(turn>=4||turn<0)){example();return}
  const i=s.step===1?s.line:s.step===2?Math.max(0,turn)%4:s.round%4;
  const a=l.lines[i];
  const cue=s.step===2&&s.talk===0?'先用短句回答 “'+easyLine(s.lesson,i)[0]+'”':l.track&&s.step===2?l.role[i][1]:steps[s.step][3];
  openSheet('hint','试着这样回答','<p>'+e(cue)+'</p>'+expression(a,i,true)+'<div class="row">'+btn('practice:'+i,'去跟读','secondary')+btn('close','自己试试','primary')+'</div>');
}
