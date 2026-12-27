'use strict';
const tokens = s => (s.toLowerCase().replace(/[’]/g,"'").match(/[a-z0-9']+/g)||[]).map(w=>w.replace(/^'|'$/g,'')).filter(Boolean);
// Recognizers often return digits for spoken quantities and percentages.
const spokenNumbers={2:'two',3:'three',4:'four',18:'eighteen',20:'twenty',30:'thirty',50:'fifty',80:'eighty',90:'ninety',92:'ninety two',96:'ninety six',120:'one hundred and twenty',200:'two hundred',300:'three hundred',500:'five hundred',600:'six hundred',1150:'eleven hundred and fifty',1200:'twelve hundred',1400:'fourteen hundred',2000:'two thousand'};
function listeningTokens(text){
  return tokens(text.toLowerCase().replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/%/g,' percent ')
    .replace(/\$([\d]+)/g,'$1 dollars').replace(/\b\d+\b/g,n=>spokenNumbers[n]||n)
    .replace(/one thousand (?:and )?two hundred/g,'twelve hundred')
    .replace(/one thousand (?:one |a )hundred (?:and )?fifty/g,'eleven hundred and fifty'));
}
function matchLine(a,b) {
  const x=listeningTokens(a), y=listeningTokens(b);
  const d=Array.from({length:y.length+1},(_,i)=>i);
  x.forEach((word,i)=>{
    let prev=d[0]; d[0]=i+1;
    y.forEach((ref,j)=>{
      const tmp=d[j+1];
      d[j+1]=Math.min(d[j]+1,tmp+1,prev+(word===ref?0:1));
      prev=tmp;
    });
  });
  return Math.max(0,Math.round(100*(1-d[y.length]/Math.max(1,x.length,y.length))));
}
function scores(s) {
  const messages=s.log.filter(m=>m.me && m.voice && m.elapsed>0);
  const words=messages.flatMap(m=>tokens(m.en));
  const readings=messages.map(m=>m.match).filter(Number.isFinite);
  const elapsed=messages.reduce((a,m)=>a+m.elapsed,0)/1000;
  const wpm=elapsed ? Math.round(words.length*60/elapsed) : 0;
  const fillers=words.filter(w=>/^(uh+|um+|erm+)$/.test(w)).length;
  const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null;
  const variety=[];
  for(let i=0;i<=words.length-15;i++)variety.push(new Set(words.slice(i,i+15)).size/15*100);
  return [words.length>=15&&elapsed>=4?Math.max(0,Math.round(Math.min(100,wpm/1.3)-fillers*100/words.length)):null,avg(readings),avg(variety)];
}
const fixes=[
  [/\bdiscuss about\b/i,'discuss','discuss 后直接加话题，例如 “Let’s discuss the timeline.” 用 talk 时才需要 about。'],
  [/\bI am agree\b/i,'I agree','agree 本身是动词。会议里可以说 “I agree with you on that.”'],
  [/\bI(?: am|’m|\'m) very like\b|\bI very like\b/i,'I really like','用 really 修饰 like。例如 “I really like that idea.”'],
  [/\bhow to say\b/i,'how do I say','想向同事请教用法时，用 “How do I say this in English?” 更自然。'],
  [/\bI am work(?!ing)\b/i,'I work','日常职责用 I work…。正在做的事用 I’m working on…。'],
  [/\bI have a meeting yesterday\b/i,'I had a meeting yesterday','yesterday 表示过去，have 要用过去式 had。'],
  [/\bmore better\b/i,'better','better 已经是比较级，想强调可以说 much better。'],
  [/\bI (?:am |’m |'m )?boring\b/i,'I’m bored','如果你想表达自己觉得无聊，用 bored。boring 常用来形容让人无聊的事物。'],
  [/\bjoin in the meeting\b/i,'join the meeting','加入会议可以直接说 join the meeting，线上也可以说 hop on the call。'],
  [/\bmany works\b/i,'a lot of work','表示工作量时 work 通常不可数，也可以说 “I’ve got a lot on my plate.”'],
  [/\bthanks for (?:your )?remind\b/i,'thanks for reminding me','for 后面可以接动词的 -ing 形式。更随意一点可以说 “Thanks for the heads-up.”'],
  [/\b(?:in|on) (?:last|next) (?:week|monday|friday)\b/i,m=>m.slice(3),'last 或 next 开头的时间短语可以直接用，省去前面的介词。'],
  [/\bI will (?:to )?reply you\b/i,'I’ll get back to you','reply to someone 需要 to。同事间还可以说 “I’ll get back to you by Friday.”']
];
function advice(text){
  for(const [pattern,sub,note] of fixes) if(pattern.test(text)){
    const better=text.replace(pattern,sub);
    if(better!==text)return {better,note};
  }
}
function respond(text,s,t,l){
  const n=s.round-1;
  const prev=s.log.filter(m=>!m.me).at(-1);
  if(prev&&/没听清|再说一遍|repeat that|say (?:that|it) again|pardon|come again/i.test(text)){
    s.round=Math.max(0,n);
    return [prev.en,prev.zh];
  }
  if(/什么意思|怎么说|what does|what do you mean|how do (i|you) say|help me|i don.t know what to say/i.test(text)){
    const r=l.lines.find(a=>text.toLowerCase().includes(a[0].toLowerCase()))||l.lines[s.step===2?n%l.lines.length:s.line];
    s.round=Math.max(0,n);
    return ['You could say, “'+r[2]+'”',r[3]+' '+r[4]];
  }
  if(s.step===0){
    const natural=naturalReply(text,s,-1,-1);
    if(natural)return natural;
  }
  if(s.step===2&&(l.track||s.talk===2&&s.round<=4))return roleQuestion(l,s.lesson,s.round,s.talk??1);
  let next=s.step===0?l.warm[n]:s.step===2?l.role[n+1]:null;
  if(!next&&s.step===1)next=l.role[n%l.role.length];
  if(!next&&s.step===3)next=[['Which part felt familiar?','哪一部分让你觉得熟悉？'],['How would that come up at work?','工作中什么时候会碰到这种情况？'],['What would make that easier?','怎样会让这件事容易一些？']][n%3];
  next=next||followUps[Math.floor(n/2)%followUps.length];
  const replies=[
    [/how (?:about|are) you|what about you|and you|your day/i,["I’m doing well, thanks. Just got out of a team meeting!","我挺好的，谢谢。刚开完团队会议！"]],
    [/back.to.back|busy|hectic|packed|lots? of (?:calls|meetings|work)/i,['Sounds like a full day. Hope you get a breather!','日程挺满的，希望你能歇一会儿！']],
    [/tired|exhausted|bad|terrible|stress|not (?:great|good|well)/i,['Sorry to hear that. Let’s take it easy.','听起来不太顺利。我们慢慢来。']],
    [/coffee|latte|espresso/i,['I could use a coffee myself.','我自己也想来杯咖啡。']],
    [/fine|pretty good|great|going well|not bad|good so far|happy/i,['Glad to hear it!','很高兴听到你这么说！']],
    [/weekend|hiking|movie|travel|tennis|park/i,['That sounds like a nice break.','这样放松一下挺不错的。']],
    [/deadline|delay|behind|late\b/i,['Thanks for flagging the timing.','谢谢你提醒我注意时间。']],
    [/on track|wrap.*up|finished|done|completed/i,['Good to know. Thanks for the update!','明白了，谢谢你同步进展！']],
    [/could you|can you|clarify|fifty|fifteen/i,s.lesson===2?['Sure, fifty units. Five zero.','当然，五十件，五和零。']:['Sure, let’s talk it through.','当然，我们来仔细聊聊。']],
    [/think|agree|concern|suggest|what if/i,['I see where you’re coming from.','我理解你的出发点。']],
    [/^hi\b|^hello\b|^hey\b/i,['Hey, good to see you!','嗨，很高兴见到你！']]
  ];
  const ack=replies.find(([r])=>r.test(text))?.[1]||[
    [['Got it.','明白了。'],['Thanks for sharing.','谢谢你分享。'],['Okay.','好。']],
    [['Right.','明白。'],['Cheers for that.','谢啦。'],['All right.','好的。']],
    [['I hear you.','我明白。'],['Gotcha.','懂了。'],['Okay, let’s keep going.','好，我们接着来。']]
  ][teachers.indexOf(t)][n%3];
  return [ack[0]+' '+next[0],ack[1]+next[1]];
}
// Optional user-managed service. Never bundle a provider key in a public website.
async function openReply(s,t,l,token,endpoint,signal,correct){
  const context=s.log.slice(-10).map(m=>({role:m.me?'user':'assistant',content:m.en}));
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
    body:JSON.stringify({teacher:t.name,accent:t.lang,topic:l.en,goal:l.goal,phase:steps[s.step][1],focus:l.lines[s.line][0],brief:lessonContext(l,s),context,correct}),signal,redirect:'error',credentials:'omit'});
  if(!response.ok)throw Error('coach');
  const r=await response.json();
  if(typeof r.en!=='string'||!r.en.trim()||typeof r.zh!=='string'||!r.zh.trim())throw Error('format');
  return r;
}
let deviceModel=null,translator=null;
const localOptions={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
const translateOptions={sourceLanguage:'en',targetLanguage:'zh'};
function releaseLocal(){
  deviceModel?.destroy();translator?.destroy();deviceModel=translator=null;
}
async function enableLocal(button){
  const status=$('#localStatus');
  if(!window.LanguageModel||!window.Translator){status.textContent='这台设备未提供本地语言模型或英中翻译。可以继续使用内置课程。';return}
  button.disabled=true;
  try{
    const a=await Promise.all([LanguageModel.availability(localOptions),Translator.availability(translateOptions)]);
    if(a.includes('unavailable'))throw Error('unavailable');
    status.textContent='正在加载本地模型和翻译包，首次使用可能需要几分钟…';
    const monitor=m=>m.addEventListener('downloadprogress',x=>{status.textContent='正在下载浏览器组件，当前组件 '+Math.floor(x.loaded*100)+'%'});
    const [model,tr]=await Promise.all([LanguageModel.create({...localOptions,monitor}),Translator.create({...translateOptions,monitor})]);
    if(!button.isConnected||!sheet.open){model.destroy();tr.destroy();return}
    releaseLocal();deviceModel=model;translator=tr;accessCode='';
    closeSheet();toast('本机智能对话已开启，本页有效。');
  }catch{status.textContent='本机模型不可用或加载失败。请检查设备支持情况和网络，或继续用内置课程。'}
  finally{button.disabled=false}
}
function lessonContext(l,s){
  if(l.starter||s.step===0)return 'Chat with a complete beginner. Stay with their topic even if it changes. Accept a word or Chinese as a complete thought. Use a tiny personal reaction, then one easy question. If they are stuck, give two choices, never a test. About every third turn, naturally use one everyday collocation connected to their exact idea. Put only that collocation in the optional phrase field, otherwise leave it empty. Avoid drills, orders to repeat, stock praise and correction in speech. No business or job questions unless they introduce them. At most 14 spoken words. A simple answer is enough.';
  const guidance=['Ask a short question using everyday words, up to 10 words.','Ask for a concrete example or next step.','Challenge an assumption and ask for a trade-off or alternative.'][s.talk??1];
  if(!l.track||s.step!==2)return guidance;
  return guidance+' Role-play the person asking these questions: '+l.role.map(q=>q[0]).join(' ')+' Background from the learner’s perspective: '+modelBrief(l)+' Next question: '+roleQuestion(l,s.lesson,s.round,s.talk??1)[0]+' Stay in character and let the learner provide the answers.';
}
async function deviceReply(s,t,l,signal,correct){
  const history=s.log.slice(-8).map(m=>(m.me?'Learner':t.name)+': '+m.en).join('\n');
  const prompt=`You are ${t.name}, a warm conversation partner helping a learner practice spoken ${t.lang==='en-GB'?'British':'American'} English. Topic: ${l.en}. Respond directly to the learner's last turn, remember details, and ask a single natural follow-up. No markdown, no speaker labels. Use up to 25 words.
${lessonContext(l,s)}
Return JSON. "en" is your spoken reply. "phrase" is an optional short expression used in this reply, "meaning" is a simple English definition, "example" is a new example using the expression. Leave these three strings empty when there is no new phrase. ${correct?'If a significant mistake needs correction, give a short natural rewrite in better and a short explanation in note. Otherwise leave both empty.':'Leave better and note empty.'}
Dialogue for context:
${history}`;
  const keys=['en','phrase','meaning','example','better','note'];
  const responseConstraint={type:'object',properties:Object.fromEntries(keys.map(k=>[k,{type:'string'}])),required:keys};
  const data=JSON.parse(await deviceModel.prompt(prompt,{responseConstraint,signal}));
  if(typeof data.en!=='string'||!data.en.trim())throw Error();
  const translate=text=>translator.translate(text,{signal});
  const r={en:data.en,zh:await translate(data.en)};
  if(data.phrase&&data.example&&data.meaning)r.phrase=[data.phrase,await translate(data.meaning),data.example,await translate(data.example),'先听完整例句，再用自己的工作内容替换其中的细节。'];
  if(correct&&data.better&&data.note){r.better=data.better;r.note=await translate(data.note)}
  return r;
}
