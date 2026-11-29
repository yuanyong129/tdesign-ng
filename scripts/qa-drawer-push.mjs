#!/usr/bin/env node
/** Drawer push regression.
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
    try { ready = await evaluate(`!!document.querySelector('demo-drawer-push') && !!window.ng`); } catch { /* navigation */ }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(ready, 'push demo loads');
  const results = await evaluate(`(async () => {
    const root = document.querySelector('demo-drawer-push'), demo = ng.getComponent(root);
    root.scrollIntoView({ behavior: 'instant', block: 'center' });
    const a = root.querySelector('#drawer-push-a'), b = root.querySelector('#drawer-push-b');
    const apply = async () => { ng.applyChanges(demo); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); };
    const settle = async () => { await apply(); await new Promise(r => setTimeout(r, 350)); await apply(); };
    const drawer = () => demo.drawer(), ctx = () => drawer()?.ctx()?.nativeElement;
    const panel = () => ctx()?.querySelector('.t-drawer__content-wrapper');
    const props = ['margin-left', 'margin-right', 'margin-top', 'margin-bottom'];
    const styles = target => props.map(p => [target.style.getPropertyValue(p), target.style.getPropertyPriority(p)]);
    const equal = (left, right) => JSON.stringify(left) === JSON.stringify(right);
    const values = target => props.map(p => Number.parseFloat(getComputedStyle(target).getPropertyValue(p)) || 0);
    const near = (left, right) => Math.abs(left - right) < 1;
    const checks = {};
    const initial = styles(a);
    checks.closedUntouched = equal(initial, [['',''],['',''],['',''],['','']]);
    a.style.setProperty('margin-left','7px','important'); a.style.marginRight='11px'; a.style.marginTop='5px'; a.style.marginBottom='9px';
    a.style.borderRadius='7px'; a.style.color='rgb(12, 34, 56)';
    const original = styles(a), baseline = values(a), originalRect = a.getBoundingClientRect(), business = a.querySelector('input');
    business.value = 'business draft'; business.dispatchEvent(new Event('input',{bubbles:true})); await apply();
    demo.visible.set(true); await settle(); const context = ctx(), input = panel().querySelector('input');
    input.value = 'drawer draft'; input.dispatchEvent(new Event('input',{bubbles:true})); await apply();
    let directions = true, fixed = true, stableWidth = true;
    for (const placement of ['left','right','top','bottom']) {
      demo.placement.set(placement); await settle();
      const horizontal = placement === 'left' || placement === 'right', sign = placement === 'left' || placement === 'top' ? 1 : -1;
      const size = horizontal ? panel().getBoundingClientRect().width : panel().getBoundingClientRect().height;
      const margins = values(a), rect = a.getBoundingClientRect();
      directions &&= near(margins[0],baseline[0]+(horizontal?sign*size:0)) && near(margins[1],baseline[1]-(horizontal?sign*size:0))
        && near(margins[2],baseline[2]+(!horizontal?sign*size:0)) && near(margins[3],baseline[3]-(!horizontal?sign*size:0))
        && near(rect.x,originalRect.x+(horizontal?sign*size:0)) && near(rect.y,originalRect.y+(!horizontal?sign*size:0));
      stableWidth &&= near(rect.width,originalRect.width);
      const frame = ctx().getBoundingClientRect(); fixed &&= near(frame.x,0) && near(frame.y,0) && near(frame.width,document.documentElement.clientWidth);
    }
    checks.fourDirections = directions; checks.fluidWidthStable = stableWidth; checks.viewportStaysFixed = fixed;
    checks.stylesAndNodes = a.querySelector('input') === business && business.value === 'business draft' && ctx() === context && input.value === 'drawer draft'
      && a.style.borderRadius === '7px' && a.style.color === 'rgb(12, 34, 56)' && a.style.getPropertyPriority('margin-left') === 'important';
    demo.placement.set('left'); demo.local.set(true); demo.size.set('50%'); await settle();
    const localSize = panel().offsetWidth;
    checks.localPercent = near(values(a)[0],baseline[0]+localSize) && near(localSize,a.clientWidth/2) && near(a.getBoundingClientRect().width,originalRect.width);
    const before = panel().offsetWidth, handle = ctx().querySelector('.t-drawer__resize-handle');
    handle.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',shiftKey:true,bubbles:true,cancelable:true})); await settle();
    checks.resizeFollows = panel().offsetWidth === before + 10 && near(values(a)[0],baseline[0]+panel().offsetWidth);
    demo.accept.set(false); const held = values(a); ctx().querySelector('[data-t-drawer-close]').click(); await settle();
    checks.controlledRejection = demo.visible() && equal(held,values(a)); demo.accept.set(true);
    demo.mode.set('overlay'); await settle(); checks.overlayRestores = equal(styles(a),original);
    demo.mode.set('push'); demo.size.set('120px'); await settle();
    demo.secondPlacement.set('left'); demo.second().show(); await settle(); checks.sharedSum = near(values(a)[0],baseline[0]+220);
    demo.secondPlacement.set('right'); await settle(); checks.sharedOpposite = near(values(a)[0],baseline[0]+20);
    demo.secondPlacement.set('bottom'); demo.secondSize.set('80px'); await settle();
    checks.sharedAxes = near(values(a)[0],baseline[0]+120) && near(values(a)[2],baseline[2]-80);
    demo.visible.set(false); await settle(); checks.closeOwnOnly = near(values(a)[0],baseline[0]) && near(values(a)[2],baseline[2]-80);
    demo.second().hide(); await settle(); checks.lastRestores = equal(styles(a),original);
    demo.visible.set(true); demo.secondPlacement.set('left'); demo.secondSize.set('100px'); demo.second().show(); await settle();
    demo.second().hide(); await settle(); checks.reverseRelease = near(values(a)[0],baseline[0]+120);
    demo.secondTarget.set(b); demo.second().show(); await settle(); checks.independent = near(values(a)[0],baseline[0]+120) && near(values(b)[0],100);
    demo.second().hide(); await settle();
    const currentCtx = ctx(), currentInput = panel().querySelector('input');
    demo.target.set(b); await settle(); checks.migrate = equal(styles(a),original) && near(values(b)[0],120) && ctx() === currentCtx && panel().querySelector('input') === currentInput;
    demo.target.set(a); await settle(); checks.migrateBack = near(values(a)[0],baseline[0]+120) && equal(styles(b),initial);
    a.style.setProperty('margin-left','99px','important'); demo.size.set('140px'); await settle();
    checks.externalWrite = a.style.marginLeft === '99px'; demo.visible.set(false); await settle();
    checks.externalWrite &&= a.style.marginLeft === '99px' && a.style.getPropertyPriority('margin-left') === 'important' && a.style.marginRight === '11px';
    demo.visible.set(true); await settle(); checks.reacquire = near(values(a)[0],239); demo.visible.set(false); await settle();
    checks.reacquire &&= a.style.marginLeft === '99px'; a.style.setProperty('margin-left','7px','important');
    demo.size.set('100%'); demo.visible.set(true); demo.secondTarget.set(a); demo.secondPlacement.set('bottom'); demo.secondSize.set('80px'); demo.second().show(); await settle();
    a.style.setProperty('margin-left','99px','important'); await settle(); const externalWidth = a.offsetWidth;
    await settle(); checks.externalPercentStable = a.style.marginLeft === '99px' && a.style.marginRight === '11px' && a.offsetWidth === externalWidth && externalWidth <= originalRect.width + 1 && near(values(a)[2],baseline[2]-80);
    demo.visible.set(false); await settle(); checks.externalPercentStable &&= near(values(a)[2],baseline[2]-80);
    demo.second().hide(); await settle(); a.style.setProperty('margin-left','7px','important'); demo.size.set('140px');
    demo.local.set(false); demo.target.set('body'); const bodyStyles = styles(document.body), bodyValues = values(document.body);
    demo.visible.set(true); await settle(); checks.body = near(values(document.body)[0],bodyValues[0]+140) && near(ctx().getBoundingClientRect().x,0);
    demo.visible.set(false); await settle(); checks.body &&= equal(styles(document.body),bodyStyles);
    root.style.display='block'; const rootStyles = styles(root); demo.target.set(undefined); demo.visible.set(true); await settle();
    checks.originalParent = near(values(root)[0],140); demo.visible.set(false); await settle(); checks.originalParent &&= equal(styles(root),rootStyles);
    demo.target.set('#missing-push-target'); demo.visible.set(true); await settle(); checks.invalidFallback = near(values(root)[0],140);
    demo.visible.set(false); await settle(); root.style.removeProperty('display');
    const dynamic = document.createElement('div'); dynamic.id='dynamic-push-target'; dynamic.style.cssText='width:320px;height:280px'; root.append(dynamic);
    demo.target.set('#dynamic-push-target'); demo.local.set(true); demo.visible.set(true); await settle();
    const replacement = document.createElement('div'); replacement.id=dynamic.id; replacement.style.cssText='width:360px;height:280px'; dynamic.replaceWith(replacement);
    drawer().update(); await settle(); checks.replacement = dynamic.style.marginLeft === '' && near(values(replacement)[0],140) && replacement.contains(ctx());
    replacement.remove(); drawer().update(); await settle(); checks.removedFallback = near(values(root)[0],140) && replacement.style.marginLeft === '';
    demo.visible.set(false); await settle();
    demo.target.set(a); demo.local.set(true); demo.size.set('25%'); a.parentElement.style.transform='scale(.8)'; demo.visible.set(true); await settle();
    checks.scaledParent = near(values(a)[0],baseline[0]+panel().offsetWidth); demo.visible.set(false); await settle(); a.parentElement.style.removeProperty('transform');
    a.style.transform='scale(.75)'; demo.visible.set(true); await settle();
    checks.scaledTarget = near(values(a)[0],baseline[0]+panel().getBoundingClientRect().width); demo.visible.set(false); await settle(); a.style.removeProperty('transform');
    demo.destroy.set(true); demo.lazy.set(true); demo.visible.set(true); await settle(); const old = ctx();
    demo.visible.set(false); await settle(); checks.destroyOnClose = equal(styles(a),original) && !old.isConnected;
    demo.visible.set(true); await settle(); checks.reopen = ctx() !== old && values(a)[0] > baseline[0];
    demo.mounted.set(false); await settle(); checks.componentDestroy = equal(styles(a),original);
    demo.mounted.set(true); demo.visible.set(true); demo.lazy.set(false); demo.destroy.set(false); demo.size.set('50%'); await settle();
    window.pushFixture = { root, demo, a, b, ctx, panel, apply, settle, values, baseline };
    return checks;
  })()`);
  for (const [name, passed] of Object.entries(results)) assert.equal(passed, true, name);
  // Browser resize changes percentage panel size; the target must follow without a feedback loop.
  await send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 850, deviceScaleFactor: 1, mobile: false });
  await evaluate(`pushFixture.settle()`);
  assert.ok(await evaluate(`Math.abs(pushFixture.values(pushFixture.a)[0]-pushFixture.baseline[0]-pushFixture.panel().offsetWidth)<1`), 'percentage push follows browser resize');
  // Use native pointer input on the library resize handle and verify the coupled margin.
  const point = await evaluate(`(() => { const h=pushFixture.ctx().querySelector('.t-drawer__resize-handle');h.scrollIntoView({block:'center',behavior:'instant'});const r=h.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,before:pushFixture.panel().offsetWidth}; })()`);
  await send('Input.dispatchMouseEvent', {type:'mouseMoved',x:point.x,y:point.y});
  await send('Input.dispatchMouseEvent', {type:'mousePressed',x:point.x,y:point.y,button:'left',buttons:1,clickCount:1});
  await send('Input.dispatchMouseEvent', {type:'mouseMoved',x:point.x+24,y:point.y,buttons:1});
  await send('Input.dispatchMouseEvent', {type:'mouseReleased',x:point.x+24,y:point.y,button:'left',buttons:0,clickCount:1});
  await evaluate(`pushFixture.settle()`);
  assert.ok(await evaluate(`Math.abs(pushFixture.panel().offsetWidth-${point.before}-24)<2 && Math.abs(pushFixture.values(pushFixture.a)[0]-pushFixture.baseline[0]-pushFixture.panel().offsetWidth)<1`), 'native resize updates real push distance');
  if (process.env.SHOT) {
    await evaluate(`(async()=>{pushFixture.demo.target.set(pushFixture.b);pushFixture.demo.placement.set('right');pushFixture.demo.size.set('200px');await pushFixture.settle();})()`);
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    const { writeFileSync } = await import('node:fs'); writeFileSync('.local-cache/drawer-push.png', Buffer.from(data, 'base64'));
  }
  assert.deepEqual(failures, [], 'no browser exceptions');
  console.log(JSON.stringify(results, null, 2));
  console.log('PASS Drawer push: native resize and responsive percentage sizing');
} finally {
  socket.close(); await fetch(endpoint + '/json/close/' + created.id);
}
