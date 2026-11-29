import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const endpoint = `http://127.0.0.1:${process.env.CDP_PORT || 9469}`;
const pageBase = process.env.PAGE_BASE || 'http://127.0.0.1:4289/tdesign-ng';
const page = await (
  await fetch(endpoint + '/json/new?about:blank', { method: 'PUT' })
).json();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message', ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) {
    const p = pending.get(m.id);
    pending.delete(m.id);
    m.error ? p.reject(m.error) : p.resolve(m.result);
  } else if (m.method === 'Runtime.exceptionThrown')
    errors.push(m.params.exceptionDetails);
});
const call = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const evalPage = async (expression) => {
  const r = await call('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.exceptionDetails) throw Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};
const wait = async (expression) => {
  for (let i = 0; i < 80; i++) {
    if (await evalPage(`Boolean(${expression})`)) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw Error('Timeout: ' + expression);
};
try {
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Page.navigate', { url: pageBase + '/config-provider' });
  await call('Page.bringToFront');
  await wait(
    `document.querySelector('demo-config-provider-pagination .t-pagination__total')?.textContent.includes('Total 36 items')`,
  );
  const result = await evalPage(
    `({headings:[...document.querySelectorAll('.demo__title')].map(x=>x.textContent.trim()),pagination:document.querySelector('demo-config-provider-pagination').textContent,dialog:[...document.querySelectorAll('demo-config-provider-dialog .t-dialog__footer')].map(x=>x.textContent),calendar:document.querySelector('demo-config-provider-calendar').textContent,other:document.querySelector('demo-config-provider-others').textContent,input:document.querySelector('demo-config-provider-input input')?.type,date:document.querySelector('demo-config-provider-date-picker input')?.placeholder})`,
  );
  assert.equal(result.headings.length, 11);
  assert.equal(result.date, 'select date');
  assert.equal(result.input, 'password');
  assert(
    result.dialog.every((x) => x.includes('confirm') && x.includes('cancel')),
  );
  assert(result.calendar.includes('Hide Weekend'));
  assert(result.other.includes('Tree Empty Data'));
  await evalPage(
    `document.querySelector('demo-config-provider-input .t-input__suffix button').click()`,
  );
  await wait(
    `document.querySelector('demo-config-provider-input input').type==='text'`,
  );
  await evalPage(
    `document.querySelector('demo-config-provider-popconfirm t-button').click()`,
  );
  await wait(
    `document.querySelector('.t-popconfirm__buttons') || document.querySelector('.t-popconfirm')`,
  );
  assert(
    (
      await evalPage(
        `document.querySelector('demo-config-provider-popconfirm').textContent + [...document.querySelectorAll('.t-popconfirm')].map(x=>x.textContent).join('')`,
      )
    ).includes('OK'),
  );
  await evalPage(`document.body.click()`);
  await evalPage(
    `[...document.querySelectorAll('demo-config-provider-attach button')].find(x=>x.textContent.includes('Open Dialog')).click()`,
  );
  await wait(
    `document.querySelector('demo-config-provider-attach').querySelector('.t-dialog')`,
  );
  await evalPage(
    `document.querySelector('demo-config-provider-attach .t-dialog__confirm').click()`,
  );
  await wait(
    `!document.querySelector('demo-config-provider-attach [role="dialog"]') || document.querySelector('demo-config-provider-attach [role="dialog"]').style.display==='none'`,
  );
  await evalPage(`[...document.querySelectorAll('demo-config-provider-attach button')].find(x=>x.textContent.includes('Open Drawer')).click()`);
  await wait(`document.querySelector('demo-config-provider-attach .t-drawer__confirm')`);
  await evalPage(`document.querySelector('demo-config-provider-attach .t-drawer__confirm').click()`);
  await evalPage(`[...document.querySelectorAll('demo-config-provider-attach button')].find(x=>x.textContent.includes('Open Popup')).click()`);
  await wait(`document.querySelector('demo-config-provider-attach .t-popup')?.textContent.includes('Popup in configured container')`);
  const animations = await evalPage(`(() => {
    const buttons = [...document.querySelectorAll('demo-config-provider-animation button')];
    const normal = buttons.find(x=>x.textContent.trim()==='水波纹动画');
    const disabled = buttons.find(x=>x.textContent.trim()==='无水波纹动画');
    normal.click(); disabled.click();
    return { normal: normal.getAnimations().length, disabled: disabled.getAnimations().length };
  })()`);
  assert(animations.normal > 0);
  assert.equal(animations.disabled, 0);
  await call('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 1100,
    deviceScaleFactor: 1,
    mobile: false,
  });
  const shot = await call('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  writeFileSync(
    '.local-cache/config-provider-page.png',
    Buffer.from(shot.data, 'base64'),
  );
  assert.equal(errors.length, 0, JSON.stringify(errors));
  console.log(
    'PASS: 11 demos, isolated English locales, password toggle, popconfirm buttons, custom dialog attachment; zero runtime errors.',
  );
  console.log(JSON.stringify(result, null, 2).slice(0, 1600));
} finally {
  ws.close();
}
