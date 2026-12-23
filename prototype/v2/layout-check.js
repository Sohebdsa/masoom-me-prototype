/* Layout check. In the browser console: await layoutCheck()   Opens every screen for every role and lists
   sideways scrolling, controls under 44px, text under 12px, cut-off text, unnamed controls and low contrast. */
window.layoutCheck=async function(){
  const bad={},add=(where,what)=>{(bad[what]??=new Set()).add(where)},wait=()=>new Promise(r=>setTimeout(r,30)),q=s=>document.querySelector(s);
  const seen=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>1&&r.height>1&&c.visibility!=='hidden'&&!e.closest('[hidden]')};
  const cv=Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d',{willReadFrequently:true});
  const rgb=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);return [...cv.getImageData(0,0,1,1).data]};
  const lum=c=>{const f=c.slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]};
  const back=e=>{for(;e;e=e.parentElement){const b=rgb(getComputedStyle(e).backgroundColor);if(b[3]>250)return b}return [255,255,255]};
  const name=e=>(e.id||e.className||e.tagName)+' "'+(e.innerText||e.value||'').trim().slice(0,24)+'"';
  function look(where){
    if(document.documentElement.scrollWidth>innerWidth+1)add(where,'page scrolls sideways');
    const root=q('dialog[open]')||document.body;
    for(const e of root.querySelectorAll('button,a,input,select,textarea,summary')){
      if(!seen(e))continue;const box=(e.matches('input[type=checkbox]')&&e.closest('label')||e).getBoundingClientRect();
      if(box.height<43.5||box.width<43.5)add(where,'small target: '+(e.id||e.dataset.a||'').replace(/[-\d].*/,'')+` ${Math.round(box.width)}x${Math.round(box.height)}`);
      if(!(e.getAttribute('aria-label')||e.innerText?.trim()||e.labels?.length||e.title))add(where,'no name: '+name(e));
      if(e.tagName==='SELECT'&&!e.multiple){cv.font=getComputedStyle(e).font;if(cv.measureText(e.selectedOptions[0]?.text||'').width>e.clientWidth-34)add(where,'cut-off choice: '+e.id.replace(/\d+/g,'#'))}
    }
    for(const s of root.querySelectorAll('.scroll'))if(seen(s)&&s.scrollWidth>s.clientWidth+1)add(where,'table scrolls sideways');
    for(const e of root.querySelectorAll('*')){
      if(!seen(e)||![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))continue;const c=getComputedStyle(e),px=parseFloat(c.fontSize);
      if(px<12)add(where,'text under 12px');
      if(e.scrollWidth>e.clientWidth+2&&c.display!=='inline'&&c.overflowX!=='visible')add(where,'cut-off text: '+name(e));
      if(!e.closest(':disabled,[inert]')){const a=lum(rgb(c.color)),b=lum(back(e)),k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(k<(px>=24||px>=18.6&&c.fontWeight>=700?3:4.5))add(where,`low contrast ${k.toFixed(1)}: `+name(e))}
    }
    if(root.querySelectorAll('h1').length>1&&[...root.querySelectorAll('h1')].filter(seen).length!==1)add(where,'not exactly one main heading');
  }
  const login=r=>{ACT.signout();S.lr=r;S.lp='';draw();q('#signin').click()};
  const shut=()=>q('#dlg').open&&q('#dlg').close(),dlg=async(w,f)=>{f();await wait();look(w);shut()};
  ACT.signout();draw();look('login');
  login('leader');
  for(const s of ['home','new','profile','records','stock','students']){ACT.go(s);draw();await wait();look('leader '+s)}
  ACT.cat('0');draw();look('leader cat');
  for(const f of FORMS.filter((f,i)=>FORMS.findIndex(g=>g.type===f.type&&g.titled===f.titled)===i)){ACT.form(f.id);draw();if(q('#all')){q('#all').click();if(q('[data-a=which]'))q('[data-a=which]').click()}await wait();look('leader form '+f.n)}
  ACT.go('records');ACT.rec(Store.records(mySchool())[0].id);draw();look('leader record');
  ACT.dlv(Store.deliveries([mySchool()])[0].id);draw();look('leader count');
  ACT.go('students');draw();await dlg('leader student form',()=>ACT.student(''));await dlg('leader paste',()=>ACT.paste());
  for(const r of ['pm','head','admin']){login(r);for(const p of ROLES[r].pages){ACT.pg(p);draw();await wait();look(r+' '+p)}}
  login('pm');ACT.pg('deliveries');ACT.sendnew();draw();look('pm delivery form');
  ACT.pg('records');draw();await dlg('pm record',()=>ACT.open(Store.query({ids:me().s}).rows[0].id));await dlg('pm export',()=>ACT.export());
  await dlg('pm add item',()=>showItemForm('','+'));await dlg('pm standards',()=>ACT.stdnew());await dlg('pm book',()=>ACT.bookedit('8-0'));
  await dlg('pm delivery',()=>ACT.sendopen(Store.deliveries(me().s)[0].id));
  login('admin');await dlg('admin person',()=>ACT.person('pm-0'));await dlg('admin leader',()=>{ACT.person('');q('#pr').value='leader';q('#psch').value='3';fitPersonForm()});await dlg('admin school',()=>ACT.editschool(''));
  ACT.signout();draw();
  return Object.entries(bad).map(([k,v])=>k+'  <- '+(v.size>5?`${v.size} screens, e.g. ${[...v][0]}`:[...v].join(', '))).sort();
};
