'use strict';
// Keep device-specific speech choices local. Legacy cloud mode=0 used to require a tap.
const synth=window.speechSynthesis,Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let turnMode=0,animated=true;
try{turnMode=Number(localStorage.getItem('wt-turn-v2'))===1?1:0;animated=localStorage.getItem('wt-animate')!=='off'}catch{}
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let rec=null,utterance=null,lastAudio=0,heardAt=0,silence,voiceStart=0,retryTimer,idleTimer,restarts=0;
let motionTimer,reading='',boundary=0,boundaryTime=0,lipFrame=0,echoText='',echoUntil=0;
function voiceChoices(){
  return (synth?.getVoices()||[]).filter(v=>/^en[-_]/i.test(v.lang));
}
function pickVoice(t){
  const list=voiceChoices();
  let stored;
  try{stored=localStorage.getItem('wt-voice-'+t.id)}catch{}
  const score=v=>{
    let n=v.lang.replace('_','-').toLowerCase()===t.lang.toLowerCase()?8:0;
    if(/natural|neural|premium|enhanced|siri|自然/i.test(v.name))n+=6;
    else if(/google/i.test(v.name))n+=3;
    if(t.voice.test(v.name))n+=5;
    if(t.id==='james'?/female|sonia|libby|hazel|kate|susan|serena|samantha|jenny|aria/i.test(v.name):/\bmale\b|ryan|david|george|daniel|guy|mark\b|andrew/i.test(v.name))n-=14;
    if(t.id==='maya'&&/michelle|nancy|samantha|joanna/i.test(v.name))n+=3;
    if(t.id==='emma'&&/jenny|ava|aria/i.test(v.name))n+=3;
    return n;
  };
  return list.find(v=>v.voiceURI===stored)||list.sort((a,b)=>score(b)-score(a))[0];
}
function voiceMenu(){
  const t=teacher(),voice=pickVoice(t);
  return '<select id="accent" aria-label="老师音色">'+voiceChoices().map(v=>'<option value="'+e(v.voiceURI)+'" '+(voice?.voiceURI===v.voiceURI?'selected':'')+'>'+e(v.name)+' · '+e(v.lang)+'</option>').join('')+'</select>';
}
// Approximate a sequence of held consonants and vowels, anchored at real word
// events where available. Pose indices are the cells of the expression sheet.
function speechFrames(text){
  let ms=0;
  const frames=[];
  for(const m of text.matchAll(/[a-zA-Z’'0-9]+|[.,!?…]/g)){
    const word=m[0].toLowerCase();
    const poses=word.match(/oo|ou|ow|ee|ea|ai|oa|[mbp]+|[aeiouyw]|[.,!?…]/g)||['e'];
    const dur=/[.,!?…]/.test(word)?(word===','?185:335):Math.min(640,158+word.length*34);
    const start=ms;
    for(const [i,v] of poses.entries()){
      const face=/^[mbp.,!?…]/.test(v)?0:/^(oo|ou|w|u)$/.test(v)?3:/^(oa|ow|o)$/.test(v)?4:/^(a|ai)$/.test(v)?2:1;
      frames.push({at:ms,face,word:m.index,start});ms+=dur/poses.length;
    }
    if(dur>250)frames.push({at:ms-42,face:0,word:m.index,start});
  }
  return frames;
}
function pose(face,word){
  lipFrame=face;
  const lips=$('#lips');if(lips&&lips.dataset.pose!==String(face))lips.dataset.pose=face;
  const lit=$('.ink .lit'),next=$('.ink [data-index="'+word+'"]');
  if(lit!==next){lit?.classList.remove('lit');next?.classList.add('lit')}
}
function animateSpeech(u){
  const frames=speechFrames(u.text);
  boundaryTime=performance.now();boundary=0;
  const tick=()=>{
    if(utterance!==u)return;
    const ms=boundary+(performance.now()-boundaryTime)*u.rate;
    const f=frames.findLast(x=>x.at<=ms);
    const face=!animated||reduced.matches||!f||ms-f.at>460?0:f.face;
    pose(face,reading===current()?.en?f?.word??-1:-1);
  };
  u.onboundary=ev=>{
    if(utterance!==u||ev.name==='sentence')return;
    const frame=frames.find(f=>f.word>=ev.charIndex);
    if(frame){boundary=frame.start;boundaryTime=performance.now();tick()}
  };
  clearInterval(motionTimer);motionTimer=setInterval(tick,72);tick();
}
function stopVoice(){
  clearTimeout(silence);clearTimeout(retryTimer);clearTimeout(idleTimer);hearing=false;
  if(rec){const r=rec;rec=null;r.onend=r.onerror=r.onresult=r.onspeechstart=r.onspeechend=null;try{r.abort()}catch{}}
}
function restFace(){clearInterval(motionTimer);pose(0,-1);reading=''}
function stopSpeaking(){
  utterance=null;speaking=false;restFace();synth?.cancel();
}
function stopMedia(){
  if(task){task.abort();task=null}
  thinking=false;stopVoice();stopSpeaking();autoListen=false;
}
function availableRoom(){
  return autoListen&&!paused&&!page&&!sheet.open&&!keyboard&&!document.hidden;
}
function speak(text,continueChat=false,t=teacher(),rate=db.speed){
  stopVoice();stopSpeaking();
  if(!synth||!window.SpeechSynthesisUtterance){toast('没有可用的语音朗读，请查看字幕。');if(continueChat&&availableRoom())listen();return}
  const u=utterance=new SpeechSynthesisUtterance(text),voice=pickVoice(t);
  if(voice)u.voice=voice;
  u.lang=voice?.lang||t.lang;u.rate=rate;u.pitch=1;
  reading=echoText=text;echoUntil=0;speaking=true;
  const chat=continueChat&&availableRoom()&&!s.drill;
  u.onstart=()=>{
    if(utterance!==u)return;
    animateSpeech(u);
    // Simultaneous recognition is optional. Some phones stop audio when the
    // microphone opens. Those devices still take turns automatically.
    if(chat&&availableRoom()&&Recognition&&!navigator.maxTouchPoints&&!turnMode&&!typing)recognize(true);
    paint();
  };
  u.onend=u.onerror=ev=>{
    if(utterance!==u)return;
    speaking=false;utterance=null;restFace();echoUntil=Date.now()+1050;
    if(ev?.type==='error')toast('未能朗读，可以在课堂设置中更换音色。');
    if(continueChat&&availableRoom()&&!stageDue){
      if(rec){hearing=true;startTurn();paint()}else listen();
    }else{stopVoice();paint()}
  };
  paint();try{synth.speak(u)}catch{u.onerror({type:'error'})}
}
synth?.getVoices();
function useKeyboard(msg='可在下方输入回答'){
  stopMedia();keyboard=true;paint();$('#answer')?.focus();toast(msg);
}
function turnDelay(text,patient=turnMode){
  const words=tokens(text).join(' ');
  const unfinished=/\b(um+|uh+|erm+|hmm+|so|because|and|but|or|the|a|to|my|i|i.m|i think|let me think|how do i|if|we|with|for|at|in|on)$/.test(words)&&!/(?:stay|staying|slept|sleep|go|come) in$/.test(words);
  return (patient?2800:1450)+(unfinished?1900:0);
}
function pauseChat(msg){
  stopMedia();paused=true;save();paint();if(msg)toast(msg);
}
function idleWatch(){
  clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>{if(hearing&&!typing)pauseChat('课堂已暂停，准备好了可以继续。')},45000);
}
function startTurn(){
  voiceStart=Date.now();heardAt=0;lastAudio=0;restarts=0;idleWatch();
}
function queueReply(){
  clearTimeout(silence);
  if(!typing.trim()||!hearing)return;
  const wait=Math.max(100,turnDelay(typing)-(Date.now()-lastAudio));
  silence=setTimeout(()=>{if(hearing&&availableRoom())submitVoice()},wait);
}
function removeEcho(text,source){
  const normalize=str=>listeningTokens(str).flatMap(w=>w.replace(/^(how|what|it|that|there|where|here)'s$/,'$1 is').replace(/^i'm$/,'i am').replace(/'re$/,' are').split(' '));
  const said=normalize(source),input=normalize(text);
  if(!input.length||!said.length)return text;
  if((' '+said.join(' ')+' ').includes(' '+input.join(' ')+' '))return '';
  let size=0;
  for(let i=0;i<said.length;i++){
    let j=0;while(input[j]&&input[j]===said[i+j])j++;
    size=Math.max(size,j);
  }
  if(size>=3)return text.trim().split(/\s+/).slice(size).join(' ');
  if(input.length>=4&&input.filter(w=>said.includes(w)).length/input.length>.83)return '';
  return text;
}
function recognize(monitor){
  const r=rec=new Recognition(),since=Date.now(),base=typing.trim();
  let offset=0;
  r.lang=teacher().lang;r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
  r.onspeechstart=()=>{
    if(rec!==r||!hearing)return;
    if(!heardAt)heardAt=Date.now();
    clearTimeout(silence);
    if(typing)silence=setTimeout(queueReply,5000);
  };
  r.onspeechend=()=>{if(rec===r&&hearing&&typing){lastAudio=Date.now();queueReply()}};
  r.onresult=ev=>{
    if(rec!==r||!availableRoom())return;
    const results=Array.from(ev.results);
    if(results.length<=offset)offset=0;
    let value=results.slice(offset).map(x=>x[0].transcript.trim()).join(' ').trim();
    if(!value)return;
    if(!s.drill&&(speaking||Date.now()<echoUntil&&tokens(value).length>2)){
      value=removeEcho(value,echoText);
      if(!value){if(results.at(-1).isFinal)offset=results.length;return}
    }
    if(speaking){
      if(!monitor)return;
      if(tokens(value).length<2&&!results.at(-1).isFinal&&!/^(stop|wait|sorry|hey|pause|hold on)\b/i.test(value))return;
      stopSpeaking();echoUntil=0;hearing=true;startTurn();paint();
    }
    if(!hearing)return;
    if(!heardAt)heardAt=Math.max(voiceStart,Date.now()-tokens(value).length*340);
    lastAudio=Date.now();restarts=0;
    const restarted=base&&(' '+tokens(value).join(' ')+' ').startsWith(' '+tokens(base).join(' ')+' ');
    typing=(restarted?value:[base,value].join(' ')).trim().slice(0,1500);
    if($('#draft'))$('#draft').textContent=typing;
    queueReply();
  };
  r.onerror=ev=>{
    if(rec!==r)return;
    if(speaking){stopVoice();paint();return}
    if(['aborted','no-speech'].includes(ev.error))return;
    useKeyboard(({network:'语音识别连接失败，请检查网络或使用键盘。','not-allowed':'请允许浏览器使用麦克风，或用键盘继续。','audio-capture':'没有检测到可用麦克风。'})[ev.error]||'语音暂不可用，可以打字继续。');
  };
  r.onend=()=>{
    if(rec!==r)return;
    rec=null;
    if(!hearing||!availableRoom()){paint();return}
    if(typing)queueReply();
    if(Date.now()-since<600)restarts++;else restarts=0;
    if(restarts>2){if(!typing)useKeyboard('麦克风连接不稳定，已切换为打字。');return}
    retryTimer=setTimeout(()=>{if(hearing&&!rec&&availableRoom())recognize(false)},260);
  };
  try{r.start()}catch{stopVoice();if(!monitor)useKeyboard('无法启动语音识别，可用键盘继续。')}
}
function listen(){
  if(!Recognition){useKeyboard('此浏览器不支持语音识别，已切换到键盘。');return}
  stopSpeaking();stopVoice();keyboard=false;autoListen=true;
  startTurn();hearing=true;paint();recognize(false);
}
function submitVoice(){
  const value=typing.trim(),elapsed=Math.max(650,(lastAudio||Date.now())-(heardAt||voiceStart));
  stopVoice();
  if(!value){paint();return}
  reply(value,elapsed);
}
