#!/usr/bin/env node
/** ImageViewer attachment regression.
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
  await send('Emulation.setDeviceMetricsOverride',{width:1365,height:900,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:base+'/image-viewer'});await send('Page.bringToFront');
  let ready=false;
  for(let i=0;i<100;i++){
    try{ready=await evaluate(`!!document.querySelector('demo-image-viewer-lifecycle')&&!!window.ng`);}catch{/* navigation */}
    if(ready)break;await new Promise(r=>setTimeout(r,100));
  }
  assert.ok(ready,'viewer demo loads');
  const checks=await evaluate(`(async()=>{
    const root=document.querySelector('demo-image-viewer-lifecycle'),demo=ng.getComponent(root),a=root.querySelector('#viewer-target-a'),b=root.querySelector('#viewer-target-b');
    root.scrollIntoView({behavior:'instant',block:'center'});
    const apply=async()=>{ng.applyChanges(demo);await new Promise(r=>setTimeout(r,20));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};
    const settle=async()=>{await apply();await new Promise(r=>setTimeout(r,250));await apply();};
    const viewer=()=>demo.viewer(),ctx=()=>viewer()?.interactionElement(),own=()=>ctx()?.closest('[data-t-image-viewer-attachment],[data-t-dialog-attachment]');
    const fit=()=>{const r=ctx().getBoundingClientRect();return Math.abs(r.x)<2&&Math.abs(r.y)<2&&Math.abs(r.width-document.documentElement.clientWidth)<2&&Math.abs(r.height-innerHeight)<2;};
    const trigger=root.querySelector('.viewer-template-trigger');const business=a.querySelector('input');
    business.value='business draft';business.dispatchEvent(new Event('input',{bubbles:true}));
    a.style.border='2px solid red';a.style.position='sticky';const originalStyle=a.style.cssText;
    demo.target.set(a);demo.visible.set(true);await settle();
    const out={};out.firstMount=own().parentElement===a&&fit()&&root.contains(trigger)&&!ctx().contains(trigger);
    let same=true,focus=true,state=true,transform=true,clean=true;
    for(const mode of ['modal','modeless']){
      demo.mode.set(mode);demo.target.set(a);await settle();
      const original=ctx(),input=ctx().querySelector('.viewer-editor input'),image=ctx().querySelector('.t-image-viewer__modal-image');
      input.value='viewer draft';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
      viewer().zoomIn();viewer().rotateImage();viewer().toggleMirror();await apply();const before=viewer().imageTransform(),proposals=demo.proposals();
      demo.target.set(()=>b);await settle();
      same&&=ctx()===original&&ctx().querySelector('input')===input&&input.value==='viewer draft'&&ctx().querySelector('.t-image-viewer__modal-image')===image;
      focus&&=document.activeElement===input;state&&=viewer().imageTransform()===before&&demo.proposals()===proposals&&viewer().isTop();
      clean&&=!a.querySelector('[data-t-image-viewer-attachment],[data-t-dialog-attachment]')&&own().parentElement===b;
      b.style.transform='translate(24px,12px) scale(.8)';viewer().update();await settle();transform&&=fit();
      b.scrollTop=20;b.dispatchEvent(new Event('scroll'));await apply();transform&&=fit();
      b.style.removeProperty('transform');viewer().update();await apply();
      demo.target.set('body');await settle();state&&=own().parentElement===document.body&&viewer().isTop()&&fit();
      const source=ctx().querySelector('.t-image-viewer__modal-image');source.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,button:0,clientX:10,clientY:10}));
      viewer().enableTransition();demo.target.set(a);await apply();clean&&=!viewer().dragCleanup&&!viewer().transitionCleanup;
      const foreign=document.implementation.createHTMLDocument().body;
      for(const target of [undefined,'[','#missing-viewer-target',()=>{throw Error('fixture')},document.createElement('div'),foreign,ctx(),source]){
        demo.target.set(target);await apply();state&&=!own()&&ctx()===original&&fit();
      }
      demo.target.set(a);await settle();
    }
    out.sameNodes=same;out.focusPreserved=focus;out.statePreserved=state;out.viewportCompensation=transform;out.cleanup=clean;
    out.business=a.querySelector('input')===business&&business.value==='business draft'&&a.style.cssText===originalStyle;
    demo.mode.set('modal');demo.target.set(b);await settle();const oldRoot=ctx();
    demo.visible.set(false);await apply();out.exitRetained=!!b.querySelector('[data-t-image-viewer-attachment]')&&oldRoot.hasAttribute('inert');
    demo.visible.set(true);await settle();out.quickReopen=ctx()===oldRoot&&!oldRoot.hasAttribute('inert');
    demo.visible.set(false);await settle();out.exitRemoved=!b.querySelector('[data-t-image-viewer-attachment]');
    const dynamic=document.createElement('div');dynamic.id='viewer-dynamic';root.append(dynamic);demo.target.set('#viewer-dynamic');demo.visible.set(true);await settle();
    const original=ctx(),input=ctx().querySelector('input');input.value='replacement draft';input.dispatchEvent(new Event('input',{bubbles:true}));
    const replacement=document.createElement('div');replacement.id=dynamic.id;dynamic.replaceWith(replacement);viewer().update();await settle();
    out.replace=ctx()===original&&ctx().querySelector('input')===input&&input.value==='replacement draft'&&own().parentElement===replacement&&!dynamic.querySelector('[data-t-image-viewer-attachment]');
    replacement.remove();viewer().update();await settle();out.removeFallback=!own()&&ctx()===original&&root.contains(ctx());
    const modeList=['modal','modeless','modal'];let modes=true;
    for(const mode of modeList){demo.mode.set(mode);demo.target.set(a);await settle();modes&&=viewer().isTop()&&own().parentElement===a&&fit()&&document.querySelectorAll('[data-t-image-viewer-attachment]').length===(mode==='modal'?1:0);}
    out.modeSwitch=modes;
    const baseDemoRoot=document.querySelector('demo-image-viewer-base'),baseDemo=ng.getComponent(baseDemoRoot),baseViewer=ng.getComponent(baseDemoRoot.querySelector('t-image-viewer'));
    // Closing this attached instance leaves another active viewer and its shared scroll lock intact.
    baseDemo.visible=true;ng.applyChanges(baseDemo);await apply();
    demo.visible.set(false);await settle();out.independent=baseViewer.innerVisible()&&baseViewer.isTop()&&document.documentElement.classList.contains('cdk-global-scrollblock');
    baseDemo.visible=false;ng.applyChanges(baseDemo);await settle();
    demo.mode.set('modeless');demo.target.set('#viewer-dynamic-modeless');
    const dynamicDialog=document.createElement('div');dynamicDialog.id='viewer-dynamic-modeless';root.append(dynamicDialog);demo.visible.set(true);await settle();
    const dialogRoot=ctx(),dialogInput=ctx().querySelector('input');dialogInput.value='dialog draft';dialogInput.dispatchEvent(new Event('input',{bubbles:true}));
    const dialogReplacement=document.createElement('div');dialogReplacement.id=dynamicDialog.id;dynamicDialog.replaceWith(dialogReplacement);viewer().update();await settle();
    out.modelessReplacement=ctx()===dialogRoot&&ctx().querySelector('input')===dialogInput&&dialogInput.value==='dialog draft'&&own().parentElement===dialogReplacement&&viewer().isTop();
    demo.target.set(a);await settle();dialogReplacement.remove();
    demo.visible.set(true);await settle();const old=viewer();demo.mounted.set(false);await settle();old.update();out.destroy=!a.querySelector('[data-t-image-viewer-attachment],[data-t-dialog-attachment]')&&a.contains(business)&&a.style.cssText===originalStyle;
    demo.mounted.set(true);demo.mode.set('modeless');demo.target.set(b);demo.visible.set(true);await settle();
    const modeless=ctx();demo.mounted.set(false);await settle();out.modelessDestroy=!modeless.isConnected&&!b.querySelector('[data-t-dialog-attachment]');
    demo.mounted.set(true);demo.mode.set('modal');demo.target.set(b);demo.visible.set(true);await settle();
    window.attachViewerFixture={demo,viewer,ctx,own,apply,settle,root,a,b};return out;
  })()`);
  for(const [name,passed] of Object.entries(checks)) assert.equal(passed,true,name);
  const key=async(key,code,keyCode,modifiers=0)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:keyCode,modifiers});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:keyCode,modifiers});await evaluate(`attachViewerFixture.apply()`);};
  for(const mode of ['modal','modeless']){
    await evaluate(`(async()=>{const f=attachViewerFixture;f.demo.mode.set('${mode}');f.demo.overlay.set(true);f.demo.target.set(f.a);await f.settle();f.demo.target.set(f.b);await f.settle();const all=[...f.ctx().querySelectorAll('input,button,[tabindex="0"]')].filter(e=>e.getClientRects().length&&!e.disabled);f.ends={first:all[0],last:all.at(-1)};f.ends.last.focus();})()`);
    await key('Tab','Tab',9);assert.ok(await evaluate(`document.activeElement===attachViewerFixture.ends.first`),mode+' migrated Tab wraps');
    await key('Tab','Tab',9,8);assert.ok(await evaluate(`document.activeElement===attachViewerFixture.ends.last`),mode+' migrated Shift+Tab wraps');
    await evaluate(`attachViewerFixture.ctx().focus()`);await key('ArrowRight','ArrowRight',39);
    assert.equal(await evaluate(`attachViewerFixture.viewer().innerIndex()`),mode==='modal'?1:2,mode+' keyboard after migration');
  }
  await evaluate(`(async()=>{const f=attachViewerFixture;f.demo.mode.set('modal');f.demo.target.set('body');await f.settle();})()`);
  const beforeClose=await evaluate(`attachViewerFixture.demo.closes()`);
  await key('Escape','Escape',27);
  assert.ok(await evaluate(`!attachViewerFixture.viewer().innerVisible() && attachViewerFixture.demo.closes()===${beforeClose}+1`),'native Escape closes migrated modal exactly once');
  await evaluate(`(async()=>{const f=attachViewerFixture;f.demo.visible.set(true);await f.settle();})()`);
  if(process.env.SHOT){const {writeFileSync}=await import('node:fs');const {data}=await send('Page.captureScreenshot',{format:'png'});writeFileSync('.local-cache/image-viewer-attachment.png',Buffer.from(data,'base64'));}
  assert.deepEqual(failures,[],'no runtime exceptions');console.log(JSON.stringify(checks,null,2));console.log('PASS ImageViewer attachment: native migrated focus and keyboard');
} finally {socket.close();await fetch(endpoint+'/json/close/'+created.id);}
