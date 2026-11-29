#!/usr/bin/env node
/** Drawer resize regression.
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
    try { ready = await evaluate(`!!document.querySelector('demo-drawer-resize') && !!window.ng`); } catch { /* navigation */ }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(ready, 'resize demo loads');
  const results = await evaluate(`(async () => {
    const root = document.querySelector('demo-drawer-resize'), demo = ng.getComponent(root);
    root.scrollIntoView({ behavior: 'instant', block: 'center' });
    const apply = async () => { ng.applyChanges(demo); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); };
    const wait = () => new Promise(r => setTimeout(r, 350));
    const drawer = () => demo.drawer(), ctx = () => drawer().ctx().nativeElement;
    const panel = () => ctx().querySelector('.t-drawer__content-wrapper'), handle = () => ctx().querySelector('.t-drawer__resize-handle');
    const size = () => ['left', 'right'].includes(demo.placement()) ? panel().offsetWidth : panel().offsetHeight;
    let pointer = 100;
    const down = (extra = {}) => {
      const rect = handle().getBoundingClientRect();
      handle().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, isPrimary: true, pointerId: ++pointer, button: 0, buttons: 1, clientX: rect.x + rect.width / 2, clientY: rect.y + rect.height / 2, ...extra }));
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, pointerId: pointer };
    };
    const move = (start, dx, dy, extra = {}) => document.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, cancelable: true, isPrimary: true, pointerId: start.pointerId, buttons: 1, clientX: start.x + dx, clientY: start.y + dy, ...extra }));
    const end = start => document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: start.pointerId }));
    demo.visible.set(true); await apply(); await wait();
    const checks = {};
    checks.internalControls = !!panel().querySelector('t-input input') && !!panel().querySelector('t-button button');
    let all = true, scale = true, limits = true;
    for (const placement of ['left', 'right', 'top', 'bottom']) {
      demo.placement.set(placement); demo.size.set('50%'); demo.enabled.set(true); await apply(); await wait();
      const before = size(), count = demo.events(), start = down();
      const horizontal = placement === 'left' || placement === 'right', sign = placement === 'right' || placement === 'bottom' ? -1 : 1;
      move(start, horizontal ? sign * 40 : 0, horizontal ? 0 : sign * 40); await apply();
      all &&= Math.abs(size() - before - 40) < 2 && demo.events() === count + 1;
      end(start); await apply(); all &&= demo.events() === count + 1 && !panel().hasAttribute('data-t-drawer-resizing');
      const zone = document.querySelector('#drawer-resize-zone'); zone.style.transform = 'scale(.75)';
      await apply(); await wait(); const scaledBefore = size(), scaledStart = down();
      move(scaledStart, horizontal ? sign * 30 : 0, horizontal ? 0 : sign * 30); await apply();
      scale &&= Math.abs(size() - scaledBefore - 40) < 2; end(scaledStart); zone.style.removeProperty('transform'); await apply();
      demo.enabled.set({ min: 120, max: 200 }); await apply(); const limited = down();
      move(limited, horizontal ? sign * 10000 : 0, horizontal ? 0 : sign * 10000); await apply(); limits &&= size() === 200;
      move(limited, horizontal ? -sign * 10000 : 0, horizontal ? 0 : -sign * 10000); await apply(); limits &&= size() === 120;
      end(limited); await apply();
    }
    checks.fourDirections = all; checks.scaledLocalPixels = scale; checks.limits = limits;
    demo.placement.set('right'); demo.size.set('240px'); demo.enabled.set(true); await apply(); await wait();
    let count = demo.events(), start = down({ button: 2 }); move(start, -40, 0); await apply();
    checks.secondaryIgnored = demo.events() === count;
    start = down({ isPrimary: false }); move(start, -40, 0); await apply(); checks.secondaryIgnored &&= demo.events() === count;
    const input = panel().querySelector('input');
    input.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, buttons: 1, isPrimary: true, pointerId: ++pointer }));
    move({ x: 0, y: 0, pointerId: pointer }, -50, 0); await apply(); checks.inputProtected = demo.events() === count;
    const cancelCheck = async (action) => {
      const start = down(); await apply(); const count = demo.events(); await action(start); await apply();
      move(start, -70, 0); await apply(); return count === demo.events() && !panel()?.hasAttribute('data-t-drawer-resizing');
    };
    checks.cancel = await cancelCheck(async start => document.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: start.pointerId })));
    checks.blur = await cancelCheck(async () => window.dispatchEvent(new Event('blur')));
    checks.captureLoss = await cancelCheck(async start => handle().dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: start.pointerId })));
    checks.update = await cancelCheck(async () => drawer().update());
    checks.scroll = await cancelCheck(async () => document.querySelector('#drawer-resize-zone').dispatchEvent(new Event('scroll')));
    checks.disable = await cancelCheck(async () => demo.enabled.set(false)); demo.enabled.set(true); await apply();
    checks.layer = await cancelCheck(async () => demo.second().show());
    count = demo.events(); down(); move({ x: 0, y: 0, pointerId: pointer }, -50, 0); await apply();
    checks.layer &&= count === demo.events(); demo.second().hide(); await apply();
    start = down(); move(start, -32, 0); await apply(); end(start); await apply(); const retained = size();
    demo.visible.set(false); await apply(); demo.visible.set(true); await apply(); await wait(); checks.reopen = size() === retained;
    start = down(); demo.visible.set(false); await apply(); count = demo.events(); move(start, -50, 0); await apply();
    checks.close = count === demo.events(); demo.visible.set(true); await apply(); await wait();
    demo.size.set('300'); await apply(); checks.externalSize = size() === 300;
    demo.size.set('small'); await apply(); checks.namedSize = size() === 300;
    demo.size.set('50%'); await apply(); checks.resetPercent = Math.abs(size() / ctx().clientWidth - .5) < .01;
    start = down(); demo.local.set(false); await apply(); await wait(); count = demo.events(); move(start, -50, 0); await apply();
    checks.migrate = count === demo.events();
    demo.enabled.set({ min: 100, max: 400 }); demo.size.set('240px'); await apply();
    const key = key => handle().dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key }));
    key('ArrowLeft'); await apply(); checks.keyboard = size() === 241;
    key('Home'); await apply(); checks.keyboard &&= size() === 100;
    key('End'); await apply(); checks.keyboard &&= size() === 400;
    demo.enabled.set({ min: 600, max: 200 }); await apply(); key('Home'); await apply(); checks.invertedLimits = size() === 200;
    demo.enabled.set({ min: NaN, max: Infinity }); await apply(); key('End'); await apply(); checks.invalidLimits = size() === ctx().clientWidth;
    demo.size.set('240px'); demo.enabled.set(true); await apply();
    start = down(); const oldPanel = panel(); demo.mounted.set(false); await apply(); count = demo.events(); move(start, -50, 0); await apply();
    checks.destroy = count === demo.events() && !oldPanel.hasAttribute('data-t-drawer-resizing');
    demo.mounted.set(true); demo.visible.set(true); demo.local.set(true); demo.size.set('50%'); demo.enabled.set({ min: 120, max: 600 }); await apply(); await wait();
    window.resizeFixture = { demo, panel, handle, ctx, apply };
    return checks;
  })()`);
  for (const [name, passed] of Object.entries(results)) assert.equal(passed, true, name);
  // Native mouse and keyboard exercise Angular listeners, PointerEvent capture and live layout.
  const point = await evaluate(`(() => { const r = resizeFixture.handle().getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,before:resizeFixture.panel().offsetWidth,count:resizeFixture.demo.events()}; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', buttons: 1, clickCount: 1 });
  const capture = await evaluate(`resizeFixture.panel().hasAttribute('data-t-drawer-resizing')`);
  assert.ok(capture, 'native pointer starts gesture');
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x - 32, y: point.y, buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x - 32, y: point.y, button: 'left', buttons: 0, clickCount: 1 });
  await evaluate(`resizeFixture.apply()`);
  const native = await evaluate(`({size:resizeFixture.panel().offsetWidth,count:resizeFixture.demo.events(),active:resizeFixture.panel().hasAttribute('data-t-drawer-resizing')})`);
  assert.ok(Math.abs(native.size - point.before - 32) < 2, 'native mouse resizes');
  assert.ok(native.count > point.count && !native.active, 'native gesture emits and cleans up');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Home', code: 'Home', windowsVirtualKeyCode: 36 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Home', code: 'Home', windowsVirtualKeyCode: 36 });
  await evaluate(`resizeFixture.apply()`);
  assert.equal(await evaluate(`resizeFixture.panel().offsetWidth`), 120, 'native keyboard reaches minimum');
  await evaluate(`(async()=>{ resizeFixture.demo.size.set('300px'); await resizeFixture.apply(); })()`);
  const pen = await evaluate(`(() => { const r=resizeFixture.handle().getBoundingClientRect(); return {x:r.x+4,y:r.y+r.height/2}; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pen.x, y: pen.y, button: 'left', buttons: 1, pointerType: 'pen', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pen.x - 24, y: pen.y, buttons: 1, pointerType: 'pen' });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pen.x - 24, y: pen.y, button: 'left', buttons: 0, pointerType: 'pen', clickCount: 1 });
  await evaluate(`resizeFixture.apply()`);
  assert.equal(await evaluate(`resizeFixture.panel().offsetWidth`), 324, 'native pen resizes');
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const touch = await evaluate(`(() => { const r=resizeFixture.handle().getBoundingClientRect(); return {x:r.x+4,y:r.y+r.height/2,id:1}; })()`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{...touch, x:touch.x-28}] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await evaluate(`resizeFixture.apply()`);
  assert.equal(await evaluate(`resizeFixture.panel().offsetWidth`), 352, 'native touch resizes without scrolling');
  const touchCancel = await evaluate(`(() => { const r=resizeFixture.handle().getBoundingClientRect(); return {x:r.x+4,y:r.y+r.height/2,id:2}; })()`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touchCancel] });
  await send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  assert.equal(await evaluate(`resizeFixture.panel().hasAttribute('data-t-drawer-resizing')`), false, 'native touch cancel cleans up');
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  assert.equal(await evaluate(`resizeFixture.handle().getAttribute('aria-valuenow')`), '352', 'separator announces size');
  if (process.env.SHOT) {
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    const { writeFileSync } = await import('node:fs'); writeFileSync('.local-cache/drawer-resize.png', Buffer.from(data, 'base64'));
  }
  assert.deepEqual(failures, [], 'no runtime exceptions');
  console.log(JSON.stringify({ results, native }, null, 2));
} finally {
  socket.close(); await fetch(`${endpoint}/json/close/${created.id}`);
}
