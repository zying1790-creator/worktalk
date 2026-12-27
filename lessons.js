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

// Keep the original seven indices stable for saved and synced classroom history.
// Each role-play turn has a matching model answer in lines at the same index.
const caseLessons=[
{
  track:'供应链管理',slug:'delivery',title:'供应商交期延误',en:'A Supplier Delay',
  goal:'问清发货和到货日期，谈分批交付，拿到书面承诺',
  audience:'供应商',brief:'订了 500 件，原定周五到货。周五至少要收到 200 件，余下的下周二到也可以。请供应商今天下午三点前书面确认。',
  open:['How do you usually handle a late delivery?','平时碰到交付延迟，你会怎么处理？'],
  warm:[['Who needs to know first?','你要先通知谁？'],['What do you check before calling the supplier?','联系供应商前，你会先核实什么？']],
  lines:[
    ['delivery date','到货日期','Just to be clear, is Tuesday the ship date or the delivery date?','我确认一下，周二是发货日还是到货日？','对比重读 ship 和 delivery。不要只问 When will it ship?，那只能确认什么时候发出。'],
    ['split the shipment','分批发货','Could we split the shipment and get two hundred units here by Friday?','能否分批发货，让我们最晚周五先收到两百件？','听 get … here，强调送到这里。by Friday 包含周五当天。'],
    ['the remaining','剩余的','Tuesday works for the remaining three hundred units.','剩余三百件，周二到货可以。','works for 在这里表示安排可行。把 three hundred 作为一个整体说清楚。'],
    ['in writing','以书面形式','Could you confirm both dates in writing by three today?','能在今天三点前书面确认这两个日期吗？','in writing 表示需要文字记录。听清 by three today 是回复期限，和两个到货日分开。']
  ],
  role:[['We can’t make Friday for the full order. How does Tuesday sound?','整单赶不上周五了。周二怎么样？'],['Tuesday is when it would reach you. How much do you need before then?','周二能送到你们那边。在那之前你们需要多少？'],['We could get two hundred to you by Friday. When do you need the rest?','周五前能先送两百件。剩下的什么时候要？'],['I’ll check both dates with our shipping team. When do you need an answer?','我跟发运团队核对两个日期。你什么时候需要答复？']],
  challenge:['Let me check my notes. What quantities and dates should I put in the email?','我核对一下记录。邮件里应该写哪两批数量和到货日期？'],
  quiz:[1,'最晚周五要收到多少件？',['200 件','300 件','500 件'],0,'听清 two hundred 和 get … here。500 是总数，300 是余量。']
},
{
  track:'供应链管理',slug:'stock',title:'库存与缺料预警',en:'Flagging a Stockout Risk',
  goal:'用可用天数讲清风险，提出调货方案和责任人',
  audience:'生产经理',brief:'库存只够用到周三收工。下一批周五早上才到，周四会缺 80 件。北仓可能有余量，你会在中午前确认。',
  open:['What’s the first number you check in the morning?','你每天早上最先看哪个数字？'],
  warm:[['How often do your stock levels change?','你们的库存水平变化频繁吗？'],['Who helps when a site runs short?','某个工厂缺料时，谁能帮忙？']],
  lines:[
    ['get us through','够我们撑到……结束','What we have on hand will get us through Wednesday.','现有库存够我们用到周三结束。','on hand 是手头现有的。重读 through 和 Wednesday，说明周三当天够用。'],
    ['units short','还缺多少件','We’ll be eighty units short on Thursday.','周四我们会缺八十件。','eighty 重音靠前，eighteen 的 teen 要听清。数量放在 short 前。'],
    ['due in','预计到货','The next shipment isn’t due in until Friday morning.','下一批货要到周五早上才会到。','isn’t … until 表示要等到那时。due in 常用来讲预计到货。'],
    ['transfer stock','调拨库存','I’ll check whether we can transfer stock from the north warehouse and get back to you by noon.','我去确认能否从北仓调货，中午前给你答复。','whether 后面仍有不确定性。把 get back to you by noon 单独说成一组，给出明确反馈时间。']
  ],
  role:[['How long will our current stock last?','现有库存能用到什么时候？'],['What’s the shortfall on Thursday?','周四的缺口是多少？'],['When is the next shipment due in?','下一批货预计什么时候到？'],['Can we cover the gap without stopping the line?','有什么办法能补上缺口、避免停线吗？']],
  challenge:['I’ve got a production meeting in a minute. What’s the risk, and what are you doing about it?','我马上要开生产会了。风险在哪里，你打算怎么处理？'],
  quiz:[1,'周四预计短缺多少件？',['18 件','80 件','800 件'],1,'注意 EIGH-ty 和 eigh-TEEN 的重音差别，八十的结尾没有 n。']
},
{
  track:'供应链管理',slug:'freight',title:'加急运费决策',en:'Expedited Shipping',
  goal:'比较运输方案，说清额外费用并申请批准',
  audience:'采购负责人',brief:'常规运输要到周一。周五急需 50 件，整单空运多花 2,000 美元，只空运急需部分多花 600 美元。订舱截止时间为今天下午两点。',
  open:['When is it worth paying extra for faster shipping?','什么时候值得多花钱加急运输？'],
  warm:[['Who approves extra freight costs?','额外运费谁来批？'],['What would you want to know before signing off?','批准之前你想先知道什么？']],
  lines:[
    ['won’t get here until','要到……才会送到','With standard shipping, the parts won’t get here until Monday.','按常规方式运输，零件要到周一才到。','留意 won’t 和 until，漏听否定会误判到货时间。'],
    ['an extra','额外增加的','Flying the whole order in would cost an extra two thousand dollars.','整单空运要额外花两千美元。','an extra 表示增量。用 would，说明还在比较方案。'],
    ['by air','通过空运','I’d send just the fifty units we need for Friday by air. That adds six hundred dollars.','我建议只空运周五要用的五十件。这样多花六百美元。','just 限定范围。听清 fifty 和 six hundred 分别是数量与费用。'],
    ['sign off on','正式批准','Could you sign off on the extra six hundred dollars by two today?','能在今天两点前批准这六百美元的额外费用吗？','sign off on 后直接跟审批对象。by two 是截止时间。']
  ],
  role:[['What happens if we stick with standard shipping?','如果继续走常规运输，会怎么样？'],['How much more would it cost to fly everything in?','全部空运要多花多少钱？'],['Is there a cheaper way to get what we need by Friday?','有没有更省钱的办法，能在周五前拿到急需的部分？'],['What exactly do you need me to approve, and by when?','具体要我批什么，最晚什么时候批？']],
  challenge:['You have thirty seconds. What’s your recommendation, how much does it save, and what do you need from me?','给你三十秒。你的建议是什么，能省多少，需要我做什么？'],
  quiz:[2,'部分空运需要多花多少钱？',['50 美元','2,000 美元','600 美元'],2,'fifty 是件数，six hundred 才是额外费用。相比整单空运节省 1,400 美元。'],
  extra:'That saves us fourteen hundred dollars compared with flying the whole order in.'
},
{
  track:'跨部门汇报',slug:'metrics',title:'向管理层汇报指标',en:'A Leadership Update',
  goal:'解释指标变化、原因、客户影响和改进措施',
  audience:'业务负责人',brief:'准时交付率从上月 96% 降到本月 92%。主要原因是一家供应商两次延迟发货，影响三个客户。已加每日检查，下周五汇报进展。',
  open:['If you had one minute with your director, what would you lead with?','如果只有一分钟向总监汇报，你会先说什么？'],
  warm:[['Which metric matters most to your team?','你们团队最关注哪项指标？'],['How would you explain it to someone outside your team?','你会怎么向其他部门解释它？']],
  lines:[
    ['percentage points','百分点','Our on-time delivery rate fell four percentage points, from ninety-six percent to ninety-two percent.','准时交付率从百分之九十六降到百分之九十二，下降四个百分点。','先听方向 fell，再抓 from 的起点和 to 的终点。两个百分率直接相减用 percentage points。'],
    ['accounted for','解释了，占了','Two late shipments from one supplier accounted for most of the drop.','一家供应商的两次发货延迟是这次下降的主要原因。','accounted for 中 for 读得轻。most of the drop 给其他原因留出空间。'],
    ['affected','影响了','The delays affected three customers.','这两次延迟影响了三个客户。','affected 最后的 ed 单独成音节。汇报时补上受影响的对象和数量。'],
    ['report back','汇报进展','We’ve started daily check-ins with the supplier. I’ll report back next Friday.','我们已开始每天跟供应商核对进展。我会在下周五汇报。','We’ve started 表示已经采取行动。I’ll report back 明确谁负责、何时回复。']
  ],
  role:[['What’s the headline this month?','这个月最重要的变化是什么？'],['What drove the drop?','下降主要是什么原因造成的？'],['How many customers did that affect?','这影响了多少客户？'],['What’s changed since then, and when will we hear more?','之后采取了什么措施？什么时候有进一步消息？']],
  challenge:['Give me the short version for our leadership meeting. What changed, why does it matter, and what’s next?','给我一版管理层会议用的简报。发生了什么、影响如何、下一步是什么？'],
  quiz:[0,'指标的变化是什么？',['从 92% 升到 96%','从 96% 降到 92%','从 96% 降到 94%'],1,'fell 表示下降。96% 到 92% 相差四个百分点。']
},
{
  track:'跨部门汇报',slug:'sales',title:'和销售确认承诺',en:'Customer Commitments',
  goal:'区分已确认和预计时间，给销售一段能转述的话',
  audience:'销售同事',brief:'客户订了 120 件。本周五能交 90 件，剩余 30 件预计下周一交付，承运商还没确认。你会在今天下午四点前更新。',
  open:['What do customers usually ask about first?','客户一般会先问什么？'],
  warm:[['What can you promise without checking with the carrier?','有哪些事不必问承运商就能承诺？'],['How do you share bad news with sales?','你会怎么向销售传达坏消息？']],
  lines:[
    ['commit to','承诺做到','We can commit to delivering ninety units by Friday.','我们可以承诺最晚周五交付九十件。','这里 to 是介词，后接 delivering。先报确定的部分。'],
    ['we’re aiming for','我们争取在……','We’re aiming for Monday for the last thirty units.','最后三十件，我们争取周一交付。','aiming for 给出目标，表示还有不确定性。听出重读的 Monday 和 thirty。'],
    ['waiting on','在等……回复','We’re still waiting on the carrier to confirm the date.','我们还在等承运商确认日期。','美式口语常用 waiting on。still 点出目前还没收到确认。'],
    ['either way','不管结果如何','I’ll give you an update by four today either way.','不管有没有确认，我今天四点前都会给你进展。','重读 four。either way 承诺的是更新进度，不能理解为届时一定有结果。']
  ],
  role:[['Can I tell the customer they’ll get all one hundred and twenty units on Friday?','我能告诉客户周五可以收到全部一百二十件吗？'],['When do we expect the rest to arrive?','预计剩下的什么时候到？'],['Can I put Monday in the contract?','我可以把周一写进合同吗？'],['When should I check back with you?','我什么时候再来问你进展比较合适？']],
  challenge:['Pretend I’m the customer. What can you promise me today?','现在把我当作客户。你今天能向我承诺什么？'],
  quiz:[1,'剩余 30 件的交期处于哪种状态？',['已确认周一','目标是周一，尚未确认','确定周五'],1,'听见 aiming for 时先保留余地。confirmed 才表示确认。']
},
{
  track:'系统与项目',slug:'rollout',title:'系统试点与上线',en:'A Go-Live Decision',
  goal:'用业务语言解释测试结果，给出是否上线的建议',
  audience:'财务负责人',brief:'新报销系统试点完成 20 个测试场景，18 个通过。两项未通过都涉及经理审批。建议暂缓全面上线，周四复测后再决定。',
  open:['What makes a system rollout go smoothly?','你觉得系统上线顺利的关键是什么？'],
  warm:[['Who’s been involved in the pilot?','哪些人参与了试点？'],['What would stop you from going live?','什么问题会让你决定暂缓上线？']],
  lines:[
    ['test cases','测试用例','Eighteen out of twenty test cases passed in the pilot.','试点中，二十个测试用例有十八个通过。','out of 往往连读。数字十八是通过数，二十是总数，别调换。'],
    ['got stuck','卡在了某个环节','In the other two cases, expense claims got stuck at the manager approval step.','另外两个场景里，报销单卡在经理审批环节。','过去式是 got stuck。用报销单走到哪一步说明故障，财务同事更容易理解。'],
    ['hold off on','暂缓','I’d hold off on rolling it out to everyone.','我建议暂缓向所有人推广。','hold off on 后接动名词。听 rolling it out 的连读，it 指这套系统。'],
    ['retest','重新测试','We’ll retest both cases on Thursday and then decide whether to go live.','周四我们会复测这两个场景，再决定是否上线。','把 retest 和 go live 分开说。周四是复测日，尚未承诺上线日。']
  ],
  role:[['How did the pilot go?','试点结果怎么样？'],['What would employees actually notice?','员工实际使用时会遇到什么问题？'],['Should we roll this out to everyone next week?','我们下周应该全面推广吗？'],['What needs to happen before we make that call?','做决定之前还需要完成什么？']],
  challenge:['I’m briefing Finance in thirty seconds. Should we go live, and what would change your mind?','我要给财务部做简报。现在要上线吗？什么条件下你会改变建议？'],
  quiz:[0,'通过了多少个测试用例？',['20 个里通过 18 个','18 个里通过 20 个','20 个里通过 8 个'],0,'听 eighteen 末尾的 teen。out of 后面接测试总数。']
},
{
  track:'系统与项目',slug:'dashboard',title:'报表数据差异',en:'Explaining a Data Gap',
  goal:'解释两套系统的数据差异，回应质疑并约定复核时间',
  audience:'市场总监',brief:'活动看板显示 1,200 条销售线索，客户管理系统导出 1,150 条。两份数据的截止时间不同，差异原因待确认。下午两点前会给出核对结果。',
  open:['Have you ever had two reports tell different stories?','你有没有遇到过两份报表给出不同结论？'],
  warm:[['What would you check first?','你会先查什么？'],['How do you explain uncertainty in a meeting?','开会时你怎样表达尚未确认的判断？']],
  lines:[
    ['a gap of','相差……','The dashboard shows twelve hundred leads. The export shows eleven hundred and fifty. That’s a gap of fifty.','看板显示一千二百条线索，导出表显示一千一百五十条，相差五十条。','美式口语里 eleven hundred and fifty 是 1,150。若容易听混，可以完整说 one thousand one hundred and fifty。'],
    ['cutoff times','数据截止时间','The two reports use different cutoff times.','两份报表采用了不同的数据截止时间。','cutoff 重读 cut。说清数据统计到几点，便于排查差异。'],
    ['rule out','排除某种可能','That could explain the gap, but we still need to rule out duplicates.','这可能解释差异，不过还需要排除重复记录。','could 表示推测。rule out 连读，duplicates 在这里指重复的数据。'],
    ['reconcile the numbers','核对两边的数据','I’ll reconcile the numbers and send you an update by two this afternoon.','我会核对两边数据，今天下午两点前同步进展。','reconcile 的重音在开头。by two this afternoon 是承诺给进展的时间。']
  ],
  role:[['Why are there two different numbers on this slide? How far apart are they?','这一页怎么有两个数字？差了多少？'],['Were the reports pulled at the same time?','两份报表的数据是同一时间截取的吗？'],['So we know for sure it’s a timing issue?','所以现在确定是时间差造成的了？'],['I need one figure for the meeting. When will you get back to me?','开会时我需要一个统一的数字。你什么时候回复我？']],
  challenge:['Walk me through the discrepancy. What do we know, what’s still open, and who’s checking?','解释一下这处差异。哪些已确认、哪些还没查明、谁负责复核？'],
  quiz:[0,'两份报表相差多少条？',['15 条','150 条','50 条'],2,'抓住 a gap of 后的 fifty。也可以用 1,200 减 1,150 复核。']
}
];
lessons.push(...caseLessons);
// The learning order can change without changing identifiers in saved lessons.
const courseOrder=[7,0,11,1,8,2,12,5,10,3,13,4,9,6];
const trackNames=['供应链管理','跨部门汇报','系统与项目','通用职场'];
function modelBrief(l){
  const sentences=l.lines.map(a=>a[2]);
  if(l.extra)sentences.splice(3,0,l.extra);
  return sentences.join(' ');
}
function casePrompt(l,turn){
  if(turn<l.role.length)return l.role[turn];
  const recap=[
    l.challenge,
    ['One more thing. What could still go wrong, and how would you handle it?','再追问一句。还有什么风险？你会如何应对？'],
    ['Could you put that in plain English for a colleague who missed the meeting?','一位同事错过了会议，你能用简单的话给他解释一下吗？'],
    ['Let’s wrap up. What exactly are we agreeing to, and when will we check back?','我们来收个尾。具体达成了什么共识，什么时候再跟进？']
  ];
  return recap[(turn-l.role.length)%recap.length];
}
