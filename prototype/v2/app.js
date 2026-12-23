/* Starts the app: what is on screen (S), what each button does (ACT), and redrawing. */
const UI='masoom-me-v4-ui';
/* small helpers for the side panel */
const show=html=>{const d=$('#dlg');d.innerHTML=html.startsWith('<div class="side">')?html:`<div class="side">${html}</div>`;const h=d.querySelector('h2');if(h){h.id='dtitle';d.setAttribute('aria-labelledby','dtitle')}if(!d.open)d.showModal();d.scrollTop=0};
const dlgHead=title=>`<div class="row"><h2>${esc(title)}</h2><button class="btn" data-a="close">Close</button></div>`;
const dlgErr='<p class="err" id="derr" role="alert"></p>';
const ask=(id,label,v,a='')=>`<label class="f">${label}<input class="in" id="${id}" maxlength="80" value="${esc(v)}" ${a}></label>`;
const val=id=>($('#'+id)?.value||'').trim();
const bad=m=>{$('#derr').textContent=m};
/* the filters on Records and Materials */
const NOFILTER={q:'',per:'',from:'',to:'',os:'',pm:'',oc:'',of:'',std:'',fx:'',ds:'',bk:''};
const fresh=()=>({me:'',lr:'leader',lp:'',lang:'en',scr:'home',cat:0,f:0,rec:'',d:null,edit:'',reason:'',err:'',more:0,pg:'dash',month:'',...NOFILTER,rq:'',rc:'',ss:'',dlv:'',who:'',qs:'',qn:'',sure:'',base:'',mf:0,st:'',sq:'',gap:'',page:0});
let S=fresh();
/* the person signed in, or undefined */
const me=()=>users().find(u=>u.id===S.me);
const t=s=>S.lang==='mr'&&MR[s]||s;
let toastTimer,typing;
function toast(m){const e=$('#toast');e.textContent=m;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,4000)}
const saved=(ok,m)=>toast(ok?m:'Kept on screen only: this browser could not save it. It will be lost when the page closes.');
const saveUI=()=>{try{localStorage.setItem(UI,JSON.stringify(S))}catch{}};
function restore(){
  try{const o=JSON.parse(localStorage.getItem(UI));if(o&&typeof o==='object')S={...S,...o}}catch{}
  if(!me())S.me='';
  if(!ROLES[S.lr])S.lr='leader';
  if(S.os!==''&&!me()?.s.includes(+S.os))S.os='';
  if(!SCREENS[S.scr]||S.scr==='form'&&(!S.d||!formOf(S.f))||S.scr==='rec'&&!Store.get(S.rec)||S.edit&&!Store.get(S.edit)||S.scr==='dlv'&&(!Store.delivery(S.dlv)||S.d&&!S.d.got)||S.d?.rows&&formOf(S.f)?.titled&&Object.values(S.d.rows).some(q=>!Array.isArray(q)))Object.assign(S,{scr:'home',edit:'',d:null});
}
function draw(){
  const a=document.activeElement,id=a?.id,caret=['q','sq','rq'].includes(id)?a.selectionStart:null;
  const u=me(),view=!u?'login':u.role==='leader'?'app':'office';
  for(const v of ['login','app','office']){$('#'+v).hidden=v!==view;if(v!==view)$(v==='app'?'#phone':'#'+v).innerHTML=''}
  document.body.dataset.view=view;
  try{({login:drawLogin,app:drawSchool,office:drawOffice})[view]()}
  catch(e){console.error(e);$(view==='app'?'#phone':'#'+view).innerHTML='<div class="crash"><h2>This screen could not be shown</h2><p>Saved records are safe.</p><button class="btn p" data-a="home">Go back to the start</button></div>'}
  if(id){const e=document.getElementById(id);e?.focus({preventScroll:true});if(caret!==null)e?.setSelectionRange(caret,caret)}
  const h=$(view==='login'?'#login h1':view==='app'?'#phone h1':'#office h1')?.firstChild?.textContent;document.title=view==='login'||!h?'Masoom M&E':`${h} - Masoom M&E`;
  track();saveUI();
}
/* ---- leaving a half-filled form, and the browser's Back button ---- */
const OPENS=['form','correct','dlv','recount','sendnew','sendedit'],LEAVES=['go','cat','form','rec','dlv','pg','school','status','team','sendlist','sendback','signout','home'];
let pending=null,at='';
const mark=()=>{S.base=S.d?JSON.stringify(S.d):''};
const onForm=()=>!!S.d&&(me()?.role==='leader'?['form','dlv'].includes(S.scr):S.pg==='deliveries');
const dirty=()=>onForm()&&!!S.base&&JSON.stringify(S.d)!==S.base;
const askLeave=then=>{pending=then;show(`${dlgHead('Leave without saving?')}<p>What you entered in this form will be lost.</p><button class="btn p" data-a="close">Keep editing</button><button class="btn bad" data-a="leave">Leave without saving</button>`)};
const PLACE=['scr','cat','f','rec','dlv','pg'];
const placeKey=()=>JSON.stringify([S.me,...PLACE.map(k=>S[k]),onForm()]);
const placeNow=()=>({me:S.me,...Object.fromEntries(PLACE.map(k=>[k,S[k]]))});
/* each new screen becomes one step in the browser's history */
function track(){const k=placeKey();if(k===at)return;history[at?'pushState':'replaceState'](placeNow(),'');at=k}
window.addEventListener('popstate',e=>{
  const s=e.state;if(!s)return;
  if($('#dlg').open){$('#dlg').close();history.pushState(placeNow(),'');return}
  if(dirty()){history.pushState(placeNow(),'');askLeave(null);return}
  if(!S.me||!s.me){if(S.me)ACT.signout()}
  else{
    if(s.me===S.me)PLACE.forEach(k=>{S[k]=s[k]});else ACT.home();
    /* an emptied form is not a place to go back to */
    Object.assign(S,{d:null,edit:'',err:''});if(S.scr==='form')S.scr='cat';if(S.scr==='dlv'&&!Store.delivery(S.dlv)?.check)S.scr='stock';if(S.scr==='rec'&&!Store.get(S.rec))S.scr='records';
  }
  $('#toast').hidden=true;at=placeKey();draw();
});
function setPath(p,v){const k=p.split('.');let o=S.d;while(k.length>1)o=o[k.shift()];o[k[0]]=v}

const ACT={
  leave:()=>{$('#dlg').close();const p=pending;pending=null;if(!p){mark();history.back();return}S.d=null;ACT[p[0]](p[1],p[2]);mark()},
  home:()=>{S={...fresh(),lang:S.lang,me:S.me}},
  role:v=>{S.lr=v;S.lp=''}, signin:()=>{S={...fresh(),lang:S.lang,lr:S.lr,me:S.lp};scrollTo(0,0)}, signout:()=>{S={...fresh(),lang:S.lang,lr:S.lr,lp:S.me};scrollTo(0,0)},
  lang:()=>{S.lang=S.lang==='mr'?'en':'mr'},
  go:v=>{Object.assign(S,{scr:v,err:'',edit:'',more:0,rq:'',who:'',d:null})}, cat:v=>{S.cat=+v;S.scr='cat'}, older:()=>{S.more++},
  form:v=>{Object.assign(S,{f:+v,cat:formOf(+v).c,edit:'',err:'',who:'',scr:'form',d:blankForm(formOf(+v),mySchool())})},
  rec:v=>{if(!allowed(me(),'view',Store.get(v)?.school))return;S.rec=v;S.scr='rec'},
  correct:()=>{const r=Store.get(S.rec);if(!allowed(me(),'correct',r?.school))return;const f=formOf(r.f);Object.assign(S,{f:r.f,cat:f.c,edit:r.id,reason:'',err:'',scr:'form',d:{...blankForm(f,mySchool()),...copyOf(r.d)}});if(f.titled)S.d.books=inOrder([...new Set(Object.values(S.d.rows).flat())])},
  person:v=>{show(personForm(v));fitPersonForm()},
  saveperson:v=>{
    const n=val('pn'),phone=val('pp').replace(/\s/g,''),role=v?'':val('pr'),lead=v.startsWith('sl-')||role==='leader',others=Store.office().filter(o=>o.id!==v),old=Store.office().find(o=>o.id===v);
    if(!n)return bad('Enter a name.');
    if(!lead&&others.some(o=>o.role===(old?.role||role)&&o.n.toLowerCase()===n.toLowerCase()))return bad('Someone with this name already has this role. Add a surname or initial.');
    if(lead){
      const at=v?v.slice(3):val('psch');if(at==='')return bad('Choose the school.');const s=Store.school(+at);if(!s)return;
      const wrong=phoneError(phone,'sl-'+s.id);if(wrong)return bad(wrong);
      $('#dlg').close();saved(Store.saveSchool({id:s.id,name:s.name,leader:n,phone},me().n),v?'Changes saved':`${n} is now the School Leader of ${s.name}`);return;
    }
    const wrong=phoneError(phone,v);if(wrong)return bad(wrong);
    $('#dlg').close();saved(Store.savePerson({id:v,role,n,phone},me().n),v?'Changes saved':`${n} added`);
  },
  askperson:v=>show(personRemove(v)),
  dropperson:v=>{const o=Store.office().find(x=>x.id===v);if(!o||v===me().id)return;const to=$('#pt')?.value||'';$('#dlg').close();saved(Store.removePerson(v,to,me().n),`${o.n} removed`)},
  editschool:v=>show(schoolForm(v)),
  saveschool:v=>{
    const name=val('sn'),leader=val('sl'),phone=val('sm').replace(/\s/g,'');if(!name)return bad('Enter the school name.');if(!leader)return bad("Enter the School Leader's name.");
    if(Store.schools().some(s=>String(s.id)!==v&&s.name.toLowerCase()===name.toLowerCase()))return bad('A school with this name already exists.');
    const wrong=phoneError(phone,'sl-'+v);if(wrong)return bad(wrong);
    $('#dlg').close();saved(Store.saveSchool(v===''?{name,leader,phone,pm:val('sp'),head:val('sh')}:{id:+v,name,leader,phone},me().n),v===''?`${name} added`:'Changes saved');
  },
  closeschool:v=>{$('#dlg').close();saved(Store.closeSchool(+v,true,me().n),'School closed. Its past records are kept.')},
  reopen:v=>{$('#dlg').close();saved(Store.closeSchool(+v,false,me().n),'School reopened')},
  deleteschool:v=>{if(Store.hasRecords(+v))return bad('This school has records, so it can only be closed.');$('#dlg').close();saved(Store.deleteSchool(+v,me().n),'School deleted')},
  tick:v=>{const r=S.d.rows;if(v in r)delete r[v];else r[v]=TYPES[formOf(S.f).type].start(formX(),v)},
  all:()=>{const x=formX(),T=TYPES[x.f.type],v=T.visible(x),on=v.every(s=>s.id in S.d.rows);v.forEach(s=>{if(on)delete S.d.rows[s.id];else if(!(s.id in S.d.rows))S.d.rows[s.id]=T.start(x,s.id)})},
  exp:(v,e)=>{const x=S.d.ex;if(x[v])delete x[v];else x[v]={n:'',r:'',t:e.dataset.t}},
  att:v=>{S.d.att[v].ok=!S.d.att[v].ok},
  more:(v,e)=>{const l=e.dataset.l;S.d[l].push(TYPES[formOf(S.f).type].row[l]())}, del:(v,e)=>{S.d[e.dataset.l].splice(+v,1)},
  submit:v=>{
    const x={...formX(),d:copyOf(S.d)},{f,d}=x,by=Store.school(mySchool()).leader;
    if(!allowed(me(),S.edit?'correct':'create',mySchool())||S.edit&&Store.get(S.edit)?.school!==mySchool())return;
    S.err=checkForm(x);if(S.err)return;
    delete d.books;
    if(d.rows){const ids=Object.keys(d.rows);d.who=Object.fromEntries(ids.map(id=>[id,pupilName(d,id)]));if(f.type==='sess')d.cls=Object.fromEntries(ids.map(id=>[id,pupilStd(d,id)]))}
    let changes;
    if(S.edit){
      changes=changesIn(f,Store.get(S.edit).d,d);
      if(!changes.length){S.err='Nothing has been changed.';return}
      if(!S.reason.trim()){S.err='Enter a reason for the correction.';return}
    }
    if($('#dlg').open)$('#dlg').close();
    if(v!=='sure'){const found=twins(x);if(found.length){show(twinPanel(found));$('#check').focus();return}}
    if(S.edit){
      saved(Store.correct(S.edit,d,{by,reason:S.reason.trim(),changes}),'Correction saved');S.scr='rec';
    }else{saved(Store.add({school:mySchool(),f:f.id,by,d}),'Submitted to the office');S.scr='records'}
    S.edit='';S.d=null;
  },
  menu:()=>show(moreMenu()),
  pg:v=>{if(!ROLES[me().role].pages.includes(v))return;if($('#dlg').open)$('#dlg').close();Object.assign(S,{pg:v,...NOFILTER,d:null,err:'',mf:0,st:'',sq:'',gap:'',page:0});scrollTo(0,0)},
  school:v=>{if(!allowed(me(),'view',v))return;ACT.pg('records');S.os=v},
  status:v=>{if(S.pg!=='schools')ACT.pg('schools');S.st=v},
  team:v=>{ACT.pg('schools');S.pm=v},
  gaps:v=>{if(v==='+'||v==='-'){S.page+=v==='+'?1:-1;return}if(!['people','staff'].includes(S.pg))ACT.pg('people');S.gap=v;S.page=0},
  page:v=>{S.page+=+v},
  open:v=>{const r=Store.get(v);if(!allowed(me(),'view',r?.school))return;show(dlgHead('Record')+detail(r))},
  close:()=>$('#dlg').close(),
  clear:()=>{Object.assign(S,NOFILTER,{page:0})}, filters:()=>{S.mf=S.mf?0:1},
  drop:v=>{if(!(v in NOFILTER))return;S[v]='';if(v==='per')S.from=S.to='';S.page=0;tidy(v)},
  export:()=>show(exportPanel()),
  copy:v=>{clip(()=>sheetText(v),'Copied. Paste into Google Sheets or Excel.');$('#dlg').close()},
  remind:v=>clip(()=>reminderText(v),v==='all'?'Reminders copied. Paste them into WhatsApp or SMS.':'Reminder copied. Paste it into WhatsApp or SMS.'),
  csv:v=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csvText(v)],{type:'text/csv'}));a.download=`masoom-${v}-${today()}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);$('#dlg').close();toast('File downloaded. Open it in Excel or Google Sheets.')},
  askreset:()=>show(`${dlgHead('Reset sample data?')}<p>This deletes everything entered in this browser: records, students, deliveries, books, staff and schools. It cannot be undone.</p><button class="btn bad solid" data-a="reset">Delete and reset</button>`),
  reset:()=>{if($('#dlg').open)$('#dlg').close();Store.reset();S={...fresh(),lang:S.lang,me:S.me,lr:S.lr};toast('Sample data reset')}
};
const clip=(text,done)=>{Promise.resolve().then(()=>navigator.clipboard.writeText(text())).then(()=>toast(done),()=>toast('Copying was blocked by the browser.'))};
/* a choice that no longer fits another one is cleared */
function tidy(k){
  if(k==='oc'&&S.of!==''&&S.oc!==''&&formOf(+S.of)?.c!==+S.oc)S.of='';
  if(k==='pm'&&S.pm&&S.os!==''&&!teams().find(o=>o.id===S.pm)?.s.includes(+S.os))S.os='';
}
const STAYS=['open','close','copy','remind','csv','export','person','askperson','editschool','student','paste','sendopen','bookedit','askreset','menu','stdnew']; /* these do not change the page behind them */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(!allowed(me(),NEEDS[a])){toast('Your role does not allow this.');return}
  if(LEAVES.includes(a)){if(dirty()){askLeave([a,b.dataset.v,b]);return}$('#toast').hidden=true}
  ACT[a](b.dataset.v,b);if(OPENS.includes(a))mark();if(STAYS.includes(a))return;draw();
  if(['submit','countsave','sendsave','sendset'].includes(a)&&S.err)$('#err')?.scrollIntoView({block:'center'});
});
document.addEventListener('input',e=>{
  const x=e.target,p=x.dataset.p;
  if(['q','sq','rq'].includes(x.id)){S[x.id]=x.value;S.page=0;S.more=0;clearTimeout(typing);typing=setTimeout(draw,200);return}
  if(x.id==='reason')S.reason=x.value;
  else if(x.id==='qn')S.qn=x.value;
  else if(p&&x.tagName!=='SELECT'){
    const old=S.d.qty;setPath(p,x.value);
    if(p==='qty')for(const k in S.d.rows)if(String(S.d.rows[k])===String(old))S.d.rows[k]=x.value;
    /* the countdown follows while a number is typed */
    if($('#left'))$('#left').outerHTML=countBar(formX());
  }else return;
  saveUI();
});
document.addEventListener('change',e=>{
  const x=e.target;
  if(x.dataset.assign){
    if(!allowed(me(),'assign'))return;
    const s=+x.dataset.school,to=Store.office().find(o=>o.id===x.value);
    saved(Store.assign(s,x.dataset.assign,x.value,me().n),`${Store.school(s).name}: ${to?to.n:'no '+ROLES[x.dataset.assign].n}`);draw();return;
  }
  if(x.id==='pr'||x.id==='psch'){fitPersonForm();return}
  if(x.id==='nk'||x.id==='ns'){fitItemForm();return}
  /* + means it is not in the list yet */
  if(x.value==='+'&&(x.id==='qs'||x.dataset.p)){const to=x.id==='qs'?'set':x.dataset.p.split('.')[1];draw();showItemForm(to,to==='set'?'+':S.qs||'8');return}
  if(x.id==='qs'){S.qs=x.value;return}
  if(x.dataset.s){S[x.dataset.s]=x.value;S.page=0;tidy(x.dataset.s);draw();return}
  if(!x.dataset.r)return;
  setPath(x.dataset.p,x.value);if(x.dataset.clear){S.d.rows={};delete S.d.books}
  setTimeout(draw);
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('#dlg input')){e.preventDefault();$('#dlg .btn.p')?.click()}});
Object.assign(ACT,SUPPLY_ACTS,STUDENT_ACTS);
/* another tab saved something: read it, so two tabs never overwrite each other's work */
let other;window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('masoom-me-v3')){clearTimeout(other);other=setTimeout(()=>{Store.init(sampleData());if(!me())S.me='';draw()},100)}});
/* ask the browser not to clear the saved data when space runs low */
navigator.storage?.persist?.().catch(()=>{});
Store.init(sampleData());restore();draw();
