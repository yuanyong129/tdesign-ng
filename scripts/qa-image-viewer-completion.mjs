#!/usr/bin/env node
/** ImageViewer transforms, loading and download regression.
 */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><rect width="480" height="320" fill="blue"/></svg>';
const delayed = new Set();
let retryRequests = 0;
const server = createServer((request, response) => {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Content-Type', 'image/svg+xml'); response.setHeader('Cache-Control', 'no-store');
  if (request.url === '/slow.svg') { delayed.add(response); request.on('close',()=>delayed.delete(response)); return; }
  if (request.url === '/retry.svg' && ++retryRequests === 1) response.end('not an image');
  else response.end(svg);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const fixtureBase = `http://127.0.0.1:${server.address().port}`;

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
  await send('Runtime.enable');await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1365,height:900,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:base+'/image-viewer'});await send('Page.bringToFront');
  let ready=false;for(let i=0;i<100;i++){try{ready=await evaluate(`!!document.querySelector('demo-image-viewer-lifecycle')&&!!window.ng`);}catch{}if(ready)break;await new Promise(r=>setTimeout(r,100));}
  assert.ok(ready,'completion demo loads');
  const results=await evaluate(`(async()=>{
    const root=document.querySelector('demo-image-viewer-lifecycle'),demo=ng.getComponent(root),original=demo.images().slice();
    const apply=async()=>{ng.applyChanges(demo);await new Promise(r=>setTimeout(r,20));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};
    const settle=async()=>{await apply();await new Promise(r=>setTimeout(r,250));await apply();};
    const viewer=()=>demo.viewer(),ctx=()=>viewer().interactionElement(),main=()=>ctx().querySelectorAll('.t-image-viewer__modal-image')[ctx().querySelectorAll('.t-image-viewer__modal-image').length-1];
    demo.target.set('body');demo.visible.set(true);await settle();const checks={};
    const near=(a,b)=>Math.abs(a-b)<.01;
    for(const bad of [NaN,Infinity,-1,0]){
      demo.scale.set({min:bad,max:bad,step:bad,defaultScale:bad});await apply();
      checks.invalidScale=(checks.invalidScale??true)&&viewer().scaleConfig().min===.5&&viewer().scaleConfig().max===2&&viewer().scale()===1;
    }
    demo.scale.set(Object.freeze({min:2,max:1,step:.1,defaultScale:99}));await apply();checks.reversedScale=viewer().scale()===2&&viewer().scaleConfig().max===2;
    viewer().zoomOut();checks.reversedScale&&=viewer().scale()===2;
    demo.scale.set({min:.1,max:3,step:.1,defaultScale:.1});await apply();for(let i=0;i<9;i++)viewer().zoomIn();await apply();
    checks.precision=viewer().scale()===1&&viewer().scalePercent()==='100';for(let i=0;i<100;i++)viewer().zoomIn();checks.max=viewer().scale()===3;
    for(let i=0;i<100;i++)viewer().zoomOut();checks.min=viewer().scale()===.1;
    demo.scale.set(undefined);await settle();
    const wheel=(delta,x,y)=>main().dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:delta,clientX:x,clientY:y}));
    let rect=main().getBoundingClientRect();const point={x:rect.left+rect.width*.75,y:rect.top+rect.height*.5};
    wheel(-100,point.x,point.y);await settle();let after=main().getBoundingClientRect();
    checks.wheelAnchor=near(viewer().scale(),1.2)&&Math.abs((point.x-after.left)/after.width-.75)<.01;
    const previous=viewer().scale();wheel(0,point.x,point.y);await apply();checks.zeroWheel=viewer().scale()===previous;
    viewer().resetAll();viewer().rotateImage();viewer().toggleMirror();await settle();checks.transform=viewer().rotate()===-90&&viewer().mirror()===-1;
    // Pointer increments are in parent coordinates even after mirror, rotate and ancestor scaling.
    let pid=50;const down=(extra={})=>{const r=main().getBoundingClientRect();const p={pointerId:++pid,clientX:r.x+r.width/2,clientY:r.y+r.height/2};main().dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,isPrimary:true,button:0,buttons:1,...p,...extra}));return p;};
    const move=(p,dx,dy,extra={})=>document.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,isPrimary:true,buttons:1,pointerId:p.pointerId,clientX:p.clientX+dx,clientY:p.clientY+dy,...extra}));
    const up=p=>document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:p.pointerId}));
    let p=down();move(p,40,30);await settle();up(p);checks.mirrorDrag=near(viewer().translate().x,40)&&near(viewer().translate().y,30);
    viewer().resetAll();await settle();ctx().style.transform='scale(.8)';p=down();move(p,32,24);await apply();up(p);checks.scaledDrag=near(viewer().translate().x,40)&&near(viewer().translate().y,30);ctx().style.removeProperty('transform');
    viewer().resetAll();await apply();p=down({button:2});move(p,40,20);await apply();checks.secondary=viewer().translate().x===0;
    p=down({isPrimary:false});move(p,40,20);await apply();checks.secondary&&=viewer().translate().x===0;
    p=down();move({...p,pointerId:p.pointerId+1},30,30);await apply();checks.pointerIdentity=viewer().translate().x===0;
    main().dispatchEvent(new PointerEvent('lostpointercapture',{pointerId:p.pointerId}));move(p,30,30);await apply();checks.captureCleanup=!viewer().dragCleanup&&viewer().translate().x===0;
    demo.draggable.set(false);await apply();p=down();move(p,30,30);await apply();checks.draggableFalse=!viewer().dragCleanup&&viewer().translate().x===0;
    demo.draggable.set(true);await apply();p=down();document.dispatchEvent(new PointerEvent('pointercancel',{pointerId:p.pointerId}));checks.pointerCancel=!viewer().dragCleanup;
    p=down();viewer().zoomIn();checks.zoomStopsDrag=!viewer().dragCleanup;
    // A thumbnail load never means the main image has loaded; old requests cannot change a new source.
    const unique=original[0].mainImage+'#main',thumb=original[1].mainImage+'#thumb';demo.images.set([{mainImage:unique,thumbnail:thumb,download:false}]);demo.index.set(0);await apply();
    let request=viewer().imageRequest();viewer().loaded.set(false);viewer().imageFailed.set(false);viewer().handleImageLoad(request,true);
    checks.thumbnailIsolation=!viewer().loaded()&&!viewer().imageFailed();viewer().handleImageError(request,true);checks.thumbnailIsolation&&=viewer().thumbnailFailed()&&!viewer().imageFailed();
    viewer().handleImageLoad(request);checks.mainLoad=viewer().loaded()&&!viewer().imageFailed();
    const oldMain=main();demo.images.set([{mainImage:original[2].mainImage+'#new',download:false}]);await apply();viewer().loaded.set(false);viewer().imageFailed.set(false);
    oldMain.dispatchEvent(new Event('error'));oldMain.dispatchEvent(new Event('load'));viewer().handleImageError(request);viewer().handleImageLoad(request);await apply();
    checks.staleRequest=!viewer().loaded()&&!viewer().imageFailed()&&main()!==oldMain;
    request=viewer().imageRequest();viewer().handleImageError(request);await apply();checks.error=!!ctx().querySelector('.t-image-viewer__img-error t-button button')&&getComputedStyle(main()).display==='none';
    const failed=main(),id=request.id;ctx().querySelector('.t-image-viewer__img-error t-button button').click();await settle();checks.retry=viewer().imageRequest().id!==id&&main()!==failed&&viewer().loaded()&&!viewer().imageFailed();
    demo.images.set([{mainImage:original[0].mainImage,isSvg:true,download:false}]);await settle();checks.svg=main().tagName==='IMG'&&main().classList.contains('t-image-viewer__modal-image-svg')&&viewer().loaded();
    checks.singleTitle=!!ctx().querySelector('.viewer-editor input');
    demo.images.set([]);await apply();checks.emptyNoRequest=!ctx().querySelector('img.t-image-viewer__modal-image');
    demo.images.set(original);demo.mode.set('modeless');demo.panelSize.set({minWidth:1100,minHeight:2000});await settle();
    const dialog=ctx().querySelector('.t-dialog'),dr=dialog.getBoundingClientRect();checks.viewerScale=dr.width>=1099&&dr.width<=innerWidth*.9+1&&dr.height<=innerHeight*.9+1&&dr.height>=innerHeight*.8-1;
    demo.panelSize.set({minWidth:NaN,minHeight:-1});await apply();checks.invalidViewerScale=viewer().modelessStyle().minWidth==='min(90vw, 0px)'&&viewer().modelessStyle().minHeight==='min(80vh, 0px)';
    const next=ctx().querySelector('t-button[aria-label="下一张"] button');next.click();await apply();checks.modelessNavigation=viewer().innerIndex()===1;
    const oldScale=viewer().scale();rect=main().getBoundingClientRect();wheel(-100,rect.x+rect.width/2,rect.y+rect.height/2);await apply();checks.modelessWheel=viewer().scale()>oldScale;
    // Mock only browser download sinks; verify ownership, exact URL release and asynchronous cancellation.
    const create=URL.createObjectURL,revoke=URL.revokeObjectURL,click=HTMLAnchorElement.prototype.click,fetchOriginal=window.fetch;
    const created=[],revoked=[],clicks=[],requests=[];
    URL.createObjectURL=function(blob){const url=create.call(URL,blob);created.push(url);return url;};
    URL.revokeObjectURL=function(url){revoked.push(url);return revoke.call(URL,url);};
    HTMLAnchorElement.prototype.click=function(){clicks.push({href:this.href,name:this.download,policy:this.referrerPolicy});};
    try{
      const file=new File([decodeURIComponent(original[0].mainImage.split(',')[1])],'sample.svg',{type:'image/svg+xml'});
      demo.images.set([{mainImage:file,thumbnail:file,download:true}]);demo.index.set(0);await settle();
      const preview=viewer().currentSrc();checks.fileCache=created.filter(u=>u===preview).length===1&&ctx().querySelector('img').src.startsWith('blob:');
      const count=clicks.length;viewer().handleDownload();await apply();checks.fileDownload=clicks.length===count+1&&clicks.at(-1).name==='sample.svg';
      const temporary=clicks.at(-1).href;await new Promise(r=>setTimeout(r,1100));checks.temporaryRelease=revoked.filter(u=>u===temporary).length===1&&!revoked.includes(preview);
      let override=0;const subscription=viewer().download.subscribe(source=>{if(source===file)override++;});const before=clicks.length;viewer().handleDownload();await apply();
      checks.downloadOverride=override===1&&clicks.length===before;subscription.unsubscribe();
      demo.images.set([{mainImage:'./download%20image.png?q=1#hash',download:true}]);await apply();viewer().handleDownload();await apply();
      checks.sameOrigin=clicks.at(-1).name==='download image.png'&&clicks.at(-1).href.includes('download%20image.png');
      checks.fileRelease=revoked.filter(u=>u===preview).length===1;
      demo.images.set([{mainImage:original[0].mainImage,download:false}]);await apply();const disabled=clicks.length;viewer().handleDownload();checks.downloadDisabled=clicks.length===disabled;
      window.fetch=(url,options)=>new Promise((resolve,reject)=>{requests.push({url,options,resolve,reject});options.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true});});
      demo.images.set([{mainImage:'https://download.invalid/remote.png',download:true}]);await apply();viewer().handleDownload();await apply();
      checks.corsRequest=requests.at(-1).options.credentials==='omit'&&requests.at(-1).options.mode==='cors';
      const remote=requests.at(-1);remote.resolve(new Response(new Blob(['image'],{type:'image/png'})));await apply();checks.corsBlob=clicks.at(-1).name==='remote.png'&&clicks.at(-1).href.startsWith('blob:');
      viewer().handleDownload();await apply();const closeRequest=requests.at(-1),closeCount=clicks.length;demo.visible.set(false);await apply();checks.closeAbort=closeRequest.options.signal.aborted&&clicks.length===closeCount;
      demo.visible.set(true);await settle();viewer().handleDownload();await apply();const changeRequest=requests.at(-1);demo.images.set(original);await apply();checks.sourceAbort=changeRequest.options.signal.aborted;
      demo.images.set([{mainImage:'https://download.invalid/fail.png',download:true}]);await apply();viewer().handleDownload();await apply();requests.at(-1).resolve(new Response('',{status:403}));await apply();checks.httpFailure=!viewer().downloadManager.pending;
      viewer().handleDownload();await apply();requests.at(-1).reject(new Error('CORS'));await apply();checks.networkFailure=!viewer().downloadManager.pending;
      viewer().handleDownload();await apply();const last=requests.at(-1);demo.mounted.set(false);await apply();checks.destroyAbort=last.options.signal.aborted;
    }finally{URL.createObjectURL=create;URL.revokeObjectURL=revoke;HTMLAnchorElement.prototype.click=click;window.fetch=fetchOriginal;}
    demo.mounted.set(true);demo.mode.set('modal');demo.images.set(original);demo.scale.set(undefined);demo.panelSize.set(undefined);demo.visible.set(true);demo.index.set(0);await settle();
    window.completeViewerFixture={demo,viewer,ctx,main,apply,settle,original};return checks;
  })()`);
  console.log(JSON.stringify(results,null,2));for(const [name,passed] of Object.entries(results))assert.equal(passed,true,name);
  // Real network timing: a loaded thumbnail must stay visible until the main resource finishes.
  await evaluate(`(async()=>{const f=completeViewerFixture;f.demo.images.set([{mainImage:'${fixtureBase}/slow.svg',thumbnail:'${fixtureBase}/thumb.svg',download:false}]);await f.settle();})()`);
  assert.ok(await evaluate(`!completeViewerFixture.viewer().loaded()&&!completeViewerFixture.viewer().imageFailed()&&getComputedStyle(completeViewerFixture.ctx().querySelector('img.t-image-viewer__modal-image')).display!=='none'`),'real thumbnail waits for slow main');
  await evaluate(`(async()=>{const f=completeViewerFixture;f.demo.images.set([{mainImage:'${fixtureBase}/second.svg',download:false}]);await f.settle();})()`);
  for(const response of delayed)response.end(svg);delayed.clear();
  await evaluate(`completeViewerFixture.settle()`);
  assert.ok(await evaluate(`completeViewerFixture.viewer().loaded()&&completeViewerFixture.main().src.endsWith('/second.svg')`),'late network response cannot replace current image');
  await evaluate(`(async()=>{const f=completeViewerFixture;f.demo.images.set([{mainImage:'${fixtureBase}/retry.svg',download:false}]);await f.settle();})()`);
  assert.ok(await evaluate(`completeViewerFixture.viewer().imageFailed()`),'real decoding failure shows retry');
  await evaluate(`(async()=>{const f=completeViewerFixture;f.ctx().querySelector('.t-image-viewer__img-error t-button button').click();await f.settle();})()`);
  assert.ok(await evaluate(`completeViewerFixture.viewer().loaded()&&!completeViewerFixture.viewer().imageFailed()`),'real retry recovers');
  await evaluate(`(async()=>{const f=completeViewerFixture;f.demo.images.set(f.original);await f.settle();})()`);
  // Native mouse, pen and touch run against the same image controls as users.
  for(const pointerType of ['mouse','pen']){
    await evaluate(`(async()=>{const f=completeViewerFixture;f.viewer().resetAll();await f.settle();})()`);
    const point=await evaluate(`(()=>{const r=completeViewerFixture.main().getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point,pointerType});
    await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',buttons:1,clickCount:1,pointerType});
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x+36,y:point.y+24,buttons:1,pointerType});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x+36,y:point.y+24,button:'left',buttons:0,clickCount:1,pointerType});
    await evaluate(`completeViewerFixture.apply()`);
    const native=await evaluate(`({translate:completeViewerFixture.viewer().translate(),drag:!!completeViewerFixture.viewer().dragCleanup,loaded:completeViewerFixture.viewer().loaded(),src:completeViewerFixture.main().src,top:completeViewerFixture.viewer().isTop()})`);
    assert.ok(Math.abs(native.translate.x-36)<1&&!native.drag,pointerType+' native drag '+JSON.stringify(native));
  }
  await send('Emulation.setTouchEmulationEnabled',{enabled:true});
  await evaluate(`(async()=>{completeViewerFixture.viewer().resetAll();await completeViewerFixture.settle();})()`);
  const point=await evaluate(`(()=>{const r=completeViewerFixture.main().getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,id:1};})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...point,x:point.x+30}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await evaluate(`completeViewerFixture.apply()`);
  assert.ok(await evaluate(`Math.abs(completeViewerFixture.viewer().translate().x-30)<1`),'native single touch drag');
  const first={...point,x:point.x-40,id:2},second={...point,x:point.x+40,id:3};
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[first,second]});await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...first,x:first.x-20},{...second,x:second.x+20}]});await send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await evaluate(`completeViewerFixture.apply()`);
  assert.ok(await evaluate(`completeViewerFixture.viewer().scale()>1&&!completeViewerFixture.viewer().pinchDistance&&!completeViewerFixture.viewer().dragCleanup`),'native pinch and cancel');
  await send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await evaluate(`(async()=>{const f=completeViewerFixture;f.demo.mode.set('modeless');f.demo.panelSize.set({minWidth:640,minHeight:400});await f.settle();})()`);
  assert.ok(await evaluate(`(()=>{const nav=completeViewerFixture.ctx().querySelector('.t-image-viewer-mini__navigation'),r=nav.getBoundingClientRect();return nav.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})()`),'scaled image does not cover modeless navigation');
  if(process.env.SHOT){const {writeFileSync}=await import('node:fs');const {data}=await send('Page.captureScreenshot',{format:'png'});writeFileSync('.local-cache/image-viewer-completion.png',Buffer.from(data,'base64'));}
  assert.deepEqual(failures,[],'no unhandled browser exceptions');console.log('PASS ImageViewer completion: transforms, requests, downloads, native mouse/pen/touch/pinch');
}finally{socket.close();await fetch(endpoint+'/json/close/'+created.id);for(const response of delayed)response.destroy();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
