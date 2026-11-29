#!/usr/bin/env node
/** Dialog 挂载、局部坐标与实例所有权回归。
 * 前置：文档开发服务与 headless-edge；PORT=4307 CDP_PORT=9477 node scripts/qa-dialog-attachment.mjs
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
  await send('Page.navigate', { url: base + '/dialog' }); await send('Page.bringToFront');
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try { ready = await evaluate(`!!document.querySelector('demo-dialog-attachment') && !!window.ng`); } catch { /* navigation */ }
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(ready, 'Dialog attachment demo must load');
  const result = await evaluate(`(async () => {
    const root = document.querySelector('demo-dialog-attachment'), demo = ng.getComponent(root);
    const a = demo.zoneA().nativeElement, b = demo.zoneB().nativeElement;
    root.scrollIntoView({ behavior: 'instant', block: 'start' });
    const apply = async () => { ng.applyChanges(demo); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); };
    const dialog = () => demo.dialog(), ctx = () => dialog().ctx()?.nativeElement;
    const locked = () => document.documentElement.classList.contains('cdk-global-scrollblock');
    const own = () => ctx()?.closest('[data-t-dialog-attachment]');
    const close = async () => { demo.visible.set(false); demo.second().hide(); await apply(); };
    const fit = (target, element) => {
      const r = target.getBoundingClientRect(), e = element.getBoundingClientRect();
      const sx = r.width / target.offsetWidth, sy = r.height / target.offsetHeight;
      return Math.abs(e.left - r.left - target.clientLeft * sx) < 2 && Math.abs(e.top - r.top - target.clientTop * sy) < 2
        && Math.abs(e.width - target.clientWidth * sx) < 2 && Math.abs(e.height - target.clientHeight * sy) < 2;
    };
    const original = a.querySelector('.dialog-original-action');
    const openedStates = [];
    const subscription = dialog().opened.subscribe(() => {
      const mask = ctx()?.querySelector('.t-dialog__mask');
      openedStates.push(!!mask && fit(a, mask) && ctx().classList.contains('t-dialog__ctx--absolute') && !locked());
    });
    root.querySelector('.dialog-attach-open button').focus(); demo.visible.set(true); await apply();
    await new Promise(resolve => setTimeout(resolve, 350));
    const context = ctx(), input = context.querySelector('input');
    const openedMounted = openedStates.length === 1 && openedStates[0]; subscription.unsubscribe();
    input.value = 'keep-draft'; input.dispatchEvent(new Event('input', { bubbles: true })); await apply(); input.focus();
    const local = own()?.parentElement === a && ctx().classList.contains('t-dialog__ctx--absolute') && !locked()
      && !ctx().hasAttribute('aria-modal') && a.style.position === 'relative' && fit(a, own()) && fit(a, ctx().querySelector('.t-dialog__mask'));
    const counts = [demo.opened(), demo.closed()];
    demo.target.set(b); await apply();
    ctx().querySelector('.dialog-attach-counter button').click(); await apply();
    const moved = ctx() === context && ctx().querySelector('input') === input && input.value === 'keep-draft'
      && own().parentElement === b && a.style.position === '' && b.style.position === '' && a.contains(original)
      && demo.count() === 1 && demo.opened() === counts[0] && demo.closed() === counts[1];
    input.focus(); demo.target.set(() => a); await apply();
    const focus = document.activeElement === input && own().parentElement === a;
    a.scrollTop = 90; a.dispatchEvent(new Event('scroll')); await apply();
    const scrolled = fit(a, own()) && fit(a, ctx().querySelector('.t-dialog__mask')) && a.scrollTop === 90;
    a.style.height = '280px'; a.style.transform = 'translate(9px, 7px) scale(.85)'; await apply();
    await new Promise(resolve => setTimeout(resolve, 100));
    const resized = fit(a, own());
    demo.local.set(false); await apply();
    const viewportRect = ctx().querySelector('.t-dialog__mask').getBoundingClientRect();
    const viewport = locked() && ctx().classList.contains('t-dialog__ctx--fixed') && ctx().getAttribute('aria-modal') === 'true'
      && Math.abs(viewportRect.left) < 2 && Math.abs(viewportRect.top) < 2 && Math.abs(viewportRect.width - document.documentElement.clientWidth) < 2 && Math.abs(viewportRect.height - innerHeight) < 2;
    demo.mode.set('full-screen'); demo.local.set(true); await apply();
    await new Promise(resolve => setTimeout(resolve, 350));
    const full = locked() && !ctx().classList.contains('t-dialog__ctx--absolute') && Math.abs(ctx().querySelector('.t-dialog').getBoundingClientRect().height - innerHeight) < 2;
    demo.mode.set('modeless'); await apply();
    const modeless = !locked() && !ctx().querySelector('.t-dialog__mask') && ctx().classList.contains('t-dialog__ctx--fixed');
    demo.mode.set('normal'); await apply();
    const normal = !locked() && !dialog().trapFocus() && !ctx().querySelector('.t-dialog__wrap') && own().style.display === 'contents' && getComputedStyle(ctx()).position !== 'fixed';
    demo.mode.set('modal'); demo.target.set(undefined); await apply();
    const inline = !own() && dialog().host.nativeElement.contains(context) && !ctx().classList.contains('t-dialog__ctx--absolute') && locked();
    let invalid = true;
    const foreign = document.implementation.createHTMLDocument().body;
    for (const target of ['[', '#missing-dialog-attachment', () => { throw new Error('fixture'); }, document.createElement('div'), foreign, input, context, dialog().host.nativeElement, null]) {
      demo.target.set(target); await apply(); invalid &&= !own() && dialog().host.nativeElement.contains(ctx()) && ctx() === context;
    }
    demo.target.set('body'); await apply();
    const body = own()?.parentElement === document.body && locked() && document.elementFromPoint(12, 25)?.closest('.t-dialog__ctx') === ctx();
    demo.target.set('#dialog-attach-a'); await apply();
    demo.secondTarget.set('#dialog-attach-a'); demo.second().show(); await apply();
    const sameScope = !dialog().isTop() && demo.second().isTop() && a.querySelectorAll('[data-t-dialog-attachment]').length === 2;
    demo.zIndex.set(2700); await apply();
    const layerUpdate = dialog().isTop() && !demo.second().isTop() && own().style.zIndex === '2700';
    demo.zIndex.set(2500); await apply();
    await close();
    const leases = a.style.position === '' && a.contains(original) && !locked();
    a.style.setProperty('position', 'static', 'important'); demo.visible.set(true); demo.second().show(); await apply();
    demo.visible.set(false); await apply(); const oneLease = a.style.position === 'relative';
    demo.second().hide(); await apply();
    const priority = oneLease && a.style.position === 'static' && a.style.getPropertyPriority('position') === 'important';
    a.style.removeProperty('position'); a.style.removeProperty('transform'); a.style.removeProperty('height'); a.scrollTop = 0;
    demo.visible.set(true); demo.secondTarget.set('#dialog-attach-b'); demo.second().show(); await apply();
    const independent = dialog().isTop() && demo.second().isTop();
    const confirmations = demo.confirms(); ctx().querySelector('.t-dialog__confirm button').click(); await apply();
    const independentAction = demo.confirms() === confirmations + 1;
    demo.local.set(false); await apply();
    const globalPriority = dialog().isTop() && !demo.second().isTop() && !demo.second().trapFocus();
    demo.local.set(true); await apply(); demo.second().hide(); await apply();
    a.style.position = 'sticky'; await close(); const external = a.style.position === 'sticky'; a.style.removeProperty('position');
    const dynamic = document.createElement('div'); dynamic.id = 'dialog-dynamic-target'; dynamic.style.cssText = 'width:400px;height:300px'; root.append(dynamic);
    demo.target.set('#dialog-dynamic-target'); demo.visible.set(true); await apply();
    const retainedInput = ctx().querySelector('input');
    const replacement = dynamic.cloneNode(); replacement.style.removeProperty('position'); dynamic.replaceWith(replacement); dialog().update(); await apply();
    const replaced = own().parentElement === replacement && ctx().querySelector('input') === retainedInput && !dynamic.querySelector('[data-t-dialog-attachment]') && dynamic.style.position === '';
    replacement.remove(); dialog().update(); await apply();
    const removed = !own() && ctx().isConnected && ctx().querySelector('input') === retainedInput && replacement.style.position === '';
    const mainWrapper = own();
    demo.visible.set(false); demo.lazy.set(true); demo.destroy.set(true); await apply();
    const destroyed = !ctx() && !mainWrapper?.isConnected;
    demo.target.set(a); demo.visible.set(true); await apply();
    const recreated = !!ctx() && ctx() !== context && ctx().querySelector('input') !== input;
    const detached = ctx(); demo.mounted.set(false); await apply();
    const disposed = !detached.isConnected && a.style.position === '' && !a.querySelector('[data-t-dialog-attachment]') && !locked();
    demo.mounted.set(true); demo.visible.set(false); demo.lazy.set(false); demo.destroy.set(false); await apply();
    demo.target.set(b); demo.visible.set(true); await apply();
    original.scrollIntoView({ behavior: 'instant', block: 'center' }); await apply();
    const point = original.querySelector('button').getBoundingClientRect();
    window.dialogAttachFixture = { demo, ctx };
    return { openedMounted, local, moved, focus, scrolled, resized, viewport, full, modeless, normal, inline, invalid, body, sameScope, layerUpdate, leases, priority,
      independent, independentAction, globalPriority, external, replaced, removed, destroyed, recreated, disposed,
      outside: { x: point.left + point.width / 2, y: point.top + point.height / 2 } };
  })()`);
  for (const [key, value] of Object.entries(result)) if (key !== 'outside') assert.equal(value, true, `Dialog attachment: ${key}`);
  console.log('PASS Dialog attachment: target resolution/fallback, existing nodes/drafts/focus/bindings, local geometry/scroll/resize/scale, viewport/fullscreen/normal, scopes/stack/leases/style ownership, replacement/disposal');
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...result.outside });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...result.outside, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...result.outside, button: 'left', clickCount: 1 });
  assert.equal(await evaluate('dialogAttachFixture.demo.original()'), 1, 'Outside the local target must remain interactive');
  await evaluate(`(() => { const ctx = dialogAttachFixture.ctx(); ctx.querySelector('.t-dialog__confirm button').focus(); })()`);
  const tab = async (shift = false) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: shift ? 8 : 0 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: shift ? 8 : 0 });
  };
  await tab();
  assert.ok(await evaluate(`document.activeElement === dialogAttachFixture.ctx().querySelector('[data-t-dialog-close]')`), 'Moved focus trap wraps Tab to the first control');
  await tab(true);
  assert.ok(await evaluate(`document.activeElement === dialogAttachFixture.ctx().querySelector('.t-dialog__confirm button')`), 'Moved focus trap wraps Shift+Tab to the final action');
  const points = await evaluate(`(async () => {
    await new Promise(resolve => setTimeout(resolve, 350));
    const ctx = dialogAttachFixture.ctx(), r = ctx.querySelector('.t-dialog__wrap').getBoundingClientRect(), p = ctx.querySelector('input').getBoundingClientRect();
    return { mask: { x: r.left + 6, y: r.top + 6 }, inside: { x: p.left + p.width / 2, y: p.top + p.height / 2 } };
  })()`);
  if (process.env.SHOT) {
    const { writeFile } = await import('node:fs/promises');
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile('.local-cache/dialog-attachment.png', Buffer.from(shot.data, 'base64'));
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...points.inside });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...points.inside, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...points.mask, buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...points.mask, button: 'left', clickCount: 1 });
  assert.ok(await evaluate('dialogAttachFixture.demo.visible()'), 'Dragging from the panel onto the backdrop must not close it');
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...points.mask, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...points.mask, button: 'left', clickCount: 1 });
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(await evaluate('dialogAttachFixture.demo.visible()'), false, 'A real local backdrop click closes the accepted dialog');
  await evaluate(`(async () => {
    const {demo} = dialogAttachFixture; demo.secondTarget.set('#dialog-attach-a'); demo.second().show(); demo.visible.set(true);
    ng.applyChanges(demo); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    document.querySelector('demo-dialog-attachment .dialog-attach-open button').focus();
  })()`);
  const escape = async () => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await evaluate('(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})()');
  };
  await escape();
  assert.ok(await evaluate('dialogAttachFixture.demo.visible() && dialogAttachFixture.demo.second().innerVisible()'), 'Escape outside local contexts must not close either dialog');
  await evaluate(`dialogAttachFixture.ctx().querySelector('.t-dialog__confirm button').focus()`);
  await escape();
  assert.ok(await evaluate('!dialogAttachFixture.demo.visible() && dialogAttachFixture.demo.second().innerVisible()'), 'Escape must close the focused local context only');
  await evaluate(`dialogAttachFixture.demo.second().ctx().nativeElement.querySelector('[data-t-dialog-close]').focus()`);
  await escape();
  assert.equal(await evaluate('dialogAttachFixture.demo.second().innerVisible()'), false, 'Escape closes the other local context independently');
  await evaluate(`(async () => { const {demo} = dialogAttachFixture; demo.visible.set(false); ng.applyChanges(demo); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); delete window.dialogAttachFixture; })()`);
  assert.deepEqual(failures, [], 'No browser exceptions');
  console.log('PASS Dialog attachment: native outside click, Tab/Shift+Tab after reparenting, backdrop click/drag guard, scoped Escape');
} finally {
  socket.close(); await fetch(endpoint + '/json/close/' + created.id);
}
