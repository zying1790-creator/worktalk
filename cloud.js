'use strict';
const worktalkCloud=(()=>{
  const guestKey='worktalk-v1';
  const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cloudConfig.url)
    && /^sb_publishable_[A-Za-z0-9_-]+$/.test(cloudConfig.publishableKey);
  if(!configured||!window.supabase)return null;
  const client=window.supabase.createClient(cloudConfig.url,cloudConfig.publishableKey,{
    auth:{storageKey:'worktalk-auth-v1',detectSessionInUrl:true,flowType:'pkce'}
  });
  let user=null,epoch=0,ready=false,running=false,timer,again=false;
  let status='正在连接…',error=false,lastSignature='';
  const {snapshot,checkpoint,merge,reconcile,equal}=worktalkMerge;
  const read=(key)=>JSON.parse(localStorage.getItem(key)||'{}');
  const signature=()=>JSON.stringify([db.book,db.history.length,db.history[0]?.started,db.history[0]?.effortAt,db.start,
      db.tutor,db.caption,db.feedback,db.autoSave,db.speed,db.mode,db.placement?.at]);
  const message=(msg,bad=false)=>{
    status=msg;error=bad;
    const node=$('#cloud-status');
    if(node){node.textContent=msg;node.style.color=bad?'#b33b42':''}
  };
  function draw(){
    if(!ready)return '<p>正在检查登录状态…</p>';
    if(!user)return `<h3>登录与云端同步</h3>
      <p>用同一邮箱在手机和电脑登录。登录后的学习记录存入个人云端，原有本机记录由你决定是否合并。</p>
      <div class="row">${btn('cloud-login','邮箱登录','primary')}</div>`;
    return `<h3>云端学习档案</h3>
      <p style="overflow-wrap:anywhere">${e(user.email)}</p><p id="cloud-status" style="color:${error?'#b33b42':'inherit'}">${e(status)}</p>
      <p>自动同步已结束的课程、对话、成绩、生词、难度设置与课堂偏好。未结束的课堂、摸底原话、录音和 AI 服务配置不上传。</p>
      <div class="row">${btn('cloud-sync','立即同步','primary')}${btn('cloud-import','合并本机记录','secondary')}${btn('cloud-out','退出登录','secondary')}</div>`;
  }
  function schedule(time=850){
    if(!user)return;
    clearTimeout(timer);
    timer=setTimeout(sync,time);
  }
  function changed(){
    if(!user||lastSignature===signature())return;
    lastSignature=signature();message('已保存到本机，等待同步');schedule();
  }
  function validCloud(data){
    validateRecords(data);
    if(data.placement&&!usablePlacement(data.placement))throw Error('placement');
    if(data.start!==undefined&&(!/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(data.start)||!Number.isFinite(Date.parse(data.start))))throw Error('date');
    const options={tutor:[0,1,2],speed:speedValues,mode:[0,1],feedback:[0,1,2],caption:[0,1,2],autoSave:[true,false]};
    if(data.settings&&Object.entries(data.settings).some(([k,v])=>!Object.hasOwn(options,k)||!options[k].includes(v)))throw Error('settings');
  }
  async function sync(){
    if(!user)return;
    if(running){again=true;return}
    const id=user.id,session=epoch,table='worktalk_profiles';
    const guard=()=>{if(session!==epoch)throw Error('changed user')};
    running=true;message('同步中…');
    const store={
      async load(){
        guard();
        const {data:row,error}=await client.from(table).select('revision,data').eq('user_id',id).maybeSingle();
        if(error)throw error;
        if(!row)throw Error('enrollment');
        validCloud(row.data);
        return row;
      },
      async replace(revision,data){
        guard();
        const {data:rows,error}=await client.from(table).update({data,revision:revision+1})
          .eq('user_id',id).eq('revision',revision).select('revision');
        if(error)throw error;
        return rows.length===1;
      }
    };
    try{
      const before=snapshot(db);
      if(active()&&deferredSettings){
        for(const [k,v] of Object.entries(deferredSettings.after)){
          if(before.settings[k]===deferredSettings.before[k])before.settings[k]=v;
        }
      }
      const merged=await reconcile(store,db.cloudBase,before);
      guard();
      const now=snapshot(db);
      if(active()&&deferredSettings){
        for(const [k,v] of Object.entries(deferredSettings.after)){
          if(now.settings[k]===deferredSettings.before[k])now.settings[k]=v;
        }
      }
      const during=!equal(before,now);
      const after=during?merge(checkpoint(before),now,merged):merged;
      const prefs=active()?{}:after.settings;
      if(active()&&!equal(now.settings,after.settings))deferredSettings={before:snapshot(db).settings,after:after.settings};
      const next={...db,...prefs,placement:after.placement,start:after.start,book:after.book,history:after.history,cloudBase:checkpoint(merged),synced:Date.now()};
      localStorage.setItem(storageKey,JSON.stringify(next));
      const reset=!active()&&(db.tutor!==next.tutor||db.start!==next.start||
        (s.lesson===lessonToday()&&!equal(now.history,after.history)&&!typing));
      const refresh=!equal(now,after);
      db=next;
      if(reset)s=blank();
      else if(refresh&&!active()){const a=trainingProfile(db);s.talk=a.talk;s.ear=a.ear}
      lastSignature=signature();
      if(refresh&&!hearing&&!speaking&&!thinking&&!typing&&!$('#find')?.matches(':focus'))render();
      if(modal==='profile')profile();
      message('已同步 · '+new Date(db.synced).toLocaleTimeString('zh-CN'));
      if(during)again=true;
    }catch(err){
      if(epoch===session)message(err.message==='enrollment'?'此账号尚未开通学习档案。':'同步未完成。请检查网络并重试，本机仍保留记录。',true);
    }finally{
      if(epoch===session){running=false;if(again){again=false;schedule()}}
    }
  }
  let deferredSettings=null;
  function applyDeferred(){
    if(!deferredSettings||active())return;
    for(const [k,v] of Object.entries(deferredSettings.after))if(db[k]===deferredSettings.before[k])db[k]=v;
    deferredSettings=null;
  }
  function activate(next){
    const id=next?.id;
    if(!ready){ready=true;render()}
    if(user?.id===id){if(modal==='profile')profile();return}
    ++epoch;clearTimeout(timer);running=again=false;deferredSettings=null;
    stopMedia();closeSheet();accessCode='';kimi.reset();review=null;
    typing=search='';keyboard=expanded=false;page=tab=0;
    user=next||null;storageKey=id?'worktalk-user-'+id:guestKey;
    db={...defaults,book:[],history:[],...read(storageKey)};
    s=db.session||blank();paused=active();stageDue=false;lastSignature=signature();
    render();
    if(user){
      message('等待同步');schedule(0);
      const guest=read(guestKey);
      if((guest.book?.length||guest.history?.length||guest.placement)&&!db.guestMerged)profile();
      else toast('已登录 WorkTalk');
    }else toast('已退出，已切回本机学习档案。');
  }
  function login(){
    openSheet('auth','登录 WorkTalk',`
      <p>输入已开通的邮箱。登录后，新完成的课堂文字、生词、成绩和偏好会自动同步。请在自己的设备上登录。</p>
      <form id="cloud-auth">
        <label for="cloud-email">邮箱地址</label>
        <input type="email" autocomplete="email" id="cloud-email" placeholder="name@example.com" required>
        <p id="cloud-status" role="status"></p>
        <div class="row"><button class="primary">发送登录链接</button></div>
      </form>
      <p>请用发起登录的设备和浏览器打开邮件链接。登录邮件发送次数有限，请勿重复点击。</p>`);
  }
  document.addEventListener('submit',async ev=>{
    if(ev.target.id!=='cloud-auth')return;
    ev.preventDefault();
    const button=ev.target.querySelector('.primary'),email=$('#cloud-email').value.trim().toLowerCase();
    button.disabled=true;message('正在发送…');
    try{
      const {error}=await client.auth.signInWithOtp({email,options:{
        shouldCreateUser:true,emailRedirectTo:location.origin+location.pathname
      }});
      if(error)throw error;
      if(button.isConnected&&sheet.open)openSheet('sent','请查收登录邮件',`
        <p>请到 ${e(email)} 查找 Supabase 的邮件，点击里面的确认或登录链接。</p>
        <div class="soft">请用本机的同一个浏览器打开。如果邮件在应用内打开，请选择「在浏览器中打开」。只使用最新一封邮件，链接仅可用一次。</div>
        <p>如果没有收到，请检查垃圾邮件或稍后重试。无需将邮件转发给任何人。</p>
        <div class="row">${btn('close','知道了','primary')}</div>`);
    }catch(err){
      message(err.status===429?'登录邮件发送频繁，请稍后再试。':'发送失败，请确认使用了已开通的邮箱，或检查网络后重试。',true);
    }finally{button.disabled=false}
  });
  document.addEventListener('click',async ev=>{
    const op=ev.target.closest('button')?.dataset.act;
    if(op==='cloud-login'){
      if(active()){openSheet('busy','请先结束当前课堂','<p>结束后可在登录时合并本机记录。</p>');return}
      login();return;
    }
    if(!user)return;
    if(op==='cloud-sync'){clearTimeout(timer);sync()}
    if(op==='cloud-import'){
      const guest=read(guestKey);
      openSheet('migrate','合并本机记录',`<p>将本机访客档案中的 ${guest.history?.length||0} 次已完成课堂、${guest.book?.length||0} 条收藏和最新难度设置与 ${e(user.email)} 的云端记录合并。请先确认这些都是你自己的内容。原始访客记录仍保留在此设备。</p>
        <div class="row">${btn('close','取消','secondary')}${btn('cloud-merge','合并并同步','primary')}</div>`);
    }
    if(op==='cloud-merge'&&modal==='migrate'){
      const guest=read(guestKey);
      importData({format:'worktalk-1',book:guest.book||[],history:guest.history||[],placement:guest.placement});
      db.guestMerged=true;
      if(guest.start&&new Date(guest.start)<new Date(db.start))db.start=guest.start;
      save();render();profile();schedule(0);
    }
    if(op==='cloud-out')openSheet('logout','退出当前账号',`
      <p>此设备将清除该账号的缓存，回到原本的访客档案。云端记录不会删除。</p>
      ${active()||error||running||timer&&status.includes('等待')?'<p style="color:#b33b42">有未完成课堂或记录尚未确认同步。退出后这些本地内容可能丢失，请先结束练习并确认同步成功。</p>':''}
      <div class="row">${btn('close','取消','secondary')}${btn('cloud-logout','退出并清除缓存','end')}</div>`);
    if(op==='cloud-logout'&&modal==='logout'){
      const key=storageKey;
      const {error}=await client.auth.signOut({scope:'local'});
      if(error){profile();message('退出失败，请检查网络后重试。',true);return}
      localStorage.removeItem(key);activate(null);
    }
  });
  const returning=new URLSearchParams(location.search).has('code')||location.hash.includes('error_description=');
  client.auth.onAuthStateChange((event,session)=>{
    setTimeout(()=>{
      activate(session?.user);
      if(returning&&event==='INITIAL_SESSION'&&!session){
        openSheet('auth-help','登录链接未生效','<p>请在申请登录的同一台设备、同一个浏览器打开最新邮件中的链接。若链接已失效，请稍后重新申请。</p><div class="row">'+btn('cloud-login','重新登录','primary')+'</div>');
      }
    },0);
  });
  window.addEventListener('online',()=>schedule(100));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(200)});
  setInterval(()=>{if(!document.hidden&&!active())schedule(200)},90000);
  function badge(){
    return ready?btn('profile',icon(user?'Cloud':'CircleUserRound',16)+(user?'云端档案':'登录'),'textbtn'):'';
  }
  async function kimiCall(body,signal){
    const id=user?.id,stamp=epoch;
    if(!id)throw Error('login');
    const {data:{session}}=await client.auth.getSession();
    if(!session?.access_token||session.user.id!==id||epoch!==stamp)throw Error('login');
    const response=await fetch(cloudConfig.url+'/functions/v1/worktalk-kimi',{
      method:'POST',headers:{'Content-Type':'application/json',apikey:cloudConfig.publishableKey,
        Authorization:'Bearer '+session.access_token},
      body:JSON.stringify(body),signal,credentials:'omit',cache:'no-store',redirect:'error'
    });
    const data=await response.json();
    if(epoch!==stamp)throw Error('login');
    if(!response.ok)throw Error(response.status===401?'login':data.error||'access');
    return data;
  }
  return {draw,changed,applyDeferred,badge,kimiCall,signedIn:()=>!!user};
})();
