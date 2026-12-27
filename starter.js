'use strict';
// IDs 0–13 are permanent: they already appear in saved transcripts and cloud backups.
// Each scene is a conversation, with four places where one word is enough.
const beginnings=[
  ['今天天气怎么样','The Weather','看看窗外，聊聊天气和你的感受',
    ['How’s the weather where you are?','你那边天气怎么样？','sunny|晴天','rainy|下雨','It’s sunny here.','我这里是晴天。','It’s','说眼前的天气，用 It’s 加一个描述天气的词就够了。'],
    ['Do you like this kind of weather?','你喜欢这种天气吗？','yes|喜欢','not really|不太喜欢','Not really. I like the sun.','不太喜欢。我喜欢晴天。','not really','想委婉地说“不太喜欢”，这两个词就够了。'],
    ['Would you rather go out or stay in?','你想出门还是待在家里？','go out|出门','stay in|待在家','I’d rather stay in.','我更想待在家里。','stay in','说今天想待在家，不出门。'],
    ['What’s your favorite time of year?','你最喜欢什么季节？','spring|春天','fall|秋天','I love spring.','我很喜欢春天。','I love','比 I like 更喜欢一点。后面可以加喜欢的季节、天气或食物。']],
  ['今天感觉如何','How You Feel','从一个感受聊到昨晚睡得怎么样',
    ['How are you feeling today?','你今天感觉怎么样？','good|不错','tired|累','I’m a little tired.','我有点累。','a little','在感受前加 a little，表示只有一点点。'],
    ['How did you sleep?','昨晚睡得怎么样？','well|睡得好','not great|不太好','I slept pretty well.','我睡得挺好。','pretty well','聊睡眠时表示“挺好的”。'],
    ['Do you usually get up early?','你平时起得早吗？','early|早','late|晚','I get up early.','我起得早。','get up','讲每天的习惯时，用 I get up 就行。'],
    ['What helps you relax?','什么能让你放松？','music|音乐','a walk|散步','A walk helps me relax.','散步能让我放松。','helps me','先讲一件事，再讲它对你有什么帮助。']],
  ['早上喝点什么','Tea or Coffee','选一杯喜欢的饮料，再聊聊口味',
    ['What do you like to drink in the morning?','早上你喜欢喝什么？','tea|茶','coffee|咖啡','I usually have tea.','我一般喝茶。','usually','加上 usually 就是在聊平时的习惯。'],
    ['Hot or iced?','喜欢热的还是冰的？','hot|热的','iced|冰的','I like it hot.','我喜欢喝热的。','I like it','前面已经提过的饮料，用 it 代替就行。'],
    ['Do you like it sweet?','你喜欢甜的吗？','a little|一点点','no sugar|不加糖','No sugar for me, thanks.','我不加糖，谢谢。','for me','点单或别人问你时，用 for me 说自己的选择。'],
    ['Do you make it at home?','你会在家自己做吗？','at home|在家','I buy it|买现成的','I make it at home.','我在家自己做。','at home','加一个地点，让回答多一个细节。']],
  ['午饭吃什么','Lunch Today','从一种食物聊到经常去的地方',
    ['What sounds good for lunch?','午饭想吃点什么？','rice|米饭','noodles|面条','Noodles sound good.','面条听起来不错。','sounds good','一个建议用 Sounds good. 接话。复数 noodles 后用 sound。'],
    ['Do you like spicy food?','喜欢辣的吗？','a little|微辣','not at all|一点也不','Just a little.','一点点就好。','just a little','表示一点点就够了。'],
    ['Where do you usually have lunch?','你通常在哪儿吃午饭？','at home|在家','near work|单位附近','I eat near work.','我在单位附近吃。','near work','用 near 加熟悉的地方说明位置。'],
    ['Do you usually eat with anyone?','你平时和谁一起吃？','friends|朋友','on my own|一个人','I eat on my own.','我一个人吃。','on my own','这里表示自己一个人。']],
  ['下班以后','After Work','聊一个让自己放松的小习惯',
    ['What do you do after work?','下班后你一般做什么？','watch TV|看电视','go for a walk|散步','I watch TV after work.','我下班后看电视。','after work','把时间放在句尾就能多讲一点。'],
    ['Every day, or just sometimes?','每天都这样，还是偶尔？','every day|每天','sometimes|有时','Sometimes, if I have time.','有时，有空的话。','if I have time','有空才做的事，可以加上这个条件。'],
    ['Do you like quiet evenings?','你喜欢安静的夜晚吗？','yes|喜欢','not really|不太喜欢','I like quiet evenings.','我喜欢安静的夜晚。','quiet evenings','形容安静的晚上，quiet 放在前面。'],
    ['What time do you usually go to bed?','你一般几点睡？','around ten|十点左右','late|很晚','Around ten, usually.','一般十点左右。','around','大致时间前加 around。']],
  ['周末怎么过','Weekend Plans','不用完整计划，也能聊想做的事',
    ['Any plans for the weekend?','周末有安排吗？','not yet|还没','see friends|见朋友','Nothing planned yet.','还没有安排。','not yet','没有计划也能自然地接话。'],
    ['Would you like to go somewhere?','想出去走走吗？','the park|公园','stay home|待在家','Maybe the park.','也许去公园。','maybe','没想好时加上 maybe。'],
    ['Do you prefer Saturdays or Sundays?','更喜欢周六还是周日？','Saturday|周六','Sunday|周日','I prefer Saturdays.','我更喜欢周六。','I prefer','两个选项中更喜欢哪一个。'],
    ['What’s one thing you look forward to?','你最盼着做的一件事是什么？','sleeping in|睡懒觉','seeing friends|见朋友','I love sleeping in.','我喜欢睡懒觉。','sleeping in','早上比平时多睡一会儿。']],
  ['早上怎么来','Getting Here','从出门天气聊到路上花了多久',
    ['How do you get to work?','你怎么去上班？','by bus|坐公交','by subway|坐地铁','I take the bus.','我坐公交。','take the bus','说交通方式，也可以直接答 By bus.'],
    ['How long does it take?','路上要多久？','ten minutes|十分钟','half an hour|半小时','About half an hour.','大概半小时。','about','时间前加 about，说明是个大概。'],
    ['Is it usually crowded?','平时挤吗？','yes|挤','not too bad|还行','It’s not too bad.','还行，不算太挤。','not too bad','聊通勤时表示还可以接受。'],
    ['What do you listen to on the way?','路上会听什么？','music|音乐','nothing|什么也不听','I listen to music on the way.','路上我听音乐。','on the way','用它补充“在路上”这个细节。']],
  ['第一次见同事','Nice to Meet You','和新同事打招呼，说自己刚来',
    ['Hi, I’m new here. Are you new too?','嗨，我刚来。你也是吗？','me too|我也是','not really|不算新了','I’m new here too.','我也是新来的。','new here','你不需要介绍业务，说刚来就够了。'],
    ['How’s it going so far?','到目前为止感觉怎么样？','pretty good|挺好','a bit nervous|有点紧张','I’m a bit nervous.','我有点紧张。','a bit','表达有一点紧张，听起来很自然。'],
    ['Have you met the team yet?','已经见过团队同事了吗？','a few people|几个人','not yet|还没','Just a few people.','只见过几个人。','a few','数量不确定，用 a few。'],
    ['Want me to show you around?','需要我带你转转吗？','yes please|好呀','later|稍后','That’d be great, thanks.','那太好了，谢谢。','that’d be great','别人主动帮忙时，这样接受很自然。']],
  ['约同事吃午饭','Lunch With a Colleague','邀请别人，或轻松地婉拒一次邀请',
    ['I’m getting lunch. Want to come?','我去吃午饭。一起吗？','sure|好呀','maybe later|晚点吧','Sure, I’d love to.','好啊，我很乐意。','want to come','很随意的邀请，同事间常省掉 Do you。'],
    ['What time works for you?','几点方便？','noon|十二点','one|一点','Noon works for me.','我十二点方便。','works for me','这里指时间合适。'],
    ['Is the café downstairs okay?','楼下那家咖啡店可以吗？','sounds good|不错','somewhere else|换一家','Sounds good to me.','我觉得不错。','to me','加上自己的感受。'],
    ['Shall we meet downstairs?','我们在楼下碰面好吗？','okay|好','here|这里','See you downstairs.','楼下见。','see you','后面可以加地点或时间。']],
  ['没听清怎么办','Could You Say That Again?','听不清时说出来，确认一个时间',
    ['Let’s meet at ten. Did you catch that?','我们十点见。你听清了吗？','yes|听清了','sorry|没听清','Sorry, I missed that.','不好意思，我没听清。','I missed that','表示刚才漏听了一点。'],
    ['Would you like me to slow down?','需要我说慢点吗？','yes please|请慢点','I’m okay|可以了','A little slower, please.','请慢一点。','a little slower','让对方放慢一点，很礼貌。'],
    ['Ten in the morning. Is that okay?','上午十点。可以吗？','ten|十点','later|晚一点','Ten is fine.','十点可以。','is fine','表示这个安排没问题。'],
    ['Should I send you a message too?','还要发消息给你吗？','please|麻烦了','no thanks|不用了','Yes, please. Thanks!','好呀，谢谢！','yes, please','可以用来接受帮助。']],
  ['我还在熟悉工作','Learning the Ropes','说出“我刚入行”“我还在学”',
    ['Is this your first week here?','这是你来这里的第一周吗？','yes|是的','first month|第一个月','It’s my first month here.','这是我来这里的第一个月。','first month','介绍自己来了多久，不用解释岗位职责。'],
    ['How does it feel?','感觉怎么样？','exciting|挺兴奋','a lot to learn|要学的很多','There’s a lot to learn.','要学的东西很多。','a lot to learn','刚入行时描述自己的状态。'],
    ['Are you learning a new system?','你在学一个新系统吗？','yes|是的','not yet|还没','I’m still learning.','我还在学。','still learning','坦率告诉别人自己还不熟悉。'],
    ['Would an example help?','看个例子有帮助吗？','yes please|想看看','maybe|可能吧','Could you show me?','能演示给我看吗？','show me','想让同事演示时就可以用。']],
  ['请同事帮个忙','A Little Help','不知道文件在哪，试着问同事',
    ['Looking for something?','你在找什么吗？','a file|文件','an email|邮件','I’m looking for a file.','我在找一个文件。','looking for','说出在找什么就可以了。'],
    ['Did you check your email?','看过邮箱了吗？','yes|看过了','not yet|还没有','Not yet. I’ll check.','还没，我看看。','I’ll check','表示愿意去查一下。'],
    ['Want me to send it again?','要我再发一次吗？','yes please|麻烦了','I found it|找到了','Yes, please. That helps.','麻烦了，这很有帮助。','send it again','it 就是刚才提到的文件。'],
    ['Can you open it now?','现在能打开了吗？','yes|能','not yet|还不行','It works now. Thanks!','可以了，谢谢！','it works','这里表示东西现在能用了。']],
  ['包裹到了吗','A Package at Work','从收快递理解到货、等待和确认',
    ['I’m waiting for a package. Do you shop online?','我在等快递。你网购吗？','sometimes|有时','a lot|经常','I shop online a lot.','我经常网购。','shop online','先把公司的到货想成自己收快递。'],
    ['When do your packages usually arrive?','你的快递一般几点到？','morning|早上','afternoon|下午','Usually in the afternoon.','通常是下午。','in the afternoon','只知道大概的时段也可以。'],
    ['My package is late. Should I call or wait?','我的包裹晚了。我该打电话还是等等？','call|打电话','wait|等一等','I’d call.','我的话会打电话。','I’d','简短表达“换作是我会……”。'],
    ['What if it arrives tomorrow?','要是明天到呢？','that’s fine|可以','too late|太晚了','Tomorrow is fine.','明天可以。','tomorrow','判断明天能否接受，不需要专业知识。']],
  ['给同事捎个信','A Quick Update','一箱东西还没到，告诉同事自己知道什么',
    ['We’re expecting a box today. Have you seen it?','今天有一箱东西要到。你看到了吗？','not yet|还没','yes|看到了','I haven’t seen it yet.','我还没看到。','not yet','先说亲眼看到的情况，不用推测原因。'],
    ['Where could we check?','我们可以去哪儿看看？','front desk|前台','mailroom|收发室','I’ll ask at the front desk.','我去前台问一下。','front desk','把下一步缩小到找一个人问问。'],
    ['When could you check?','你什么时候能去看看？','now|现在','after lunch|午饭后','I can check after lunch.','我午饭后可以查一下。','after lunch','补充你能做到的时间。'],
    ['Could you let me know?','有消息能告诉我吗？','sure|当然','I’ll message you|我发你消息','Sure, I’ll let you know.','没问题，有消息告诉你。','let you know','只承诺会告知进展，不用承诺到货日。']]
];

const firstDay=lessons.length;
const starterOrder=beginnings.map((_,i)=>firstDay+i);
const strand=i=>i<7?'日常闲聊':i<12?'初识同事':'身边的工作';
for(const [i,[title,en,goal,...turns]] of beginnings.entries()){
  const lines=turns.map(([,,a,b,example,zh,w,note])=>[w,note,example,zh,'可以从这里选一个意思 · '+a.replace('|',' · ')+' / '+b.replace('|',' · ')]);
  lessons.push({title,en,goal,starter:true,track:strand(i),slug:i?'start-'+(i+1):'weather',lines,turns,
    open:turns[0].slice(0,2),role:turns.map(v=>v.slice(0,2)),warm:turns.slice(1).map(v=>v.slice(0,2))});
}
function starterPanel(schedule){
  const id=schedule.recommended,stage=lessons[id].track;
  return `<section class="card adaptive"><div class="flex"><h2>从生活聊到工作</h2><small>${schedule.done.size} / 14 课</small></div>
    <div class="bands">${['日常闲聊','初识同事','身边的工作'].map(name=>'<b class="'+(name===stage?'now':'')+'">'+name+'</b>').join('')}</div>
    <p>每课聊满三次就可以往下走。觉得吃力就再聊一次，哪天没练也不会跳课。</p>
    <div class="row">${btn('choose:'+id,'接着聊 · '+lessons[id].title+icon('ArrowRight',16),'primary')}${btn('switch','所有话题','secondary')}</div>
    <details><summary>之后怎么过渡到工作？</summary><p>先说喜欢的东西，熟悉后和同事打招呼、约午饭、请人帮忙，再从收快递聊到公司到货。学完这 14 课，再进入会议和业务案例。现在不用做业务测试。</p>
      <div class="row">${btn('placement','选做职场摸底','textbtn')}${btn('manual','调整职场难度','textbtn')}</div></details></section>`;
}
function starterSummary(h){
  const replies=h.log.filter(m=>m.me&&!m.drill&&!m.help);
  const sample=replies.find(m=>tokens(m.en).length>=3)||replies[0];
  const notes=h.log.filter(m=>m.note);
  const note=notes.at(-1)?.note;
  return [sample?'你用 “'+sample.en.slice(0,110)+'” 接住了对话。这次一共聊了 '+replies.length+' 轮。':'今天从「'+lessons[h.lesson].title+'」开始，下次用一个词接话也可以。',
    note?'聊天中遇到了 “'+note[0]+'”（'+note[1]+'）。'+note[4]:'可以从身边挑一件小事，比如今天的天气或早餐。',
    sample&&tokens(sample.en).length>=4?'下次聊到自己喜欢的事，可以顺口问一句 “How about you?”，把话题递回去。':'下次可以多说一点自己的感受。例如 “I like it.” 或 “Not really.”'];
}
trackNames.unshift('日常闲聊','初识同事','身边的工作');
function starterProgress(history){
  const done=new Set();
  for(const h of history.slice().sort((a,b)=>a.started-b.started)){
    if(!lessons[h.lesson]?.starter)continue;
    const answers=h.log.filter(m=>m.me&&m.match==null&&!m.drill&&!m.help);
    if(h.effort===0)done.delete(h.lesson);
    else if(answers.length>=3||(answers.length&&h.effort>0))done.add(h.lesson);
  }
  const recommended=starterOrder.find(id=>!done.has(id));
  return {order:starterOrder,slot:starterOrder.indexOf(recommended),recommended,done,starter:true};
}
function hello(l,t){
  const greet=t.id==='emma'?'Hey! ':t.id==='james'?'Hi there. ':'Hey there! ';
  if(!l.starter)return [greet+'How’s your day going?','嗨，今天过得怎么样？'];
  const [en,zh]=l.open;
  if(l.slug==='weather')return t.id==='james'?['Hi there. What’s the weather like today?','嗨，今天天气怎么样？']:
    t.id==='maya'?['Hey! Is it sunny where you are?','嗨，你那边是晴天吗？']:['Hey! How’s the weather today?','嗨，今天天气怎么样？'];
  return [/^Hi|^I’m/.test(en)?en:greet+en,zh];
}
const conversationHelp=/不会说|不知道|没想好|听不懂|太难|怎么说|什么意思|不太会|说什么|帮帮我|i (?:don.t|do not) (?:know|understand)|i.m not sure|no idea|too hard|help me|how (?:do i|to) say|what does|what do you mean|i can.t (?:say|speak)|^help[.!?]*$/i;
const weatherWords=[
  [/\brain|wet|drizzl|shower|下雨|雨天|有雨|^雨$/i,'rainy','下雨','I like the sound of rain.','我喜欢听雨声。'],
  [/\bsun(?:ny|shine)?\b|晴|太阳/i,'sunny','晴朗','Perfect for a walk.','真适合散步。'],
  [/snow|雪/i,'snowy','下雪','I love watching the snow.','我喜欢看雪。'],
  [/cloud|overcast|gray|grey|阴|多云/i,'cloudy','多云','A gray day, huh?','天灰蒙蒙的呀。'],
  [/wind|大风|刮风/i,'windy','风很大','I’d hold on to my hat!','那我可得捂紧帽子！'],
  [/cold|chilly|freez|冷/i,'cold','冷','I’d love some hot tea.','这时候我就想来杯热茶。'],
  [/\bhot\b|炎热|很热/i,'hot','热','Sounds like an ice cream day.','听着适合吃冰淇淋。'],
  [/warm|暖和/i,'warm','暖和','That sounds lovely.','听起来真舒服。'],
  [/cool|凉快/i,'cool','凉爽','Nice weather for a walk.','真适合出去走走。'],
  [/fog|雾/i,'foggy','有雾','A little hard to see, huh?','有点看不清吧？']
];
const smallReplies=[
  [/tired|sleepy|累|困/i,'I’m tired.','我累了。','Long day?','今天很累吗？',1,1],
  [/coffee|咖啡/i,'I like coffee.','我喜欢咖啡。','I love the smell of coffee.','我很喜欢咖啡的香味。',2,1],
  [/\btea\b|喝茶|奶茶|绿茶|^茶$/i,'I like tea.','我喜欢喝茶。','Tea sounds good.','茶听起来不错。',2,1],
  [/noodle|面条/i,'Noodles sound good.','面条听着不错。','I love a hot bowl of noodles.','我很喜欢来碗热汤面。',3,1],
  [/busy|hectic|很忙|忙碌/i,'I’ve been busy.','我最近很忙。','A busy day, huh?','忙了一天呀。',1,3],
  [/music|音乐/i,'I like music.','我喜欢音乐。','Music helps me unwind.','听音乐让我放松。',4,1],
  [/walk|散步/i,'I like going for walks.','我喜欢散步。','I enjoy a walk after dinner.','我喜欢饭后散步。',4,1],
  [/home|stay in|在家/i,'I’d rather stay in.','我更想待在家。','I like a quiet day at home.','我喜欢在家安静地过一天。',4,0],
  [/park|公园/i,'I like the park.','我喜欢公园。','A bit of fresh air sounds nice.','吹吹风挺好。',5,2],
  [/weekend|周末/i,'It’s almost the weekend.','快到周末了。','I’m ready for a break.','我想休息一下了。',5,0],
  [/nervous|紧张/i,'I’m a little nervous.','我有点紧张。','That’s okay. We’ve got time.','没事，我们慢慢来。',7,2],
  [/i.m new|first week|刚来|刚入行/i,'I’m new here.','我刚来。','There’s a lot to take in.','一下子要熟悉很多事。',10,1],
  [/\b(?:great|happy|fine|good)\b|不错|很好/i,'I’m doing well.','我挺好的。','Glad to hear it.','很高兴听你这么说。',1,1]
];
// Replies are linked to the question that elicited them. Switching topics carries
// the cue along, so the next short answer is interpreted in its own context.
function cueOf(m,l){
  return m?.cue||[Math.max(0,lessons.indexOf(l)-firstDay),0];
}
function choicePair(turn){
  return turn.slice(2,4).map(v=>v.split('|'));
}
function supportLine(l,m){
  const [i,j]=cueOf(m,l);
  const row=beginnings[i][3+j],[[a,az],[b,bz]]=choicePair(row);
  const simple=[
    [/Are you home/i,'At home or outside?','在家还是在外面？'],
    [/stay up late/i,'Did you sleep late last night?','昨晚很晚才睡吗？回答 yes 或 no 就可以。'],
    [/Do you\?|Do you like|Are you warm|Did you get|Would you like|Time for a break/i,'Maybe yes, maybe no?','可以说 yes，也可以说 no，都没关系。']
  ].find(([rx])=>rx.test(m?.en));
  if(simple)return [simple[1],simple[2],[i,j]];
  return [a[0].toUpperCase()+a.slice(1)+' or '+b+'?',az+'，还是'+bz+'？选一个就好，也可以用自己的想法。',[i,j]];
}
function starterQuestion(i,j,prefix='',translation='',note=null){
  const [en,zh]=beginnings[i][j+3];
  return [[prefix,en].filter(Boolean).join(' '),translation+zh,[i,j],note];
}
function nextCue(s,i,j){
  const used=new Set(s.log.filter(m=>!m.me).map(m=>String(cueOf(m,lessons[s.lesson]))));
  for(let k=j+1;k<4;k++)if(!used.has(i+','+k))return [i,k];
  // An answer about bedtime can lead into breakfast. Never resume halfway
  // through a stale conversation with a question like "Do you like it?".
  const adjacent=[[5,4,2],[4,5,2],[3,6],[4,5],[2,1],[0,4],[2,1],[6,3],[3,4],[1,5],[4,1],[3,5],[6,5],[4,5]];
  const pool=[...adjacent[i],0,1,2,3,4,5,6];
  const fresh=pool.find(a=>!used.has(a+',0')&&a!==i);
  if(fresh!==undefined)return [fresh,0];
  const recent=new Set(s.log.filter(m=>!m.me).slice(-8).map(m=>cueOf(m,lessons[s.lesson])[0]));
  return [pool.find(a=>!recent.has(a)&&a!==i)??adjacent[i][0],0];
}
function starterReply(text,s,t,l){
  const m=s.log.filter(x=>!x.me).at(-1);
  let [i,j]=cueOf(m,l);
  const row=beginnings[i][3+j];
  const turn=(a,b,en,zh,note)=>starterQuestion(a,b,en,zh,note);
  const ask=(en,zh,note)=>{
    const [a,b]=nextCue(s,i,j);
    return turn(a,b,en,zh,note);
  };
  if(conversationHelp.test(text)){
    const note=m?.note||s.log.findLast(x=>x.note&&text.toLowerCase().includes(x.note[0].toLowerCase()))?.note;
    if(note&&/what does|what do you mean|什么意思|怎么说/i.test(text))
      return [note[2],note[0]+' 就是“'+note[1]+'”。'+note[3],[i,j],note];
    if(!weatherWords.some(w=>w[0].test(text)))return supportLine(l,m);
  }
  if(/^(hi|hello|hey|good morning|你好)[.! ]*$/i.test(text))return turn(i,j,'Good to see you!','见到你很高兴！');
  if(/what about you|how about you|and you|how are you|你呢|你怎么样/i.test(text)){
    const [en,zh]=i===0&&j===0?['It’s a little cloudy here.','我这边有点阴。']:row.slice(4,6);
    return ask(en,zh);
  }
  const no=/\b(no|nope|not really|don.t|do not|hate|dislike|not at all)\b|不太|不喜欢|讨厌|不想|没有|^不/.test(text.toLowerCase());
  const yes=!no&&/\b(yep|yeah|yes|sure|love|like|i do|of course|good)\b|喜欢|是的|好呀|^对/.test(text.toLowerCase());
  if(m?.note?.[0]==='it’s pouring'&&(no||yes))return turn(1,3,yes?'Good. You’re nice and dry!':'Oh, I hope you’ve got an umbrella!',yes?'在家就好，淋不着雨。':'希望你带伞了！');
  if(m?.note?.[0]==='stay up late'&&(no||yes))return turn(1,3,yes?'That explains it.':'Some days are just tiring.',yes?'难怪呢。':'有时候就是会觉得累。');
  if(i===2&&j===1&&/\b(hot|iced|cold|ice|warm)\b|热的|冰的/i.test(text)){
    const iced=/ice|cold|冰/i.test(text);
    return turn(2,2,iced?'I love mine over ice.':'A hot drink is so comforting.',iced?'我喜欢加冰喝。':'喝点热的真舒服。');
  }
  if(i===2&&j===2)return turn(2,3,no||/no sugar|不加糖/i.test(text)?'I usually skip the sugar too.':'I have a sweet tooth, myself.',
    no||/no sugar|不加糖/i.test(text)?'我一般也不加糖。':'我自己特别爱吃甜的。',
    no||/no sugar|不加糖/i.test(text)?['skip the sugar','不加糖','I’ll skip the sugar.','我就不加糖了。','点饮料时，skip 就是省掉、不加。']:['have a sweet tooth','爱吃甜食','I have a sweet tooth.','我很爱吃甜食。','和朋友聊口味时用的固定说法。']);
  if(i===0&&j===2&&/feel like going out/i.test(m?.en)&&(no||yes)){
    if(no)return turn(4,0,'A day in sounds good, too.','在家待一天也挺好。');
    return turn(5,1,'I’d go for a walk.','我会出去散散步。',['go for a walk','去散步','Let’s go for a walk.','一起去散步吧。','用 go for 加活动，比如 go for a swim。']);
  }
  const natural=naturalReply(text,s,i,j);
  if(natural)return natural;
  const weather=weatherWords.find(w=>w[0].test(text));
  if(weather&&no&&/don.t like|hate|dislike|不喜欢|讨厌/i.test(text)){
    return turn(0,3,'Not a fan, huh?','不太喜欢呀。',['not a fan','不太喜欢','I’m not a fan of rainy days.','我不太喜欢下雨天。','not a fan of 后面放不太喜欢的东西，语气比 I hate 温和。']);
  }
  if(weather&&!(i===0&&j===1&&(no||yes))&&!(i===2&&j===1)){
    const [,adj,meaning,aside,zh]=weather;
    const model='It’s '+adj+' here.';
    const note=[adj,meaning,model,'我这边'+meaning+'。','先说天气，想多说一点就加 here，意思是“我这边”。'];
    if(no&&/not (?:very )?(?:rain|sun|cloud|cold|hot)/i.test(text))return turn(0,1,'Oh, I see.','这样呀。');
    if(i===0&&j===0)return turn(0,1,adj==='rainy'?'Rainy? I love that sound.':aside,zh,note);
    if(i!==0||j!==2)return turn(0,2,aside,zh,note);
  }
  if(i===0&&j===0&&t.id==='maya'&&(yes||no))return turn(0,1,yes?'Nice.':'Oh, no sun today.','这样呀。');
  if(i===0&&j===1&&(yes||no)){
    const rain=/rain|下雨|雨天|有雨/.test(s.log.filter(v=>v.me).slice(-3).map(v=>v.en).join(' ').toLowerCase());
    return turn(0,2,no?(rain?'Wet shoes are the worst.':'Fair enough.'):(rain?'It’s so cozy inside.':'Sounds like your kind of day.'),
      no?(rain?'鞋子湿了最难受。':'可以理解。'):(rain?'待在屋里很舒服。':'看来正合你意。'));
  }
  if(i===0&&j===2&&/out|outside|出门|出去/.test(text.toLowerCase()))return turn(5,1,'I’d go for a walk.','我会去走走。',['go out','出门','I’d like to go out.','我想出去。','I’d like to 后面可以接自己想做的事。']);
  if(i===0&&j===3&&/spring|fall|summer|winter|autumn|春|夏|秋|冬/i.test(text))return turn(5,0,'I love getting outside that time of year.','那个季节我很喜欢出门。');
  const pair=choicePair(row);
  const pick=pair.findIndex(([a,b])=>(' '+tokens(text).join(' ')+' ').includes(' '+tokens(a).join(' ')+' ')||text.includes(b));
  const match=smallReplies.find(v=>v[0].test(text));
  if(match&&!no&&(i<7||pick<0&&text.length>4)&&!(i===match[5]&&j===match[6])){
    const [,model,translation,reply,zh,a,b]=match;
    return turn(a,b,reply,zh,[model,translation,model,translation,'可以把单个词扩成一句话，也可以只回答一个词。']);
  }
  const nextLine=ask('','');
  const note=lessons[firstDay+i].lines[j];
  const used=nextLine[0].toLowerCase().includes(note[0].toLowerCase());
  if(pick>=0){
    const aside=bridges[i]?.[j]?.[pick];
    if(aside)return ask(aside[0],aside[1],aside[2]);
    return ask('','',used?note:null);
  }
  if(/^(yes|yeah|no|nope|ok|okay)[.! ]*$/i.test(text)&&i===0&&j===0)return supportLine(l,m);
  return nextLine;
}
const bridges={
  1:{
    1:[['Lucky you. I woke up at six.','真好。我六点就醒了。'],['Oh, that’s rough.','哎，那可不好受。']],
    2:[['I wish I were a morning person.','真希望我也能早起。',['a morning person','喜欢早起、早上精神好的人','I’m not a morning person.','我早上总是没精神。','和同事聊作息时比解释一长串简单。']],['I love a slow morning.','我很喜欢早上慢慢来。']]
  },
  2:{3:[['I like making my own, too.','我也喜欢自己做。'],['I sometimes grab one on the way.','我有时在路上买一杯。']]},
  3:{
    0:[['Rice goes with everything.','米饭配什么都好吃。'],['I’d go for noodles too.','我也想吃面。']],
    1:[['A little heat is nice.','微辣挺好。'],['Mild it is, then.','那就吃清淡点的。']],
    2:[['Home cooking is hard to beat.','还是家里做的好吃。'],['Nice and close, then.','那还挺近的。']],
    3:[['I like catching up over lunch.','我也喜欢午饭时聊聊近况。'],['A little time to yourself.','正好有点自己的时间。']]
  },
  4:{
    1:[['Sounds like a nice routine.','听起来是个不错的习惯。'],['Pretty much the same for me.','我也差不多。']],
    2:[['Me too. Especially after a long day.','我也是，特别是忙了一天以后。'],['I guess you like a little more action!','看来你更喜欢热闹点！']],
    3:[['I’m usually asleep by then.','那时候我多半已经睡了。'],['A night owl, huh?','原来你是夜猫子呀。',['a night owl','夜猫子','I’m a night owl.','我是个夜猫子。','这是形容喜欢晚睡的人的口语说法。']]]
  },
  5:{0:[['I like keeping my weekends open.','我喜欢周末不安排得太满。'],['It’s nice to catch up.','和朋友聊聊近况真好。',['catch up','聊聊近况','Let’s catch up over coffee.','一起喝杯咖啡聊聊吧。','常用于和一阵子没见的人更新近况。']]]},
  6:{
    0:[['I take the bus, too.','我也坐公交。'],['No traffic jams, at least!','至少不会堵车！']],
    1:[['Oh, that’s close!','这么近呀！'],['About the same as me.','跟我差不多。']],
    2:[['Rush hour can be rough.','上下班高峰可不好受。',['rush hour','上下班高峰期','I try to avoid rush hour.','我尽量避开上下班高峰。','谈论通勤时常用。']],['That’s a relief.','那就好。']]
  },
  7:{
    0:[['Oh, we’re both new!','原来咱俩都是新来的！'],['You know your way around, then.','那你对这里应该挺熟了。']],
    1:[['That’s good to hear.','听你这么说就好。'],['I was nervous on my first day too.','我第一天也紧张。']],
    2:[['So many names to remember!','好多名字要记呀！'],['Oh, I can introduce you.','我可以帮你介绍。']],
    3:[['Let’s start downstairs.','咱们先去楼下。'],['Sure, whenever you’re ready.','好，等你方便。']]
  },
  8:{0:[['Great, I’m starving.','好，我都饿坏了。'],['Sure, another time.','没事，改天吧。']]},
  9:{0:[['Great.','好呀。'],['Ten o’clock.','十点。']]},
  10:{
    0:[['Oh, welcome aboard!','欢迎加入！',['welcome aboard','欢迎加入团队','Welcome aboard, Sam!','欢迎加入，Sam！','对刚入职的同事说，很友好。']],['Still pretty new, then.','那也才刚来不久。']],
    1:[['New beginnings are fun.','新的开始挺让人期待的。'],['One thing at a time.','一件件慢慢来。',['one thing at a time','一件件来','Let’s take it one thing at a time.','我们一件一件来吧。','事情太多时，用它安慰自己或同事。']]],
    2:[['It takes a little practice.','得花点时间练练。'],['No rush.','不用急。']],
    3:[['I’ll show you after lunch.','我午饭后演示给你看。'],['Just let me know.','需要就跟我说。']]
  },
  11:{0:[['I may have that file.','我可能有那份文件。'],['Let’s look for it together.','我们一起找找。']]},
  12:{
    0:[['I mostly buy books online.','我主要在网上买书。'],['It’s so convenient!','太方便了！']],
    1:[['Nice to get them early.','早点收到挺好。'],['Mine usually come after lunch.','我的通常午饭后到。']],
    2:[['Good idea. I’ll call.','好主意，我打个电话。'],['Maybe I’ll give it an hour.','也许我再等一个小时。']],
    3:[['I can wait a day.','我可以等一天。'],['I’d better call, then.','那我还是打个电话吧。']]
  },
  13:{1:[['That’s a good place to start.','先去那儿看看挺好。'],['Good idea.','好主意。']]}
};
// Only show an expression when the teacher actually used it. Register and
// examples travel with it to the notebook, transcript and downloadable notes.
const everyday=[
  [/pouring|raining (?:really |so |very )?(?:hard|heavily)|heavy rain|cats and dogs|大雨|雨很大|雨下得很大/i,
    'Oh, it’s pouring! Are you home?','哇，下大雨了！你在家吗？',[0,2],
    ['it’s pouring','雨下得很大','I’ll wait here. It’s pouring.','我在这里等会儿，外面雨很大。','只在雨很大时用。小雨可以说 It’s drizzling.']],
  [/drizzl|light rain|小雨|毛毛雨/i,'Just a drizzle, then. Do you like it?','原来是毛毛雨。你喜欢吗？',[0,1],
    ['a drizzle','毛毛雨','It’s just a drizzle.','只下了一点毛毛雨。','just 表示雨不大。']],
  [/freezing|very cold|so cold|really cold|冻死|好冷|很冷/i,'I’d bundle up. Are you warm enough?','我会多穿点。你穿得够暖吗？',[0,1],
    ['bundle up','多穿点，裹暖和点','Bundle up. It’s cold out.','多穿点，外面冷。','天冷时提醒家人朋友多穿点，很口语。']],
  [/\brain(?:ing|y)?\b|下雨|雨天|^雨$/i,'I love the sound of rain. Do you?','我喜欢听雨声。你呢？',[0,1],
    ['the sound of rain','雨声','I love the sound of rain.','我喜欢听雨声。','the sound of 加上你听见的东西。比如 the sound of the ocean 是海浪声。']],
  [/\bsunny|sunshine|晴天|太阳/i,'Perfect for a walk! Do you feel like going out?','真适合散步！你想出门吗？',[0,2],
    ['feel like','想做某事','I feel like going out.','我想出去走走。','feel like 后接 doing，也可以接想吃喝的东西，比如 I feel like coffee.']],
  [/cloudy|overcast|阴天|多云/i,'It might clear up later. Do you like cloudy days?','一会儿也许会放晴。你喜欢阴天吗？',[0,1],
    ['clear up','天气转晴','I hope it clears up.','希望天能放晴。','聊阴雨天时，说云散了、雨停了。']],
  [/tired|exhausted|sleepy|好累|有点累|很困/i,'I know that feeling. Did you stay up late?','我懂这种感觉。你昨晚熬夜了吗？',[1,1],
    ['stay up late','熬夜','I stayed up late last night.','我昨晚熬夜了。','讲昨晚，把 stay 换成 stayed。']],
  [/\bcoffee\b|咖啡/i,'I could go for a coffee. Hot or iced?','我也有点想喝咖啡了。热的还是冰的？',[2,1],
    ['could go for','这会儿挺想来点……','I could go for a coffee.','我这会儿挺想喝杯咖啡。','很随意的说法，后面可以换成 some tea 或 a snack。']],
  [/\btea\b|喝茶|^茶$/i,'A cup of tea sounds good. Hot or iced?','来杯茶挺不错的。热的还是冰的？',[2,1],
    ['a cup of tea','一杯茶','I’d love a cup of tea.','我想喝杯茶。','一杯热茶常用 a cup of tea。']],
  [/noodle|面条/i,'A bowl of noodles sounds good. Do you like spicy food?','来碗面好像不错。你喜欢吃辣吗？',[3,1],
    ['a bowl of noodles','一碗面','I had a bowl of noodles.','我吃了一碗面。','一碗用 a bowl of，面条用复数 noodles。']],
  [/watch (?:some )?tv|watch a movie|看电视|看电影/i,'Nice way to wind down. Every night?','挺适合放松的。每天晚上都看吗？',[4,1],
    ['wind down','忙完后慢慢放松','I watch TV to wind down.','我看电视放松一下。','聊下班或睡前的放松方式时很常用。']],
  [/go for a walk|散步/i,'I like to get some fresh air too. Do you go every day?','我也喜欢出去透透气。你每天都去吗？',[4,1],
    ['get some fresh air','出去透透气','Let’s get some fresh air.','我们出去透透气吧。','可以用来邀请同事出去走走。']],
  [/stay (?:at )?home|stay in|宅|待在家|在家里/i,'A night in sounds nice. What helps you relax?','在家过个晚上挺好。什么能让你放松？',[1,3],
    ['a night in','在家度过的晚上','I feel like a night in.','我今晚想待在家。','和出去玩 a night out 相对。']],
  [/\bbusy|hectic|很忙|忙死/i,'Sounds like you’ve got a lot on your plate. Time for a break?','听起来你手头的事真多。能歇会儿吗？',[1,3],
    ['a lot on your plate','手头有很多事','I’ve got a lot on my plate today.','我今天手头有好多事。','和同事说自己很忙时可以这样讲。']],
  [/new here|new to|first week|刚来|新手|刚入行/i,'It takes time to settle in. How’s it going?','适应新环境需要时间。最近感觉怎么样？',[7,1],
    ['settle in','慢慢适应新环境','I’m still settling in.','我还在适应。','刚换工作或刚搬家都可以用。']],
  [/meeting.*meeting|back.to.back|很多会/i,'Back-to-back meetings? Did you get a break?','一个会接一个会吗？中间能歇一会儿吗？',[1,3],
    ['back-to-back meetings','一场接一场的会议','I had back-to-back meetings.','我连着开了好几场会。','用来形容中间几乎没空隙的安排。']]
];
function naturalReply(text,s,i,j){
  if(/\bnot (?:very )?(?:rain|sun|cloud|cold|hot|busy|tired)|don.t (?:like|drink)|hate|不喜欢|不喝|没下雨|讨厌/i.test(text))return;
  const entry=everyday.find(([rx])=>rx.test(text));
  if(!entry||s.log.some(m=>m.note?.[0]===entry[4][0])||String(entry[3])===i+','+j)return;
  if(s.log.filter(m=>!m.me).slice(-2).every(m=>m.note))return;
  return entry.slice(1);
}
