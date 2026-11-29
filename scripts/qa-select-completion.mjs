#!/usr/bin/env node
/** Select completion: state, option identity, composition, popup and large lists.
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
  await send('Emulation.setDeviceMetricsOverride', { width:1365, height:1000, deviceScaleFactor:1, mobile:false });
  await send('Page.navigate', { url:base+'/select' }); await send('Page.bringToFront');
  let ready=false;
  for(let i=0;i<100;i++) { try { ready=await evaluate(`!!document.querySelector('demo-select-completion')&&!!window.ng`); } catch {} if(ready)break; await new Promise(r=>setTimeout(r,100)); }
  assert.ok(ready, 'Select demos load');
  const checks=await evaluate(`(async()=>{
    const root=document.querySelector('demo-select-completion'),d=ng.getComponent(root),out={};
    const apply=async()=>{ng.applyChanges(d);await new Promise(r=>setTimeout(r,25));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};
    const s=()=>d.select(),host=()=>root.querySelector('.completion-select'),input=()=>host().querySelector('input'),overlay=()=>s().getOverlay();
    const popup=()=>ng.getComponent(host().querySelector('t-popup'));
    const key=async(key,target=input(),extra={})=>{const e=new KeyboardEvent('keydown',{key,code:key,bubbles:true,cancelable:true,...extra});target.dispatchEvent(e);await apply();return e;};
    const edit=async value=>{input().value=value;input().dispatchEvent(new InputEvent('input',{bubbles:true}));await apply();};
    const open=async()=>{d.visible.set(true);await apply();};
    const click=async value=>{const option=s().allOptions().find(o=>o.value===value);if(!option)throw Error('Missing option '+String(value));overlay().querySelector('#'+s().listId+'-'+option.id).click();await apply();};
    const fresh=async()=>{d.mounted.set(false);await apply();d.mounted.set(true);await apply();};
    const basic=async()=>{d.value.set([]);d.multiple.set(true);d.keys.set(undefined);d.objectValue.set(false);d.options.set([{value:'a',label:'Alpha'},{value:'b',label:'Beta',disabled:true},{value:'c',label:'Charlie'}]);d.keyword.set('');d.visible.set(true);d.accept.set(true);d.max.set(undefined);d.reserve.set(false);d.customFilter.set(undefined);d.async.set(false);d.tagOptions.set({});d.tagInputOptions.set({});d.inputOptions.set({});d.presentation.set({});d.popup.set({});d.customDisplay.set(false);d.customCollapse.set(false);d.disabled.set(false);d.readonly.set(false);d.loading.set(false);await apply();};
    root.scrollIntoView({behavior:'instant',block:'center'});await open();
    out.groupIsolation=s().groups().length===2&&s().groups()[1].label===null;
    out.mappedLabels=host().textContent.includes('Alpha')&&host().textContent.includes('+1');
    out.optionLabelsVisible=[...overlay().querySelectorAll('.t-checkbox__label')].every(label=>label.getBoundingClientRect().width>20&&label.textContent.trim().length>0);
    const original=d.options()[0].children[0];await click(0);await click(0);
    out.objectIdentity=d.value().at(-1)===original&&d.lastChange().option===original&&d.lastChange().selectedOptions.includes(original);
    d.options.set([{id:0,name:'Renamed'},{id:0,name:'duplicate'},{name:'missing'},{id:NaN,name:'invalid'}]);await apply();
    out.identityReplacement=s().allOptions().length===1&&s().selectedOptions().some(o=>o.label==='Renamed');
    await basic();d.options.set([0,false,'',1n,'0']);await apply();await click(0);await click(false);await click('');await click(1n);await click('0');
    out.primitiveIdentity=d.value().length===5&&d.value()[0]===0&&d.value()[1]===false&&d.value()[2]===''&&d.value()[3]===1n&&d.value()[4]==='0';
    d.accept.set(false);const before=d.changes();await click(0);out.rejectValue=d.value().length===5&&d.changes()===before+1&&s().current().length===5;
    const proposals=[];s().popupVisibleChange.subscribe(v=>proposals.push(v));await key('Escape');out.rejectPopup=s().isOpen()&&popup().isVisible()&&proposals.at(-1)===false;
    d.keyword.set('0');await apply();await edit('unaccepted');out.rejectInput=s().query()==='0'&&input().value==='0';
    d.accept.set(true);d.visible.set(false);await apply();out.acceptClose=!popup().isVisible()&&d.keyword()==='';
    d.value.set(undefined);d.keyword.set(undefined);d.visible.set(undefined);d.defaults.set(['a']);d.defaultKeyword.set('Al');d.defaultVisible.set(true);d.options.set([{value:'a',label:'Alpha'}]);await fresh();
    out.defaults=s().current()[0]==='a'&&s().query()==='Al'&&s().isOpen();
    d.defaults.set(['z']);d.defaultKeyword.set('new');d.defaultVisible.set(false);await apply();out.defaultsOnce=s().current()[0]==='a'&&s().query()==='Al'&&s().isOpen();
    await key('Escape');out.uncontrolled=!s().isOpen()&&s().query()==='';
    await basic();d.multiple.set(false);d.value.set(null);await apply();await click('a');out.single=d.value()==='a'&&!s().isOpen();
    await open();d.keyword.set('Al');d.reserve.set(true);await apply();await click('a');out.reserveKeyword=d.keyword()==='Al';
    await basic();d.max.set(1);await click('a');await click('c');out.max=d.value().length===1&&s().optionDisabled(s().optionIndex().get('c'));await click('a');out.max&&=d.value().length===0;
    d.options.set([{value:'all',label:'All',checkAll:true},{value:'a',label:'Alpha'},{value:'b',label:'Beta',disabled:true},{value:'c',label:'Charlie'}]);d.max.set(2);await apply();await click('all');
    out.checkAll=d.value().join(',')==='a,c'&&s().optionSelected(s().optionIndex().get('all'));await click('a');out.checkAll&&=s().optionIndeterminate(s().optionIndex().get('all'));await click('all');await click('all');out.checkAll&&=d.value().length===0;
    await basic();input().focus();await key('End');out.keyboardSkip=s().activeValue()==='c';await key('Home');await key('ArrowDown');out.keyboardSkip&&=s().activeValue()==='c';
    const enters=d.enters();await key('Enter');out.enter=d.value().join(',')==='c'&&d.enters()===enters+1;
    await key('Enter',input(),{repeat:true});await key('Enter',input(),{isComposing:true});await key('Enter',input(),{keyCode:229});await key('Enter',input(),{ctrlKey:true});out.keyGuards=d.enters()===enters+1;
    d.inputOptions.set({onKeydown:(v,{e})=>e.preventDefault()});await apply();const active=s().activeValue();await key('Home');await key('Enter');out.preventDefault=s().activeValue()===active&&d.enters()===enters+1;d.inputOptions.set({});await apply();
    await basic();d.options.set([{code:7,title:'Seven'}]);d.keys.set({value:o=>o.code,label:o=>o.title});d.objectValue.set(true);await apply();await click(7);out.resolvers=d.value()[0]===d.options()[0];
    await edit('New');await key('End');await key('Enter');out.createMapped=d.creates()>0&&d.value().at(-1).value==='New'&&s().selectedOptions().at(-1).label==='New';
    d.visible.set(false);await apply();await open();out.createMapped&&=s().allOptions().some(o=>o.value==='New');
    await basic();d.keys.set({value:'code',label:'title'});d.objectValue.set(true);d.options.set([]);await apply();await edit('Created');await key('Enter');out.createFields=d.value()[0].code==='Created'&&d.value()[0].title==='Created';
    await basic();const pending=[];d.customFilter.set((words,option)=>new Promise((resolve,reject)=>pending.push({words,option,resolve,reject})));await edit('old');out.asyncPending=s().filtering()&&overlay().getAttribute('aria-busy')!=='';
    const old=pending.slice();await edit('new');const latest=pending.filter(p=>p.words==='new');latest.forEach(p=>p.resolve(p.option.value==='c'));await apply();out.asyncLatest=s().visibleGroups().flatMap(g=>g.options).map(o=>o.value).join(',')==='c'&&!s().filtering();
    old.forEach(p=>p.resolve(true));await apply();out.asyncStale=s().visibleGroups().flatMap(g=>g.options).map(o=>o.value).join(',')==='c';
    await edit('reject');pending.filter(p=>p.words==='reject').forEach(p=>p.reject(Error('expected rejection')));await apply();out.asyncReject=!s().filtering()&&s().rows().length===1;
    d.customFilter.set(()=>{throw Error('expected throw')});await edit('throw');out.filterThrow=!s().filtering()&&s().visibleGroups().length===0;
    await basic();await edit('Al');out.defaultFilter=s().visibleGroups()[0].options.length===1&&s().visibleGroups()[0].options[0].value==='a';
    d.filterable.set(false);d.creatable.set(false);d.customFilter.set((w,o)=>o.value==='c');await edit('custom');out.filterAlone=!input().readOnly&&s().visibleGroups()[0].options[0].value==='c';d.filterable.set(true);d.creatable.set(true);d.customFilter.set(undefined);await apply();
    d.keyword.set('');await apply();const inputCount=d.inputs();input().dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));input().value='draft';input().dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));await apply();out.imePending=d.inputs()===inputCount;
    d.keyword.set('program');await apply();input().dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}));await apply();out.imeExternal=input().value==='program'&&d.inputs()===inputCount;
    await basic();d.value.set(['a','c']);d.collapse.set(1);await apply();out.collapse=host().querySelectorAll('t-tag').length===2&&host().textContent.includes('+1');
    d.customCollapse.set(true);await apply();host().querySelector('.select-collapse-remove button').click();await apply();out.collapseTemplate=d.value().join(',')==='a'&&host().textContent.includes('共 1 项');
    d.customCollapse.set(false);d.value.set(['a','c']);d.customDisplay.set(true);d.visible.set(false);await apply();out.display=host().textContent.includes('Alpha / Charlie');host().querySelector('.select-display-remove button').click();await apply();out.display&&=d.value().join(',')==='c';
    await open();out.display&&=!host().querySelector('.select-custom-display');d.customDisplay.set(false);await apply();
    d.value.set(['a','c']);d.tagInputOptions.set({tagProps:{closable:false}});await apply();await key('Backspace');out.tagGuards=d.value().length===2&&!host().querySelector('.t-tag__icon-close');
    d.tagOptions.set({closable:true,shape:'round',theme:'success'});await apply();await key('Backspace');out.backspace=d.value().join(',')==='a'&&d.lastChange().trigger==='backspace';
    const removals=d.removes();s().displayContext().onClose(-1);s().displayContext().onClose(999);s().collapsedContext().onClose({index:NaN});out.invalidRemove=d.removes()===removals;
    const clears=d.clears();host().querySelector('[aria-label="清空"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await apply();out.clear=d.clears()===clears+1&&d.value().length===0;
    await basic();d.popup.set({attach:'#select-attach-target',overlayInnerStyle:{width:'430px'},overlayClassName:'select-test-popup'});await apply();
    out.popupAttach=root.querySelector('#select-attach-target').contains(overlay())&&overlay().classList.contains('select-test-popup')&&overlay().querySelector('.t-popup__content').style.width==='430px';
    let scrolls=0,bottoms=0,scrollEvent;d.popup.update(p=>({...p,onScroll:c=>{scrolls++;scrollEvent=c.e;},onScrollToBottom:()=>bottoms++}));await apply();
    const list=overlay().querySelector('.t-select__viewport'),se=new Event('scroll');Object.defineProperties(list,{scrollHeight:{configurable:true,value:500},clientHeight:{configurable:true,value:300},scrollTop:{configurable:true,writable:true,value:200}});list.dispatchEvent(se);await new Promise(r=>setTimeout(r,130));await apply();out.scrollCallbacks=scrolls===1&&bottoms===1&&scrollEvent===se;
    list.dispatchEvent(new Event('scroll'));d.visible.set(false);await apply();await new Promise(r=>setTimeout(r,130));out.scrollCancel=bottoms===1;delete list.scrollHeight;delete list.clientHeight;delete list.scrollTop;await open();
    input().focus();await apply();const fc=d.focuses(),bc=d.blurs(),panel=overlay(),draft=panel.querySelector('.select-panel-draft input');draft.focus();await apply();panel.querySelector('.select-panel-action button').focus();await apply();input().focus();await apply();out.focusBoundary=d.focuses()===fc&&d.blurs()===bc;
    draft.value='retained';draft.dispatchEvent(new InputEvent('input',{bubbles:true}));draft.focus();d.popup.set({});await apply();out.popupMigration=overlay()===panel&&overlay().querySelector('.select-panel-draft input')===draft&&draft.value==='retained'&&document.activeElement===draft;
    root.querySelector('.select-outside button').focus();await apply();out.actualBlur=d.blurs()===bc+1;
    await open();draft.focus();await key('Escape',draft);out.panelEscape=!s().isOpen()&&document.activeElement===input();
    d.popup.set({destroyOnClose:true});await open();const oldDraft=overlay().querySelector('input');d.visible.set(false);await apply();out.destroyOnClose=!oldDraft.isConnected;
    await basic();d.disabled.set(true);await apply();out.disabled=input().disabled&&!s().isOpen();d.disabled.set(false);d.readonly.set(true);await apply();out.readonly=input().readOnly&&!s().isOpen()&&!host().querySelector('[aria-label="清空"]');
    d.readonly.set(false);d.inputOptions.set({readonly:true});await apply();out.nestedReadonly=input().readOnly&&!s().isOpen();d.inputOptions.set({});d.popup.set({disabled:true});await apply();out.popupDisabled=!s().isOpen();
    // Real CVA: model stays pending while focus is within its own panel.
    d.visible.set(false);await apply();const formHost=root.querySelector('.select-form'),form=ng.getComponent(formHost),formInput=formHost.querySelector('input');
    formInput.focus();formInput.click();await apply();const beta=form.allOptions().find(o=>o.value==='Beta');form.getOverlay().querySelector('#'+form.listId+'-'+beta.id).click();await apply();out.cvaPending=d.control.value==='Alpha';
    formInput.click();await apply();form.getOverlay().querySelector('input').focus();await apply();out.cvaPending&&=d.control.value==='Alpha'&&!d.control.touched;
    root.querySelector('.select-outside button').focus();await apply();out.cvaBlur=d.control.value==='Beta'&&d.control.touched;d.control.reset();await apply();out.cvaReset=form.current()===null&&!d.control.touched;
    d.control.disable();await apply();out.cvaDisabled=formInput.disabled;d.control.enable();d.control.setValue('Alpha');await apply();out.cvaWrite=form.current()==='Alpha'&&!formInput.disabled;
    await basic();const late=[];d.customFilter.set((w,o)=>new Promise(resolve=>late.push(resolve)));await edit('late');const destroyed=s(),removedOverlay=overlay();d.mounted.set(false);await apply();late.forEach(resolve=>resolve(true));await apply();destroyed.update();destroyed.focusSelect();out.destroy=!removedOverlay.isConnected;
    d.customFilter.set(undefined);d.value.set(['a']);d.keyword.set('');d.visible.set(false);d.mounted.set(true);await apply();
    window.selectFixture={root,d,s,host,input,overlay,popup,apply,key,open,basic};return out;
  })()`);
  console.log(JSON.stringify(checks,null,2));for(const [name,passed] of Object.entries(checks))assert.equal(passed,true,name);
  const scrollChecks=await evaluate(`(async()=>{
    const root=document.querySelector('demo-select-scroll'),d=ng.getComponent(root),s=d.select(),out={};
    const apply=async()=>{ng.applyChanges(d);await new Promise(r=>setTimeout(r,35));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};
    root.scrollIntoView({behavior:'instant',block:'center'});const input=root.querySelector('input');input.focus();input.click();await apply();
    const viewport=()=>s.getOverlay().querySelector('.t-select__viewport'),nodes=()=>viewport().querySelectorAll('[role="option"]');
    out.virtualBounded=s.virtual()&&nodes().length<40&&viewport().scrollHeight>150000;
    viewport().scrollTop=80000;viewport().dispatchEvent(new Event('scroll'));await apply();out.virtualScroll=nodes().length<40&&Number(nodes()[0].getAttribute('aria-posinset'))>2000;
    await selectFixture.key('End',input);out.end=s.activeValue()===4999&&!!document.getElementById(input.getAttribute('aria-activedescendant'));
    const active=document.getElementById(input.getAttribute('aria-activedescendant')).getBoundingClientRect(),rect=viewport().getBoundingClientRect();out.activeVisible=active.top>=rect.top-1&&active.bottom<=rect.bottom+1;
    await selectFixture.key('Enter',input);out.selectLast=d.value()===4999;
    input.click();await apply();out.reopenLast=viewport().scrollTop>150000&&!!document.getElementById(input.getAttribute('aria-activedescendant'));
    await selectFixture.key('Home',input);await selectFixture.key('ArrowDown',input);out.skipDisabled=s.activeValue()===2;
    d.measured.set(true);await apply();await selectFixture.key('Home',input);await apply();const tall=nodes()[0];out.measured=tall.getBoundingClientRect().height>60&&s.heights().get('option-0')>60;
    viewport().scrollTop=900;viewport().dispatchEvent(new Event('scroll'));await apply();out.measuredScroll=nodes().length<40&&viewport().scrollTop>=900;
    d.mode.set('lazy');await apply();out.lazyInitial=s.lazy()&&nodes().length===40;
    viewport().scrollTop=viewport().scrollHeight;viewport().dispatchEvent(new Event('scroll'));await apply();out.lazyMore=nodes().length===60;
    await selectFixture.key('End',input);out.lazyEnd=nodes().length===5001&&s.activeValue()===4999;
    d.mode.set('virtual');d.measured.set(false);await apply();input.value='选项 4999';input.dispatchEvent(new InputEvent('input',{bubbles:true}));await apply();out.filterWindow=!s.virtual()&&nodes().length===1;
    input.value='';input.dispatchEvent(new InputEvent('input',{bubbles:true}));await apply();out.restoreWindow=s.virtual()&&nodes().length<40;
    await selectFixture.key('Escape',input);window.scrollFixture={root,d,s,input,apply};return out;
  })()`);
  console.log(JSON.stringify(scrollChecks,null,2));for(const [name,passed] of Object.entries(scrollChecks))assert.equal(passed,true,name);
  await evaluate(`(async()=>{await selectFixture.basic();selectFixture.root.scrollIntoView({block:'center'});selectFixture.input().focus();})()`);
  const nativeKey=async(key,code,vk)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk});await evaluate('selectFixture.apply()');};
  await nativeKey('End','End',35);await nativeKey('Enter','Enter',13);
  assert.ok(await evaluate(`selectFixture.d.value().join(',')==='c'`),'native keyboard selects last enabled option');
  await nativeKey('Escape','Escape',27);await nativeKey('ArrowDown','ArrowDown',40);
  assert.ok(await evaluate('selectFixture.s().isOpen()'),'native arrow reopens');
  await evaluate(`selectFixture.overlay().querySelector('.select-panel-draft input').focus()`);await nativeKey('Escape','Escape',27);
  assert.ok(await evaluate('!selectFixture.s().isOpen()&&document.activeElement===selectFixture.input()'),'native nested TInput Escape');
  const point=await evaluate(`(()=>{const r=selectFixture.input().getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});await evaluate('selectFixture.apply()');
  assert.ok(await evaluate('selectFixture.s().isOpen()'),'native pointer opens editor');
  const optionPoint=await evaluate(`(()=>{const f=selectFixture,o=f.s().allOptions().find(o=>o.value==='a'),r=f.overlay().querySelector('#'+f.s().listId+'-'+o.id).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',...optionPoint});await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...optionPoint});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...optionPoint});await evaluate('selectFixture.apply()');
  assert.ok(await evaluate(`selectFixture.d.value().join(',')==='c,a'&&document.activeElement===selectFixture.input()`),'native option pointer selects and retains editor focus');
  assert.ok(await evaluate(`(()=>{const f=selectFixture,i=f.input();return i.getAttribute('aria-haspopup')==='listbox'&&document.getElementById(i.getAttribute('aria-controls'))?.getAttribute('role')==='listbox';})()`),'combobox owns actual listbox');
  if(process.env.SHOT){const {writeFileSync}=await import('node:fs');const {data}=await send('Page.captureScreenshot',{format:'png'});writeFileSync('.local-cache/select-completion.png',Buffer.from(data,'base64'));}
  assert.deepEqual(failures,[],'no unhandled browser exceptions');console.log('PASS Select completion including native keyboard/pointer and 5000-row scrolling');
}finally{socket.close();await fetch(endpoint+'/json/close/'+created.id);}
