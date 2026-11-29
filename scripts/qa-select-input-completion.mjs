#!/usr/bin/env node
/** SelectInput completion regression.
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
  await send('Runtime.enable');await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1365,height:1000,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:base+'/select-input'});await send('Page.bringToFront');
  let ready=false;for(let i=0;i<100;i++){try{ready=await evaluate(`!!document.querySelector('demo-select-input-completion')&&!!window.ng`);}catch{}if(ready)break;await new Promise(r=>setTimeout(r,100));}
  assert.ok(ready,'SelectInput completion demo loads');
  const checks=await evaluate(`(async()=>{
    const root=document.querySelector('demo-select-input-completion'),demo=ng.getComponent(root),a=root.querySelector('#select-input-target-a'),b=root.querySelector('#select-input-target-b');
    root.scrollIntoView({behavior:'instant',block:'center'});
    const apply=async()=>{ng.applyChanges(demo);await new Promise(r=>setTimeout(r,20));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};
    const select=()=>demo.select(),host=()=>root.querySelector('.completion-select'),input=()=>host().querySelector('input'),popup=()=>select().popup(),overlay=()=>popup().getOverlay();
    const key=async(key,target=input(),extra={})=>{const e=new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key,code:key,...extra});target.dispatchEvent(e);await apply();return e;};
    const edit=async text=>{input().value=text;input().dispatchEvent(new InputEvent('input',{bubbles:true}));await apply();};
    const out={};const events=[],contexts=[];select().popupVisibleChange.subscribe(v=>events.push(v));select().popupVisibleChangeContext.subscribe(c=>contexts.push(c));
    const callbacks=[];demo.popupOptions.set({attach:a,onVisibleChange:(v,c)=>callbacks.push({v,trigger:c.trigger,e:!!c.e})});await apply();
    input().focus();const down=await key('ArrowDown');out.keyboardOpen=select().isPopupVisible()&&popup().isVisible()&&down.defaultPrevented&&contexts.at(-1).trigger==='trigger-element-focus';
    out.aria=input().getAttribute('aria-expanded')==='true'&&overlay().querySelector('#'+input().getAttribute('aria-controls'))?.getAttribute('role')==='dialog';
    out.attach=!!a.querySelector('[data-t-popup-attachment]')&&a.contains(overlay());
    const first=overlay().querySelector('.panel-first button'),second=overlay().querySelector('.panel-second button'),draft=overlay().querySelector('input');
    const focusCount=demo.focuses(),blurCount=demo.blurs();first.focus();await apply();second.focus();await apply();input().focus();await apply();
    out.focusBoundary=demo.focuses()===focusCount&&demo.blurs()===blurCount;
    draft.value='panel draft';draft.dispatchEvent(new InputEvent('input',{bubbles:true}));draft.focus();await apply();
    const panel=overlay(),proposals=events.length;demo.attachTo('select-input-target-b');await apply();
    out.migration=overlay()===panel&&b.contains(panel)&&panel.querySelector('input')===draft&&draft.value==='panel draft'&&document.activeElement===draft&&events.length===proposals;
    let clicks=0,scrolls=0,bottoms=0;
    demo.popupOptions.set({attach:b,zIndex:3900,overlayClassName:['select-probe-root'],overlayInnerClassName:{'select-probe-inner':true},showArrow:true,
      overlayStyle:{borderRadius:'13px'},overlayInnerStyle:{width:'420px',maxHeight:'120px',overflow:'auto'},onOverlayClick:()=>clicks++,onScroll:()=>scrolls++,onScrollToBottom:()=>bottoms++,
      popperOptions:{placement:'top-start',modifiers:[{name:'offset',options:{offset:[0,18]}},{name:'flip',enabled:false}]}});await apply();
    const content=overlay().querySelector('.t-popup__content');out.styles=overlay().classList.contains('select-probe-root')&&content.classList.contains('select-probe-inner')&&content.style.width==='420px'&&content.style.maxHeight==='120px'&&overlay().style.borderRadius==='13px'&&overlay().style.zIndex==='3900'&&!!content.querySelector('.t-popup__arrow');
    await Promise.all(overlay().getAnimations().map(animation=>animation.finished.catch(()=>{})));
    const box=host().querySelector('.t-input').getBoundingClientRect(),panelRect=overlay().getBoundingClientRect();out.position=panelRect.bottom<box.top&&Math.abs(box.top-panelRect.bottom-18)<3;
    overlay().querySelector('.panel-first button').click();await apply();out.overlayCallback=clicks===1&&demo.count()===1;
    Object.defineProperties(content,{scrollHeight:{configurable:true,value:300},clientHeight:{configurable:true,value:100},scrollTop:{configurable:true,writable:true,value:200}});
    content.dispatchEvent(new Event('scroll'));await new Promise(r=>setTimeout(r,120));out.scrollCallbacks=scrolls===1&&bottoms===1;
    demo.popupOptions.set({attach:b,overlayInnerStyle:(trigger,panel)=>({width:'333px',color:'rgb(12, 34, 56)'})});await apply();out.functionStyle=overlay().querySelector('.t-popup__content').style.width==='333px';
    const same=overlay();b.style.transform='translate(12px,8px) scale(.8)';select().update();await apply();await Promise.all(overlay().getAnimations().map(animation=>animation.finished.catch(()=>{})));const panelWidth=overlay().getBoundingClientRect().width;out.scaledAttach=Math.abs(panelWidth-333)<4;
    b.style.removeProperty('transform');select().update();await apply();
    let invalid=true;const foreign=document.implementation.createHTMLDocument().body;
    for(const attach of ['[',()=>{throw Error('resolver')},document.createElement('div'),foreign]){
      demo.popupOptions.set({attach});await apply();invalid&&=!!overlay()&&!overlay().closest('[data-t-popup-attachment]');
    }out.invalidAttach=invalid;
    demo.popupOptions.set({attach:b});await apply();
    const callbackContexts=[];demo.popupOptions.set({attach:b,onVisibleChange:(visible,context)=>callbackContexts.push({visible,context})});await apply();
    input().dispatchEvent(new MouseEvent('click',{bubbles:true}));await apply();out.editableClickNoProposal=select().isPopupVisible()&&callbackContexts.length===0;
    input().addEventListener('keydown',e=>e.preventDefault(),{once:true,capture:true});await key('Escape');out.preventedEscape=select().isPopupVisible();
    await key('Escape',input(),{repeat:true});await key('Escape',input(),{isComposing:true});out.escapeGuards=select().isPopupVisible();
    demo.visible.set(true);demo.accept.set(false);await apply();const old=events.length;await key('Escape');out.rejectClose=events.length===old+1&&select().isPopupVisible()&&popup().isVisible();
    demo.keyword.set('保留关键字');await apply();await key('Escape');out.rejectClose&&=demo.keyword()==='保留关键字';
    demo.visible.set(false);await apply();out.programSync=events.length===old+2&&!popup().isVisible();
    demo.reserve.set(true);demo.accept.set(true);demo.keyword.set('保留');demo.visible.set(true);await apply();await key('Escape');out.reserve=demo.keyword()==='保留'&&!select().isPopupVisible();
    demo.reserve.set(false);demo.visible.set(true);await apply();await key('Escape');out.clearOnClose=demo.keyword()==='';
    demo.visible.set(true);await apply();const panelFocus=overlay().querySelector('.panel-first button');panelFocus.focus();await apply();await key('Escape',panelFocus);out.panelEscape=!popup().isVisible()&&document.activeElement===input();
    demo.visible.set(true);await apply();let editor=overlay().querySelector('.panel-draft input');editor.focus();await key('Escape',editor);out.nestedEditorEscape=!popup().isVisible()&&document.activeElement===input();
    demo.visible.set(true);await apply();editor=overlay().querySelector('.panel-draft input');editor.addEventListener('keydown',e=>e.preventDefault(),{once:true,capture:true});await key('Escape',editor);out.nestedEditorPrevent=popup().isVisible();
    await key('Escape',editor);out.nestedEditorPrevent&&=!popup().isVisible();
    // Context is forwarded exactly once for native Popup triggers, including configured delays.
    const triggerEvents=[];demo.multiple.set(false);demo.keyword.set('');demo.visible.set(false);await apply();
    demo.popupOptions.set({trigger:'hover',delay:[60,60],onVisibleChange:(v,c)=>triggerEvents.push({v,trigger:c.trigger})});await apply();
    const popupHost=host().querySelector('t-popup');popupHost.dispatchEvent(new MouseEvent('mouseenter'));await apply();out.delayedHover=!popup().isVisible();
    await new Promise(r=>setTimeout(r,75));await apply();out.delayedHover&&=popup().isVisible()&&triggerEvents.at(-1).trigger==='hover';
    popupHost.dispatchEvent(new MouseEvent('mouseleave'));await new Promise(r=>setTimeout(r,75));await apply();out.delayedHover&&=!popup().isVisible();
    demo.popupOptions.set({trigger:'hover',delay:120});demo.visible.set(false);await apply();popupHost.dispatchEvent(new MouseEvent('mouseenter'));
    demo.popupOptions.set({trigger:'hover',delay:120,disabled:true});await apply();demo.popupOptions.set({trigger:'hover',delay:120,disabled:false});await new Promise(r=>setTimeout(r,140));await apply();out.disableCancelsDelay=!popup().isVisible();
    demo.popupOptions.set({trigger:'context-menu',onVisibleChange:(v,c)=>triggerEvents.push({v,trigger:c.trigger})});await apply();
    popupHost.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2}));await apply();out.contextMenu=popup().isVisible()&&triggerEvents.at(-1).trigger==='context-menu';
    demo.visible.set(false);demo.popupOptions.set({trigger:'mousedown'});await apply();popupHost.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,button:0}));await apply();out.mouseDown=popup().isVisible();
    demo.visible.set(false);demo.popupOptions.set({trigger:'focus'});await apply();input().blur();input().focus();await apply();out.focusTrigger=popup().isVisible();
    root.querySelector('.completion-outside button').focus();await apply();out.focusTrigger&&=!popup().isVisible();
    demo.popupOptions.set({ignoreOutsideSelector:'.completion-outside'});demo.visible.set(true);await apply();
    root.querySelector('.completion-outside button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await apply();out.ignoreOutside=popup().isVisible();
    demo.popupOptions.set({ignoreOutsideSelector:'['});await apply();root.querySelector('.completion-outside button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await apply();out.invalidIgnoreCloses=!popup().isVisible();
    demo.popupOptions.set({});await apply();
    demo.visible.set(undefined);demo.defaultVisible.set(true);await apply();out.defaultOnce=!select().isPopupVisible();
    // With no panel, typing still works while focus is inside the editor.
    demo.multiple.set(false);demo.hasPanel.set(false);demo.keyword.set('');demo.value.set('selected');await apply();input().focus();await edit('editable without panel');
    out.noPanelEdit=input().value==='editable without panel'&&!popup().isVisible();await key('ArrowDown');out.noPanelEdit&&=!select().isPopupVisible();
    root.querySelector('.completion-outside button').focus();await apply();out.noPanelEdit&&=input().value==='selected';
    demo.hasPanel.set(true);demo.autoWidth.set(true);demo.value.set('i');await apply();const narrow=input().offsetWidth;
    demo.value.set('A much longer selection label');await apply();const wide=input().offsetWidth;out.autoWidth=wide>narrow+60&&input().style.width!=='';
    demo.autoWidth.set(false);await apply();out.autoWidth&&=input().style.width==='';
    demo.customDisplay.set(true);demo.value.set('visible label');await apply();out.valueDisplay=!!host().querySelector('.custom-display')&&input().value==='';
    select().handlePopupVisibleChange(true);await apply();out.valueDisplay&&=!host().querySelector('.custom-display');await edit('search');out.valueDisplay&&=input().value==='search';
    // Tag removal maps displayed labels to original array entries, including missing and duplicate labels.
    demo.customDisplay.set(false);demo.multiple.set(true);demo.keyword.set('');demo.collapse.set(0);demo.value.set([{hidden:1},{label:'same',id:1},{label:'same',id:2}]);await apply();
    host().querySelector('t-tag .t-tag__icon-close').dispatchEvent(new MouseEvent('click',{bubbles:true}));await apply();out.originalIndex=demo.value().length===2&&demo.value()[0].hidden===1&&demo.value()[1].id===2;
    demo.value.set(['a','b','c']);demo.tag.set('替换');demo.collapse.set(1.8);await apply();out.stringTag=host().querySelector('t-tag').textContent.trim()==='替换'&&select().collapsedCount()===2;
    const beforeInvalid=JSON.stringify(demo.value());select().collapsedItemsContext().onClose({index:-1});select().collapsedItemsContext().onClose({index:50});select().valueDisplayContext().onClose(NaN);await apply();out.invalidRemoval=JSON.stringify(demo.value())===beforeInvalid;
    demo.collapse.set(NaN);await apply();out.collapseInvalid=select().visibleTags().length===3&&select().collapsedCount()===0;
    demo.tag.set(undefined);demo.collapse.set(0);demo.value.set(['a','b']);await apply();input().focus();await key('Backspace');out.backspace=JSON.stringify(demo.value())==='["a"]';
    const countBefore=demo.clears();host().querySelector('[aria-label="清空"]').focus();await key('Enter',host().querySelector('[aria-label="清空"]'));out.keyboardClear=demo.clears()===countBefore+1&&demo.value().length===0&&document.activeElement===input();
    demo.value.set(['a','b']);await apply();const tag=host().querySelector('t-tag');tag.focus();await key('Delete',tag);out.tagKeyboard=JSON.stringify(demo.value())==='["b"]';
    demo.multiple.set(false);demo.hasPanel.set(true);demo.visible.set(true);demo.keyword.set('controlled');await apply();input().focus();input().dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));input().value='draft';input().dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));await apply();
    const beforeInputs=demo.inputs();demo.keyword.set('programmatic');await apply();input().dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}));await apply();out.externalComposition=input().value==='programmatic'&&demo.inputs()===beforeInputs;
    let ent=demo.enters();await key('Enter',input(),{repeat:true});await key('Enter',input(),{isComposing:true});await key('Enter',input(),{ctrlKey:true});out.keyGuards=demo.enters()===ent;
    demo.disabled.set(true);await apply();out.disabled=input().disabled&&!popup().isVisible();select().handlePopupVisibleChange(true);await apply();out.disabled&&=!select().isPopupVisible();
    demo.disabled.set(false);demo.readonly.set(true);await apply();out.readonly=input().readOnly&&!host().querySelector('[aria-label="清空"]');
    demo.readonly.set(false);demo.popupOptions.set({disabled:true});await apply();select().handlePopupVisibleChange(true);await apply();out.popupDisabled=!popup().isVisible();
    demo.popupOptions.set({attach:a,destroyOnClose:true});demo.visible.set(true);await apply();const destroyedPanel=overlay().querySelector('.completion-panel');demo.visible.set(false);await apply();out.destroyOnClose=!destroyedPanel.isConnected;
    demo.visible.set(true);await apply();out.destroyOnClose&&=overlay().querySelector('.completion-panel')!==destroyedPanel;
    const dynamic=document.createElement('div');dynamic.id='select-dynamic';root.append(dynamic);demo.popupOptions.set({attach:'#select-dynamic'});await apply();const attached=overlay();
    const replacement=document.createElement('div');replacement.id=dynamic.id;dynamic.replaceWith(replacement);select().update();await apply();out.targetReplacement=replacement.contains(overlay())&&overlay()===attached;
    demo.popupOptions.set({attach:a});await apply();replacement.remove();const oldSelect=select(),oldOverlay=overlay();demo.mounted.set(false);await apply();oldSelect.focusInput();oldSelect.update();oldSelect.handlePopupVisibleChange(true);out.destroy=!oldOverlay.isConnected&&!a.querySelector('[data-t-popup-attachment]');
    demo.multiple.set(true);demo.value.set(['第一项','第二项']);demo.visible.set(false);demo.keyword.set('');demo.popupOptions.set({attach:b});demo.mounted.set(true);await apply();
    const destroying=select(),contextCount=demo.contexts();destroying.popupVisibleChange.subscribe(()=>{demo.mounted.set(false);ng.applyChanges(demo);});
    destroying.handlePopupVisibleChange(true);await apply();out.destroyInCallback=!demo.mounted()&&demo.contexts()===contextCount;
    demo.visible.set(false);demo.mounted.set(true);await apply();
    window.selectFixture={root,demo,select,host,input,popup,overlay,apply,key};return out;
  })()`);
  console.log(JSON.stringify(checks,null,2));for(const [name,passed] of Object.entries(checks))assert.equal(passed,true,name);
  // Native pointer and keyboard verify the actual browser event ordering and focus boundary.
  const point=await evaluate(`(()=>{selectFixture.host().scrollIntoView({block:'center',behavior:'instant'});const r=selectFixture.input().getBoundingClientRect();return {x:r.x+12,y:r.y+r.height/2};})()`);
  const click=async()=>{await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',buttons:1,clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',buttons:0,clickCount:1});await evaluate(`selectFixture.apply()`);};
  await click();assert.ok(await evaluate(`selectFixture.popup().isVisible()`),'native click opens');await click();assert.ok(await evaluate(`selectFixture.popup().isVisible()`),'native editable re-click stays open');
  const key=async(key,code,vk)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk});await evaluate(`selectFixture.apply()`);};
  await key('Escape','Escape',27);assert.ok(await evaluate(`!selectFixture.popup().isVisible()`),'native Escape closes once');
  await key('ArrowDown','ArrowDown',40);assert.ok(await evaluate(`selectFixture.popup().isVisible()`),'native arrow opens');
  await evaluate(`selectFixture.overlay().querySelector('.panel-draft input').focus()`);await key('Escape','Escape',27);
  assert.ok(await evaluate(`!selectFixture.popup().isVisible()&&document.activeElement===selectFixture.input()`),'native TInput Escape closes own panel');
  await key('ArrowDown','ArrowDown',40);
  await evaluate(`selectFixture.overlay().querySelector('.panel-first button').focus()`);const blurs=await evaluate(`selectFixture.demo.blurs()`);
  await key('Tab','Tab',9);assert.equal(await evaluate(`selectFixture.demo.blurs()`),blurs,'native Tab inside panel is not blur');
  await evaluate(`selectFixture.root.querySelector('.completion-outside button').focus();selectFixture.apply()`);assert.equal(await evaluate(`selectFixture.demo.blurs()`),blurs+1,'leaving entire component blurs once');
  await evaluate(`(async()=>{selectFixture.demo.visible.set(true);await selectFixture.apply();})()`);
  const geometry=await evaluate(`(()=>{const f=selectFixture,i=f.input().getBoundingClientRect(),box=f.host().querySelector('.t-input').getBoundingClientRect();return {input:{x:i.x,y:i.y,width:i.width,height:i.height},box:{x:box.x,y:box.y,width:box.width,height:box.height}};})()`);
  assert.ok(geometry.input.y>=geometry.box.y&&geometry.input.y+geometry.input.height<=geometry.box.y+geometry.box.height+1,'editor stays inside input frame '+JSON.stringify(geometry));
  if(process.env.SHOT){const {writeFileSync}=await import('node:fs');const {data}=await send('Page.captureScreenshot',{format:'png'});writeFileSync('.local-cache/select-input-completion.png',Buffer.from(data,'base64'));}
  assert.deepEqual(failures,[],'no unhandled browser exceptions');console.log('PASS SelectInput completion: native pointer, Escape, arrows and panel focus');
}finally{socket.close();await fetch(endpoint+'/json/close/'+created.id);}
