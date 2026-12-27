'use strict';
const teachers = [
  {id:'emma',name:'Emma',region:'美式英语',lang:'en-US',style:'耐心引导',pitch:1.06,voice:/jenny|samantha|ava|zira|susan|aria|allison|female/i},
  {id:'james',name:'James',region:'英式英语',lang:'en-GB',style:'简洁直接',pitch:.91,voice:/ryan|daniel|george|oliver|arthur|thomas|male\b/i},
  {id:'maya',name:'Maya',region:'美式英语',lang:'en-US',style:'轻松健谈',pitch:.98,voice:/michelle|salli|joanna|siri|nancy|karen|aria|victoria/i}
];
const steps=[
  ['Coffee','热身闲聊',5,'用一两句话说说近况，再把话题递给对方。'],
  ['Headphones','听力跟读',10,'先盲听，再看原文，关注重读和连读，最后完整跟读。'],
  ['MessagesSquare','情景对话',15,'把听到的短语用在自己的工作场景中。'],
  ['NotebookPen','总结复习',5,'脱离提示再说一遍，回想今天最实用的表达。']
];
// Each expression contains the phrase, meaning, model sentence, translation and listening cue.
const lessons=[
{
  title:'会前闲聊',en:'Small Talk Before a Meeting',goal:'聊聊近况，自然地转入会议正题',
  open:["Hey! How’s your day going so far?","嗨！今天到目前为止过得怎么样？"],
  warm:[["Got much on your plate today?","今天手头的事多吗？"],["What’s been keeping you busy lately?","你最近都在忙些什么？"],["Have you had a chance to grab a coffee?","你有空去喝杯咖啡了吗？"]],
  lines:[
    ['so far','到目前为止','Pretty good so far. How about you?','到现在都挺好的。你呢？','so far 连起来读，重音放在 far。先简短回答，再用 How about you? 把话题递回去。'],
    ['back-to-back','一个接一个，连续的','I’ve had back-to-back meetings all morning.','我整个上午都在连着开会。','两个 back 都要听清，中间的 to 很轻，接近 /tə/。这个词常放在 meetings 或 calls 前。'],
    ['catch up','聊聊近况，叙叙旧','It’s good to catch up before the call.','开会前能聊聊近况真好。','catch 的尾音接上 up，听起来像一个词。catch up with someone 是和某人聊聊近况。'],
    ['get started','开始，进入正题','Looks like everyone’s here. Shall we get started?','好像大家都到齐了。我们开始吧？','Looks like 在口语里常省掉 It。问句比直接宣布开会更柔和。']
  ],
  role:[['We’ve got a minute before everyone joins. How was your weekend?','离大家上线还有一会儿。周末过得怎么样？'],['I tried a new coffee place near the office. Where do you usually grab lunch?','我试了公司附近一家新咖啡馆。你一般去哪儿吃午饭？'],['I’ve got back-to-back calls today. What’s your schedule like?','我今天电话会一个接一个。你今天怎么安排的？'],['Looks like the whole team’s here. How would you kick things off?','看起来团队到齐了。你会怎么开场？']]
},
{
  title:'同步工作进展',en:'Giving a Status Update',goal:'用三句话说清进展、障碍和下一步',
  open:['Morning! What are you working on this week?','早上好！这周你在忙什么？'],
  warm:[['Any small wins to share?','有什么小成果想分享吗？'],['How’s the project coming along?','项目进展怎么样？']],
  lines:[
    ['on track','进展顺利，按计划推进','We’re on track to launch on Friday.','我们按计划能在周五上线。','We’re 和 on 会连起来，听 track 和 Friday 这两个重音就能抓住进度和时间。'],
    ['wrap up','收尾，完成','I’m wrapping up the final review.','我在给最后一轮审核收尾。','wrap 的 w 不发音。说具体工作时，wrap up 后直接接任务。'],
    ['run into','碰到，遇上','We’ve run into a small snag with the data.','数据方面遇到了一点小麻烦。','run into 的 n 与 in 连读。a small snag 指可以处理的小障碍。'],
    ['by end of day','今天下班前','I’ll send you the numbers by end of day.','下班前我把数据发给你。','end of 往往连成一拍。跨时区沟通最好补上具体时间和时区。']
  ],
  role:[['Could you give us a quick update on the launch?','可以简单同步一下上线进展吗？'],['Are we still on track for Friday?','我们还能按计划周五上线吗？'],['Is anything holding you up?','有什么事拖慢进度吗？'],['What do you need from me, and by when?','你需要我做什么？什么时候之前给你？']]
},
{
  title:'礼貌插话与澄清',en:'Jumping In and Clarifying',goal:'在没听清时插话，确认关键信息',
  open:['Hey, can you hear me okay?','嘿，能听清我说话吗？'],
  warm:[['How’s the connection on your end?','你那边网络怎么样？'],['What’s hard to catch on a call?','电话会上什么内容最难听清？']],
  lines:[
    ['jump in','插一句，加入讨论','Sorry, can I jump in for a second?','不好意思，我能插一句吗？','can I 弱读并连起来，重读 jump 和 second。插话后直接讲重点。'],
    ['catch that','听清刚才的话','I didn’t quite catch that last part.','最后那部分我没太听清。','quite 让请求更委婉。last part 点出没听清的具体位置。'],
    ['walk me through','带我过一遍','Could you walk me through the numbers again?','能再带我过一遍这些数据吗？','Could you 常连成 /kʊdʒə/。walk 的 l 不发音，through 的开头舌尖轻触上下齿间。'],
    ['just to clarify','我想确认一下','Just to clarify, did you say fifteen or fifty?','我确认一下，你说的是十五还是五十？','比较数字时突出 fifTEEN 和 FIFty 的重音差异，必要时逐位确认。']
  ],
  role:[['So we’ll ship fifty units on Thursday. Could you check the number with me?','周四发出五十件。你能跟我核对一下数字吗？'],['The audio cut out for a second. What would you ask me to repeat?','声音断了一下。你会请我重复什么？'],['I’ll go straight to the next slide. Do you want to jump in?','我要翻到下一页了。你想插句话吗？'],['Before we move on, what have we agreed on?','继续之前，我们达成了什么共识？']]
},
{
  title:'表达不同意见',en:'Disagreeing Politely',goal:'先回应对方的观点，再给出不同方案',
  open:['What’s one thing you’d change about our meetings?','我们的会议中，你想改进哪一点？'],
  warm:[['Do you prefer short calls or longer discussions?','你更喜欢短会还是深入讨论？'],['What makes a meeting useful for you?','对你而言，什么样的会议有用？']],
  lines:[
    ['see your point','理解你的看法','I see your point. My concern is the timing.','我理解你的看法。我担心的是时间安排。','your 常读得很轻。先认可对方，再把焦点放在事情本身。'],
    ['push back','提出异议','Can I push back on that a little?','我可以就这点提个不同意见吗？','a little 让语气缓和。后面最好紧跟具体原因。'],
    ['what if','要不然……怎么样','What if we tried a smaller pilot first?','要不先做小范围试点怎么样？','what 和 if 连起来。用过去式 tried 提建议时听起来更试探、更委婉。'],
    ['meet halfway','各让一步','Could we meet halfway on the budget?','预算上我们能各让一步吗？','halfway 的重音落在后半部分。适合提出双方都可接受的折中方案。']
  ],
  role:[['I think we should cancel every weekly check-in. What do you think?','我觉得应该取消所有周会。你怎么看？'],['I’m worried we’re wasting time. What’s your biggest concern?','我担心我们在浪费时间。你最担心什么？'],['Could we test your idea with one team?','可以先找一个团队试试你的想法吗？'],['Where could we meet halfway?','我们在哪些地方可以各退一步？']]
},
{
  title:'协调时间与改期',en:'Rescheduling a Call',goal:'说明时间冲突，提出备选时间并确认',
  open:['Have you got a minute to check calendars?','有空对一下日程吗？'],
  warm:[['How’s your afternoon looking?','你下午的安排怎么样？'],['When do you usually have time to focus?','你一般什么时候有时间专注工作？']],
  lines:[
    ['something came up','临时有点事','Something came up. Could we move our call?','临时有点事，能把电话会改个时间吗？','came 和 up 连读。可以保护隐私，无需详细解释私事。'],
    ['push it back','把它推迟','Can we push it back by half an hour?','能推迟半小时吗？','push it 连读。by 后面说推迟的时长，to 后面说新的时间。'],
    ['work for you','你方便吗','Would three thirty work for you?','三点半你方便吗？','for 常弱读。说时间时把重音放在 three 和 thirty 上。'],
    ['send over','发过去','I’ll send over a new invite.','我会重新发个邀请。','send 的尾音连到 over。invite 作名词时重音在前。']
  ],
  role:[['I’m double-booked at two. Can we move our call?','我两点有两个会冲突了。咱们能改时间吗？'],['I’m free after three. What time works for you?','三点以后我有空。你几点方便？'],['Just checking, is that Beijing time?','确认一下，你说的是北京时间吗？'],['Great. Who’s going to update the invite?','好，谁来更新会议邀请？']]
},
{
  title:'茶水间闲聊',en:'Coffee Break Small Talk',goal:'聊周末、找共同点，并自然结束闲聊',
  open:['Hey! Any plans for the weekend?','嗨！周末有什么计划？'],
  warm:[['How do you usually unwind after work?','你下班后一般怎么放松？'],['Have you tried any good restaurants lately?','最近试过什么好吃的餐厅吗？']],
  lines:[
    ['take it easy','放松一下','I’m just going to take it easy this weekend.','这周末我就打算放松一下。','going to 在随意对话里经常听起来像 gonna，take it 会连读。'],
    ['be into','喜欢，热衷于','I’ve been into hiking lately.','我最近迷上了徒步。','been 和 into 连起来。用 I’ve been into… lately 聊最近的兴趣。'],
    ['give it a try','试一试','That sounds fun. I might give it a try.','听着挺有趣，我也想试试。','give it a 连成一串，重读 try。might 让语气保持轻松。'],
    ['get back to it','回去接着忙','Well, I should get back to it. See you later!','好啦，我该回去接着忙了。回头见！','Well 轻轻拉长，传递准备结束话题的信号，再用 See you later 收尾。']
  ],
  role:[['I’m thinking of going hiking. What do you like to do outdoors?','我想去徒步。你喜欢什么户外活动？'],['Is there a place nearby you’d recommend?','你有附近的地方推荐吗？'],['I’ve never been there. What’s it like?','我还没去过。那里怎么样？'],['Oh, your next call starts in a minute. How would you say goodbye?','啊，你马上要开会了。你会怎么道别？']]
},
{
  title:'会议收尾与跟进',en:'Wrapping Up a Meeting',goal:'回顾决策，确认责任人和截止时间',
  open:['How did your last meeting go?','你上一次会议开得怎么样？'],
  warm:[['Do you usually take notes on calls?','你开电话会时一般会记笔记吗？'],['How do you keep track of next steps?','你如何跟进接下来的任务？']],
  lines:[
    ['to recap','简单回顾一下','Just to recap, we’re going with option two.','简单回顾一下，我们选第二个方案。','to 轻读，recap 后停一小下。go with 可以表示选用某个方案。'],
    ['take the lead','牵头负责','Who can take the lead on this?','这件事谁能牵头？','lead 在这里读 /liːd/。on 后面接项目或任务。'],
    ['follow up','跟进','I’ll follow up with Sam after the call.','会后我会找 Sam 跟进。','follow up with 后接人，follow up on 后接事。注意 up 往往比 with 更响。'],
    ['on the same page','达成共识，理解一致','Are we all on the same page about next steps?','对于下一步，大家的理解一致吗？','all on 连读，same 和 page 重读。适合在结束前核对理解。']
  ],
  role:[['We’ve got two minutes left. Can you recap the decision?','我们还剩两分钟。可以回顾一下决定吗？'],['Who’s taking the lead on the first draft?','谁牵头准备初稿？'],['When can we expect an update?','我们什么时候能收到进展？'],['What will you put in the follow-up email?','你会在会后邮件中写些什么？']]
}
];
const followUps=[
  ['What would that look like in your team?','在你的团队里，这件事具体会是什么样？'],
  ['Could you give me a quick example?','能简单举个例子吗？'],
  ['How would you say that to someone you’ve just met?','如果对方是刚认识的人，你会怎么说？'],
  ['What would you ask me in return?','你会反过来问我什么？'],
  ['How would you put that in one sentence?','用一句话你会怎么表达？'],
  ['And what would you say to a close colleague?','跟熟悉的同事你又会怎么说？']
];