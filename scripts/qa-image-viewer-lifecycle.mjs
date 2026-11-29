#!/usr/bin/env node
/** ImageViewer lifecycle regression.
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
  await send('Page.navigate', { url: base + '/image-viewer' }); await send('Page.bringToFront');
  let ready = false;
  for (let i=0; i<100; i++) {
    try { ready=await evaluate(`!!document.querySelector('demo-image-viewer-lifecycle') && !!window.ng`); } catch { /* navigation */ }
    if (ready) break;
    await new Promise(r=>setTimeout(r,100));
  }
  assert.ok(ready,'lifecycle demo loads');
  const results=await evaluate(`(async()=>{
    const root=document.querySelector('demo-image-viewer-lifecycle'),demo=ng.getComponent(root),images=demo.images().slice();
    root.scrollIntoView({behavior:'instant',block:'center'});
    const apply=async()=>{ng.applyChanges(demo);await new Promise(r=>setTimeout(r,10));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};
    const viewer=()=>demo.viewer(),ctx=()=>viewer()?.interactionElement(),modal=()=>viewer()?.overlayRoot()?.nativeElement;
    const key=async(key,target=ctx(),extra={})=>{const event=new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key,code:key,...extra});target.dispatchEvent(event);await apply();return event;};
    const lock=()=>document.documentElement.classList.contains('cdk-global-scrollblock');
    const button=root.querySelector('.viewer-open button');button.focus();
    const checks={};
    checks.closed=!viewer().innerVisible()&&!modal()&&!lock();
    demo.visible.set(true);await apply();
    checks.programSync=demo.proposals()===0&&viewer().innerVisible()&&lock();
    checks.modalSemantics=modal().getAttribute('role')==='dialog'&&modal().getAttribute('aria-modal')==='true'&&document.activeElement===modal();
    demo.acceptVisible.set(false);await apply();const count=demo.proposals();
    modal().querySelector('.t-image-viewer__modal-close-bt').click();await apply();
    checks.rejectClose=viewer().innerVisible()&&demo.proposals()===count+1&&demo.closes()===1&&!modal().hasAttribute('inert');
    modal().querySelector('.t-image-viewer__modal-close-bt').click();await apply();checks.rejectClose&&=demo.proposals()===count+2&&demo.closes()===2;
    viewer().zoomIn();viewer().rotateImage();await apply();const transform=viewer().imageTransform(),changed=demo.changes();
    demo.acceptIndex.set(false);await apply();modal().querySelector('.t-image-viewer__modal-next-bt').click();await apply();
    checks.rejectIndex=viewer().innerIndex()===0&&demo.changes()===changed+1&&viewer().imageTransform()===transform;
    demo.index.set(1);await apply();checks.programIndex=viewer().innerIndex()===1&&demo.changes()===changed+1&&viewer().scale()===1&&viewer().rotate()===0;
    demo.acceptIndex.set(true);demo.index.set(2);await apply();const boundary=demo.changes();await key('ArrowRight');
    checks.boundary=demo.changes()===boundary&&viewer().innerIndex()===2;
    demo.index.set(-3);await apply();checks.normalize=viewer().innerIndex()===0;demo.index.set(NaN);await apply();checks.normalize&&=viewer().innerIndex()===0;
    demo.index.set(1.9);await apply();checks.normalize&&=viewer().innerIndex()===1;demo.index.set(99);await apply();checks.normalize&&=viewer().innerIndex()===2;
    demo.images.set([]);await apply();const emptyCount=demo.changes();viewer().nextImage();viewer().prevImage();await apply();
    checks.empty=viewer().indexLabel()==='0/0'&&viewer().innerIndex()===0&&demo.changes()===emptyCount;
    demo.images.set(images);demo.index.set(0);await apply();viewer().zoomIn();await apply();
    const replacement=images.slice();replacement[0]=images[1];demo.images.set(replacement);await apply();checks.sourceReset=viewer().scale()===1;
    demo.images.set(images);await apply();
    viewer().toggleExpand();await apply();checks.collapsedThumbnails=[...modal().querySelectorAll('.t-image-viewer__header-box')].every(e=>e.tabIndex===-1);
    viewer().toggleExpand();await apply();
    const input=ctx().querySelector('.viewer-editor input');input.focus();const editorIndex=viewer().innerIndex(),editorScale=viewer().scale();
    const editorEvent=await key('ArrowRight',input);await key('ArrowUp',input);checks.editorKeys=viewer().innerIndex()===editorIndex&&viewer().scale()===editorScale&&!editorEvent.defaultPrevented;
    input.addEventListener('keydown',e=>e.preventDefault(),{once:true});const beforeClose=demo.closes();await key('Escape',input);checks.preventedEscape=demo.closes()===beforeClose;
    await key('ArrowRight',ctx(),{isComposing:true});await key('ArrowRight',ctx(),{repeat:true});checks.imeRepeat=viewer().innerIndex()===editorIndex;
    await key('ArrowRight',ctx(),{ctrlKey:true});checks.modifiedShortcut=viewer().innerIndex()===editorIndex;
    const arrow=await key('ArrowRight');checks.arrow=viewer().innerIndex()===1&&arrow.defaultPrevented;
    const beforeScale=viewer().scale();await key('ArrowUp');checks.zoom=viewer().scale()>beforeScale;
    const touch=(target,distance,type)=>{
      const points=[new Touch({identifier:1,target,pageX:0,pageY:0}),new Touch({identifier:2,target,pageX:distance,pageY:0})];
      const event=new TouchEvent(type,{bubbles:true,cancelable:true,touches:points});target.dispatchEvent(event);return event;
    };
    const outside=root.querySelector('.viewer-outside-input input'),scale=viewer().scale();
    const outsideTouch=touch(outside,20,'touchstart');touch(outside,40,'touchmove');await apply();
    checks.touchScope=viewer().scale()===scale&&!outsideTouch.defaultPrevented;
    const image=modal().querySelector('.t-image-viewer__modal-image');touch(image,20,'touchstart');touch(image,40,'touchmove');await apply();
    checks.pinch=viewer().scale()>scale;image.dispatchEvent(new TouchEvent('touchcancel',{bubbles:true}));checks.touchCancel=viewer().pinchDistance===0;
    demo.dialog().show();await apply();const lowerIndex=viewer().innerIndex(),lowerScale=viewer().scale();
    viewer().nextImage();viewer().zoomIn();viewer().toggleMirror();touch(image,20,'touchstart');touch(image,40,'touchmove');await key('ArrowRight',demo.dialog().ctx().nativeElement);
    checks.backgroundProtected=viewer().innerIndex()===lowerIndex&&viewer().scale()===lowerScale&&viewer().mirror()===1&&!viewer().isTop();
    checks.sharedLock=lock();await key('Escape',demo.dialog().ctx().nativeElement);checks.singleEscape=viewer().innerVisible()&&!demo.dialog().innerVisible()&&lock();
    demo.drawer().show();await apply();await key('Escape',demo.drawer().ctx().nativeElement);checks.drawerLayer=viewer().innerVisible()&&!demo.drawer().innerVisible()&&lock();
    demo.zIndex.set(5000);demo.dialog().show();await apply();checks.dynamicZ=viewer().isTop();demo.dialog().hide();demo.zIndex.set(3000);await apply();
    const baseRoot=document.querySelector('demo-image-viewer-base'),baseDemo=ng.getComponent(baseRoot),baseViewer=ng.getComponent(baseRoot.querySelector('t-image-viewer'));
    baseDemo.visible=true;ng.applyChanges(baseDemo);await apply();const ownIndex=viewer().innerIndex();
    await key('ArrowRight',baseViewer.overlayRoot().nativeElement);checks.multipleViewers=baseViewer.innerIndex()===1&&viewer().innerIndex()===ownIndex&&!viewer().isTop();
    await key('Escape',baseViewer.overlayRoot().nativeElement);checks.multipleViewers&&=!baseViewer.innerVisible()&&viewer().innerVisible();
    baseDemo.index=0;ng.applyChanges(baseDemo);await apply();
    const start=()=>modal().querySelector('.t-image-viewer__modal-image').dispatchEvent(new MouseEvent('mousedown',{bubbles:true,button:0,clientX:10,clientY:10}));
    start();window.dispatchEvent(new Event('blur'));checks.blurCleanup=!viewer().dragCleanup;
    start();document.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,buttons:0,clientX:20,clientY:20}));checks.lostButtonCleanup=!viewer().dragCleanup;
    // Active mouse gestures and transition listeners stop on an actual close; exit DOM is inert.
    viewer().resetAll();await apply();
    const dragImage=modal().querySelector('.t-image-viewer__modal-image');
    dragImage.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,button:0,clientX:10,clientY:10}));
    document.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,buttons:1,clientX:30,clientY:40}));await apply();checks.dragStarted=viewer().translate().x===20;
    viewer().enableTransition();const box=viewer().modalBox().nativeElement;
    demo.acceptVisible.set(true);button.focus();modal().focus();viewer().hide();await apply();const closedTranslation=viewer().translate();
    document.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,buttons:1,clientX:100,clientY:100}));await apply();
    checks.closeCleanup=!viewer().dragCleanup&&!viewer().transitionCleanup&&!box.classList.contains('t-image-viewer__modal-box--transitioning')&&viewer().translate().x===closedTranslation.x;
    checks.exitInert=!!modal()&&modal().hasAttribute('inert')&&modal().getAttribute('aria-hidden')==='true'&&!lock();
    checks.restoreFocus=document.activeElement===button;
    await new Promise(r=>setTimeout(r,230));await apply();checks.exitRemoved=!modal();
    // Default values initialize only once; unbound methods still emit proposals and own their state.
    demo.mounted.set(false);await apply();demo.visible.set(undefined);demo.index.set(undefined);demo.defaultVisible.set(true);demo.defaultIndex.set(1);
    demo.acceptVisible.set(false);demo.acceptIndex.set(false);demo.mounted.set(true);await apply();
    checks.defaults=viewer().innerVisible()&&viewer().innerIndex()===1;
    demo.defaultVisible.set(false);demo.defaultIndex.set(2);await apply();checks.defaults&&=viewer().innerVisible()&&viewer().innerIndex()===1;
    viewer().hide();await apply();checks.uncontrolled=!viewer().innerVisible();viewer().open(2);await apply();checks.uncontrolled&&=viewer().innerVisible()&&viewer().innerIndex()===2;
    demo.mode.set('modeless');demo.closeButton.set(false);demo.escape.set(false);demo.overlayClose.set(true);await apply();
    checks.modelessFlags=!modal()&&!ctx().querySelector('[data-t-dialog-close]')&&!ctx().querySelector('.t-dialog__mask')&&!lock()&&viewer().isTop();
    const closings=demo.closes();await key('Escape');checks.modelessFlags&&=demo.closes()===closings&&viewer().innerVisible();
    const outsideButton=root.querySelector('.viewer-open button');const outsideArrow=await key('ArrowLeft',outsideButton);
    checks.modelessOutside=viewer().innerIndex()===2&&!outsideArrow.defaultPrevented;
    const modelessEditor=ctx().querySelector('.viewer-editor input');checks.modelessTitle=!!modelessEditor;
    await key('ArrowLeft',modelessEditor);checks.modelessEditor=viewer().innerIndex()===2;
    outsideButton.focus();demo.overlay.set(true);await apply();checks.explicitModelessMask=!!ctx().querySelector('.t-dialog__mask')&&lock()&&ctx().contains(document.activeElement);
    ctx().querySelector('.t-dialog__mask').click();await apply();checks.modelessClose=!viewer().innerVisible()&&demo.closes()===closings+1;
    demo.overlay.set(undefined);demo.closeButton.set(true);demo.escape.set(true);viewer().open();await apply();
    const proposalCount=demo.proposals();ctx().querySelector('[data-t-dialog-close]').click();await apply();checks.modelessSingleProposal=demo.proposals()===proposalCount+1&&!viewer().innerVisible();
    demo.mode.set('modal');demo.visible.set(true);demo.index.set(0);demo.acceptVisible.set(true);demo.acceptIndex.set(true);await apply();
    demo.dialog().show();await apply();const external=demo.dialog().ctx().nativeElement;external.focus();demo.visible.set(false);await apply();
    checks.backgroundFocus=document.activeElement===external&&lock();demo.dialog().hide();await apply();checks.releaseLast=!lock();
    document.documentElement.classList.add('cdk-global-scrollblock');demo.visible.set(true);await apply();demo.visible.set(false);await apply();
    checks.externalLock=lock();document.documentElement.classList.remove('cdk-global-scrollblock');
    demo.visible.set(true);await apply();const oldViewer=viewer(),oldRoot=modal(),proposals=demo.proposals();demo.mounted.set(false);await apply();
    oldViewer.open(2);oldViewer.hide();await apply();checks.destroy=!lock()&&!oldRoot.isConnected&&demo.proposals()===proposals;
    demo.mounted.set(true);demo.visible.set(false);demo.index.set(0);demo.customTitle.set(true);await apply();
    window.viewerFixture={root,demo,viewer,ctx,modal,apply,key,button};
    return checks;
  })()`);
  for(const [name,passed] of Object.entries(results)) assert.equal(passed,true,name);
  // Native focus and keyboard activation with animations enabled.
  await evaluate(`(async()=>{viewerFixture.button.focus();viewerFixture.demo.visible.set(true);await viewerFixture.apply();})()`);
  const key=async(key,code,keyCode,text)=>{
    await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:keyCode,...(text?{text,unmodifiedText:text}:{})});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:keyCode});
    await evaluate(`viewerFixture.apply()`);
  };
  await key('Tab','Tab',9);assert.ok(await evaluate(`viewerFixture.modal().contains(document.activeElement)`),'Tab stays in modal');
  await evaluate(`(() => { const list=[...viewerFixture.modal().querySelectorAll('input,[tabindex="0"],button')].filter(e=>e.getClientRects().length&&!e.disabled);viewerFixture.ends={first:list[0],last:list.at(-1)};viewerFixture.ends.last.focus(); })()`);
  await key('Tab','Tab',9);assert.ok(await evaluate(`document.activeElement===viewerFixture.ends.first`),'Tab wraps last to first');
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8});
  await evaluate(`viewerFixture.apply()`);assert.ok(await evaluate(`document.activeElement===viewerFixture.ends.last`),'Shift+Tab wraps first to last');
  await evaluate(`viewerFixture.modal().querySelector('[aria-label="镜像"]').focus()`);
  const before=await evaluate(`viewerFixture.viewer().mirror()`);await key('Enter','Enter',13,'\r');
  assert.equal(await evaluate(`viewerFixture.viewer().mirror()`),-before,'native Enter activates icon once');
  await evaluate(`viewerFixture.modal().querySelector('.viewer-editor input').focus()`);
  const index=await evaluate(`viewerFixture.viewer().innerIndex()`);await key('ArrowRight','ArrowRight',39);
  assert.equal(await evaluate(`viewerFixture.viewer().innerIndex()`),index,'native editor keeps arrow key');
  await evaluate(`viewerFixture.demo.dialog().show(); viewerFixture.apply()`);await key('Escape','Escape',27);
  assert.ok(await evaluate(`viewerFixture.viewer().innerVisible()&&!viewerFixture.demo.dialog().innerVisible()`),'native Escape closes one layer');
  await evaluate(`viewerFixture.modal().focus()`);await key('Escape','Escape',27);
  assert.ok(await evaluate(`!viewerFixture.viewer().innerVisible()&&document.activeElement===viewerFixture.button`),'native close restores trigger');
  await evaluate(`(async()=>{viewerFixture.demo.visible.set(true);await viewerFixture.apply();})()`);
  if(process.env.SHOT){await new Promise(r=>setTimeout(r,350));const {writeFileSync}=await import('node:fs');const {data}=await send('Page.captureScreenshot',{format:'png'});writeFileSync('.local-cache/image-viewer-lifecycle.png',Buffer.from(data,'base64'));}
  assert.deepEqual(failures,[],'no browser exceptions');
  console.log(JSON.stringify(results,null,2));
  console.log('PASS ImageViewer: native Tab, icon Enter, editor arrows, cross-layer Escape and focus restoration');
} finally {
  socket.close();await fetch(endpoint+'/json/close/'+created.id);
}
