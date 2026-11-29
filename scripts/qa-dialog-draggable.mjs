#!/usr/bin/env node
/** Dialog 拖动的原生鼠标/触控、边界、样式所有权与生命周期回归。
 * 前置：文档开发服务与 headless-edge；PORT=4307 CDP_PORT=9477 node scripts/qa-dialog-draggable.mjs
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

const settle = `await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));`;
async function configure(code, delay = 350) {
  await evaluate(`(async () => { const {demo} = dragFixture; ${code}; ng.applyChanges(demo); ${settle} })()`);
  if (delay) await new Promise(resolve => setTimeout(resolve, delay));
}
async function state() {
  return evaluate(`(() => { const {panel,frame,demo} = dragFixture; const p=panel(), f=frame().getBoundingClientRect();
    return {rect:p.getBoundingClientRect().toJSON(),translate:p.style.translate,dragging:p.hasAttribute('data-t-dialog-dragging'),
      bounds:{left:Math.max(0,f.left),top:Math.max(0,f.top),right:Math.min(document.documentElement.clientWidth,f.right),bottom:Math.min(innerHeight,f.bottom)},
      opened:demo.opened(),closed:demo.closed()}; })()`);
}
async function point(selector = '.drag-title') {
  return evaluate(`(() => {const p=dragFixture.panel(), r=${selector === 'padding' ? 'p' : `p.querySelector(${JSON.stringify(selector)})`}.getBoundingClientRect();
    return {x:r.left+${selector === 'padding' ? '8' : 'r.width/2'},y:r.top+${selector === 'padding' ? '8' : 'r.height/2'}};})()`);
}
async function mouse(type, p, extra = {}) {
  const buttons = type === 'mousePressed' ? extra.button === 'right' ? 2 : 1 : 0;
  await send('Input.dispatchMouseEvent', { type, ...p, buttons, ...extra });
}
async function gesture(dx, dy, selector = '.drag-title', release = true) {
  const before = await state(), start = await point(selector);
  await mouse('mouseMoved', start);
  await mouse('mousePressed', start, { button: 'left', clickCount: 1 });
  // CDP drops pending mouse capture on its next injected move (also on a plain DOM element).
  // Check acquisition at press; the document fallback must still deliver subsequent moves.
  const captured = release ? undefined : await evaluate('dragFixture.panel().hasPointerCapture(dragPointer)');
  const end = { x: start.x + dx, y: start.y + dy };
  await mouse('mouseMoved', end, { buttons: 1 });
  if (release) await mouse('mouseReleased', end, { button: 'left', clickCount: 1 });
  await evaluate(`(async()=>{${settle}})()`);
  return { before, after: await state(), end, captured };
}
function delta(result, x, y, message) {
  assert.ok(Math.abs(result.after.rect.left - result.before.rect.left - x) < 2
    && Math.abs(result.after.rect.top - result.before.rect.top - y) < 2, message + ': ' + JSON.stringify(result));
}
function bounded(s) {
  assert.ok(s.rect.left >= s.bounds.left - 2 && s.rect.top >= s.bounds.top - 2
    && s.rect.right <= s.bounds.right + 2 && s.rect.bottom <= s.bounds.bottom + 2, 'Stay within visible coordinate frame');
}

try {
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1365, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: base + '/dialog' }); await send('Page.bringToFront');
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try { ready = await evaluate(`!!document.querySelector('demo-dialog-draggable') && !!window.ng`); } catch { /* navigation */ }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(ready, 'Drag demo loaded');
  await evaluate(`(async () => {
    const root=document.querySelector('demo-dialog-draggable'), demo=ng.getComponent(root);
    root.scrollIntoView({behavior:'instant',block:'center'});
    const ctx=()=>demo.dialog().ctx().nativeElement,panel=()=>ctx().querySelector('.t-dialog'),frame=()=>ctx().querySelector('.t-dialog__wrap')??ctx();
    window.dragFixture={root,demo,ctx,panel,frame};
    document.addEventListener('pointerdown',e=>window.dragPointer=e.pointerId,true);
    demo.visible.set(true);ng.applyChanges(demo);${settle}
    dragFixture.input=panel().querySelector('.drag-draft input');
    dragFixture.input.value='dragging draft';dragFixture.input.dispatchEvent(new Event('input',{bubbles:true}));
    dragFixture.input.focus({preventScroll:true});
  })()`);
  await new Promise(resolve => setTimeout(resolve, 350));
  const lifecycle = await state();
  delta(await gesture(70, 40), 70, 40, 'Header drag follows pointer');
  assert.ok(await evaluate('document.activeElement===dragFixture.input'), 'Starting a drag does not blur the editor');
  delta(await gesture(-25, 12), -25, 12, 'Second drag is relative to the current placement');
  const displaced = await state();
  delta(await gesture(0, 0), 0, 0, 'Clicking the header retains an existing displacement');
  const editor = await evaluate(`dragFixture.panel().querySelector('.drag-draft input')===dragFixture.input`);
  assert.ok(editor && await evaluate("dragFixture.input.value==='dragging draft'"), 'Dragging retains input nodes and draft values');
  assert.deepEqual([displaced.opened, displaced.closed], [lifecycle.opened, lifecycle.closed], 'Dragging does not replay lifecycle events');
  for (const selector of ['.drag-header-editor input', '.drag-header-action button', '.drag-draft input', '.drag-body-scroll p', '.drag-body-action button', '.t-dialog__confirm button']) {
    delta(await gesture(12, 8, selector), 0, 0, 'Protected area: ' + selector);
  }
  const chromeBefore = await state();
  const inputChrome = await evaluate(`(()=>{const r=dragFixture.panel().querySelector('.drag-header-editor .t-input').getBoundingClientRect();return {x:r.left+2,y:r.top+2}})()`);
  await mouse('mousePressed', inputChrome, { button: 'left', clickCount: 1 });
  await mouse('mouseMoved', { x: inputChrome.x + 12, y: inputChrome.y + 8 }, { buttons: 1 });
  await mouse('mouseReleased', { x: inputChrome.x + 12, y: inputChrome.y + 8 }, { button: 'left', clickCount: 1 });
  delta({ before: chromeBefore, after: await state() }, 0, 0, 'Input border/prefix padding is also protected');
  await configure(`dragFixture.panel().querySelector('.drag-title').setAttribute('contenteditable','true')`, 0);
  delta(await gesture(12, 8), 0, 0, 'Editable header content must not start a drag');
  await configure(`dragFixture.panel().querySelector('.drag-title').removeAttribute('contenteditable')`, 0);
  let start = await point();
  await evaluate(`document.addEventListener('contextmenu',e=>e.preventDefault(),{once:true})`);
  await mouse('mousePressed', start, { button: 'right', clickCount: 1 });
  await mouse('mouseMoved', { x: start.x + 15, y: start.y + 10 }, { buttons: 2 });
  await mouse('mouseReleased', { x: start.x + 15, y: start.y + 10 }, { button: 'right', clickCount: 1 });
  assert.equal((await state()).translate, displaced.translate, 'Right mouse button must not start dragging');
  const headerClicks = await evaluate('dragFixture.demo.headerClicks()');
  start = await point('.drag-header-action button');
  await mouse('mousePressed', start, { button: 'left', clickCount: 1 }); await mouse('mouseReleased', start, { button: 'left', clickCount: 1 });
  assert.equal(await evaluate('dragFixture.demo.headerClicks()'), headerClicks + 1, 'Header TButton still works');
  await configure(`const scroll=dragFixture.panel().querySelector('.drag-body-scroll');scroll.scrollTop=25;scroll.dispatchEvent(new Event('scroll'))`, 50);
  assert.equal((await state()).translate, displaced.translate, 'Body scrolling retains the dragged position');
  let p = await point(), s = await state();
  await gesture(s.bounds.left + 1 - p.x, s.bounds.top + 1 - p.y); bounded(await state());
  assert.ok((await state()).rect.left < 2 && (await state()).rect.top < 2, 'Clamp to top-left');
  p = await point(); s = await state();
  await gesture(s.bounds.right - 1 - p.x, s.bounds.bottom - 1 - p.y); bounded(await state());
  console.log('PASS drag: native header, cumulative movement, controls/body/right-button protection, real button action, lifecycle/identity, viewport bounds');

  await configure('demo.visible.set(false)');
  assert.equal((await state()).translate, '', 'Close resets position');
  await configure('demo.visible.set(true)');
  assert.equal(await evaluate('dragFixture.panel().querySelector(".drag-draft input")===dragFixture.input'), true, 'Reopening retains the existing body');
  delta(await gesture(30, 20, 'padding'), 30, 20, 'Outer padding is draggable');
  await configure('demo.accept.set(false);demo.dialog().hide()');
  assert.notEqual((await state()).translate, '', 'Rejected controlled close retains displacement');
  await configure('demo.accept.set(true)');
  const changes = [
    ['demo.draggable.set(false)', 'demo.draggable.set(true)'],
    ["demo.mode.set('normal')", "demo.mode.set('modal')"],
    ["demo.mode.set('full-screen')", "demo.mode.set('modal')"],
    ["demo.mode.set('modeless')", "demo.mode.set('modal')"],
    ["demo.placement.set('center')", "demo.placement.set('top')"],
    ['demo.top.set(64)', 'demo.top.set(48)'], ['demo.width.set(400)', 'demo.width.set(420)'],
    ["demo.style.set({color:'rgb(10, 20, 30)'})", 'demo.style.set(null)'],
    ['demo.target.set(undefined)', "demo.target.set('body')"], ['demo.local.set(true)', 'demo.local.set(false)'],
    ['demo.dialog().update()', ''],
  ];
  for (const [change, restore] of changes) {
    await gesture(25, 15);
    await configure(change);
    assert.equal((await state()).translate, '', 'Layout reset: ' + change);
    if (change.includes('draggable.set(false)') || change.includes("'normal'") || change.includes("'full-screen'")) {
      if (!change.includes("'normal'")) delta(await gesture(10, 10), 0, 0, 'Unsupported/disabled mode must not drag');
      assert.equal(await evaluate('dragFixture.panel().classList.contains("t-dialog--draggable")'), false);
    }
    await configure(restore);
  }
  await configure("demo.mode.set('modeless')"); delta(await gesture(35, 18), 35, 18, 'Modeless supports dragging');
  await configure("demo.mode.set('modal');demo.headerVisible.set(false);demo.closeBtn.set(false)");
  delta(await gesture(20, 10, 'padding'), 20, 10, 'Headerless panel keeps the outer padding handle');
  await configure('demo.headerVisible.set(true);demo.closeBtn.set(true)');
  delta(await gesture(60, 40, '[data-t-dialog-close]'), 0, 0, 'Close control cannot initiate a drag');
  assert.ok(await evaluate('dragFixture.demo.visible()'), 'Dragging off the close control does not activate it');
  start = await point('[data-t-dialog-close]');
  await mouse('mousePressed', start, { button: 'left', clickCount: 1 }); await mouse('mouseReleased', start, { button: 'left', clickCount: 1 });
  await evaluate(`(async()=>{${settle}})()`);
  assert.equal(await evaluate('dragFixture.demo.visible()'), false, 'Close control works with dragging enabled');
  await configure('demo.visible.set(true)');
  await configure("demo.style.set(Object.freeze({transform:'scale(.9)',translate:'8px 6px',color:'rgb(20, 30, 40)'}))");
  delta(await gesture(40, 25), 40, 25, 'Custom transform/translate compose with dragging');
  await configure('demo.draggable.set(false)');
  assert.ok(await evaluate(`dragFixture.panel().style.translate==='8px 6px'&&dragFixture.panel().style.transform==='scale(0.9)'&&dragFixture.demo.style().translate==='8px 6px'`), 'Reset restores custom styles without mutating caller options');
  await configure('demo.draggable.set(true)'); await gesture(20, 15);
  await configure(`dragFixture.panel().style.setProperty('translate','17px 9px');demo.draggable.set(false)`);
  assert.equal((await state()).translate, '17px 9px', 'Reset preserves an external direct style replacement');
  await configure('demo.style.set(null);demo.draggable.set(true)');
  console.log('PASS drag: controlled rejection, close/reopen, all layout/mode/config resets, headerless/modeless, custom styles/ownership');

  await configure('demo.visible.set(false)');
  await configure(`const zone=demo.zone().nativeElement;zone.scrollIntoView({behavior:'instant',block:'center'});demo.target.set(zone);demo.local.set(true);demo.visible.set(true)`);
  delta(await gesture(45, 18), 45, 18, 'Local coordinates'); bounded(await state());
  await configure(`const zone=demo.zone().nativeElement;zone.style.transform='translate(8px, 6px) scale(.8)';demo.dialog().update()`);
  delta(await gesture(36, 16), 36, 16, 'Scaled local coordinates use pointer-space deltas'); bounded(await state());
  p = await point(); s = await state();
  await gesture(s.bounds.right - 1 - p.x, s.bounds.bottom - 1 - p.y); bounded(await state());
  await configure(`const zone=demo.zone().nativeElement;zone.scrollTop=55;zone.dispatchEvent(new Event('scroll'))`, 100);
  assert.equal((await state()).translate, '', 'Coordinate frame scroll resets placement');
  await gesture(20, 10); await configure(`demo.zone().nativeElement.style.height='450px'`, 150);
  assert.equal((await state()).translate, '', 'Coordinate frame resize resets placement');
  await configure(`demo.style.set({height:'700px'})`);
  delta(await gesture(20, 10), 0, 0, 'Oversized panel does not start dragging');
  await configure(`demo.style.set(null);demo.zone().nativeElement.style.removeProperty('height');demo.zone().nativeElement.style.removeProperty('transform');demo.visible.set(false)`);
  await configure("demo.target.set('body');demo.local.set(false);demo.visible.set(true)");
  await gesture(25, 15);
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal((await state()).translate, '', 'Viewport resize resets placement');
  console.log('PASS drag: local/scaled coordinates, clamping, oversized guard, container scroll/resize and viewport resize');

  const active = await gesture(30, 20, '.drag-title', false);
  assert.ok(active.after.dragging);
  assert.ok(active.captured, 'Pointer capture is acquired at press');
  assert.equal(await evaluate(`(()=>{const e=new Event('selectstart',{cancelable:true});document.dispatchEvent(e);return e.defaultPrevented})()`), true, 'Selection prevented only during a gesture');
  await configure('demo.second().show()', 50);
  assert.equal((await state()).dragging, false, 'Higher layer stops background dragging');
  await mouse('mouseMoved', { x: active.end.x + 20, y: active.end.y + 10 }, { buttons: 1 });
  assert.equal((await state()).translate, active.after.translate, 'Background no longer follows the pointer');
  await mouse('mouseReleased', active.end, { button: 'left', clickCount: 1 });
  await configure('demo.second().hide()');
  await gesture(20, 10, '.drag-title', false);
  await evaluate(`dragFixture.panel().dispatchEvent(new PointerEvent('lostpointercapture',{pointerId:dragPointer}))`);
  await evaluate(`(async()=>{${settle}})()`);
  assert.equal((await state()).dragging, false, 'Lost pointer capture stops the gesture');
  await mouse('mouseReleased', await point(), { button: 'left', clickCount: 1 });
  await gesture(15, 10, '.drag-title', false);
  await evaluate(`window.dispatchEvent(new Event('blur'))`);
  assert.equal((await state()).dragging, false, 'Window blur stops the gesture');
  await mouse('mouseReleased', await point(), { button: 'left', clickCount: 1 });
  await configure('demo.dialog().update()');
  const external = await gesture(15, 10, '.drag-title', false);
  await evaluate(`dragFixture.panel().style.setProperty('translate','31px 19px')`);
  await mouse('mouseMoved', { x: external.end.x + 20, y: external.end.y + 10 }, { buttons: 1 });
  assert.ok(!(await state()).dragging && (await state()).translate === '31px 19px', 'External style ownership cancels an active drag');
  await mouse('mouseReleased', external.end, { button: 'left', clickCount: 1 });
  await configure(`dragFixture.panel().style.removeProperty('translate');demo.dialog().update()`);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  start = await point(); const touchBefore = await state();
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...start, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + 30, y: start.y + 20, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  delta({before:touchBefore,after:await state()}, 30, 20, 'Native single-touch header drag');
  start = await point();
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...start, id: 2 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + 12, y: start.y + 8, id: 2 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  assert.equal((await state()).dragging, false, 'Native pointer cancellation releases the gesture');
  start = await point(); const secondaryBefore = await state();
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...start, id: 3 }, { x: start.x + 25, y: start.y, id: 4 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...start, id: 3 }, { x: start.x + 40, y: start.y + 12, id: 4 }] });
  delta({ before: secondaryBefore, after: await state() }, 0, 0, 'Secondary touch cannot move the panel');
  await send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await configure('demo.dialog().update()');
  start = await point(); const penBefore = await state();
  await mouse('mouseMoved', start, { pointerType: 'pen' });
  await mouse('mousePressed', start, { button: 'left', clickCount: 1, pointerType: 'pen' });
  await mouse('mouseMoved', { x: start.x + 18, y: start.y + 12 }, { buttons: 1, pointerType: 'pen' });
  await mouse('mouseReleased', { x: start.x + 18, y: start.y + 12 }, { button: 'left', clickCount: 1, pointerType: 'pen' });
  delta({ before: penBefore, after: await state() }, 18, 12, 'Native pen drag');
  await gesture(20, 10, '.drag-title', false);
  await evaluate(`(()=>{window.detachedDragPanel=dragFixture.panel();})()`);
  await configure('demo.mounted.set(false)', 50);
  assert.ok(await evaluate(`!detachedDragPanel.isConnected&&!detachedDragPanel.hasAttribute('data-t-dialog-dragging')&&detachedDragPanel.style.translate===''&&!detachedDragPanel.hasPointerCapture(dragPointer)`), 'Destroy restores styles, removes node and releases capture');
  await mouse('mouseReleased', { x: 500, y: 200 }, { button: 'left', clickCount: 1 });
  assert.equal(await evaluate(`(()=>{const e=new Event('selectstart',{cancelable:true});document.dispatchEvent(e);return e.defaultPrevented})()`), false, 'No leaked document selection listener');
  await configure('demo.visible.set(false);demo.mounted.set(true);demo.destroy.set(true)');
  await configure('demo.visible.set(true)'); await gesture(25, 15);
  await configure('demo.visible.set(false)');
  assert.ok(await evaluate(`!dragFixture.demo.dialog().ctx()`), 'destroyOnClose removes the dragged view');
  await configure('demo.visible.set(true)'); assert.equal((await state()).translate, '', 'New view begins at default placement');
  if (process.env.SHOT) {
    await gesture(65, 35);
    const { writeFile } = await import('node:fs/promises');
    const screenshot = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile('.local-cache/dialog-draggable.png', Buffer.from(screenshot.data, 'base64'));
  }
  await configure('demo.visible.set(false)');
  assert.deepEqual(failures, [], 'No browser exceptions');
  console.log('PASS drag: pointer capture/layer priority/loss/blur, native touch/cancel, selection cleanup, destroy and recreated view');
} finally {
  socket.close(); await fetch(endpoint + '/json/close/' + created.id);
}
