'use strict'
const $=s=>document.querySelector(s)
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+icons[id]+'</svg>'
const providers={
 Gmail:'<path fill="#da4437" d="M2 3l10 8L22 3v6l-10 8L2 9z"/><path fill="#4584f0" d="M0 5l5 4v12H0z"/><path fill="#159c5b" d="M19 9l5-4v16h-5z"/><path fill="#ffb500" d="M19 6l3-3 2 2v5l-5 4z"/>',
 Outlook:'<rect x="6" y="3" width="16" height="17" rx="2" fill="#147ee7"/><path d="M6 7l9 6 8-6v12H6" fill="#53bafb"/><rect x="0" y="6" width="14" height="15" rx="2" fill="#1254ae"/><ellipse cx="7" cy="13.5" rx="3" ry="4" fill="none" stroke="white" stroke-width="1.7"/>',
 Slack:['#36c5f0','#2eb67d','#ecb22e','#e01e5a'].map((c,i)=>'<g transform="rotate('+i*90+' 12 12)" fill="'+c+'"><rect x="7" y="1" width="4.3" height="10.5" rx="2.15"/><circle cx="3.7" cy="9.3" r="2.15"/></g>').join(''),
 Teams:'<g fill="#756add"><circle cx="13" cy="5" r="4"/><circle cx="21" cy="7" r="2.5"/><rect x="8" y="10" width="15" height="11" rx="4"/></g><rect y="6" width="14" height="15" rx="2" fill="#5147b6"/><path stroke="white" stroke-width="2" d="M3 10h8m-4 0v8"/>',
 WhatsApp:'<path fill="#19bb64" d="M3 17A11 11 0 1 1 7 21L1 23z"/><path d="M7 6l3 3-1 2q1 3 4 4l2-2 3 2q-1 5-6 2-6-3-6-9z" fill="white"/>'
}
const channel=s=>'<span class="channel" title="'+s+'"><svg viewBox="0 0 24 24">'+providers[s]+'</svg></span>'
const button=(op,label,ic='',cl='')=>'<button class="'+cl+'" data-op="'+op+'">'+(ic?icon(ic):'')+esc(label)+'</button>'
const logo='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M2 26h10C-6 8 20-6 28 10q4 8-8 16h10M4 8l12 10L28 8"/></svg>'
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)||location.protocol==='file:'
const storeKey='postomega-sample-v3'
const folders={Inbox:'inbox',Roles:'layers-3',Waiting:'clock-3',Drafts:'file-pen-line',Done:'check-check'}
let box='Inbox',filter='',current='',order='Priority',state,threads=[],timer
const groups=()=>new Map(state.groups)
function reset(data){
 state={messages:data||examples(),sample:!data,groups:[],meta:{},done:data?[]:['archive']}
 box='Inbox';filter='';current='';$('#query').value=''
}
function save(){
 if(local&&state.sample)try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{}
}
reset()
if(local)try{const old=JSON.parse(localStorage.getItem(storeKey));if(old?.sample===true)state=old}catch{}
function toast(v){
 clearTimeout(timer);$('#toast').textContent=v;timer=setTimeout(()=>$('#toast').textContent='',3500)
}
function modal(html){$('#modal').innerHTML=html;$('dialog').showModal()}
function rebuild(){
 const buckets=new Map(),g=groups()
 for(const m of state.messages){
  const id=g.get(m.thread)||m.thread
  if(!buckets.has(id))buckets.set(id,[])
  buckets.get(id).push(m)
 }
 threads=Array.from(buckets,([id,ms])=>{
  ms.sort((a,b)=>Date.parse(a.time)-Date.parse(b.time))
  const meta=state.meta['t:'+id]||={},last=ms.at(-1)
  const mismatch=quantityCheck(ms),role=ownershipFor(ms)
  const info={...(meta.ai||analyzeThread(ms)),...(mismatch||{})}
  const waiting=meta.wait??info.waiting
  const due=waiting&&meta.due&&Date.parse(meta.due)<=Date.now()
  const folder=state.done.includes(id)?'Done':waiting&&!due?'Waiting':'Inbox'
  const high=!!mismatch||!!due||info.priority==='High'
  return {id,ms,meta,role,mismatch,last,info,folder,high,due,title:ms[0].subject||last.sender,sources:[...new Set(ms.map(m=>m.source))]}
 })
 threads.sort((a,b)=>(order==='Priority'&&Number(b.high)-Number(a.high))||Date.parse(b.last.time)-Date.parse(a.last.time))
}
function inBox(t,k){return k==='Roles'?!!t.role:k==='Drafts'?t.meta.draft?.trim():t.folder===k}
function visible(){
 const q=$('#query').value.trim().toLowerCase()
 return threads.filter(t=>inBox(t,box)&&(!filter||t.sources.includes(filter))&&(!q||t.ms.some(m=>[m.body,m.subject,m.sender,m.source].some(s=>s.toLowerCase().includes(q)))))
}
function nav(){
 const btn=(op,label,html,num,on)=>'<button data-op="'+op+'" class="'+(on?'on':'')+'">'+html+label+'<span>'+num+'</span></button>'
 $('#side').innerHTML='<div class="brand">'+logo+'Postomega'+button('menu','×','','mobile')+'</div>'+
 Object.entries(folders).map(([k,v])=>btn('box-'+k,k==='Roles'?'New roles':k,icon(v),threads.filter(t=>inBox(t,k)).length,box===k)).join('')+
 '<h3>Channels</h3>'+Object.keys(providers).map(s=>btn('source-'+s,s,channel(s),threads.filter(t=>inBox(t,box)&&t.sources.includes(s)).length,filter===s)).join('')+
 '<div class="bottom"><a href="audit.html">'+icon('list-filter')+'AI role audit</a><a href="story.html">'+icon('line-chart')+'The Ninth Waste</a><a href="'+(local?'https://github.com/Aim67TQ7/kiosk/tree/postomega':'/github')+'" target="_blank" rel="noopener noreferrer">'+icon('arrow-up-right')+'GitHub source</a>'+(local?button('import','Import messages','import'):'<a href="postomega.zip" download>'+icon('download')+'Get local version</a>')+button('settings','Workspace','settings-2')+
 '<div class="account"><span class="avatar c3">'+icon('shield-check')+'</span><div>'+(state.sample?'Demo inbox':'Local inbox')+'<small>'+(state.sample?'Fictional messages':'In memory only')+'</small></div></div></div>'
}
function stamp(m){
 const d=new Date(m.time)
 return '<time title="'+esc(d.toLocaleString())+'">'+(d.toDateString()===new Date().toDateString()?d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):d.toLocaleDateString([],{month:'short',day:'numeric'}))+'</time>'
}
function responsibility(t){
 if(!t.role)return ''
 return '<section class="role"><strong class="flex">'+icon('layers-3')+'Possible new role · '+esc(t.role.role)+'</strong><p>“'+esc(t.role.trigger)+'”</p><p>'+esc(t.role.next)+'</p><div class="flex">'+button('owner',t.meta.owner?'Edit plan':'Review ownership','pencil')+button('clarify','Draft a question','corner-up-left')+'<a href="audit.html">Audit my roles ↗</a></div>'+(t.meta.owner?'<p class="owner">Your plan · '+esc(t.meta.owner)+'</p>':'')+'</section>'
}
function render(){
 save();rebuild();nav()
 const list=visible()
 if(!list.some(t=>t.id===current)) current=list[0]?.id||''
 $('#view').textContent=filter||(box==='Roles'?'New roles':box)
 $('#sort').innerHTML=icon('list-filter')+order
 $('#list').innerHTML=list.map((t,i)=>'<button data-op="open-'+i+'" class="row '+(current===t.id?'selected':'')+'"><span class="flex">'+channel(t.last.source)+'<span class="from">'+esc(t.last.sender)+'</span>'+(t.high?'<span class="high">'+(t.due?'Due':'High')+'</span>':'')+stamp(t.last)+'</span><strong>'+esc(box==='Roles'?t.role.role:t.title)+'</strong><span class="preview">'+esc((box==='Drafts'?t.meta.draft:t.last.body).slice(0,145))+'</span></button>').join('')||'<div class="empty">No conversations here.'+button('all','Show inbox')+'</div>'
 const t=list.find(t=>t.id===current)
 if(!t){$('main').innerHTML='<div class="empty">Choose a conversation to review.</div>';document.body.classList.remove('reading');return}
 const linked=new Set(t.ms.map(m=>m.thread)).size>1
 $('main').innerHTML='<header>'+button('back','Back','arrow-left','mobile back')+button('link','Link','link-2')+(linked?button('unlink','Split','unlink-2'):'')+button('wait',t.folder==='Waiting'?'Return':'Follow up','clock-3')+button('done',t.folder==='Done'?'Reopen':'Done','check','solid')+'</header>'+
 '<div class="scroll"><div class="content"><h2>'+esc(t.title)+'</h2><div class="flex sub">'+t.sources.map(channel).join('')+t.ms.length+' message'+(t.ms.length===1?'':'s')+' · '+t.sources.length+' channel'+(t.sources.length===1?'':'s')+(t.meta.due?' · Follow up '+esc(new Date(t.meta.due).toLocaleString()):'')+'</div>'+
 responsibility(t)+(t.role&&!t.mismatch&&!t.meta.ai?'':'<div class="summary"><div class="flex"><strong class="flex">'+icon('sparkles')+(t.mismatch?'Quantity mismatch':t.meta.ai?'Local AI summary':'At a glance')+'</strong>'+(local&&!t.mismatch?button('ai','Use local AI'):'')+'</div><p>'+esc(t.info.summary)+'</p><small>'+esc(t.info.action)+'</small></div>')+
 t.ms.map(m=>'<article><div class="flex"><span class="avatar c'+m.sender.length%4+'">'+esc(m.sender.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())+'</span><strong>'+esc(m.sender)+'</strong><span class="sub">'+channel(m.source)+m.source+'</span>'+stamp(m)+'</div>'+(m.subject&&m.subject!==t.title?'<p class="sub">'+esc(m.subject)+'</p>':'')+'<p>'+esc(m.body)+'</p></article>').join('')+
 '<div class="reply"><strong class="flex">'+icon('corner-up-left')+'Reply draft</strong><textarea aria-label="Reply draft" placeholder="Write a reply for review…"></textarea><div class="flex">'+button('suggest','Suggest reply','sparkles')+button('copy','Review & copy','clipboard-check','solid')+'</div></div></div></div>'
 const input=$('textarea')
 input.value=t.meta.draft||''
 input.oninput=()=>{t.meta.draft=input.value;save();nav()}
}
function importData(messages){
 if(!Array.isArray(messages)||!messages.length||messages.length>5000||!messages.every(m=>m&&['id','sender','thread','source','body','subject','time'].every(k=>typeof m[k]==='string')&&m.thread&&Object.hasOwn(providers,m.source)&&Number.isFinite(Date.parse(m.time))&&typeof m.outgoing==='boolean'))throw Error('Unexpected format. Use the included connector and up to 5,000 messages.')
 reset(messages);render()
}
function replaceDraft(t,text){
 if(t.meta.draft?.trim()&&!confirm('Replace this draft?'))return
 t.meta.draft=text;save();nav();$('textarea').value=text;$('textarea').focus()
}
function setWaiting(t,value,due){
 t.meta.wait=value;t.meta.due=due
 render()
}
document.addEventListener('click',async e=>{
 const op=e.target.closest('[data-op]')?.dataset.op
 if(!op)return
 const t=threads.find(t=>t.id===current)
 const dialog=$('dialog')
 if(op==='menu'){document.body.classList.toggle('menu');return}
 document.body.classList.remove('menu')
 if(op==='back'){document.body.classList.remove('reading');return}
 if(op.startsWith('open-')){current=visible()[+op.slice(5)].id;document.body.classList.add('reading');render();return}
 if(op.startsWith('box-')||op==='all'){
  box=op==='all'?'Inbox':op.slice(4);history.replaceState(null,'',box==='Roles'?'#roles':'#inbox');filter='';$('#query').value='';current='';render();return
 }
 if(op.startsWith('source-')){filter=filter===op.slice(7)?'':op.slice(7);current='';render();return}
 if(op==='sort'){order=order==='Priority'?'Recent':'Priority';render();return}
 if(op==='settings'){
  modal('<h2>Workspace</h2><p>'+(state.sample?(local?'These messages are fictional. Edits to this demo are stored in this browser.':'Fictional messages only. Refresh to clear your edits. Do not enter sensitive information.'):'Imported messages and edits are in memory only. Refreshing clears them.')+'</p><p>Postomega uses local rules for priority and suggested replies. Nothing is sent to a recipient.'+(local?' Optional AI runs through Ollama on this computer.':' Download the local version for imports and optional AI.')+'</p>'+button('reset',state.sample?'Reset demo':'Clear inbox and return to demo','undo-2'));return
 }
 if(op==='reset'){
  if(!confirm('Discard current changes and load the sample inbox?'))return
  dialog.close();reset();render();return
 }
 if(op==='import'&&local){
  modal('<h2>Import messages</h2><p>Choose JSON from connectors/import_inbox.py. The file stays in memory on this device. Importing replaces the current workspace, including unsaved edits.</p><input type="file" accept=".json" id="file"><p id="error"></p>')
  $('#file').onchange=async ev=>{
   const file=ev.target.files[0];if(!file)return
   try{
    if(file.size>10000000)throw Error('Limit 10 MB per import.')
    const data=JSON.parse(await file.text())
    if(!state.sample&&!confirm('Replace this inbox and its unsaved edits?'))return
    importData(data);dialog.close();toast('Imported '+data.length+' messages')
   }catch(err){$('#error').textContent=err instanceof SyntaxError?'Invalid JSON file':err.message}
  };return
 }
 if(!t)return
 if(op==='owner'){
  modal('<h2>Review ownership</h2><p>Who will own this work, for how long, and who covers exceptions? This note stays in your inbox. It does not assign anyone.</p><textarea maxlength="400" aria-label="Ownership plan" placeholder="Pilot only through Friday. Ask operations to name a primary and backup."></textarea>'+button('saveplan','Save plan','check','solid'))
  $('dialog textarea').value=t.meta.owner||''
 }else if(op==='saveplan'){
  t.meta.owner=$('dialog textarea').value.trim();dialog.close();render()
 }else if(op==='clarify'){
  replaceDraft(t,'Before I take on '+t.role.role.toLowerCase()+', can we agree on the scope, who owns it after launch, and who covers exceptions?')
  $('main textarea').scrollIntoView({block:'center'})
 }else if(op==='done'){
  state.done=t.folder==='Done'?state.done.filter(id=>id!==current):[...state.done,current]
  t.meta.wait=false;t.meta.due=null;render()
 }else if(op==='wait'){
  if(t.folder==='Waiting'){setWaiting(t,false,null);return}
  modal('<h2>Follow up</h2><p>Move to Waiting. When due, this conversation returns to Inbox while the app is open or next time it loads.</p><input type="datetime-local" aria-label="Follow-up time">'+button('schedule','Schedule','calendar-clock','solid')+button('hold','Wait without a date'))
  const d=new Date(Date.now()+86400000)
  $('dialog input').value=new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
 }else if(op==='schedule'||op==='hold'){
  const d=Date.parse($('dialog input').value)
  if(op==='schedule'&&!(d>Date.now())){alert('Choose a future time.');return}
  dialog.close();state.done=state.done.filter(x=>x!==current);setWaiting(t,true,op==='schedule'?new Date(d).toISOString():null)
 }else if(op==='link'){
  const choices=threads.filter(a=>a!==t)
  if(!choices.length){toast('No other conversations to link');return}
  modal('<h2>Link conversations</h2><p>Combine the timelines in this inbox. Original messages stay in their channels. The current conversation’s draft and status remain active until split.</p><select aria-label="Related conversation">'+choices.map((a,i)=>'<option value="'+i+'">'+esc(a.title+' · '+a.last.sender)+'</option>').join('')+'</select>'+button('join','Link timelines','link-2','solid'))
 }else if(op==='join'||op==='unlink'){
  const g=groups()
  const other=op==='join'?threads.filter(a=>a!==t)[+$('select').value]:null
  for(const m of other?other.ms:t.ms){
   if(other)g.set(m.thread,current);else g.delete(m.thread)
  }
  state.groups=[...g];delete t.meta.ai;dialog.close();render()
 }else if(op==='suggest'){
  if(!t.info.draft)toast('No reply suggested. You can still write your own.')
  else replaceDraft(t,t.info.draft)
 }else if(op==='copy'){
  if(!t.meta.draft?.trim()){toast('Write or suggest a reply first');return}
  modal('<h2>Review reply</h2><p>Check the recipient and channel before pasting. Nothing will be sent.</p><textarea aria-label="Reviewed reply" readonly></textarea>'+button('approve','Copy reviewed text','clipboard-check','solid'))
  $('dialog textarea').value=t.meta.draft
 }else if(op==='approve'){
  try{await navigator.clipboard.writeText(t.meta.draft);dialog.close();toast('Copied. Nothing sent.')}
  catch{$('dialog textarea').select();e.target.textContent='Press Ctrl+C or ⌘C to copy'}
 }else if(op==='ai'&&local){
  if(!confirm('Send recent thread text to your local Ollama server on 127.0.0.1:11434 for a suggested summary and draft? Verify its output.'))return
  const b=e.target.closest('button')
  b.disabled=true;b.textContent='Analyzing…'
  try{
   const result=await analyzeLocal(t.ms)
   const now=threads.find(a=>a.id===t.id)
   if(now?.meta===t.meta&&now.ms.length===t.ms.length){t.meta.ai=result;render()}
  }catch{b.disabled=false;b.textContent='Use local AI';toast('Local model unavailable. Check Ollama and llama3.2.')}
 }
})
$('#lookup').insertAdjacentHTML('afterbegin',icon('search'))
$('header .mobile').innerHTML=icon('menu')
$('#query').oninput=render
function openRoles(){
 if(location.hash==='#roles'){
  box='Roles';current='';filter='';$('#query').value=''
  document.body.classList.add('reading')
 }
}
openRoles()
window.addEventListener('hashchange',()=>{openRoles();render()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('menu')})
setInterval(()=>{if(!$('dialog').open&&threads.some(t=>t.folder==='Waiting'&&t.meta.due&&Date.parse(t.meta.due)<=Date.now()))render()},30000)
render()
