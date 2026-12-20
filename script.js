const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* Mobile menu */
const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav-links');
toggle.addEventListener('click',()=>{const o=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(o))});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));
document.getElementById('year').textContent=new Date().getFullYear();

/* Split headline text into words > characters so each letter can animate */
document.querySelectorAll('[data-split]').forEach(el=>{
  const text=el.textContent.trim();el.setAttribute('aria-label',text);el.textContent='';let n=0;
  text.split(' ').forEach((word,wi,arr)=>{
    const w=document.createElement('span');w.className='w';w.setAttribute('aria-hidden','true');
    [...word].forEach(ch=>{const c=document.createElement('span');c.className='c';c.style.setProperty('--i',n++);c.textContent=ch;w.appendChild(c)});
    el.appendChild(w);if(wi<arr.length-1)el.appendChild(document.createTextNode(' '))});
});

/* Reveal the Coming Soon text once it scrolls into view */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.35});
document.querySelectorAll('.soon-inner').forEach(el=>io.observe(el));

/* Scroll choreography */
const header=document.querySelector('.site-header'),bar=document.querySelector('.progress i');
const stage=document.querySelector('.stage'),logo=document.getElementById('logoLock'),tag=document.getElementById('tagline');
const glow=document.getElementById('heroGlow'),cue=document.getElementById('scrollCue');
const zooms=[...document.querySelectorAll('.zoomin')];
let ticking=false;
function update(){
  ticking=false;
  const m=document.documentElement.scrollHeight-innerHeight;
  bar.style.width=(m>0?scrollY/m*100:0)+'%';
  header.classList.toggle('scrolled',scrollY>40);
  header.classList.toggle('brand-on',document.body.classList.contains('page-inner')||scrollY>innerHeight*.75);

  if(stage){
  /* Entry stage: p = 0..1 across the pinned scroll distance */
  const total=stage.offsetHeight-innerHeight;
  const p=clamp(-stage.getBoundingClientRect().top/total);
  const a=ease(clamp(p/.5));                    /* logo zooms out + fades */
  logo.style.transform='translate(-50%,-50%) scale('+(1.12-0.9*a).toFixed(4)+')';
  logo.style.opacity=(1-clamp((p-.08)/.32)).toFixed(3);
  logo.style.filter='blur('+(a*8).toFixed(2)+'px)';
  const b=ease(clamp((p-.27)/.45));             /* tagline zooms in + sharpens */
  tag.style.transform='scale('+(0.55+0.45*b).toFixed(4)+')';
  tag.style.opacity=b.toFixed(3);
  tag.style.filter='blur('+((1-b)*14).toFixed(2)+'px)';
  glow.style.transform='scale('+(1+p*.9).toFixed(3)+')';
  cue.style.opacity=(1-clamp(p/.12)).toFixed(3);

  }

  /* Later content gently zooms in as it enters */
  for(const el of zooms){
    const r=el.getBoundingClientRect(),q=ease(clamp((innerHeight-r.top)/(innerHeight*.75)));
    el.style.transform='scale('+(0.86+0.14*q).toFixed(4)+')';
    el.style.opacity=(0.15+0.85*q).toFixed(3);
  }
}
function req(){if(!ticking){ticking=true;requestAnimationFrame(update)}}
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);update();

/* Gold particle network: dots drift, nearby dots join with lines, cursor joins the dots near it */
(function(){
  const cv=document.getElementById('net'),ctx=cv.getContext('2d');
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W,H,dpr,P=[],mx=-9999,my=-9999,LINK=125,CUR=190;
  function size(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.min(130,Math.round(W*H/12000));P=[];for(let i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,r:Math.random()*1.5+.8,a:Math.random()*.45+.5});if(still)draw()}
  function draw(){ctx.clearRect(0,0,W,H);
    for(const p of P){if(!still){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      const dx=mx-p.x,dy=my-p.y,d=Math.hypot(dx,dy);if(d<CUR&&d>1){p.x+=dx/d*.35;p.y+=dy/d*.35}}
      ctx.fillStyle='rgba(222,193,132,'+p.a+')';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}
    for(let i=0;i<P.length;i++){const a=P[i];
      for(let j=i+1;j<P.length;j++){const b=P[j],d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d<LINK){ctx.strokeStyle='rgba(222,193,132,'+(1-d/LINK)*.24+')';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
      const dm=Math.hypot(a.x-mx,a.y-my);
      if(dm<CUR){ctx.strokeStyle='rgba(244,223,170,'+(1-dm/CUR)*.75+')';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(mx,my);ctx.stroke()}}
    if(!still)requestAnimationFrame(draw)}
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
  addEventListener('pointerleave',()=>{mx=my=-9999});
  addEventListener('resize',size);size();if(!still)draw();
})();

/* Oracle. A command goes in, a short ritual plays, the answer appears.
   Set MAGIC_ENDPOINT to your own server URL. It receives POST {command} and returns JSON {text}.
   Keep keys and provider details on that server so nothing about the engine reaches the browser.
   While it is empty, the page shows placeholder lines so the experience can be previewed. */
(function(){
  if(!document.getElementById('tantra'))return;
  const MAGIC_ENDPOINT='';
  const sec=document.getElementById('tantra'),cv=document.getElementById('vortex'),ctx=cv.getContext('2d');
  const form=document.getElementById('spell'),inp=document.getElementById('spellInput'),out=document.getElementById('spellOut'),btn=form.querySelector('button');
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W,H,dpr,cx,cy,R,P=[],mode='idle',flash=0,vis=false,busy=false,raf=0;
  function size(){dpr=Math.min(devicePixelRatio||1,2);W=sec.clientWidth;H=sec.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);cx=W/2;cy=H/2;R=Math.min(W,H)*.44;
    P=[];for(let i=0;i<260;i++){const r=R*(.5+Math.random()*.6);P.push({a:Math.random()*6.283,r,rr:r,w:(.0012+Math.random()*.003)*(Math.random()<.5?1:-1),s:Math.random()*1.5+.4})}}
  function draw(){
    raf=0;if(!vis)return;ctx.clearRect(0,0,W,H);
    const gather=mode==='gather',burst=mode==='burst',m=gather?10:burst?4:1;
    for(const p of P){
      const px=cx+Math.cos(p.a)*p.rr,py=cy+Math.sin(p.a)*p.rr*.62;
      p.a+=p.w*m;const target=gather?6:burst?p.r*1.5:p.r;p.rr+=(target-p.rr)*(gather?.035:.05);
      const x=cx+Math.cos(p.a)*p.rr,y=cy+Math.sin(p.a)*p.rr*.62;
      ctx.strokeStyle='rgba(244,223,170,'+(gather?.6:.4)+')';ctx.lineWidth=p.s*.7;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle='rgba(222,193,132,'+(gather?.95:.7)+')';ctx.beginPath();ctx.arc(x,y,p.s,0,6.283);ctx.fill()}
    if(flash>.01){const g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.1);g.addColorStop(0,'rgba(255,240,200,'+flash*.75+')');g.addColorStop(.35,'rgba(215,184,120,'+flash*.28+')');g.addColorStop(1,'rgba(215,184,120,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);flash*=.93}
    raf=requestAnimationFrame(draw)}
  function start(){if(!raf&&vis)raf=requestAnimationFrame(draw)}
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;start()}).observe(sec);
  addEventListener('resize',()=>{size();start()});size();

  const PLACEHOLDER=['It has already begun. What you asked for is only the shadow of what is coming.','Three paths open. The quietest one leads the furthest.','Done. The pattern you were looking for was always there, waiting to be named.','Listen closely. The answer arrived before the question ended.'];
  async function oracle(cmd){
    if(!MAGIC_ENDPOINT){let h=0;for(const ch of cmd)h=(h*31+ch.charCodeAt(0))>>>0;return PLACEHOLDER[h%PLACEHOLDER.length]}
    const r=await fetch(MAGIC_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({command:cmd})});
    if(!r.ok)throw 0;const j=await r.json();return String(j.text||'')}
  function reveal(text){
    out.textContent='';const words=text.trim().split(/\s+/);
    words.forEach((w,i)=>{const s=document.createElement('span');s.className='rw'+(i>=words.length-2?' gold':'');s.style.setProperty('--i',i);s.textContent=w;out.appendChild(s);out.appendChild(document.createTextNode(' '))})}
  async function cast(cmd){
    if(busy||!cmd.trim())return;busy=true;btn.disabled=true;out.textContent='';mode='gather';start();
    const t=performance.now();let text;
    try{text=await oracle(cmd.trim())}catch(_){text='The veil stayed closed. Speak again.'}
    await new Promise(r=>setTimeout(r,still?0:Math.max(0,1300-(performance.now()-t))));
    flash=1;mode='burst';setTimeout(()=>{mode='idle'},900);reveal(text);busy=false;btn.disabled=false}
  form.addEventListener('submit',e=>{e.preventDefault();cast(inp.value)});
  document.querySelectorAll('.whispers button').forEach(b=>b.addEventListener('click',()=>{inp.value=b.dataset.q;cast(b.dataset.q)}));
})();

/* Copy-address buttons (index contact block and contact page) */
(function(){
  const st=document.getElementById('copyStatus');
  document.querySelectorAll('.copy').forEach(b=>b.addEventListener('click',()=>{
    const t=b.dataset.copy;
    const ok=()=>{st.textContent='Copied '+t;b.textContent='Copied';setTimeout(()=>{b.textContent='Copy address'},1800)};
    const fb=()=>{const el=b.closest('.person').querySelector('.person-mail'),r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);st.textContent='Address selected. Press copy.'};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb()}))
})();

/* Inquiry form: name, phone, message. Set FORM_ENDPOINT to a form service URL to receive messages directly.
   Otherwise the visitor's email app opens with the message ready to send to both addresses. */
(function(){
  const FORM_ENDPOINT='',TO='dhanyasipremsagar@gmail.com',CC='navneetrajraghuvanshi@gmail.com';
  const f=document.getElementById('contactForm'),st=document.getElementById('formStatus');
  if(!f)return;
  const say=(t,err)=>{st.textContent=t;st.className='form-status'+(err?' error':'')};
  f.addEventListener('submit',async e=>{
    e.preventDefault();const d=Object.fromEntries(new FormData(f));if(d.company)return;
    let bad=false;
    f.querySelectorAll('input[name=name],input[name=phone],textarea').forEach(el=>{
      const v=el.value.trim(),ok=el.name==='phone'?/^[+\d][\d\s()-]{6,}$/.test(v):v.length>1;
      el.classList.toggle('invalid',!ok);if(!ok)bad=true});
    if(bad){say('Please add your name, a valid phone number and a message.',true);return}
    const btn=f.querySelector('button');btn.disabled=true;
    if(FORM_ENDPOINT){
      try{const r=await fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:d.name,phone:d.phone,message:d.message})});
        if(!r.ok)throw 0;f.reset();say('Message sent. We will get back to you soon.')}
      catch(_){say('Could not send your message. Please try again.',true)}
      btn.disabled=false;return}
    const body='Name: '+d.name+'\nPhone: '+d.phone+'\n\n'+d.message;
    location.href='mailto:'+TO+'?cc='+CC+'&subject='+encodeURIComponent('Inquiry from '+d.name)+'&body='+encodeURIComponent(body);
    say('Your email app should open with the message ready. Press send there to finish.');btn.disabled=false});
})();

/* Early access and careers forms (class "mailform").
   Set an endpoint below to receive submissions on a form service. Leave it empty and the visitor's email app opens with the message ready. */
(function(){
  const ENDPOINTS={waitlist:'',careers:''},TO='dhanyasipremsagar@gmail.com',CC='navneetrajraghuvanshi@gmail.com';
  document.querySelectorAll('form.mailform').forEach(f=>{
    const st=f.querySelector('.form-status'),kind=f.dataset.kind,btn=f.querySelector('button[type=submit]');
    const say=(t,err)=>{st.textContent=t;st.className='form-status'+(err?' error':'')};
    const fields=()=>[...f.querySelectorAll('input,textarea')].filter(el=>el.name&&el.name!=='company');
    f.addEventListener('submit',async e=>{
      e.preventDefault();if(f.querySelector('[name=company]').value)return;
      let bad=false;
      fields().forEach(el=>{
        const v=el.value.trim();let ok=true;
        if(el.required&&!v)ok=false;
        else if(v&&el.type==='email')ok=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        else if(v&&el.type==='tel')ok=/^[+\d][\d\s()-]{6,}$/.test(v);
        else if(v&&el.type==='url')ok=/^https?:\/\/\S+\.\S+/.test(v);
        el.classList.toggle('invalid',!ok);if(!ok)bad=true});
      if(bad){say('Please check the highlighted fields.',true);return}
      const data={};fields().forEach(el=>{if(el.value.trim())data[el.name]=el.value.trim()});
      btn.disabled=true;
      if(ENDPOINTS[kind]){
        try{const r=await fetch(ENDPOINTS[kind],{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});
          if(!r.ok)throw 0;f.reset();say(kind==='waitlist'?'You are on the list. We will be in touch.':'Application sent. Thank you.')}
        catch(_){say('Could not send. Please try again.',true)}
        btn.disabled=false;return}
      const lines=fields().filter(el=>el.value.trim()).map(el=>{
        const lab=f.querySelector('label[for="'+el.id+'"]'),t=lab&&lab.childNodes[0]?lab.childNodes[0].textContent.trim():el.name;
        return t+': '+el.value.trim()});
      const subject=f.dataset.subject||'Message from kalantra.com';
      location.href='mailto:'+TO+'?cc='+CC+'&subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'));
      say('Your email app should open with the message ready. Press send there to finish.');btn.disabled=false});
  });
})();
