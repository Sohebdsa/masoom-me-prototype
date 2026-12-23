/* The School Leader's phone screens. */
/* the signed-in School Leader's school */
const mySchool=()=>me().s[0];
const initials=n=>esc(n.split(' ').map(w=>w[0]).slice(0,2).join(''));
const formX=()=>({f:formOf(S.f),d:S.d,school:mySchool(),edit:S.edit});
const statusPill=r=>r.history.length?'<span class="pill wa">Corrected</span>':'<span class="pill ok">Submitted</span>';
function detail(r){
  const f=formOf(r.f),rows=safe(()=>flatForm(f,r.d),[['Problem','This record could not be read']]);
  return `<div class="card"><h3>${esc(formName(f))}</h3><p class="m">${esc(Store.school(r.school).name)} · submitted by ${esc(r.by)}, ${stamp(r.at)}</p></div><div class="card"><dl>${rows.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div>
  <div class="card"><h3>Correction history</h3>${[...r.history].reverse().map(h=>`<div class="hist"><b>${esc(h.reason)}</b><p class="m">${esc(h.by)}, ${stamp(h.at)}</p>${h.changes.map(c=>`<p>${esc(c[0])}: <s>${esc(c[1])}</s> → ${esc(c[2])}</p>`).join('')}</div>`).join('')||'<p class="m">No corrections.</p>'}</div>`;
}
/* asked before saving something that seems to be recorded already */
function twinPanel(found){
  const some=(l,n)=>l.slice(0,n).map(esc).join('<br>')+(l.length>n?`<br>and ${l.length-n} more`:'');
  return `<h2>${t('Is this already recorded?')}</h2><p>${found.length===1?'An earlier record has':`${found.length} earlier records have`} some of the same details.</p>`
    +found.slice(0,3).map(({r,labels})=>`<div class="card"><b>${esc(formName(formOf(r.f)))}</b><span class="m">${esc(summary(r))}<br>Submitted ${stamp(r.at)}</span><p><b>Same in both:</b><br>${some(labels,4)}</p></div>`).join('')
    +(found.length>3?`<p class="m">and ${plural(found.length-3,'records')} more</p>`:'')
    +`<p>If you save it again, it will be counted twice, and a record cannot be removed.</p><button class="btn p" id="check" data-a="close">${t('Go back and check')}</button><button class="btn" id="sure" data-a="submit" data-v="sure">${t('Save anyway')}</button>`;
}
const HOWTO=[
  ['Count a delivery',['Open Stock and choose the delivery waiting there.','Count each item, write the numbers and confirm.']],
  ['Add students',['Open Students and choose Add student, or paste a list.','The names appear in every form.']],
  ['Give out material',['Choose New record, then the material.','Choose a standard. The names are already there.','Tick the students who received it and submit.']],
  ['Record a return',['Open Textbooks and choose Return.','Only students who still hold books are listed.']],
  ['Correct a mistake',['Open Records and pick a submission.','Choose Correct this record, change it and give a reason.']]
];
const SCREENS={
  home(){
    const month=today().slice(0,7),n=Store.overview([mySchool()],month)[0],next=n.cats.findIndex(c=>!c);
    return {body:`<div class="hero"><p>${monthName(month)}</p><h2>${n.used} of ${CATS.length} categories sent</h2><span class="seg" aria-hidden="true">${n.cats.map(c=>`<i class="${c?'on':''}"></i>`).join('')}</span>${next<0?`<button class="btn sun" id="cta" data-a="go" data-v="new">${ico('plus')}${t('New record')}</button>`:`<p>${t('Next to record')}: <b>${t(CATS[next])}</b></p><button class="btn sun" id="cta" data-a="cat" data-v="${next}">${t('Start')}${ico('next')}</button>`}</div>`+(toCount().length?`<button class="item alert" id="home-count" data-a="go" data-v="stock"><span class="tag">${ico('deliveries')}</span><span class="grow"><b>${plural(toCount().length,'deliveries')} to count</b><span class="m">Check what Masoom sent</span></span>${ico('next')}</button>`:'')+CATS.map((c,i)=>`<button class="item" id="cat-${i}" data-a="cat" data-v="${i}"><span class="tag">${ico('c'+i)}</span><span class="grow"><b>${t(c)}</b><span class="m">${plural(FORMS.filter(f=>f.c===i).length,'forms')}</span></span><span class="pill ${n.cats[i]?'ok':''}">${n.cats[i]?`${n.cats[i]} this month`:'None yet'}</span></button>`).join('')};
  },
  new(){
    return {title:t('Choose a form'),body:CATS.map((c,i)=>`<h3>${t(c)}</h3><div class="chips">${FORMS.filter(f=>f.c===i).map(f=>`<button class="chip" id="new-${f.id}" data-a="form" data-v="${f.id}">${t(f.n)}</button>`).join('')}</div>`).join('')};
  },
  profile(){
    const u=me();
    return {title:t('Profile'),back:'home',body:`<div class="card"><h3>${esc(u.n)}</h3><p class="m">${ROLES.leader.n}, ${esc(Store.school(mySchool()).name)}</p></div><div class="card"><h3>What you can do</h3><ul class="can">${ROLES.leader.can.map(p=>`<li>${ico('check')}${PERMS[p]}</li>`).join('')}</ul><p class="m">You see ${esc(Store.school(mySchool()).name)} only.</p></div><h3>How to</h3>${HOWTO.map(([h,l])=>`<details class="card"><summary>${h}</summary><ol>${l.map(x=>`<li>${x}</li>`).join('')}</ol></details>`).join('')}<button class="btn" id="p-out" data-a="signout">${ico('out')}${t('Sign out')}</button><p class="m">Schools, students and records are sample data. What you enter is saved in this browser only.</p>`};
  },
  cat(){
    const R=Store.records(mySchool());
    return {title:t(CATS[S.cat]),back:'home',body:FORMS.filter(f=>f.c===S.cat).map(f=>{const n=R.filter(r=>r.f===f.id).length;return `<button class="item" id="form-${f.id}" data-a="form" data-v="${f.id}"><b>${t(f.n)}</b><span class="pill ${n?'ok':''}">${n?n+' submitted':'Not started'}</span></button>`}).join('')};
  },
  form(){
    const x=formX();
    return {title:(S.edit?'Correct: ':'')+t(x.f.n),back:S.edit?'rec':'cat',body:TYPES[x.f.type].fields(x)+(S.edit?`<label class="f">Reason for correction<input class="in" id="reason" value="${esc(S.reason)}"></label>`:'')+`<div class="stick">${countBar(x)}<p class="err" id="err" role="alert">${esc(S.err)}</p><button class="btn p" id="submit" data-a="submit">${ico('check')}${t(S.edit?'Save correction':'Submit')}</button></div>`};
  },
  records(){
    const {rows:R,hits}=Store.query({ids:[mySchool()],cat:S.rc,text:S.rq,size:Infinity}),n=(S.more+1)*PAGE_SIZE;
    return {title:t('Records'),body:`<label class="f">${t('Search')}<input class="in" id="rq" type="search" placeholder="Student, book, topic or form" value="${esc(S.rq)}"></label><label class="f">${t('Category')}<select class="in" id="rc" data-s="rc">${opts([['',t('All')],...CATS.map((c,i)=>[i,t(c)])],S.rc)}</select></label><p class="m">${plural(R.length,'records')}</p>`+(R.length?'':'<p class="card">No records match. Try fewer words or choose All.</p>')+R.slice(0,n).map(r=>`<button class="item" id="rec-${r.id}" data-a="rec" data-v="${r.id}"><span><b>${esc(formName(formOf(r.f)))}</b><span class="m">${esc(summary(r))}<br>${hits.has(r.id)?`<mark>${esc(hits.get(r.id))}</mark><br>`:''}${stamp(r.at)}</span></span>${statusPill(r)}</button>`).join('')+(R.length>n?'<button class="btn" id="older" data-a="older">Show older records</button>':'')};
  },
  rec(){return {title:'Submission',back:'records',body:detail(Store.get(S.rec))+`<div class="stick"><button class="btn p" id="correct" data-a="correct">${t('Correct this record')}</button></div>`}},
};
function drawSchool(){
  const {title,back,body}=SCREENS[S.scr](),own=Store.school(mySchool()),inRecords=['records','rec'].includes(S.scr);
  const old=$('.body'),key=[S.scr,S.cat,S.f,S.rec,S.dlv].join(),at=old&&old.dataset.k===key?old.scrollTop:0;
  $('#phone').innerHTML=`<div class="bar">${back?`<button id="back" data-a="go" data-v="${back}" aria-label="Back">${ico('back')}</button>`:''}<h1>${title?esc(title):`${esc(own.leader)}<small>School Leader, ${esc(own.name)}</small>`}</h1><button id="lang" data-a="lang">${S.lang==='mr'?'English':'मराठी'}</button><button class="ava" id="profile" data-a="go" data-v="profile" aria-label="${t('Profile')}">${initials(own.leader)}</button></div><div class="body" id="content" tabindex="-1" data-k="${key}">${body}</div><nav class="nav" aria-label="App"><button id="n-home" data-a="go" data-v="home" ${S.scr==='home'||S.scr==='cat'?'aria-current="page"':''}>${ico('home')}${t('Home')}</button><button id="n-stock" data-a="go" data-v="stock" ${['stock','dlv'].includes(S.scr)?'aria-current="page"':''}>${ico('materials')}${t('Stock')}</button><button id="n-new" class="fab" data-a="go" data-v="new" ${S.scr==='new'?'aria-current="page"':''}><span>${ico('plus')}</span>${t('New record')}</button><button id="n-st" data-a="go" data-v="students" ${S.scr==='students'?'aria-current="page"':''}>${ico('staff')}${t('Students')}</button><button id="n-rec" data-a="go" data-v="records" ${inRecords?'aria-current="page"':''}>${ico('records')}${t('Records')}</button></nav>`;
  $('.body').scrollTop=at;
}
