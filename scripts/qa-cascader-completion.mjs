#!/usr/bin/env node
/** Cascader completion: paths, tree checking, lazy races, templates and composite focus.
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
  await send('Emulation.setDeviceMetricsOverride',{width:1365,height:1000,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:base+'/cascader'}); await send('Page.bringToFront');
  let ready=false;for(let i=0;i<100;i++){try{ready=await evaluate(`!!document.querySelector('demo-cascader-completion')&&!!window.ng`);}catch{}if(ready)break;await new Promise(r=>setTimeout(r,100));}assert.ok(ready,'Cascader demo loads');
  const checks=await evaluate(`(async()=>{
    const root=document.querySelector('demo-cascader-completion'),d=ng.getComponent(root),out={};root.scrollIntoView({behavior:'instant',block:'center'});
    const apply=async()=>{ng.applyChanges(d);await new Promise(r=>setTimeout(r,25));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));};
    const s=()=>d.cascader(),host=()=>root.querySelector('.completion-cascader'),input=()=>host().querySelector('input.t-input__inner'),overlay=()=>s().getOverlay(),node=key=>s().tree().byValue.get(key),row=key=>{const r=overlay().querySelector('#'+s().nodeId(node(key)));if(!r)throw Error('Missing row '+String(key)+' expanded '+s().expandedValues().map(String)+' menus '+s().menus().map(m=>m.nodes.map(n=>String(n.value))));return r;};
    const key=async(key,target=input(),extra={})=>{const e=new KeyboardEvent('keydown',{key,code:key,bubbles:true,cancelable:true,...extra});target.dispatchEvent(e);await apply();return e;};
    const click=async value=>{row(value).click();await apply();},check=async value=>{row(value).querySelector('t-checkbox input').click();await apply();};
    const edit=async value=>{input().value=value;input().dispatchEvent(new InputEvent('input',{bubbles:true}));await apply();};
    const open=async()=>{d.visible.set(true);await apply();};
    const data=()=>[{value:'a',label:'Alpha',children:[{value:'a1',label:'One'},{value:'a2',label:'Two'},{value:'ad',label:'Disabled',disabled:true}]},{value:'b',label:'Beta',children:[{value:'b1',label:'Three'},{value:'b2',label:'Four'}]},{value:'x',label:'Locked',disabled:true,children:[{value:'x1',label:'Inherited'}]}];
    const basic=async()=>{d.value.set([]);d.multiple.set(true);d.strict.set(false);d.mode.set('onlyLeaf');d.full.set(false);d.keys.set({});d.options.set(data());d.filter.set(undefined);d.filterable.set(true);d.loader.set(undefined);d.lazy.set(true);d.loading.set(false);d.reserve.set(true);d.accept.set(true);d.visible.set(true);d.disabled.set(false);d.readonly.set(false);d.formReadonly.set(false);d.inputOptions.set({});d.tagInputOptions.set({});d.tagOptions.set({});d.presentation.set({});d.popup.set({});d.checks.set({});d.customDisplay.set(false);d.customCollapse.set(false);d.customOption.set(false);d.columns.set(true);d.collapse.set(2);d.max.set(0);d.hover.set(false);d.allLevels.set(true);d.prefix.set(undefined);d.suffix.set(undefined);d.suffixIcon.set(undefined);d.status.set('default');d.borderless.set(false);s().keyword.set('');await apply();};
    await open();out.initialLabels=host().textContent.includes('华南 / 深圳')&&host().textContent.includes('+1');
    await basic();out.inheritedDisabled=node('x1').disabled;await click('a');out.expand=s().menus().length===2;
    await check('a1');out.leaf=d.value().join(',')==='a1'&&s().isOptionIndeterminate(node('a'));
    await check('a');out.checkParent=d.value().join(',')==='a1,a2'&&s().isOptionChecked(node('a'))&&!d.value().includes('ad');await check('a');out.uncheckParent=d.value().length===0;
    d.mode.set('parentFirst');await apply();await check('a');out.parentFirst=d.value().join(',')==='a'&&!s().isOptionChecked(node('ad'));await check('a');out.parentFirst&&=d.value().length===0;
    d.mode.set('all');await apply();await check('a');out.all=d.value().join(',')==='a,a1,a2';await check('a1');out.allPartial=d.value().join(',')==='a2';
    d.strict.set(true);d.value.set([]);await apply();await check('a');out.strict=d.value().join(',')==='a'&&!s().isOptionChecked(node('a1'));await check('a1');out.strict&&=d.value().join(',')==='a,a1';
    d.strict.set(false);d.mode.set('onlyLeaf');d.value.set(['ad']);await apply();await check('a');out.disabledPreserved=d.value().join(',')==='a1,a2,ad';await check('a');out.disabledPreserved&&=d.value().join(',')==='ad';
    d.value.set([]);d.max.set(1);await apply();out.maxParent=s().isOptionDisabled(node('a'));await check('a1');await check('a2');out.maxLeaf=d.value().join(',')==='a1';await check('a1');out.maxUncheck=d.value().length===0;
    await basic();await click('a');d.accept.set(false);const before=d.changes();await check('a1');out.rejectValue=d.value().length===0&&d.changes()===before+1&&!s().isOptionChecked(node('a1'));
    await key('Escape');out.rejectPopup=s().open();d.visible.set(false);await apply();out.syncClose=!s().open();d.accept.set(true);await open();
    d.value.set(undefined);d.defaults.set(['a1']);d.visible.set(undefined);d.mounted.set(false);await apply();d.mounted.set(true);await apply();out.defaultOnce=s().selectedKeys().join(',')==='a1';d.defaults.set(['b1']);await apply();out.defaultOnce&&=s().selectedKeys().join(',')==='a1';
    const defaultChanges=d.changes();host().querySelector('[aria-label="清空"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await apply();out.defaultClear=s().selectedKeys().length===0&&d.changes()===defaultChanges+1;d.value.set(undefined);await apply();out.defaultClear&&=s().selectedKeys().length===0;
    await basic();d.multiple.set(false);d.value.set(undefined);d.full.set(true);await apply();await click('a');await click('a2');out.fullSingle=JSON.stringify(d.value())==='["a","a2"]'&&!s().open();await open();out.fullReopen=s().menus().length===2&&s().activeValue()==='a2';
    d.multiple.set(true);d.value.set([]);await apply();await check('a1');await check('a2');out.fullMultiple=JSON.stringify(d.value())==='[["a","a1"],["a","a2"]]';d.mode.set('parentFirst');d.value.set([]);await apply();await check('a');out.fullParent=JSON.stringify(d.value())==='[["a"]]';
    await basic();d.keys.set({value:'code',label:'name',children:'items',disabled:'locked'});const raw={code:0,name:'Zero',items:[{code:1n,name:'Big'},{code:'',name:'Empty'},{code:'d',name:'No',locked:true}]};d.options.set([raw,{code:0,name:'duplicate'},{name:'missing'},{code:NaN,name:'invalid'}]);await apply();
    out.customKeys=s().tree().nodes.length===4&&node(1n).data===raw.items[0];await click(0);await check(1n);await check('');out.typedKeys=d.value()[0]===1n&&d.value()[1]==='';d.value.set([{code:1n}]);await apply();out.objectInput=s().selectedKeys()[0]===1n;
    const cycle={value:'cycle',label:'Cycle',children:[]};cycle.children.push(cycle);d.keys.set({});d.options.set([cycle]);await apply();out.cycle=s().tree().nodes.length===1;
    await basic();d.hover.set(true);await apply();row('a').dispatchEvent(new MouseEvent('mouseenter'));await apply();out.hover=s().menus().length===2&&d.value().length===0;d.hover.set(false);await apply();row('b').dispatchEvent(new MouseEvent('mouseenter'));await apply();out.clickTrigger=s().menus()[1].nodes[0].value==='a1';
    d.customOption.set(true);await apply();row('a1').querySelector('.cascader-custom-pick button').click();await apply();out.optionCallback=d.value().join(',')==='a1';row('b').querySelector('.cascader-custom-expand button').click();await apply();out.expandCallback=s().menus()[1].nodes[0].value==='b1'&&d.value().join(',')==='a1';
    d.customOption.set(false);await apply();const column=s().menus()[0].context;column.onFilter('Al');await apply();out.columnFilter=s().menus()[0].nodes.length===1&&s().menus().length===1;
    column.onFilter((option,index)=>index===0&&option.value==='b');await apply();out.columnPredicate=s().menus()[0].nodes[0].value==='b';s().menus()[0].context.onFilter('');await apply();await click('b');
    const second=s().menus()[1].context;second.onFilter('Four');await apply();out.columnContext=second.options.length===2&&s().menus()[1].context.filteredOptions[0].value==='b2';s().menus()[0].context.onFilter(()=>{throw Error('expected')});await apply();out.columnThrow=s().menus()[0].nodes.length===0;s().menus()[0].context.onFilter('');await apply();
    const columnInput=overlay().querySelectorAll('.cascader-column-filter input')[1];columnInput.focus();columnInput.value='Four';columnInput.dispatchEvent(new InputEvent('input',{bubbles:true}));await apply();out.columnEditor=s().menus()[1].nodes.length===1&&s().menus()[1].nodes[0].value==='b2';await click('a');out.columnBranchReset=overlay().querySelectorAll('.cascader-column-filter input')[1].value===''&&s().menus()[1].nodes.length===3;
    await basic();await edit('Alpha/One');out.filterPath=s().filteredNodes().length===1&&s().filteredNodes()[0].value==='a1'&&!!overlay().querySelector('.t-cascader__item-label--filter');const cursor=s().activeValue(),left=await key('ArrowLeft'),right=await key('ArrowRight');out.searchCaret=!left.defaultPrevented&&!right.defaultPrevented&&s().activeValue()===cursor;await click('a1');out.reserve=s().keyword()==='Alpha/One';d.reserve.set(false);await apply();await click('a1');out.clearKeyword=s().keyword()==='';
    const pending=[];d.filterable.set(false);d.filter.set((words,n)=>new Promise((resolve,reject)=>pending.push({words,n,resolve,reject})));await apply();await edit('old');const old=pending.slice();out.asyncPending=s().filtering()&&!input().readOnly;await edit('new');pending.filter(p=>p.words==='new').forEach(p=>p.resolve(p.n.value==='b1'));await apply();out.asyncLatest=s().filteredNodes().map(n=>n.value).join(',')==='b1'&&!s().filtering();old.forEach(p=>p.resolve(true));await apply();out.asyncStale=s().filteredNodes().map(n=>n.value).join(',')==='b1';
    await edit('reject');pending.filter(p=>p.words==='reject').forEach(p=>p.reject(Error('expected')));await apply();out.asyncReject=!s().filtering()&&s().filteredNodes().length===0;d.filter.set(()=>{throw Error('expected')});await edit('throw');out.filterThrow=!s().filtering()&&s().filteredNodes().length===0;
    await basic();input().focus();input().dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));input().value='draft';input().dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));await apply();out.imeDraft=s().keyword()==='';await key('Enter',input(),{isComposing:true});input().dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}));await apply();out.imeCommit=s().keyword()==='draft';await edit('');
    const active=s().activeValue();await key('End',input(),{repeat:true});await key('End',input(),{keyCode:229});await key('End',input(),{ctrlKey:true});out.keyGuards=s().activeValue()===active;
    d.inputOptions.set({onKeydown:(v,{e})=>e.preventDefault()});await apply();await key('End');out.preventDefault=s().activeValue()===active;d.inputOptions.set({name:'probe',maxlength:2});await apply();await edit('abcd');out.inputProps=input().name==='probe'&&s().keyword()==='ab';await edit('');
    await basic();input().focus();await key('Home');await key('ArrowRight');out.keyRight=s().activeValue()==='a1';await key('End');out.keyEnd=s().activeValue()==='a2';await key('ArrowLeft');out.keyLeft=s().activeValue()==='a'&&s().menus().length===1;await key('ArrowDown');out.keySkip=s().activeValue()==='b';await key('ArrowRight');await key('Enter');out.keySelect=d.value().join(',')==='b1';
    d.value.set(['a1','a2','b1']);d.collapse.set(1);await apply();out.collapse=host().textContent.includes('+2');d.customCollapse.set(true);await apply();host().querySelector('.cascader-collapse-remove button').click();await apply();out.collapseTemplate=d.value().join(',')==='a1,b1';
    d.customCollapse.set(false);d.customDisplay.set(true);d.visible.set(false);await apply();out.customDisplay=host().textContent.includes('已选 2 项');host().querySelector('.cascader-display-remove button').click();await apply();out.displayRemove=d.value().join(',')==='b1';await open();out.displayEditing=!host().querySelector('.cascader-custom-display');
    d.customDisplay.set(false);d.value.set(['a1','a2']);d.tagInputOptions.set({tagProps:{closable:false}});await apply();await key('Backspace');out.tagGuard=d.value().length===2&&!host().querySelector('.t-tag__icon-close');d.tagOptions.set({closable:true,shape:'round',theme:'success'});await apply();await key('Backspace');out.backspace=d.value().join(',')==='a1';
    const removes=d.removes();s().displayContext().onClose(-1);s().displayContext().onClose(100);s().collapsedContext().onClose({index:NaN});out.invalidRemove=d.removes()===removes;
    d.tagOptions.set({});await apply();host().querySelector('[aria-label="清空"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));await apply();out.clear=d.value().length===0&&!s().open();
    await open();d.tagInputOptions.set({});d.value.set(['ad']);await apply();s().displayContext().onClose(0);await apply();out.removeProtectedTag=d.value().length===0;
    await basic();d.checks.set({disabled:true,name:'choice',title:'choose'});await apply();await click('a');out.checkProps=!!row('a1').querySelector('input[disabled][name="choice"]')&&row('a1').querySelector('t-checkbox label').title==='choose';d.checks.set({readonly:true});await apply();out.checkReadonly=row('a1').querySelector('input').getAttribute('aria-readonly')==='true';
    let callbacks=0;d.checks.set({onChange:()=>callbacks++});await apply();await check('a1');out.checkCallback=callbacks===1&&d.value().join(',')==='a1';
    d.status.set('error');d.borderless.set(true);d.prefix.set('P');d.suffix.set('S');d.suffixIcon.set('ICON');d.presentation.set({size:'large',inputProps:{name:'nested'}});d.inputOptions.set({name:'top'});await apply();out.presentation=!!host().querySelector('.t-size-l')&&!!host().querySelector('.t-is-error')&&!!host().querySelector('.t-input--borderless')&&host().textContent.includes('ICON')&&host().textContent.includes('P')&&host().textContent.includes('S')&&input().name==='top';
    await basic();d.popup.set({attach:'#cascader-attach-target',overlayClassName:'cascader-probe',overlayInnerStyle:{width:'540px'}});await apply();out.popupAttach=root.querySelector('#cascader-attach-target').contains(overlay())&&overlay().classList.contains('cascader-probe')&&overlay().querySelector('.t-popup__content').style.width==='540px';
    let scrolls=0,bottoms=0,lastScroll;d.popup.update(p=>({...p,onScroll:c=>{scrolls++;lastScroll=c.e;},onScrollToBottom:()=>bottoms++}));await apply();const list=overlay().querySelector('.t-cascader__menu'),scrollEvent=new Event('scroll');Object.defineProperties(list,{scrollHeight:{configurable:true,value:500},clientHeight:{configurable:true,value:300},scrollTop:{configurable:true,writable:true,value:200}});list.dispatchEvent(scrollEvent);await new Promise(r=>setTimeout(r,130));await apply();out.scrollCallbacks=scrolls===1&&bottoms===1&&lastScroll===scrollEvent;list.dispatchEvent(new Event('scroll'));d.visible.set(false);await apply();await new Promise(r=>setTimeout(r,130));out.scrollCancel=bottoms===1;delete list.scrollHeight;delete list.clientHeight;delete list.scrollTop;await open();
    input().focus();await apply();const f=d.focuses(),b=d.blurs(),panel=overlay(),draft=overlay().querySelector('.cascader-panel-draft input');draft.focus();await apply();overlay().querySelector('.cascader-panel-action button').focus();await apply();input().focus();await apply();out.focusBoundary=d.focuses()===f&&d.blurs()===b;
    draft.value='retain';draft.dispatchEvent(new InputEvent('input',{bubbles:true}));draft.focus();d.popup.set({});await apply();out.migration=overlay()===panel&&document.activeElement===draft&&draft.value==='retain';root.querySelector('.cascader-outside button').focus();await apply();out.blur=d.blurs()===b+1;
    draft.focus();await key('Escape',draft);out.nestedEscape=!s().open()&&document.activeElement===input();await open();d.popup.set({destroyOnClose:true});await apply();const oldDraft=overlay().querySelector('input');d.visible.set(false);await apply();out.destroyOnClose=!oldDraft.isConnected;
    await basic();d.disabled.set(true);await apply();out.disabled=input().disabled&&!s().open();d.disabled.set(false);d.readonly.set(true);await apply();out.readonly=input().readOnly&&!s().open();d.readonly.set(false);d.formReadonly.set(true);await apply();out.formReadonly=input().readOnly&&!s().open();d.formReadonly.set(false);d.tagInputOptions.set({readonly:true});await apply();out.nestedReadonly=input().readOnly&&!s().open();
    await basic();d.visible.set(false);await apply();const fh=root.querySelector('.cascader-form'),form=ng.getComponent(fh),fi=fh.querySelector('input.t-input__inner');fi.focus();fi.click();await apply();form.getOverlay().querySelector('#'+form.nodeId(form.tree().byValue.get('second'))).click();await apply();out.cvaPending=d.control.value==='first';fi.click();await apply();form.getOverlay().querySelector('input').focus();await apply();out.cvaPending&&=d.control.value==='first'&&!d.control.touched;root.querySelector('.cascader-outside button').focus();await apply();out.cvaBlur=d.control.value==='second'&&d.control.touched;d.control.reset();await apply();out.cvaReset=form.selectedKeys().length===0&&!d.control.touched;d.control.disable();await apply();out.cvaDisable=fi.disabled;d.control.enable();d.control.setValue('first');await apply();out.cvaWrite=form.selectedKeys()[0]==='first'&&!fi.disabled;
    await basic();const stale=s().optionContext(node('a1'),0);d.options.set([{value:'replacement',label:'Replacement'}]);await apply();const beforeStale=d.changes();stale.onChange();stale.onExpand();await apply();out.staleCallbacks=d.changes()===beforeStale&&d.value().length===0;
    d.autofocus.set(true);d.mounted.set(false);await apply();d.mounted.set(true);await apply();out.autofocus=document.activeElement===input();d.autofocus.set(false);
    d.loading.set(true);await apply();out.loadingAria=!input().hasAttribute('aria-activedescendant')&&overlay().querySelector('[role="tree"]').getAttribute('aria-busy')==='true';d.loading.set(false);await apply();
    d.visible.set(false);await apply();const slotRoot=document.querySelector('demo-cascader-slot'),slotDemo=ng.getComponent(slotRoot),slotHost=slotRoot.querySelector('t-cascader'),slot=ng.getComponent(slotHost);slotHost.querySelector('input.t-input__inner').click();await apply();slot.getOverlay().querySelector('t-checkbox input').click();ng.applyChanges(slotDemo);await apply();out.projectedTemplates=slotHost.querySelectorAll('t-tag').length===2&&slot.getOverlay().textContent.includes('面板顶部')&&slot.getOverlay().textContent.includes('面板底部');slotHost.querySelector('t-tag .t-tag__icon-close').dispatchEvent(new MouseEvent('click',{bubbles:true}));ng.applyChanges(slotDemo);await apply();out.projectedRemove=slotDemo.value().length===1;
    await basic();window.cascaderFixture={root,d,s,node,row,host,input,overlay,apply,key,open,basic,check,click,edit};return out;
  })()`);
  console.log(JSON.stringify(checks,null,2));for(const [name,passed] of Object.entries(checks))assert.equal(passed,true,name);
  const lazy=await evaluate(`(async()=>{
    const f=cascaderFixture,{d,s,apply,click,check,open}=f,out={};await f.basic();d.multiple.set(false);d.value.set(undefined);d.columns.set(false);d.options.set([{value:'a',label:'A',children:true},{value:'b',label:'B'}]);const pending=[];d.loader.set(n=>new Promise((resolve,reject)=>pending.push({n,resolve,reject})));await apply();
    await click('a');await click('a');out.dedupe=pending.length===1&&s().isNodeLoading(f.node('a'))&&pending[0].n.data===d.options()[0]&&pending[0].n.getPath()[0].value==='a';
    await click('b');pending[0].resolve([{value:'a1',label:'A1',leaf:true}]);await apply();out.branchRace=s().menus().length===1&&s().tree().byValue.has('a1')&&s().expandedValues()[0]==='b';
    pending[1].reject(Error('expected'));await apply();out.rejection=!s().isNodeLoading(f.node('b'))&&s().isLoadError(f.node('b'));await click('b');out.retry=pending.length===3;pending[2].resolve([]);await apply();out.emptySelect=d.value()==='b'&&!s().open();
    await open();await click('a');out.cached=pending.length===3&&s().menus().length===2;await click('a1');out.explicitLeaf=d.value()==='a1'&&pending.length===3;
    d.options.set([{value:'a',label:'Replacement'}]);await open();await click('a');const obsolete=pending.at(-1);d.options.set([{value:'a',label:'New'}]);await apply();obsolete.resolve([{value:'obsolete',label:'Stale'}]);await apply();out.optionsRace=!s().tree().byValue.has('obsolete')&&!s().isNodeLoading(f.node('a'));
    await click('a');const oldLoader=pending.at(-1);d.loader.set(async()=>[{value:'fresh',label:'Fresh',leaf:true}]);await apply();oldLoader.resolve([{value:'old-loader',label:'Wrong'}]);await apply();out.loaderRace=!s().tree().byValue.has('old-loader');await click('a');out.newLoader=s().tree().byValue.has('fresh');
    d.options.set([{value:'c',label:'C'}]);d.loader.set(n=>new Promise(resolve=>pending.push({n,resolve})));d.value.set(undefined);await apply();await click('c');const closed=pending.at(-1);d.visible.set(false);await apply();closed.resolve([]);await apply();out.closeNoSelection=d.value()===undefined;
    await open();await click('c');out.closedCache=d.value()==='c';
    d.options.set([{value:'reopen',label:'Reopen'}]);d.value.set(undefined);await open();await click('reopen');const reopened=pending.at(-1);d.visible.set(false);await apply();await open();await click('reopen');reopened.resolve([]);await apply();out.reopenNoLateSelection=d.value()===undefined;
    d.options.set([{value:'d',label:'D'}]);d.value.set(undefined);await open();await click('d');const disabled=pending.at(-1);d.disabled.set(true);await apply();disabled.resolve([]);await apply();out.disabledNoSelection=d.value()===undefined;d.disabled.set(false);await apply();
    d.options.set([{value:'multi',label:'Multi'}]);d.multiple.set(true);d.value.set([]);await open();await check('multi');const multi=pending.at(-1);multi.resolve([{value:'m1',label:'M1',leaf:true},{value:'m2',label:'M2',leaf:true},{value:'md',label:'Disabled',leaf:true,disabled:true}]);await apply();out.lazyCheck=d.value().join(',')==='m1,m2';
    d.options.set([{value:'hover',label:'Hover'}]);d.value.set([]);d.hover.set(true);await apply();f.row('hover').dispatchEvent(new MouseEvent('mouseenter'));await apply();const hover=pending.at(-1);hover.resolve([]);await apply();out.hoverEmpty=d.value().length===0;
    d.options.set([{value:'cap',label:'Cap'}]);d.max.set(1);await apply();await check('cap');const cap=pending.at(-1);cap.resolve([{value:'c1',label:'C1',leaf:true},{value:'c2',label:'C2',leaf:true}]);await apply();out.lazyMax=d.value().length===0;d.max.set(0);d.hover.set(false);
    d.options.set([{value:'e',label:'E'}]);d.value.set(undefined);await open();await click('e');const detached=pending.at(-1),destroyed=s(),panel=f.overlay();d.mounted.set(false);await apply();detached.resolve([{value:'late',label:'Late'}]);await apply();destroyed.update();destroyed.focusInput();out.destroy=!panel.isConnected;
    d.loader.set(undefined);d.options.set([{value:'a',label:'Alpha',children:[{value:'a1',label:'One'},{value:'a2',label:'Two'}]},{value:'b',label:'Beta',children:[{value:'b1',label:'Three'}]}]);d.multiple.set(true);d.value.set([]);d.visible.set(false);d.mounted.set(true);await apply();
    return out;
  })()`);
  console.log(JSON.stringify(lazy,null,2));for(const [name,passed] of Object.entries(lazy))assert.equal(passed,true,name);
  await evaluate(`(async()=>{const f=cascaderFixture;f.root.scrollIntoView({block:'center'});f.input().focus();await f.apply();})()`);
  const nativeKey=async(key,code,vk)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk});await evaluate('cascaderFixture.apply()');};
  await nativeKey('ArrowDown','ArrowDown',40);await nativeKey('Home','Home',36);await nativeKey('ArrowRight','ArrowRight',39);await nativeKey('Enter','Enter',13);
  assert.ok(await evaluate(`cascaderFixture.d.value().join(',')==='a1'`),'native keys expand and select');
  await evaluate(`cascaderFixture.overlay().querySelector('.cascader-panel-draft input').focus()`);await nativeKey('Escape','Escape',27);
  assert.ok(await evaluate('!cascaderFixture.s().open()&&document.activeElement===cascaderFixture.input()'),'native nested editor Escape closes and restores focus');
  const pointer=async expression=>{const point=await evaluate(expression);await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});await evaluate('cascaderFixture.apply()');};
  await pointer(`(()=>{const r=cascaderFixture.input().getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  await pointer(`(()=>{const r=cascaderFixture.row('a2').querySelector('input').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  assert.ok(await evaluate(`cascaderFixture.d.value().join(',')==='a1,a2'`),'native Checkbox pointer selects exactly once');
  assert.ok(await evaluate(`cascaderFixture.row('a2').querySelector('input').checked&&cascaderFixture.row('a2').querySelector('.t-checkbox').classList.contains('t-is-checked')`),'native Checkbox rendered state accepts model');
  assert.ok(await evaluate(`(()=>{const f=cascaderFixture,i=f.input();return i.getAttribute('aria-haspopup')==='tree'&&!!document.getElementById(i.getAttribute('aria-activedescendant'));})()`),'combobox active tree item exists');
  if(process.env.SHOT){await new Promise(r=>setTimeout(r,300));const {writeFileSync}=await import('node:fs');const {data}=await send('Page.captureScreenshot',{format:'png'});writeFileSync('.local-cache/cascader-completion.png',Buffer.from(data,'base64'));}
  assert.deepEqual(failures,[],'no unhandled browser exceptions');console.log('PASS Cascader completion with native keys, pointer and lazy races');
}finally{socket.close();await fetch(endpoint+'/json/close/'+created.id);}
