/* KALANTRA AI Assistant: the floating button and chat window.
   With a configured server it asks the AI through data-endpoint; otherwise it answers from assistant-kb.js and says so. */
(function(){
'use strict';
const me=document.currentScript,KB=window.KalantraKB;
if(!me||!KB)return;
const siteRoot=new URL('.',me.src),endpoint=me.dataset.endpoint||'',indexName=me.dataset.index||'';
const STORE='kalantra-chat',LINKEDIN='https://www.linkedin.com/company/kalantra/home/';
const href=p=>{
  if(/^(https?:|mailto:)/.test(p))return p;
  const [path,frag]=p.split('#');let u=new URL(path||'./',siteRoot).href;
  if(indexName&&u.endsWith('/'))u+=indexName;
  return u+(frag?'#'+frag:'');
};
const icon=d=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';

const wrap=document.createElement('div');wrap.className='ka';
wrap.innerHTML=
 '<button type="button" class="ka-fab" aria-label="Open KALANTRA AI Assistant" aria-expanded="false" aria-controls="ka-win">'+icon('<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>')+'</button>'+
 '<section class="ka-win" id="ka-win" role="dialog" aria-labelledby="ka-title">'+
  '<header class="ka-head"><div><h2 id="ka-title">KALANTRA AI Assistant</h2><p class="ka-status"></p></div>'+
   '<button type="button" class="ka-min" aria-label="Minimize chat" title="Minimize">'+icon('<path d="M5 12h14"/>')+'</button>'+
   '<button type="button" class="ka-close" aria-label="Close chat and clear the conversation" title="Close">'+icon('<path d="M6 6l12 12M18 6L6 18"/>')+'</button></header>'+
  '<div class="ka-log" role="log" aria-live="polite"></div>'+
  '<div class="ka-suggest" aria-label="Suggested questions"></div>'+
  '<form class="ka-form" novalidate><input type="text" class="ka-input" maxlength="500" autocomplete="off" aria-label="Your message" placeholder="Ask me anything about KALANTRA...">'+
   '<button type="submit" class="ka-send" aria-label="Send message">'+icon('<path d="M4 12l16-8-6 16-3-6z"/><path d="M11 14l9-10"/>')+'</button></form>'+
  '<p class="ka-note">Please don’t share passwords or sensitive details.</p>'+
 '</section>';
document.body.appendChild(wrap);
const $=s=>wrap.querySelector(s);
const fab=$('.ka-fab'),win=$('.ka-win'),log=$('.ka-log'),suggest=$('.ka-suggest'),form=$('.ka-form'),input=$('.ka-input'),send=$('.ka-send'),status=$('.ka-status');

let state={msgs:[],topic:null},busy=false,live=false,modeCheck=null,session=0;
try{const saved=JSON.parse(sessionStorage.getItem(STORE));if(saved&&Array.isArray(saved.msgs))state=saved}catch(e){}
const save=()=>{try{sessionStorage.setItem(STORE,JSON.stringify(state))}catch(e){}};
/* the page was left before the last question was answered: answer it when the chat is next opened */
let pending=state.msgs.length>0&&state.msgs[state.msgs.length-1].role==='user';

function addLinks(box,links){
  if(!links||!links.length)return;
  const row=document.createElement('p');row.className='ka-links';
  links.forEach(l=>{const a=document.createElement('a');a.textContent=l.t;a.href=href(l.u);if(/^https?:/.test(l.u)){a.target='_blank';a.rel='noopener noreferrer'}row.appendChild(a)});
  box.appendChild(row);
}
/* text is never treated as HTML; only our own email addresses and LinkedIn page become links */
function fill(p,text){
  text.split(/(dhanyasipremsagar@gmail\.com|navneetrajraghuvanshi@gmail\.com|https:\/\/www\.linkedin\.com\/company\/kalantra\/home\/)/).forEach((part,i)=>{
    if(!part)return;
    if(i%2){const a=document.createElement('a');a.textContent=part;a.href=part===LINKEDIN?part:'mailto:'+part;if(part===LINKEDIN){a.target='_blank';a.rel='noopener noreferrer'}p.appendChild(a)}
    else p.appendChild(document.createTextNode(part));
  });
}
function bubble(role,text,links){
  const box=document.createElement('div');box.className='ka-msg ka-'+role;
  const who=document.createElement('span');who.className='ka-sr';who.textContent=role==='user'?'You: ':'Assistant: ';
  const p=document.createElement('p');fill(p,text);
  box.append(who,p);addLinks(box,links);log.appendChild(box);log.scrollTop=log.scrollHeight;
  return box;
}
function render(){
  log.textContent='';
  bubble('bot',KB.welcome);
  state.msgs.forEach(m=>bubble(m.role==='user'?'user':'bot',m.text,m.links));
  suggest.hidden=state.msgs.length>0;
}
KB.suggestions.forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.addEventListener('click',()=>ask(q));suggest.appendChild(b)});

function showMode(){status.textContent=live?'AI answers. Please check important details.':'Answers from approved site content. Live AI is not connected.'}
function checkMode(){
  if(!modeCheck)modeCheck=(endpoint?fetch(endpoint,{headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():{}).then(j=>{live=!!(j&&j.configured)}):Promise.resolve()).catch(()=>{live=false}).then(showMode);
  return modeCheck;
}

async function fromServer(){
  const messages=state.msgs.slice(-10).map(m=>({role:m.role,content:m.text}));
  const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),30000);
  try{
    const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({messages}),signal:stop.signal});
    const data=await res.json().catch(()=>({}));
    if(!res.ok||!data.reply)throw new Error(data.message||'The assistant could not answer just now.');
    return {text:data.reply,links:[]};
  }catch(err){
    if(err.name==='AbortError')throw new Error('The assistant took too long to answer.');
    if(err instanceof TypeError)throw new Error('No connection. Check your internet and try again.');
    throw err;
  }finally{clearTimeout(timer)}
}

async function respond(){
  const mine=session;
  busy=true;send.disabled=true;
  const typing=document.createElement('div');typing.className='ka-msg ka-bot ka-typing';
  typing.innerHTML='<span class="ka-sr">Assistant is writing</span><i></i><i></i><i></i>';
  log.appendChild(typing);log.scrollTop=log.scrollHeight;
  try{
    await checkMode();
    let out;
    if(live)out=await fromServer();
    else{await new Promise(r=>setTimeout(r,450));out=KB.answer(state.msgs[state.msgs.length-1].text,state.topic);state.topic=out.topic}
    if(mine!==session)return; /* the chat was closed meanwhile */
    typing.remove();
    state.msgs.push({role:'assistant',text:out.text,links:out.links});save();
    bubble('bot',out.text,out.links);
  }catch(err){
    if(mine!==session)return;
    typing.remove();
    const box=bubble('error',err.message);
    const retry=document.createElement('button');retry.type='button';retry.className='ka-retry';retry.textContent='Try again';
    retry.addEventListener('click',()=>{if(busy)return;box.remove();respond()});
    box.append(retry);addLinks(box,[{t:'Contact the team',u:'contact/'}]);log.scrollTop=log.scrollHeight;
  }finally{
    if(mine===session){busy=false;send.disabled=false}
  }
}
function ask(text){
  text=String(text).trim().slice(0,500);
  if(!text||busy)return;
  pending=false;
  log.querySelectorAll('.ka-error').forEach(e=>e.remove());
  if(state.msgs.length&&state.msgs[state.msgs.length-1].role==='user')state.msgs.pop(); /* replaces a question that failed */
  state.msgs.push({role:'user',text});save();render();
  input.value='';
  respond();
}
form.addEventListener('submit',e=>{e.preventDefault();ask(input.value)});

function setOpen(open){
  wrap.classList.toggle('ka-open',open);
  fab.setAttribute('aria-expanded',String(open));
  fab.setAttribute('aria-label',open?'Minimize KALANTRA AI Assistant':'Open KALANTRA AI Assistant');
  if(open&&pending){pending=false;respond()}
  if(open){checkMode();log.scrollTop=log.scrollHeight;if(matchMedia('(pointer:fine)').matches)setTimeout(()=>input.focus(),60)}
}
fab.addEventListener('click',()=>setOpen(!wrap.classList.contains('ka-open')));
$('.ka-min').addEventListener('click',()=>{setOpen(false);fab.focus()});
$('.ka-close').addEventListener('click',()=>{session++;busy=false;pending=false;send.disabled=false;state={msgs:[],topic:null};try{sessionStorage.removeItem(STORE)}catch(e){}input.value='';render();setOpen(false);fab.focus()});
win.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();setOpen(false);fab.focus()}});
/* a link to a section of this page should not stay hidden behind the chat on a phone */
log.addEventListener('click',e=>{if(e.target.closest('a')&&matchMedia('(max-width:560px)').matches)setOpen(false)});
render();
})();
