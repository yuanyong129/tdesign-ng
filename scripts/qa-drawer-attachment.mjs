#!/usr/bin/env node
/** Drawer 挂载、四方向局部坐标与 Dialog/Drawer 共享定位租约回归。
 * 前置：文档开发服务与 headless-edge；PORT=4307 CDP_PORT=9477 node scripts/qa-drawer-attachment.mjs
 * 使用文档示例中的 TDialog / TInput / TButton；在独立 CDP 页面执行。
 */
import assert from 'node:assert/strict';

const base = process.env.PAGE_BASE || `http://localhost:${process.env.PORT || 4280}`;
const endpoint = `http://127.0.0.1:${process.env.CDP_PORT || 9341}`;
const created = await (await fetch(`${endpoint}/json/new?about:blank`, { method: 'PUT' })).json();
const socket = new WebSocket(created.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});
let sequence = 0;
const pending = new Map();
const failures = [];
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.id) {
    const task = pending.get(message.id);
    if (!task) return;
    pending.delete(message.id);
    clearTimeout(task.timer);
    message.error ? task.reject(new Error(JSON.stringify(message.error))) : task.resolve(message.result);
  } else if (message.method === 'Runtime.exceptionThrown') {
    failures.push(JSON.stringify(message.params.exceptionDetails));
  }
});
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 30000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}

try {
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1365, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: base + '/drawer' }); await send('Page.bringToFront');
  let ready = false;
  for(let i=0;i<100;i++){
    try{ready=await evaluate(`!!document.querySelector('demo-drawer-attachment')&&!!window.ng`);}catch{/* navigation */}
    if(ready)break;await new Promise(r=>setTimeout(r,100));
  }
  assert.ok(ready,'Drawer attachment demo loads');
  const results=await evaluate(`(async()=>{
    const root=document.querySelector('demo-drawer-attachment'),demo=ng.getComponent(root),a=demo.zoneA().nativeElement,b=demo.zoneB().nativeElement;
    root.scrollIntoView({behavior:'instant',block:'center'});
    const apply=async()=>{ng.applyChanges(demo);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};
    const drawer=()=>demo.drawer(),ctx=()=>drawer()?.ctx()?.nativeElement,own=()=>ctx()?.closest('[data-t-drawer-attachment]');
    const locked=()=>document.documentElement.classList.contains('cdk-global-scrollblock');
    const fit=(target,element)=>{const r=target.getBoundingClientRect(),e=element.getBoundingClientRect(),sx=r.width/target.offsetWidth,sy=r.height/target.offsetHeight;
      return Math.abs(e.left-r.left-target.clientLeft*sx)<2&&Math.abs(e.top-r.top-target.clientTop*sy)<2&&Math.abs(e.width-target.clientWidth*sx)<2&&Math.abs(e.height-target.clientHeight*sy)<2;};
    const close=async()=>{demo.visible.set(false);demo.second().hide();demo.dialog().hide();await apply();};
    const original=a.querySelector('.drawer-original-action');
    const mutations=[];const observer=new MutationObserver(()=>mutations.push(locked()));observer.observe(document.documentElement,{attributes:true,attributeFilter:['class','style']});
    demo.visible.set(true);await apply();await new Promise(r=>setTimeout(r,350));observer.disconnect();
    const context=ctx(),input=ctx().querySelector('input');input.value='attachment draft';input.dispatchEvent(new Event('input',{bubbles:true}));await apply();input.focus();
    const local=own().parentElement===a&&ctx().classList.contains('t-drawer--attach')&&!locked()&&!ctx().hasAttribute('aria-modal')&&a.style.position==='relative'
      &&fit(a,own())&&fit(a,ctx().querySelector('.t-drawer__mask'))&&!mutations.includes(true);
    const life=[demo.opens(),demo.closes()];demo.target.set(b);await apply();
    ctx().querySelector('.drawer-attach-counter button').click();await apply();
    const moved=ctx()===context&&ctx().querySelector('input')===input&&input.value==='attachment draft'&&own().parentElement===b&&demo.count()===1
      &&a.style.position===''&&b.style.position===''&&a.contains(original)&&demo.opens()===life[0]&&demo.closes()===life[1];
    input.focus();demo.target.set(()=>a);await apply();const focus=document.activeElement===input;
    a.scrollTop=90;a.dispatchEvent(new Event('scroll'));await apply();const scroll=fit(a,own())&&fit(a,ctx().querySelector('.t-drawer__mask'))&&a.scrollTop===90;
    a.style.height='320px';a.style.transform='translate(8px, 6px) scale(.8)';await apply();await new Promise(r=>setTimeout(r,100));
    const resize=fit(a,own());let placements=true;
    for(const placement of ['left','right','top','bottom']){
      demo.placement.set(placement);await apply();await new Promise(r=>setTimeout(r,350));
      const panel=ctx().querySelector('.t-drawer__content-wrapper').getBoundingClientRect(),frame=own().getBoundingClientRect();
      const horizontal=placement==='left'||placement==='right';
      placements&&=Math.abs((horizontal?panel.width/frame.width:panel.height/frame.height)-.75)<.015
        &&Math.abs(panel[placement]-frame[placement])<2&&Math.abs(horizontal?panel.height-frame.height:panel.width-frame.width)<2;
    }
    demo.local.set(false);await apply();const viewportRect=ctx().querySelector('.t-drawer__mask').getBoundingClientRect();
    const viewport=locked()&&!ctx().classList.contains('t-drawer--attach')&&ctx().getAttribute('aria-modal')==='true'&&Math.abs(viewportRect.left)<2&&Math.abs(viewportRect.top)<2
      &&Math.abs(viewportRect.width-document.documentElement.clientWidth)<2&&Math.abs(viewportRect.height-innerHeight)<2;
    demo.target.set('body');await apply();const body=own().parentElement===document.body&&document.elementFromPoint(12,25)?.closest('.t-drawer')===ctx();
    demo.target.set(undefined);demo.local.set(true);await apply();const inline=!own()&&drawer().host.nativeElement.contains(context)&&locked();
    let invalid=true;const foreign=document.implementation.createHTMLDocument().body;
    for(const target of ['[','#missing-drawer-target',()=>{throw Error('fixture')},document.createElement('div'),foreign,input,context,drawer().host.nativeElement,null]){
      demo.target.set(target);await apply();invalid&&=!own()&&ctx()===context&&drawer().host.nativeElement.contains(context);
    }
    a.style.removeProperty('transform');a.style.removeProperty('height');a.scrollTop=0;demo.target.set(a);demo.placement.set('right');await apply();
    demo.secondTarget.set(a);demo.second().show();await apply();
    const sameScope=!drawer().isTop()&&demo.second().isTop()&&a.querySelectorAll('[data-t-drawer-attachment]').length===2;
    demo.zIndex.set(1900);await apply();const zIndex=drawer().isTop()&&own().style.zIndex==='1900';demo.zIndex.set(1500);await apply();
    demo.visible.set(false);await apply();const sharedLease=a.style.position==='relative';demo.second().hide();await apply();const released=a.style.position==='';
    a.style.setProperty('position','static','important');demo.visible.set(true);demo.dialogTarget.set(a);demo.dialog().show();await apply();
    const crossScope=demo.dialog().isTop()&&!drawer().isTop();demo.visible.set(false);await apply();const crossLease=a.style.position==='relative';
    demo.dialog().hide();await apply();const priority=a.style.position==='static'&&a.style.getPropertyPriority('position')==='important';a.style.removeProperty('position');
    demo.visible.set(true);demo.dialog().show();await apply();demo.dialog().hide();await apply();const reverseLease=a.style.position==='relative';demo.visible.set(false);await apply();
    const reverseRelease=a.style.position==='';
    demo.visible.set(true);demo.secondTarget.set(b);demo.second().show();await apply();const independent=drawer().isTop()&&demo.second().isTop();
    const count=demo.confirms();ctx().querySelector('.t-drawer__confirm button').click();await apply();const action=demo.confirms()===count+1;
    demo.local.set(false);await apply();const globalPriority=drawer().isTop()&&!demo.second().isTop()&&!demo.second().trapFocus()&&locked();
    demo.local.set(true);await apply();demo.second().hide();await apply();a.style.position='sticky';await close();const external=a.style.position==='sticky';a.style.removeProperty('position');
    const dynamic=document.createElement('div');dynamic.id='drawer-dynamic-target';dynamic.style.cssText='width:400px;height:300px';root.append(dynamic);
    demo.target.set('#drawer-dynamic-target');demo.visible.set(true);await apply();const draft=ctx().querySelector('input');
    const replacement=dynamic.cloneNode();replacement.style.removeProperty('position');dynamic.replaceWith(replacement);drawer().update();await apply();
    const replaced=own().parentElement===replacement&&ctx().querySelector('input')===draft&&dynamic.style.position==='';
    replacement.remove();drawer().update();await apply();const removed=!own()&&ctx().isConnected&&ctx().querySelector('input')===draft&&replacement.style.position==='';
    demo.target.set(a);demo.visible.set(false);demo.destroy.set(true);demo.lazy.set(true);await apply();const destroyed=!ctx();
    demo.visible.set(true);await apply();const recreated=ctx()!==context&&ctx().querySelector('input')!==input;
    const detached=ctx();demo.mounted.set(false);await apply();const disposed=!detached.isConnected&&a.style.position===''&&!locked()&&!a.querySelector('[data-t-drawer-attachment]');
    demo.visible.set(false);demo.mounted.set(true);demo.destroy.set(false);demo.target.set(b);demo.placement.set('right');demo.visible.set(true);await apply();
    original.scrollIntoView({behavior:'instant',block:'center'});await apply();const rect=original.querySelector('button').getBoundingClientRect();
    window.drawerAttachFixture={demo,ctx,apply};
    return {local,moved,focus,scroll,resize,placements,viewport,body,inline,invalid,sameScope,zIndex,sharedLease,released,crossScope,crossLease,priority,
      reverseLease,reverseRelease,independent,action,globalPriority,external,replaced,removed,destroyed,recreated,disposed,outside:{x:rect.left+rect.width/2,y:rect.top+rect.height/2}};
  })()`);
  for(const [key,value]of Object.entries(results))if(key!=='outside')assert.equal(value,true,'Drawer attachment: '+key);
  console.log('PASS Drawer attachment: resolution/fallback, nodes/draft/focus/bindings, four directions/percent sizes, border/scroll/resize/scale, viewport, scopes and shared Dialog position leases, styles/replacement/disposal');
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',...results.outside});
  await send('Input.dispatchMouseEvent',{type:'mousePressed',...results.outside,button:'left',buttons:1,clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',...results.outside,button:'left',buttons:0,clickCount:1});
  assert.equal(await evaluate('drawerAttachFixture.demo.original()'),1,'Outside the local target remains interactive');
  const key=async(name,modifiers=0)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:name,code:name,windowsVirtualKeyCode:name==='Tab'?9:27,modifiers});await send('Input.dispatchKeyEvent',{type:'keyUp',key:name,code:name,windowsVirtualKeyCode:name==='Tab'?9:27,modifiers});await evaluate('(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})()');};
  await evaluate(`drawerAttachFixture.ctx().querySelector('.t-drawer__confirm button').focus()`);await key('Tab');
  assert.ok(await evaluate(`document.activeElement===drawerAttachFixture.ctx().querySelector('[data-t-drawer-close]')`),'Moved trap wraps Tab');
  await key('Tab',8);assert.ok(await evaluate(`document.activeElement===drawerAttachFixture.ctx().querySelector('.t-drawer__confirm button')`),'Moved trap wraps Shift+Tab');
  await evaluate(`(async()=>{const {demo,apply}=drawerAttachFixture;demo.secondTarget.set('#drawer-attach-a');demo.second().show();await apply();document.querySelector('demo-drawer-attachment .drawer-attach-open button').focus();})()`);
  await key('Escape');assert.ok(await evaluate('drawerAttachFixture.demo.visible()&&drawerAttachFixture.demo.second().innerVisible()'),'Escape outside local contexts does not close them');
  await evaluate(`drawerAttachFixture.ctx().querySelector('.t-drawer__confirm button').focus()`);await key('Escape');
  assert.ok(await evaluate('!drawerAttachFixture.demo.visible()&&drawerAttachFixture.demo.second().innerVisible()'),'Escape closes the focused local drawer only');
  await evaluate(`drawerAttachFixture.demo.second().ctx().nativeElement.querySelector('[data-t-drawer-close]').focus()`);await key('Escape');
  assert.equal(await evaluate('drawerAttachFixture.demo.second().innerVisible()'),false,'Other local drawer closes independently');
  // A local Dialog and Drawer in different regions must route Escape by the actual context kind.
  await evaluate(`(async()=>{const {demo,apply}=drawerAttachFixture;demo.dialogTarget.set('#drawer-attach-a');demo.dialog().show();demo.visible.set(true);await apply();drawerAttachFixture.ctx().querySelector('.t-drawer__confirm button').focus();})()`);
  await key('Escape');assert.ok(await evaluate('!drawerAttachFixture.demo.visible()&&drawerAttachFixture.demo.dialog().innerVisible()'),'Cross-kind local Escape stays scoped');
  await evaluate(`(async()=>{
    const {demo,apply}=drawerAttachFixture;demo.dialog().hide();await apply();demo.dialog().show();await apply();
    const nested=document.createElement('div');nested.style.cssText='width:190px;height:220px';demo.dialog().ctx().nativeElement.querySelector('.t-dialog__body').append(nested);
    drawerAttachFixture.nested=nested;demo.target.set(nested);demo.visible.set(true);await apply();drawerAttachFixture.ctx().querySelector('input').focus();
  })()`);
  await evaluate(`drawerAttachFixture.ctx().querySelector('input').addEventListener('keydown',e=>e.preventDefault(),{once:true})`);
  await key('Escape');assert.ok(await evaluate('drawerAttachFixture.demo.visible()&&drawerAttachFixture.demo.dialog().innerVisible()'),'A child editor can prevent Escape before overlay handling');
  await key('Escape');assert.ok(await evaluate('!drawerAttachFixture.demo.visible()&&drawerAttachFixture.demo.dialog().innerVisible()'),'Nested local Drawer Escape must not be consumed by the containing Dialog');
  await evaluate(`(async()=>{const {demo,apply}=drawerAttachFixture;demo.dialog().hide();demo.target.set('#drawer-attach-b');demo.visible.set(true);await apply();drawerAttachFixture.nested.remove();await new Promise(r=>setTimeout(r,350));})()`);
  if(process.env.SHOT){const {writeFile}=await import('node:fs/promises');const shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('.local-cache/drawer-attachment.png',Buffer.from(shot.data,'base64'));}
  const mask=await evaluate(`(()=>{const r=drawerAttachFixture.ctx().getBoundingClientRect();return {x:r.left+4,y:r.top+r.height/2}})()`);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',...mask,button:'left',buttons:1,clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',...mask,button:'left',buttons:0,clickCount:1});
  await new Promise(r=>setTimeout(r,100));assert.equal(await evaluate('drawerAttachFixture.demo.visible()'),false,'Real local mask click closes accepted Drawer');
  assert.deepEqual(failures,[],'No browser exceptions');
  console.log('PASS Drawer attachment: native outside click, moved Tab/Shift+Tab, scoped/cross-kind Escape, local mask click');
} finally {
  socket.close();await fetch(endpoint+'/json/close/'+created.id);
}
