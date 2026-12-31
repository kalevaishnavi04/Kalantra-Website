/* Job application form: validation, resume upload and submission.
   Nothing about the applicant is written to localStorage, sessionStorage or cookies. */
(function(){
  const form=document.getElementById('applyForm');
  if(!form)return;
  const $=id=>document.getElementById(id);
  const MAX=5*1024*1024, TYPES=['pdf','doc','docx'];
  const TEAM='dhanyasipremsagar@gmail.com', CC='navneetrajraghuvanshi@gmail.com';
  const file=$('ap-resume'),drop=$('drop'),row=$('fileRow'),nameOut=$('fileName'),alertBox=$('applyAlert'),
        status=$('applyStatus'),button=$('applyButton'),done=$('applySuccess');
  const controls=['ap-name','ap-email','ap-phone','ap-position','ap-experience','ap-location','ap-link','ap-message'].map($);
  let sending=false;

  const rules={
    name:v=>v.length>=2||'Enter your full name.',
    email:v=>/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(v)||'Enter a valid email address.',
    phone:v=>(/^\+?[\d\s()-]{7,20}$/.test(v)&&v.replace(/\D/g,'').length>=7)||'Enter a valid phone number, at least 7 digits.',
    position:v=>v.length>=2||'Enter the position you are applying for.',
    experience:v=>v!==''||'Choose your experience.',
    location:v=>v.length>=2||'Enter your current location.',
    link:v=>v===''||/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(v)||'Enter a full link starting with http:// or https://',
    message:v=>v.length>=10||'Write at least 10 characters.'
  };

  function mark(el,msg){
    const err=$(el.id+'-err');if(err)err.textContent=msg||'';
    el.setAttribute('aria-invalid',msg?'true':'false');
    if(el===file)drop.classList.toggle('bad',!!msg);
    return !msg;
  }
  const check=el=>{const r=rules[el.name](el.value.trim());return mark(el,r===true?'':r)};

  function fileProblem(f){
    if(!f)return 'Attach your resume.';
    const ext=(f.name.split('.').pop()||'').toLowerCase();
    if(!TYPES.includes(ext)||!f.name.includes('.'))return 'That file type is not accepted. Use PDF, DOC or DOCX.';
    if(f.size===0)return 'That file is empty.';
    if(f.size>MAX)return 'That file is over the 5 MB limit. Please choose a smaller one.';
    return '';
  }
  const size=n=>n<1024*1024?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(1)+' MB';

  function showFile(){
    const f=file.files[0];
    row.hidden=!f;$('pickLabel').hidden=!!f;$('ap-resume-hint').hidden=!!f;
    nameOut.textContent='';
    if(!f)return;
    nameOut.append(f.name);
    const small=document.createElement('small');small.textContent=size(f.size);nameOut.append(small);
  }
  function clearFile(){file.value='';showFile()}

  file.addEventListener('change',()=>{
    const f=file.files[0],problem=f?fileProblem(f):'';
    if(problem){clearFile();mark(file,problem);return}
    showFile();mark(file,'');
  });
  $('replaceFile').addEventListener('click',()=>file.click());
  $('removeFile').addEventListener('click',()=>{clearFile();mark(file,'');file.focus()});
  ['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over')}));
  ['dragleave','drop'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove('over')}));
  drop.addEventListener('drop',e=>{
    const dropped=e.dataTransfer&&e.dataTransfer.files;
    if(!dropped||!dropped.length)return;
    if(dropped.length>1){mark(file,'Drop one file only.');return}
    file.files=dropped;file.dispatchEvent(new Event('change'));
  });

  controls.forEach(el=>{
    el.addEventListener('blur',()=>{if(el.value.trim())check(el)});
    el.addEventListener('input',()=>{if(el.getAttribute('aria-invalid')==='true')check(el)});
  });

  function mailtoLink(){
    const val=id=>$(id).value.trim();
    const body=['Name: '+val('ap-name'),'Email: '+val('ap-email'),'Phone: '+val('ap-phone'),'Position: '+val('ap-position'),
      'Experience: '+val('ap-experience'),'Location: '+val('ap-location'),val('ap-link')?'Link: '+val('ap-link'):'',
      '',val('ap-message').slice(0,1200),'','(Please attach your resume to this email before sending.)'].join('\n');
    return 'mailto:'+TEAM+'?cc='+CC+'&subject='+encodeURIComponent('Job application: '+val('ap-position'))+'&body='+encodeURIComponent(body);
  }

  function fail(title,text,offerEmail){
    alertBox.textContent='';
    const h=document.createElement('strong');h.textContent=title;
    const p=document.createElement('p');p.textContent=text;
    alertBox.append(h,p);
    if(offerEmail){
      const wrap=document.createElement('p');wrap.className='actions';
      const a=document.createElement('a');a.className='copy';a.href=mailtoLink();a.textContent='Email your application instead →';
      wrap.append(a);alertBox.append(wrap);
    }
    alertBox.hidden=false;alertBox.focus();
  }

  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(sending)return;
    alertBox.hidden=true;status.textContent='';
    const bad=controls.filter(el=>!check(el));
    if(!mark(file,fileProblem(file.files[0])))bad.push(file);
    if(bad.length){status.textContent='Please fix the highlighted fields.';status.className='form-status error';bad[0].focus();return}

    sending=true;button.disabled=true;status.className='form-status';status.textContent='Sending your application…';
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),30000);
    try{
      const res=await fetch(form.dataset.endpoint,{method:'POST',body:new FormData(form),signal:stop.signal,headers:{Accept:'application/json'}});
      let data=null;try{data=await res.json()}catch(_){}
      if(res.ok&&data&&data.ok===true&&data.reference){
        $('applyRef').textContent=data.reference;
        form.reset();clearFile();controls.concat(file).forEach(el=>el.removeAttribute('aria-invalid'));
        form.hidden=true;done.hidden=false;done.focus();
      }else if(data&&data.errors){
        Object.entries(data.errors).forEach(([k,msg])=>{const el=$('ap-'+k);if(el)mark(el,msg)});
        fail('Application not submitted','Please fix the highlighted fields and try again.',false);
      }else if(data&&data.message){
        fail('Application not submitted',data.message,res.status>=500);
      }else{
        fail('Application not submitted','Online applications are not switched on yet, so nothing was sent. Your details are still in the form.',true);
      }
    }catch(_){
      fail('Application not submitted','We could not reach the server, so we cannot confirm that anything was received. Check your connection and try again.',true);
    }finally{
      clearTimeout(timer);sending=false;button.disabled=false;status.textContent='';
    }
  });

  $('applyAgain').addEventListener('click',()=>{done.hidden=true;form.hidden=false;$('ap-name').focus()});
})();
