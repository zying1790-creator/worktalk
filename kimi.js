'use strict';
// Configuration lives on the server. Consent and the balance display are local
// to this page; neither is part of a backup or a synchronized study profile.
const kimi=(()=>{
  let enabled=false,lastCheck=null,error='',serial=0;
  const notices={
    login:'请先登录你的 WorkTalk 学习档案。',enrollment:'当前账号没有课堂使用权限。',
    unconfigured:'服务器尚未配置 Kimi 开放平台密钥。',key:'请检查服务器上的中国站 API 密钥。',
    low:'余额较低，已停用 Kimi。',balance:'暂时无法核实 Kimi 余额。',
    quota:'Kimi 限流或额度不足。',model:'Kimi 暂时无法接话。',format:'Kimi 没有返回完整的双语回答。',
    busy:'上一轮还未结束。',access:'暂时无法验证学习档案。'
  };
  const reason=err=>notices[err?.message]||'连接 Kimi 服务失败。';
  function reset(){
    serial++;enabled=false;lastCheck=null;error='';
  }
  function panel(){
    const signedIn=worktalkCloud?.signedIn();
    const result=lastCheck?'上次查询可用 ¥'+lastCheck.balance.toFixed(2)+(lastCheck.allowed?'':' · 余额不足或已欠费'):'';
    const controls=signedIn?
      btn('kimi-check','检查余额','secondary')+(enabled?btn('kimi-off','停用 Kimi','secondary'):
        lastCheck?.allowed?btn('kimi-on','这节课用 Kimi','primary'):''):
      btn('profile','登录学习档案','secondary');
    return `<section class="kimiPanel">
      <div class="flex"><b>Kimi 自由对话</b><small>${enabled?'本节已开启':'未开启'}</small></div>
      <p>由 Kimi K3 接话，设备负责听和说。每轮发送最近最多 8 条对话文字及课程提示，不发送录音。请勿透露公司机密。</p>
      <p>按量使用中国站预付余额。每轮先查余额，¥1 及以下或无法核实时停用。不会自动充值。</p>
      <div id="kimi-result" role="status">${e(error||result)}</div>
      <div class="row">${controls}</div>
    </section>`;
  }
  async function check(button){
    const id=++serial;
    button.disabled=true;
    $('#kimi-result').textContent='正在查询中国站余额…';
    try{
      const data=await worktalkCloud.kimiCall({action:'balance'},AbortSignal.timeout(10000));
      if(id!==serial)return;
      if(!Number.isFinite(data.balance)||typeof data.allowed!=='boolean')throw Error('balance');
      lastCheck=data;error='';if(!data.allowed)enabled=false;
    }catch(err){
      if(id!==serial)return;
      reset();error=reason(err);
    }
    if(modal==='settings'&&sheet.open)settingSheet();
    render();
  }
  function start(){
    if(!lastCheck?.allowed||!worktalkCloud?.signedIn())return;
    serial++;releaseLocal();accessCode='';enabled=true;error='';
    closeSheet();render();toast('本节课由 Kimi 接话，结束课堂后自动关闭。');
  }
  async function respondTo(session,t,l,signal,correct){
    const context=session.log.filter(m=>!m.drill).slice(-8).map(m=>({
      role:m.me?'user':'assistant',content:m.en.slice(0,480)
    }));
    const r=await worktalkCloud.kimiCall({
      action:'reply',teacher:t.id,starter:!!l.starter,step:session.step,
      level:session.talk??0,topic:l.en,brief:lessonContext(l,session),context,correct
    },signal);
    if(!r?.en||!r?.zh)throw Error('format');
    lastCheck=null;
    return r;
  }
  function fallback(err){
    reset();error=reason(err);
    toast(error+' 已切回内置课程，不会自动重试。');
  }
  return {get on(){return enabled},check,start,reset,panel,respondTo,fallback};
})();
