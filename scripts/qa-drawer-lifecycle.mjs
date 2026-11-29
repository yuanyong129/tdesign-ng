#!/usr/bin/env node
/** Drawer 显隐、正文生命周期与 Dialog 共享层级回归。
 * 前置：文档开发服务与 headless-edge；PORT=4307 CDP_PORT=9477 node scripts/qa-drawer-lifecycle.mjs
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
  for (let i = 0; i < 100; i++) {
    try { ready = await evaluate(`!!document.querySelector('demo-drawer-lifecycle') && !!window.ng`); } catch { /* navigation */ }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(ready, 'Drawer lifecycle demo loads');
  const result = await evaluate(`(async () => {
    const root=document.querySelector('demo-drawer-lifecycle'), demo=ng.getComponent(root);
    const apply=async()=>{ng.applyChanges(demo);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};
    const drawer=()=>demo.controlled(),ctx=()=>drawer()?.ctx()?.nativeElement;
    const locked=()=>document.documentElement.classList.contains('cdk-global-scrollblock');
    const click=async selector=>{ctx().querySelector(selector).click();await apply();};
    const esc=async options=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true,...options}));await apply();};
    const trigger=root.querySelector('.drawer-open button');trigger.focus({preventScroll:true});
    const initial=!ctx()&&!locked()&&demo.proposals()===0;
    demo.content.set(demo.body());demo.visible.set(true);await apply();
    const element=ctx(), input=element.querySelector('.drawer-draft input');
    const opened=demo.events.join(',')==='beforeOpen'&&demo.proposals()===0&&locked()&&document.activeElement===element
      &&element.getAttribute('role')==='dialog'&&document.getElementById(element.getAttribute('aria-labelledby'))?.textContent==='显隐与生命周期';
    input.value='persisted draft';input.dispatchEvent(new Event('input',{bubbles:true}));await apply();
    demo.accept.set(false);await apply();
    const before=demo.events.length;await click('.t-drawer__footer t-button:first-child button');
    const rejected=demo.visible()&&drawer().innerVisible()&&ctx()===element&&demo.events.slice(before).join(',')==='cancel,close:cancel,proposal:false'
      &&locked()&&input.value==='persisted draft';
    const proposalCount=demo.proposals();drawer().hide();await apply();
    const methodsReject=drawer().innerVisible()&&demo.proposals()===proposalCount+1;
    const same=demo.proposals();drawer().show();await apply();const sameValue=demo.proposals()===same;
    demo.accept.set(true);await apply();const syncCount=demo.proposals();demo.visible.set(false);await apply();
    const closed=!locked()&&ctx()===element&&ctx().style.display==='none'&&demo.proposals()===syncCount&&demo.events.at(-1)==='beforeClose'&&document.activeElement===trigger;
    demo.visible.set(true);await apply();
    const retained=ctx()===element&&ctx().querySelector('input')===input&&input.value==='persisted draft';
    const confirmation=demo.confirms();await click('.t-drawer__footer t-button:last-child button');
    const confirm=demo.confirms()===confirmation+1&&demo.visible();
    demo.label.set('live text');await apply();const live=ctx().querySelector('.drawer-live-label').textContent==='live text';
    demo.content.set('<b>escaped</b>');await apply();
    const escaped=ctx().querySelector('.t-drawer__body').textContent.includes('<b>escaped</b>')&&!ctx().querySelector('.t-drawer__body b');
    demo.content.set('');await apply();
    const empty=ctx().querySelector('.drawer-projection').parentElement.style.display==='none'&&!ctx().querySelector('.drawer-draft');
    demo.content.set(undefined);await apply();const projection=ctx().querySelector('.drawer-projection').parentElement.style.display==='contents';
    const projected=ctx().querySelector('.drawer-projected-input input');
    projected.value='projection kept';projected.dispatchEvent(new Event('input',{bubbles:true}));await apply();
    demo.content.set(demo.body());demo.destroy.set(true);await apply();
    const discarded=ctx().querySelector('.drawer-draft input');demo.visible.set(false);await apply();
    const destroy=!ctx()&&!discarded.isConnected;
    demo.visible.set(true);await apply();
    const recreated=ctx()!==element&&ctx().querySelector('.drawer-draft input')!==discarded&&ctx().querySelector('.drawer-projected-input input')===projected;
    demo.content.set(undefined);await apply();
    const projectedState=ctx().querySelector('.drawer-projected-input input')===projected&&projected.value==='projection kept';
    demo.content.set(demo.body());demo.header.set(false);await apply();
    const independentClose=!!ctx().querySelector('.t-drawer__close-btn')&&!ctx().querySelector('.t-drawer__header-content')&&ctx().getAttribute('aria-label')==='抽屉';
    demo.closeButton.set(false);await apply();const noHeader=!ctx().querySelector('.t-drawer__header');
    demo.closeButton.set(true);demo.header.set('Restored title');demo.destroy.set(false);await apply();
    demo.escape.set(false);await apply();const escapeEvents=demo.events.length;await esc();
    const disabledEscape=demo.events.length===escapeEvents&&demo.visible();
    demo.escape.set(true);await apply();await esc({isComposing:true});await esc({repeat:true});
    const keyGuards=demo.visible()&&demo.events.length===escapeEvents;
    const prevented=new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true});prevented.preventDefault();document.dispatchEvent(prevented);await apply();
    const handled=demo.visible();
    demo.mask.set(false);await apply();const maskBefore=demo.events.length;await click('.t-drawer__mask');
    const maskRejected=demo.visible()&&demo.events.slice(maskBefore).join(',')==='overlay';
    demo.overlay.set(false);await apply();const noMask=!ctx().querySelector('.t-drawer__mask');demo.overlay.set(true);demo.mask.set(true);await apply();
    const maskStart=demo.events.length;await click('.t-drawer__mask');
    const maskClose=!demo.visible()&&demo.events.slice(maskStart).join(',')==='overlay,close:overlay,proposal:false,beforeClose';
    const defaults=demo.defaults();const defaultInitial=!defaults.innerVisible();defaults.show();await apply();const defaultOpen=defaults.innerVisible();
    defaults.show();await apply();const defaultOnce=demo.defaultProposals()===1;defaults.toggle();await apply();
    const defaultClose=!defaults.innerVisible()&&demo.defaultProposals()===2;
    demo.visible.set(true);await apply();
    demo.prevent.set(false);await apply();const unlocked=!locked();demo.prevent.set(true);await apply();const relocked=locked();
    const outerInput=ctx().querySelector('.drawer-draft input');outerInput.focus();demo.nested().show();await apply();
    const nestedTop=!drawer().isTop()&&demo.nested().isTop()&&!drawer().trapFocus()&&demo.nested().trapFocus()&&locked();
    await esc();const oneEscape=demo.visible()&&!demo.nested().innerVisible()&&locked()&&document.activeElement===outerInput;
    demo.nested().show();await apply();demo.zIndex.set(1900);await apply();
    const zIndex=drawer().isTop()&&!demo.nested().isTop();demo.zIndex.set(1500);await apply();
    demo.visible.set(false);await apply();const lowerClose=demo.nested().innerVisible()&&locked()&&demo.nested().ctx().nativeElement.contains(document.activeElement);
    demo.nested().hide();await apply();const released=!locked();
    demo.visible.set(true);await apply();outerInput.focus();demo.dialog().show();await apply();
    const crossTop=demo.dialog().isTop()&&!drawer().isTop()&&!drawer().trapFocus()&&demo.dialog().trapFocus()&&locked();
    await esc();const crossClose=demo.visible()&&!demo.dialog().innerVisible()&&locked()&&document.activeElement===outerInput;
    demo.dialog().show();await apply();demo.visible.set(false);await apply();const crossLock=locked()&&demo.dialog().innerVisible();
    demo.dialog().hide();await apply();const crossRelease=!locked();
    document.documentElement.classList.add('cdk-global-scrollblock');demo.visible.set(true);await apply();demo.visible.set(false);await apply();
    const externalLock=locked();document.documentElement.classList.remove('cdk-global-scrollblock');
    demo.visible.set(true);await apply();const outside=root.querySelector('.drawer-open button');outside.focus();demo.visible.set(false);await apply();
    const focusOwner=document.activeElement===outside;
    demo.visible.set(true);await apply();demo.closeInCancel.set(true);const cancelStart=demo.events.length;await click('.t-drawer__footer t-button:first-child button');
    const cancelReentrant=!demo.visible()&&demo.events.slice(cancelStart).includes('close:cancel');demo.closeInCancel.set(false);
    const countBefore=demo.events.length;demo.visible.set(true);demo.visible.set(false);await apply();
    const fast=demo.events.length===countBefore&&!locked();
    const openReturn=drawer().beforeOpen.subscribe(()=>false);
    const closeReturn=drawer().beforeClose.subscribe(()=>Promise.resolve(false));
    demo.visible.set(true);await apply();const hooksNotify=drawer().innerVisible();
    demo.visible.set(false);await apply();const hooksNotGuards=hooksNotify&&!drawer().innerVisible();openReturn.unsubscribe();closeReturn.unsubscribe();
    demo.visible.set(true);await apply();const hiddenConfirm=demo.confirms();demo.confirmButton.set(null);demo.cancelButton.set(null);await apply();
    drawer().handleConfirm(new MouseEvent('click'));drawer().handleCancel(new MouseEvent('click'));await apply();
    const hiddenActions=demo.confirms()===hiddenConfirm&&demo.visible()&&!ctx().querySelector('.t-drawer__footer t-button');
    demo.confirmButton.set('确定');demo.cancelButton.set('取消');demo.visible.set(false);await apply();
    demo.content.set(demo.body());demo.lazy.set(false);await apply();const eager=!!ctx()&&!!ctx().querySelector('.drawer-draft');
    for(const placement of ['left','right','top','bottom']){demo.placement.set(placement);demo.visible.set(true);await apply();
      const wrapper=ctx().querySelector('.t-drawer__content-wrapper');if(!ctx().classList.contains('t-drawer--'+placement)||!wrapper.style[placement==='left'||placement==='right'?'width':'height'])throw Error('Placement '+placement);
      demo.visible.set(false);await apply();}
    demo.visible.set(true);await apply();const old=drawer(),oldCtx=ctx();demo.mounted.set(false);await apply();const afterDispose=demo.events.length;
    old.show();old.hide();old.toggle();await apply();
    const disposed=!oldCtx.isConnected&&!locked()&&demo.events.length===afterDispose;
    demo.visible.set(false);demo.mounted.set(true);demo.destroy.set(false);demo.header.set('键盘关闭');await apply();
    trigger.focus();demo.visible.set(true);await apply();await new Promise(r=>setTimeout(r,350));
    window.drawerFixture={root,demo,ctx,apply};
    return {initial,opened,rejected,methodsReject,sameValue,closed,retained,confirm,live,escaped,empty,projection,destroy,recreated,projectedState,
      independentClose,noHeader,disabledEscape,keyGuards,handled,maskRejected,noMask,maskClose,defaultInitial,defaultOpen,defaultOnce,defaultClose,
      unlocked,relocked,nestedTop,oneEscape,zIndex,lowerClose,released,crossTop,crossClose,crossLock,crossRelease,externalLock,focusOwner,cancelReentrant,fast,hooksNotGuards,hiddenActions,eager,disposed};
  })()`);
  for(const [key,value] of Object.entries(result))assert.equal(value,true,'Drawer lifecycle: '+key);
  console.log('PASS Drawer: controlled/default/program state, event ordering/guards, template/projection/drafts/lazy/destroy, modes/placement, shared Drawer/Dialog stack/scroll/focus and cleanup');
  await evaluate(`drawerFixture.ctx().querySelector('.t-drawer__footer t-button:last-child button').focus()`);
  const key=async(name,modifiers=0)=>{const code=name==='Tab'?9:13;await send('Input.dispatchKeyEvent',{type:'keyDown',key:name,code:name,windowsVirtualKeyCode:code,modifiers,...(name==='Enter'?{text:'\r',unmodifiedText:'\r'}:{})});await send('Input.dispatchKeyEvent',{type:'keyUp',key:name,code:name,windowsVirtualKeyCode:code,modifiers});};
  await key('Tab');assert.ok(await evaluate(`document.activeElement===drawerFixture.ctx().querySelector('.t-drawer__close-btn')`),'Native Tab loops to close control');
  await key('Tab',8);assert.ok(await evaluate(`document.activeElement===drawerFixture.ctx().querySelector('.t-drawer__footer t-button:last-child button')`),'Native Shift+Tab loops to final action');
  if(process.env.SHOT){const {writeFile}=await import('node:fs/promises');const shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('.local-cache/drawer-lifecycle.png',Buffer.from(shot.data,'base64'));}
  await key('Tab');const start=await evaluate('drawerFixture.demo.events.length');await key('Enter');
  await new Promise(resolve=>setTimeout(resolve,100));
  assert.equal(await evaluate('drawerFixture.demo.visible()'),false,'Native Enter closes the drawer');
  assert.deepEqual(await evaluate(`drawerFixture.demo.events.slice(${start})`),['button','close:close-btn','proposal:false','beforeClose'],'Native activation occurs once with source ordering');
  assert.deepEqual(failures,[],'No browser exceptions');
  console.log('PASS Drawer: native Tab/Shift+Tab trap and keyboard close activated once');
} finally {
  socket.close(); await fetch(endpoint+'/json/close/'+created.id);
}
