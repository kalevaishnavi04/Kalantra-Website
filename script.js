const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* Mobile menu */
const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav-links');
toggle.addEventListener('click',()=>{const o=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(o))});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));
const yr=document.getElementById('year');if(yr)yr.textContent=new Date().getFullYear();

/* Split headline text into words > characters so each letter can animate */
document.querySelectorAll('[data-split]').forEach(el=>{
  const text=el.textContent.trim();el.setAttribute('aria-label',text);el.textContent='';let n=0;
  text.split(' ').forEach((word,wi,arr)=>{
    const w=document.createElement('span');w.className='w';w.setAttribute('aria-hidden','true');
    [...word].forEach(ch=>{const c=document.createElement('span');c.className='c';c.style.setProperty('--i',n++);c.textContent=ch;w.appendChild(c)});
    el.appendChild(w);if(wi<arr.length-1)el.appendChild(document.createTextNode(' '))});
});

/* GPU-composited scroll choreography with smooth LERP damping */
const header=document.querySelector('.site-header'),bar=document.querySelector('.progress i');
const stage=document.querySelector('.stage'),logo=document.getElementById('logoLock'),tag=document.getElementById('tagline');
const glow=document.getElementById('heroGlow'),cue=document.getElementById('scrollCue');
const zooms=[...document.querySelectorAll('.zoomin')];
const stillGlobal=matchMedia('(prefers-reduced-motion: reduce)').matches;
let smoothStage=-1,scrollRaf=0;

function applyScrollVisuals(){
  scrollRaf=0;
  const m=document.documentElement.scrollHeight-innerHeight;
  bar.style.width=(m>0?scrollY/m*100:0)+'%';
  header.classList.toggle('scrolled',scrollY>40);
  header.classList.toggle('brand-on',document.body.classList.contains('page-inner')||scrollY>innerHeight*.75);

  let keepGoing=false;
  if(stage){
    const total=Math.max(1,stage.offsetHeight-innerHeight);
    const target=clamp(-stage.getBoundingClientRect().top/total);
    if(stillGlobal||smoothStage<0||Math.abs(target-smoothStage)>0.4)smoothStage=target;
    else smoothStage+=(target-smoothStage)*0.16;
    if(Math.abs(target-smoothStage)>0.0008)keepGoing=true;

    const p=smoothStage;
    const a=ease(clamp(p/.46));
    logo.style.transform='translate3d(-50%,-50%,0) scale('+(1.10-0.86*a).toFixed(4)+')';
    logo.style.opacity=(1-clamp((p-.06)/.30)).toFixed(3);
    const b=ease(clamp((p-.25)/.40));
    tag.style.transform='translate3d(0,0,0) scale('+(0.62+0.38*b).toFixed(4)+')';
    tag.style.opacity=b.toFixed(3);
    glow.style.transform='scale('+(1+p*.85).toFixed(3)+')';
    cue.style.opacity=(1-clamp(p/.12)).toFixed(3);
  }

  for(const el of zooms){
    const r=el.getBoundingClientRect(),q=ease(clamp((innerHeight-r.top)/(innerHeight*.75)));
    el.style.transform='translate3d(0,0,0) scale('+(0.86+0.14*q).toFixed(4)+')';
    el.style.opacity=(0.15+0.85*q).toFixed(3);
  }

  if(keepGoing&&!stillGlobal)scrollRaf=requestAnimationFrame(applyScrollVisuals);
}
function req(){if(!scrollRaf)scrollRaf=requestAnimationFrame(applyScrollVisuals)}
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);applyScrollVisuals();

/* Gold & Royal Blue particle network (squared-distance fast path) */
(function(){
  const cv=document.getElementById('net');if(!cv)return;const ctx=cv.getContext('2d');
  const still=stillGlobal;
  const LINK=125,LINK2=LINK*LINK,CUR=185,CUR2=CUR*CUR;
  let W,H,dpr,P=[],mx=-9999,my=-9999;
  function size(){
    dpr=Math.min(devicePixelRatio||1,1.6);W=innerWidth;H=innerHeight;
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.min(64,Math.round(W*H/23000));
    P=[];for(let i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.26,vy:(Math.random()-.5)*.26,r:Math.random()*1.5+.8,a:Math.random()*.45+.5,blue:i%4===0});
    if(still)draw();
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    for(let i=0;i<P.length;i++){
      const p=P[i];
      if(!still){
        p.x+=p.vx;p.y+=p.vy;
        if(p.x<0||p.x>W)p.vx*=-1;
        if(p.y<0||p.y>H)p.vy*=-1;
        const dx=mx-p.x,dy=my-p.y,d2=dx*dx+dy*dy;
        if(d2<CUR2&&d2>1){const d=Math.sqrt(d2);p.x+=dx/d*.35;p.y+=dy/d*.35;}
      }
      ctx.fillStyle=p.blue?'rgba(109,163,255,'+p.a+')':'rgba(222,193,132,'+p.a+')';
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();
    }
    ctx.lineWidth=.65;
    for(let i=0;i<P.length;i++){
      const a=P[i];
      for(let j=i+1;j<P.length;j++){
        const b=P[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
        if(d2<LINK2){
          const d=Math.sqrt(d2);
          ctx.strokeStyle=(a.blue||b.blue)?'rgba(109,163,255,'+((1-d/LINK)*.20).toFixed(2)+')':'rgba(222,193,132,'+((1-d/LINK)*.20).toFixed(2)+')';
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        }
      }
      const dxm=a.x-mx,dym=a.y-my,dm2=dxm*dxm+dym*dym;
      if(dm2<CUR2){
        const dm=Math.sqrt(dm2);
        ctx.strokeStyle=a.blue?'rgba(109,163,255,'+((1-dm/CUR)*.75).toFixed(2)+')':'rgba(244,223,170,'+((1-dm/CUR)*.7).toFixed(2)+')';
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(mx,my);ctx.stroke();
      }
    }
    if(!still)requestAnimationFrame(draw);
  }
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
  addEventListener('pointerleave',()=>{mx=my=-9999});
  addEventListener('resize',size);size();if(!still)draw();
})();

/* Luminous aperture, horizon light wave & TANTRA reveal (scroll-driven, 60fps Canvas + GPU DOM) */
(function(){
  const sec=document.getElementById('tantra');
  if(!sec)return;
  const cv=document.getElementById('tantraCanvas'),ctx=cv.getContext('2d');
  const revealBox=document.getElementById('tantraReveal');
  const kicker=document.getElementById('tantraKicker');
  const beam=document.getElementById('tantraBeam');
  const title=document.getElementById('tantraTitle');
  const divider=document.getElementById('tantraDivider');
  const sub=document.getElementById('tantraSub');
  const chars=[...title.querySelectorAll('.t-char')];
  const still=stillGlobal;

  let W=0,H=0,dpr=1,cx=0,cy=0,R=180,vis=false,raf=0,smoothP=-1;

  /* Ambient stardust motes orbiting and blooming during the reveal */
  const MOTES=110;
  const motes=Array.from({length:MOTES},(_,i)=>({
    angle:(i/MOTES)*Math.PI*2+(Math.random()-0.5)*0.35,
    dist:0.18+Math.random()*0.95,
    speed:(0.06+Math.random()*0.14)*(i%2===0?1:-1),
    radialDrift:0.12+Math.random()*0.38,
    size:0.8+Math.random()*1.9,
    alpha:0.35+Math.random()*0.55,
    blue:i%3===0,
    phase:Math.random()*Math.PI*2
  }));

  function size(){
    dpr=Math.min(devicePixelRatio||1,1.75);
    W=sec.clientWidth;
    H=cv.parentElement.clientHeight||innerHeight;
    cv.width=W*dpr;
    cv.height=H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    cx=W*0.5;
    cy=H*0.5;
    R=Math.min(W*0.36,H*0.33);
  }

  function scrollProgress(){
    const top=sec.getBoundingClientRect().top;
    return clamp((innerHeight-top)/Math.max(1,sec.offsetHeight));
  }

  function drawSegmentedArc(radius,startAng,endAng,width,color,dash){
    ctx.save();
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.lineCap='round';
    if(dash)ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.arc(cx,cy,radius,startAng,endAng);
    ctx.stroke();
    ctx.restore();
  }

  function drawCanvasScene(t,p){
    ctx.clearRect(0,0,W,H);

    const inAlpha=still?1:ease(clamp((p-0.02)/0.22));
    const outAlpha=still?0:ease(clamp((p-0.76)/0.20));
    const masterA=inAlpha*(1-outAlpha);
    if(masterA<=0.004)return;

    const ringDraw=still?1:ease(clamp((p-0.05)/0.28));
    const revealP=still?1:ease(clamp((p-0.28)/0.30));
    const waveP=still?0:clamp((p-0.28)/0.34);
    const exitScale=1+outAlpha*0.18;

    ctx.save();
    ctx.globalAlpha=masterA;
    ctx.globalCompositeOperation='lighter';

    /* 1. Soft radial celestial core aura (royal blue outer halo -> warm gold core) */
    const coreBreath=still?1:0.94+0.06*Math.sin(t*1.6);
    const coreR=R*(0.85+revealP*0.95)*exitScale*coreBreath;
    const coreG=ctx.createRadialGradient(cx,cy,0,cx,cy,coreR);
    coreG.addColorStop(0,`rgba(244,223,170,${(0.16+0.16*Math.sin(revealP*Math.PI)).toFixed(3)})`);
    coreG.addColorStop(0.28,`rgba(215,184,120,${(0.10+0.08*revealP).toFixed(3)})`);
    coreG.addColorStop(0.62,`rgba(30,79,214,${(0.14*inAlpha).toFixed(3)})`);
    coreG.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=coreG;
    ctx.beginPath();
    ctx.arc(cx,cy,coreR,0,Math.PI*2);
    ctx.fill();

    /* 2. Soft volumetric aurora rays rotating subtly behind TANTRA */
    const rayIntensity=revealP*(1-outAlpha*0.8);
    if(rayIntensity>0.02){
      const rayCount=6;
      for(let i=0;i<rayCount;i++){
        const ang=(i/rayCount)*Math.PI*2+(still?0.2:t*0.045);
        const rayLen=R*(1.45+0.25*Math.sin(t*0.9+i))*exitScale;
        const spread=0.14;
        ctx.save();
        ctx.translate(cx,cy);
        ctx.rotate(ang);
        const rg=ctx.createLinearGradient(0,0,rayLen,0);
        const isBlue=i%2===1;
        rg.addColorStop(0,isBlue?`rgba(109,163,255,${(0.11*rayIntensity).toFixed(3)})`:`rgba(244,223,170,${(0.10*rayIntensity).toFixed(3)})`);
        rg.addColorStop(0.55,isBlue?`rgba(30,79,214,${(0.04*rayIntensity).toFixed(3)})`:`rgba(215,184,120,${(0.03*rayIntensity).toFixed(3)})`);
        rg.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=rg;
        ctx.beginPath();
        ctx.moveTo(0,0);
        ctx.lineTo(rayLen,Math.tan(spread)*rayLen);
        ctx.lineTo(rayLen,-Math.tan(spread)*rayLen);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    /* 3. Precision concentric orbital aperture rings (geometric luxury-tech) */
    const rScale=(0.78+0.22*revealP)*exitScale;
    const rotA=still?0:t*0.14+p*1.1;
    const rotB=still?0:-t*0.10-p*0.85;
    const sweep=ringDraw*Math.PI*2;

    if(sweep>0.02){
      /* Outer royal-blue halo ring */
      drawSegmentedArc(R*1.18*rScale,rotA,rotA+sweep*0.86,1.1,`rgba(109,163,255,${(0.24*ringDraw).toFixed(3)})`);
      drawSegmentedArc(R*1.18*rScale,rotA+Math.PI*0.96,rotA+Math.PI*0.96+sweep*0.32,1.6,`rgba(109,163,255,${(0.36*ringDraw).toFixed(3)})`);

      /* Middle warm gold ring */
      drawSegmentedArc(R*0.96*rScale,rotB,rotB+sweep,1.2,`rgba(244,223,170,${(0.28*ringDraw).toFixed(3)})`);

      /* Inner fine dashed precision ring */
      drawSegmentedArc(R*0.76*rScale,rotA*1.3,rotA*1.3+sweep,1.0,`rgba(215,184,120,${(0.22*ringDraw).toFixed(3)})`,[3,10]);

      /* Delicate cardinal orbital nodes */
      if(ringDraw>0.35){
        const nodeAlpha=clamp((ringDraw-0.35)/0.65)*0.65;
        for(let k=0;k<4;k++){
          const na=rotB+k*(Math.PI/2);
          const nx=cx+Math.cos(na)*R*0.96*rScale;
          const ny=cy+Math.sin(na)*R*0.96*rScale;
          const ng=ctx.createRadialGradient(nx,ny,0,nx,ny,7);
          ng.addColorStop(0,`rgba(244,223,170,${nodeAlpha.toFixed(3)})`);
          ng.addColorStop(1,'rgba(244,223,170,0)');
          ctx.fillStyle=ng;
          ctx.beginPath();
          ctx.arc(nx,ny,7,0,Math.PI*2);
          ctx.fill();
        }
      }
    }

    /* 4. Expanding eclipse/iris reveal pulse sweeping outward as TANTRA materializes */
    if(!still&&waveP>0.005&&waveP<0.995){
      const ew=ease(waveP);
      const waveR=R*(0.12+ew*1.95);
      const waveA=Math.sin(waveP*Math.PI)*0.62;
      const wg=ctx.createRadialGradient(cx,cy,Math.max(1,waveR-26),cx,cy,waveR+26);
      wg.addColorStop(0,'rgba(0,0,0,0)');
      wg.addColorStop(0.45,`rgba(109,163,255,${(waveA*0.55).toFixed(3)})`);
      wg.addColorStop(0.55,`rgba(244,223,170,${waveA.toFixed(3)})`);
      wg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.strokeStyle=wg;
      ctx.lineWidth=28*(1-ew*0.55);
      ctx.beginPath();
      ctx.arc(cx,cy,waveR,0,Math.PI*2);
      ctx.stroke();
    }

    /* 5. Weightless gold & royal-blue stardust motes converging then blooming outward */
    const converge=1-revealP;
    for(let i=0;i<MOTES;i++){
      const m=motes[i];
      const ang=m.angle+(still?0:t*m.speed);
      const baseR=R*(0.36+m.dist*1.05);
      const radius=(baseR*(0.55+0.45*revealP)+m.radialDrift*R*waveP*0.55-converge*R*0.18)*exitScale;
      const px=cx+Math.cos(ang)*radius;
      const py=cy+Math.sin(ang)*radius*0.72+(still?0:Math.sin(t*1.2+m.phase)*6);
      const twinkle=still?1:0.55+0.45*Math.sin(t*2.4+m.phase);
      const ma=m.alpha*twinkle*(0.35+0.65*ringDraw);
      ctx.fillStyle=m.blue?`rgba(109,163,255,${ma.toFixed(3)})`:`rgba(244,223,170,${ma.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px,py,m.size*(0.8+0.35*revealP),0,Math.PI*2);
      ctx.fill();
    }

    ctx.restore();
  }

  function updateTantraDOM(p){
    if(still)return;

    /* Overall reveal container gentle scale & exit fade */
    const outP=ease(clamp((p-0.76)/0.20));
    const boxScale=1+outP*0.09;
    revealBox.style.transform=`translate3d(-50%,-50%,0) scale(${boxScale.toFixed(4)})`;
    revealBox.style.opacity=(1-outP).toFixed(3);

    /* Horizontal horizon light-beam sweep acting as the reveal curtain */
    const beamIn=ease(clamp((p-0.22)/0.16));
    const beamFade=1-ease(clamp((p-0.46)/0.22));
    const beamOpacity=beamIn*beamFade*0.92;
    beam.style.opacity=beamOpacity.toFixed(3);
    beam.style.transform=`translate3d(-50%,-50%,0) scaleX(${(0.06+0.94*beamIn).toFixed(4)})`;

    /* Kicker: INTRODUCING OUR AI */
    const kP=ease(clamp((p-0.30)/0.16));
    kicker.style.opacity=kP.toFixed(3);
    kicker.style.transform=`translate3d(0,${((1-kP)*-12).toFixed(1)}px,0)`;

    /* Title characters: T A N T R A materialize symmetrically from center out */
    const tBase=clamp((p-0.28)/0.26);
    const n=chars.length;
    const half=(n-1)/2;
    for(let i=0;i<n;i++){
      const distFromMid=Math.abs(i-half)/Math.max(1,half);
      const delay=distFromMid*0.18;
      const cp=ease(clamp((tBase-delay)/(1-0.18)));
      const el=chars[i];
      if(cp<=0.004){
        el.style.opacity='0';
        el.style.filter='';
        continue;
      }
      const spreadX=-(i-half)*18*(1-cp);
      const liftY=(1-cp)*18;
      const sc=0.80+0.20*cp;
      const blur=(1-cp)*13;
      el.style.opacity=clamp(cp*1.35).toFixed(3);
      el.style.filter=blur>0.15?`blur(${blur.toFixed(1)}px)`:'';
      el.style.transform=`translate3d(${spreadX.toFixed(1)}px,${liftY.toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
    }
    title.classList.toggle('lit',tBase>=0.92);

    /* Expanding horizon divider & subtitle */
    const dP=ease(clamp((p-0.42)/0.16));
    divider.style.opacity=dP.toFixed(3);
    divider.style.transform=`scaleX(${dP.toFixed(4)})`;

    const sP=ease(clamp((p-0.46)/0.16));
    sub.style.opacity=sP.toFixed(3);
    sub.style.transform=`translate3d(0,${((1-sP)*14).toFixed(1)}px,0)`;
  }

  function renderFrame(now){
    raf=0;
    const t=now*0.001;
    const targetP=still?0.56:scrollProgress();
    if(smoothP<0||Math.abs(targetP-smoothP)>0.38)smoothP=targetP;
    else smoothP+=(targetP-smoothP)*0.11;

    drawCanvasScene(t,smoothP);
    updateTantraDOM(smoothP);

    if(vis&&!still)raf=requestAnimationFrame(renderFrame);
  }

  function start(){
    if(!raf&&(vis||still))raf=requestAnimationFrame(renderFrame);
  }

  new IntersectionObserver(es=>{
    vis=es[0].isIntersecting;
    if(vis)start();
  },{threshold:0}).observe(sec);

  addEventListener('resize',()=>{size();start()});
  size();
  if(still)renderFrame(0);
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
