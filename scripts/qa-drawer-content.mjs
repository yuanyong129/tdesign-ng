#!/usr/bin/env node
/** Drawer 富内容、按钮白名单、投影优先级与模板生命周期回归。
 * 前置：文档开发服务与 headless-edge；PORT=4307 CDP_PORT=9477 node scripts/qa-drawer-content.mjs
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
    try { ready = await evaluate(`!!document.querySelector('demo-drawer-content') && !!window.ng`); } catch { /* navigation */ }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(ready, 'Drawer content demo loads');
  const result = await evaluate(`(async () => {
    const root=document.querySelector('demo-drawer-content'),demo=ng.getComponent(root);
    const apply=async()=>{ng.applyChanges(demo);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};
    const drawer=()=>demo.drawer(),ctx=()=>drawer()?.ctx()?.nativeElement;
    const click=async selector=>{ctx().querySelector(selector).click();await apply();};
    const initial=!ctx();demo.visible.set(true);await apply();
    const projected=ctx().querySelector('.drawer-projected-footer'),editor=ctx().querySelector('.drawer-rich-editor input');
    editor.value='rich draft';editor.dispatchEvent(new Event('input',{bubbles:true}));await apply();
    const projectionFirst=!!projected&&!ctx().querySelector('.t-drawer__confirm');
    demo.configure();await apply();
    const header=ctx().querySelector('.drawer-rich-header');
    const rich=!!header&&!!ctx().querySelector('.drawer-rich-close button')&&!!ctx().querySelector('.drawer-rich-confirm button')
      &&ctx().querySelector('[data-t-drawer-close]').getAttribute('role')===null&&!ctx().querySelector('[data-t-drawer-close]').hasAttribute('tabindex')
      &&ctx().getAttribute('aria-labelledby')===header.parentElement.id;
    const before=demo.count();await click('.drawer-rich-header button');const liveAction=demo.count()===before+1;
    demo.label.set('live label');await apply();const live=header.textContent.includes('live label')&&ctx().querySelector('.drawer-rich-close').textContent.includes('live label');
    demo.headerValue.set(false);await apply();const independentClose=!ctx().querySelector('.t-drawer__header-content')&&!!ctx().querySelector('.drawer-rich-close');
    demo.closeValue.set(false);await apply();const noHeader=!ctx().querySelector('.t-drawer__header');
    demo.headerValue.set('<b>escaped title</b>');demo.closeValue.set('<i>close text</i>');demo.footerValue.set('<em>footer</em>');await apply();
    const escaped=ctx().querySelector('.t-drawer__header-content').textContent.includes('<b>escaped title</b>')&&!ctx().querySelector('.t-drawer__header b')
      &&ctx().querySelector('[data-t-drawer-close]').textContent.includes('<i>close text</i>')&&!ctx().querySelector('[data-t-drawer-close] i')
      &&ctx().querySelector('.t-drawer__footer').textContent.includes('<em>footer</em>')&&!ctx().querySelector('.t-drawer__footer em');
    const override=projected.isConnected&&projected.closest('[style]').style.display==='none';
    demo.footerValue.set('');await apply();const emptyFooter=!ctx().querySelector('.t-drawer__footer');
    demo.footerValue.set(true);await apply();
    const restored=ctx().querySelector('.drawer-projected-footer')===projected;await click('.drawer-projected-footer button');const projectedAction=demo.projected()===1;
    demo.footerValue.set(demo.footer());await apply();const footerBefore=demo.count();await click('.drawer-rich-confirm button');const footerContext=demo.count()===footerBefore+1&&demo.visible();
    demo.showProjected.set(false);demo.footerValue.set(true);demo.closeValue.set(true);demo.headerValue.set(true);await apply();
    const events=[];const configured=Object.freeze({content:demo.buttonLabel(),theme:'success',variant:'outline',shape:'round',size:'small',block:true,ghost:true,
      loadingProps:Object.freeze({delay:0,text:'loading'}),onClick:({e})=>{events.push(e);demo.callbacks.update(n=>n+1);}});
    demo.confirmValue.set(configured);demo.cancelValue.set({content:'Later',variant:'text'});await apply();
    const button=ctx().querySelector('.t-drawer__confirm button');const c=ng.getComponent(ctx().querySelector('.t-drawer__confirm'));
    const visual=c.theme()==='success'&&c.variant()==='outline'&&c.shape()==='round'&&c.size()==='small'&&c.block()&&c.ghost()
      &&ctx().querySelector('.drawer-button-label').textContent==='live label'&&configured.content===demo.buttonLabel();
    demo.label.set('button label updated');await apply();const buttonLive=ctx().querySelector('.drawer-button-label').textContent==='button label updated';
    const callbackStart=demo.callbacks(),confirmStart=demo.count();await click('.t-drawer__confirm button');
    const callbackOwns=demo.callbacks()===callbackStart+1&&demo.count()===confirmStart&&demo.visible()&&events.length===1&&events[0] instanceof MouseEvent;
    demo.confirmValue.set({disabled:true,onClick:configured.onClick});await apply();drawer().handleConfirm(new MouseEvent('click'));await apply();
    const disabled=ctx().querySelector('.t-drawer__confirm button').disabled&&demo.callbacks()===callbackStart+1;
    demo.confirmValue.set({loading:true,loadingProps:{delay:0,text:'busy'},onClick:configured.onClick});await apply();drawer().handleConfirm(new MouseEvent('click'));await apply();
    const loading=ng.getComponent(ctx().querySelector('.t-drawer__confirm')).loading()&&!!ctx().querySelector('.t-drawer__confirm .t-loading')&&demo.callbacks()===callbackStart+1;
    demo.confirmValue.set(null);demo.cancelValue.set(null);await apply();drawer().handleConfirm(new MouseEvent('click'));drawer().handleCancel(new MouseEvent('click'));await apply();
    const hidden=!ctx().querySelector('.t-drawer__footer t-button')&&demo.visible()&&demo.count()===confirmStart;
    demo.confirmValue.set(undefined);demo.cancelValue.set(undefined);await apply();
    const defaultConfirm=ctx().querySelector('.t-drawer__confirm button'),defaultCancel=ctx().querySelector('.t-drawer__cancel button');
    const defaults=defaultConfirm.textContent.trim()==='确定'&&defaultCancel.textContent.trim()==='取消'
      &&ng.getComponent(ctx().querySelector('.t-drawer__confirm')).theme()==='primary'&&ng.getComponent(ctx().querySelector('.t-drawer__cancel')).theme()==='default';
    const gap=defaultConfirm.getBoundingClientRect().left-defaultCancel.getBoundingClientRect().right;
    const spacing=Math.abs(gap-parseFloat(getComputedStyle(defaultConfirm).getPropertyValue('--td-comp-margin-s')))<2;
    const defaultStart=demo.count();await click('.t-drawer__confirm button');const defaultAction=demo.count()===defaultStart+1&&demo.visible();
    demo.confirmValue.set('');demo.cancelValue.set('');await apply();const emptyLabel=ctx().querySelector('.t-drawer__confirm button').textContent.trim()==='';
    demo.cancelValue.set({content:'callback cancel',onClick:configured.onClick});await apply();const cancelStart=demo.cancels(),closeStart=demo.closes();await click('.t-drawer__cancel button');
    const cancelOwns=demo.cancels()===cancelStart&&demo.closes()===closeStart&&demo.visible();
    demo.cancelValue.set({loading:true});await apply();drawer().handleCancel(new MouseEvent('click'));await apply();const cancelLoading=demo.cancels()===cancelStart&&demo.visible();
    demo.cancelValue.set({disabled:true});await apply();drawer().handleCancel(new MouseEvent('click'));await apply();const cancelDisabled=demo.cancels()===cancelStart&&demo.visible();
    demo.cancelValue.set('Default cancel');await apply();await click('.t-drawer__cancel button');
    const cancelDefault=demo.cancels()===cancelStart+1&&demo.closes()===closeStart+1&&!demo.visible();
    demo.visible.set(true);demo.replacements();await apply();
    const replaced=!!ctx().querySelector('.drawer-replacement-confirm button')&&!!ctx().querySelector('.drawer-replacement-cancel button')&&!ctx().querySelector('.t-drawer__confirm');
    const replacementCount=demo.count();await click('.drawer-replacement-confirm button');const replacementAction=demo.count()===replacementCount+1;
    demo.templateDisabled.set(true);await apply();const disabledTemplate=ctx().querySelector('.drawer-replacement-confirm button').disabled;demo.templateDisabled.set(false);
    demo.footerValue.set(demo.footer());demo.confirmValue.set({disabled:true});await apply();const templateCount=demo.count();await click('.drawer-rich-confirm button');
    const contextGuard=demo.count()===templateCount;
    demo.confirmValue.set({loading:true});await apply();await click('.drawer-rich-confirm button');const contextLoadingGuard=demo.count()===templateCount;
    demo.confirmValue.set(null);await apply();await click('.drawer-rich-confirm button');const contextNullGuard=demo.count()===templateCount;
    demo.cancelValue.set({disabled:true});await apply();const templateCancel=demo.cancels();await click('.drawer-rich-cancel button');const cancelContextGuard=demo.cancels()===templateCancel&&demo.visible();
    demo.confirmValue.set('Confirm');demo.cancelValue.set('Cancel');demo.headerValue.set(demo.header());demo.closeValue.set(demo.close());await apply();
    const preservedEditor=ctx().querySelector('.drawer-rich-editor input');preservedEditor.value='retain after close';preservedEditor.dispatchEvent(new Event('input',{bubbles:true}));await apply();
    demo.visible.set(false);await apply();demo.visible.set(true);await apply();
    const retained=ctx().querySelector('.drawer-rich-editor input')===preservedEditor&&preservedEditor.value==='retain after close';
    demo.destroy.set(true);demo.visible.set(false);await apply();const destroyed=!ctx()&&!preservedEditor.isConnected;
    demo.visible.set(true);await apply();const recreated=!!ctx().querySelector('.drawer-rich-header')&&ctx().querySelector('.drawer-rich-editor input')!==preservedEditor;
    for(const placement of ['left','right','top','bottom']){demo.placement.set(placement);await apply();if(!ctx().querySelector('.drawer-rich-header,.drawer-rich-close,.drawer-rich-confirm'))throw Error('Template placement '+placement);}
    const instance=drawer(),old=ctx();demo.mounted.set(false);await apply();instance.show();instance.hide();
    const disposed=!old.isConnected&&!document.documentElement.classList.contains('cdk-global-scrollblock');
    demo.visible.set(false);demo.mounted.set(true);demo.destroy.set(false);demo.placement.set('right');demo.headerValue.set(demo.header());demo.closeValue.set(demo.close());demo.footerValue.set(demo.footer());demo.visible.set(true);await apply();
    window.drawerContentFixture={demo,ctx,apply,events};
    return {initial,projectionFirst,rich,liveAction,live,independentClose,noHeader,escaped,override,emptyFooter,restored,projectedAction,footerContext,
      visual,buttonLive,callbackOwns,disabled,loading,hidden,defaults,spacing,defaultAction,emptyLabel,cancelOwns,cancelLoading,cancelDisabled,cancelDefault,
      replaced,replacementAction,disabledTemplate,contextGuard,contextLoadingGuard,contextNullGuard,cancelContextGuard,retained,destroyed,recreated,disposed};
  })()`);
  for(const [key,value] of Object.entries(result))assert.equal(value,true,'Drawer content: '+key);
  console.log('PASS Drawer content: text/boolean/template priority, projection identity, live bindings, escaping, button whitelist/callback ownership/guards, templates/context, spacing and lifecycle cleanup');
  const key=async name=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:name,code:name,windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:name,code:name,windowsVirtualKeyCode:13});};
  await evaluate(`(async()=>{const {demo,ctx,apply}=drawerContentFixture;demo.footerValue.set(true);demo.confirmValue.set({content:'keyboard',onClick:({e})=>{drawerContentFixture.events.push(e);demo.callbacks.update(n=>n+1)}});await apply();ctx().querySelector('.t-drawer__confirm button').focus();})()`);
  const callbacks=await evaluate('drawerContentFixture.demo.callbacks()');await key('Enter');
  assert.equal(await evaluate('drawerContentFixture.demo.callbacks()'),callbacks+1,'Native Enter invokes configured callback once');
  const closes=await evaluate('drawerContentFixture.demo.closes()');
  await evaluate(`drawerContentFixture.ctx().querySelector('.drawer-rich-close button').focus()`);await key('Enter');
  await new Promise(resolve=>setTimeout(resolve,100));
  assert.equal(await evaluate('drawerContentFixture.demo.closes()'),closes+1,'Native Enter activates custom close exactly once');
  await evaluate(`(async()=>{const {demo,apply}=drawerContentFixture;demo.visible.set(true);await apply();await new Promise(r=>setTimeout(r,350));})()`);
  if(process.env.SHOT){const {writeFile}=await import('node:fs/promises');const shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('.local-cache/drawer-content.png',Buffer.from(shot.data,'base64'));}
  await evaluate(`(async()=>{const {demo,ctx,apply}=drawerContentFixture;demo.accept.set(false);const before=demo.closes();ctx().querySelector('.drawer-body-close button').click();await apply();if(demo.closes()!==before+1||!demo.visible())throw Error('Body close context');demo.accept.set(true);demo.visible.set(false);await apply();})()`);
  assert.deepEqual(failures,[],'No browser exceptions');
  console.log('PASS Drawer content: native Enter callback/custom-close once and body context/controlled rejection');
} finally {
  socket.close();await fetch(endpoint+'/json/close/'+created.id);
}
