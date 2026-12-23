/* The office screens: one page per item in the menu. ROLES in access.js decides who gets which page. */
/* shorter names for the menu on small screens */
const SHORT={books:'Items',access:'Roles'};
const PAGES={dash:'Dashboard',schools:'Schools',records:'Records',deliveries:'Deliveries',materials:'Stock',books:'Books and items',people:'Schools',staff:'Staff',access:'Roles and access'};
/* the schools chosen in the filters, never more than this person may see */
const scope=()=>S.os!==''?me().s.filter(id=>id===+S.os):S.pm&&allowed(me(),'compare')?teams().find(o=>o.id===S.pm)?.s||[]:me().s;
const range=()=>S.per==='custom'?{from:S.from,to:S.to}:S.per?{from:S.per+'-01',to:iso(new Date(+S.per.slice(0,4),+S.per.slice(5),0))}:{from:'',to:''};
const badRange=()=>S.per==='custom'&&S.from&&S.to&&S.from>S.to;
const filters=()=>({ids:badRange()?[]:scope(),cat:S.oc,form:S.of,std:S.std,status:S.fx,text:S.q,...range()});
/* the filters in use, in words: [which, label] */
function active(){
  const {from,to}=range(),day=d=>fmt(d);
  return [['q',S.q.trim()&&`“${S.q.trim()}”`],['per',S.per==='custom'?(from||to)&&`${from?'From '+day(from):''}${to?`${from?' to ':'Up to '}${day(to)}`:''}`:S.per&&monthName(S.per)],['pm',S.pm&&teams().find(o=>o.id===S.pm)?.n],['os',S.os!==''&&Store.school(+S.os)?.name],['oc',S.oc!==''&&CATS[S.oc]],['of',S.of!==''&&formName(formOf(+S.of))],['std',S.std&&stdName(S.std)],['fx',S.fx&&(S.fx==='fixed'?'Corrected':'Not corrected')],['ds',S.ds&&DSTATE[S.ds][0]],['bk',S.bk&&itemInfo(S.bk).n]].filter(x=>x[1]);
}
const schoolPick=()=>{const T=teams().find(o=>o.id===S.pm),ids=allowed(me(),'compare')&&T?T.s:me().s;return pickIn('os','School',[['','All schools'],...ids.map(i=>[i,Store.school(i).name+(Store.school(i).closed?' (closed)':'')])],S.os)};
const teamPick=()=>allowed(me(),'compare')?pickIn('pm','Programme Manager',[['','All'],...teams().map(o=>[o.id,o.n])],S.pm):'';
const periodPick=(label='Submitted',months=officeMonths())=>pickIn('per',label,[['','Any time'],...months.map(m=>[m,monthName(m)]),['custom','Choose dates']],S.per)+(S.per==='custom'?['from','to'].map(k=>`<label class="f">${k==='from'?'From':'To'}<input class="in" type="date" id="${k}" data-s="${k}" value="${esc(S[k])}" max="${today()}"></label>`).join(''):'');
const stdPick=()=>pickIn('std','Standard',[['','All'],...stds()],S.std);
function filterBar(fields){
  const on=active();
  return `<button class="btn fopen" id="fopen" data-a="filters" aria-expanded="${!!S.mf}">Filters${on.length?` (${on.length})`:''}</button><div class="filters grid ${S.mf?'open':''}">${fields}</div>${badRange()?'<p class="err" role="alert">The From date is after the To date.</p>':''}${on.length?`<div class="chips on">${on.map(([k,n])=>`<button class="chip" id="d-${k}" data-a="drop" data-v="${k}" aria-label="Remove filter ${esc(n)}">${esc(n)} ×</button>`).join('')}<button class="btn quiet" id="clear" data-a="clear">Clear all</button></div>`:''}`;
}
const opts=(list,v)=>list.map(([a,b])=>`<option value="${esc(a)}" ${String(a)===String(v)?'selected':''}>${esc(b)}</option>`).join('');
const pickIn=(id,label,list,v)=>`<label class="f">${label}<select class="in" id="${id}" data-s="${id}">${opts(list,v)}</select></label>`;
const btn=(a,label,{v='',id=a,cls='',i=''}={})=>`<button class="btn ${cls}" id="${esc(id)}" data-a="${a}" data-v="${esc(v)}">${i&&ico(i)}${label}</button>`;
const table=(heads,rows,empty)=>`<div class="scroll"><table role="table"><thead role="rowgroup"><tr role="row">${heads.map(h=>`<th role="columnheader" ${h[0]==='#'?'class="n"':''}>${h.replace('#','')||'<span class="hid">Action</span>'}</th>`).join('')}</tr></thead><tbody role="rowgroup">${rows.map(r=>labelled(heads,r)).join('')||`<tr><td colspan="${heads.length}">${empty}</td></tr>`}</tbody></table></div>`;
/* on a narrow screen each row becomes a card, and data-l is the heading shown above each value */
const labelled=(heads,row)=>{let i=0;return row.replace('<tr>','<tr role="row">').replace(/<td(?=[ >])/g,()=>`<td role="cell" data-l="${esc((heads[i++]||'').replace('#',''))}"`)};
const num=v=>v.toLocaleString('en-IN');
const pct=(a,b)=>b?Math.round(a/b*100):0;
const seg=cats=>`<span class="seg" role="img" aria-label="${esc(CATS.map((c,i)=>`${c}: ${cats[i]}`).join(', '))}" title="${esc(CATS.map((c,i)=>`${c}: ${cats[i]}`).join('\n'))}">${cats.map(c=>`<i class="${c?'on':''}"></i>`).join('')}</span>`;
/* how a school is doing this month. The word always travels with the colour. */
const STATES={none:['No records','ba','warn'],some:['Partly sent','wa',''],full:['All 6 sent','ok','check']};
const stateOf=v=>!v.used?'none':v.used<CATS.length?'some':'full';
const statePill=v=>{const [n,c,i]=STATES[stateOf(v)];return `<span class="pill ${c}">${i&&ico(i)}${n}</span>`};
const officeMonths=()=>{const m=Store.months(me().s);return m.length?m:[today().slice(0,7)]};
const officeMonth=()=>officeMonths().includes(S.month)?S.month:officeMonths()[0];
const pms=()=>Store.office().filter(o=>o.role==='pm');
/* each Programme Manager's schools, limited to the ones this person may see */
const teams=()=>{const mine=new Set(me().s);return pms().map(o=>({...o,s:o.s.filter(id=>mine.has(id))})).filter(o=>o.s.length)};
const unassigned=role=>{const has=new Set(Store.office().filter(o=>o.role===role).flatMap(o=>o.s));return Store.schools().filter(s=>!s.closed&&!has.has(s.id))};
const kpi=(label,value,note,cls='')=>`<div class="kpi ${cls}"><span>${label}</span><b>${value}</b><small>${note}</small></div>`;

function kpis(view,trend,month){
  const sent=view.filter(v=>v.used).length,full=view.filter(v=>v.used===CATS.length).length,n=view.reduce((a,v)=>a+v.n,0),prev=trend.at(-2);
  return `<div class="kpis">${kpi('Schools reporting',`${sent}<i> of ${view.length}</i>`,`${view.length-sent?`${view.length-sent} sent nothing`:'Every school has reported'}`)}${kpi('Records received',num(n),`${monthName(prev.month)}: ${num(prev.n)}`)}${kpi('Categories covered',`${pct(view.reduce((a,v)=>a+v.used,0),view.length*CATS.length)}%`,'Average share of the 6 categories')}${kpi('All 6 categories sent',num(full),full===1?'school':'schools')}</div>`;
}
function trendChart(trend,month){
  const top=Math.max(1,...trend.map(x=>x.n)),now=today().slice(0,7);
  return `<section class="panel"><h2>Records received each month</h2><p class="m">${month===now?`${monthName(month)} is still in progress.`:`Six months to ${monthName(month)}.`}</p><div class="cols">${trend.map(x=>`<div class="col" data-tip="${plural(x.n,'records')} from ${plural(x.schools,'schools')}"><b>${num(x.n)}</b><span class="stem"><i style="height:${x.n/top*100}%"></i></span><span>${toDate(x.month).toLocaleDateString('en-GB',{month:'short'})}</span></div>`).join('')}</div></section>`;
}
const coverage=view=>`<section class="panel"><h2>Schools that sent each category</h2><div class="bars">${CATS.map((c,i)=>{const n=view.filter(v=>v.cats[i]).length;return `<div><span>${c}</span><span class="track"><i style="width:${pct(n,view.length)}%"></i></span><span class="n">${n} of ${view.length}</span></div>`}).join('')}</div></section>`;
function followUp(view){
  const list=view.filter(v=>v.used<=2),shown=list.slice(0,6);
  return `<section class="panel"><div class="row"><h2>Follow up first</h2>${list.length>6?btn('status','View all schools',{id:'fu-all',cls:'quiet'}):''}</div><p class="m">Schools with two categories or fewer this month.</p>${shown.map(v=>`<div class="line"><div class="grow"><b>${esc(v.name)}</b><span class="m">${esc(v.leader)}. Last record ${v.last?fmt(iso(new Date(v.last))):'never'}</span></div>${statePill(v)}<span class="acts">${v.used?'':btn('remind','Copy reminder',{v:v.id,id:'fr-'+v.id,i:'copy'})}${btn('school','View records',{v:v.id,id:'fv-'+v.id,cls:'quiet'})}</span></div>`).join('')||'<p class="empty">No school needs following up this month.</p>'}</section>`;
}
const recordRows=(rows,hits=new Map())=>rows.map(r=>`<tr><td>${stamp(r.at)}</td><td>${esc(Store.school(r.school).name)}</td><td><button class="link" id="o-${r.id}" data-a="open" data-v="${r.id}">${esc(formName(formOf(r.f)))}</button></td><td>${esc(summary(r))}${hits.has(r.id)?`<span class="m"><mark>${esc(hits.get(r.id))}</mark></span>`:''}</td><td>${statusPill(r)}</td></tr>`);
const REC_HEADS=['Submitted','School','Form','Summary','Status'];

const OFFICE={
  dash(){
    if(me().role==='admin')return adminDash();
    const month=officeMonth(),view=Store.overview(me().s,month),trend=Store.trend(me().s,month),quiet=view.filter(v=>!v.used).length,head=allowed(me(),'compare');
    const cta=!me().s.length?'':head?btn('status',quiet?`Review ${plural(quiet,'schools')} with no records`:'View all schools',{v:quiet?'none':'',id:'cta',cls:'p',i:'schools'}):quiet?btn('remind',`Copy reminders for ${plural(quiet,'schools')}`,{v:'all',id:'cta',cls:'p',i:'copy'}):btn('pg','View records',{v:'records',id:'cta',cls:'p',i:'records'});
    if(!me().s.length)return {body:'<p class="panel">No schools are assigned to you yet. Ask the Office Admin to assign them.</p>'};
    const T=head?teams().map(o=>{const v=Store.overview(o.s,month);return {o,v,sent:v.filter(x=>x.used).length,n:v.reduce((a,x)=>a+x.n,0),cov:pct(v.reduce((a,x)=>a+x.used,0),v.length*CATS.length)}}).sort((a,b)=>a.sent/a.v.length-b.sent/b.v.length||a.cov-b.cov):[];
    const team=head?`<section class="panel"><h2>By Programme Manager</h2><p class="m">Lowest reporting first.</p>${table(['Programme Manager','Schools reporting','#Records','#Categories covered',''],T.map(x=>`<tr><td><b>${esc(x.o.n)}</b></td><td><span class="mini"><span class="track"><i style="width:${pct(x.sent,x.v.length)}%"></i></span>${x.sent} of ${x.v.length}</span></td><td class="n">${num(x.n)}</td><td class="n">${x.cov}%</td><td class="n">${btn('team','View schools',{v:x.o.id,id:'t-'+x.o.id,cls:'quiet'})}</td></tr>`),'No Programme Managers cover these schools.')}</section>`:'';
    const recent=`<section class="panel"><div class="row"><h2>Latest records</h2>${btn('pg','View all records',{v:'records',id:'all-rec',cls:'quiet'})}</div>${table(REC_HEADS,recordRows(Store.query({ids:me().s,size:5}).rows),'No records yet.')}</section>`;
    return {sub:`${plural(me().s.length,'schools')} assigned to you`,month:true,cta,body:kpis(view,trend,month)+(head?team:followUp(view))+supplyPanel()+`<div class="pair">${trendChart(trend,month)}${coverage(view)}</div>`+recent};
  },
  schools(){
    const month=officeMonth(),head=allowed(me(),'compare'),T=head?teams():[];
    const ids=S.pm&&T.find(o=>o.id===S.pm)?.s||me().s,all=Store.overview(ids,month);
    const count=k=>all.filter(v=>stateOf(v)===k).length,quiet=count('none');
    const list=schoolList(all);
    return {sub:`${plural(all.length,'schools')}, fewest categories first`,month:true,cta:btn('csv','Download list',{v:'schools',i:'down'})+(quiet?btn('remind',`Copy reminders for ${plural(quiet,'schools')}`,{v:'all',id:'cta',cls:'p',i:'copy'}):''),
      body:`<div class="filters"><label class="f">Search<input class="in" id="sq" type="search" placeholder="School or leader" value="${esc(S.sq)}"></label>${head?pickIn('pm','Programme Manager',[['','All'],...T.map(o=>[o.id,o.n])],S.pm):''}</div>
      <div class="chips" role="group" aria-label="Status">${[['','All',all.length],...Object.entries(STATES).map(([k,s])=>[k,s[0],count(k)])].map(([k,n,c])=>`<button class="chip" id="st-${k||'all'}" data-a="status" data-v="${k}" aria-pressed="${S.st===k}">${n} <b>${c}</b></button>`).join('')}</div>`
      +table(['School','Status','Categories sent','#Records','#Students','Last record',''],list.map(v=>`<tr><td><b>${esc(v.name)}</b><span class="m">${esc(v.leader)}</span></td><td>${statePill(v)}</td><td>${v.used} of ${CATS.length}${seg(v.cats)}</td><td class="n">${v.n}</td><td class="n">${Store.students(v.id).length}</td><td>${v.last?fmt(iso(new Date(v.last))):'Never'}</td><td class="n">${btn('school','View records',{v:v.id,id:'v-'+v.id,cls:'quiet'})}</td></tr>`),'No schools match. Clear the search or choose All.')+`<p class="m">The six blocks are, in order: ${CATS.join(', ')}.</p>`};
  },
  records(){
    const res=Store.query({...filters(),page:S.page}),any=active().length;S.page=res.page;
    return {sub:any?`${plural(res.total,'records')} match`:`${plural(res.total,'records')} from all your schools`,cta:btn('export',`Export ${plural(res.total,'records')}`,{cls:'p',i:'down'}).replace('<button','<button '+(res.total?'':'disabled')),
      body:`<label class="f find">Search<input class="in" id="q" type="search" placeholder="Student, book, topic, teacher, school or form" value="${esc(S.q)}"></label>`
      +filterBar(periodPick()+teamPick()+schoolPick()+pickIn('oc','Category',[['','All categories'],...CATS.map((c,i)=>[i,c])],S.oc)+pickIn('of','Form',[['','All forms'],...FORMS.filter(f=>S.oc===''||f.c===+S.oc).map(f=>[f.id,formName(f)])],S.of)+stdPick()+pickIn('fx','Status',[['','All'],['fixed','Corrected'],['plain','Not corrected']],S.fx))
      +table(REC_HEADS,recordRows(res.rows,res.hits),`No records match these filters. ${any?'Remove one above, or choose Clear all.':''}`)
      +`<div class="row"><span>Page ${res.page+1} of ${res.pages}</span><div class="acts"><button class="btn" id="prev" data-a="page" data-v="-1" ${res.page?'':'disabled'}>Previous</button><button class="btn" id="next" data-a="page" data-v="1" ${res.page<res.pages-1?'':'disabled'}>Next</button></div></div>`};
  },
  people(){
    const q=S.sq.trim().toLowerCase(),gap={pm:new Set(unassigned('pm').map(s=>s.id)),head:new Set(unassigned('head').map(s=>s.id))},isGap=s=>gap.pm.has(s.id)||gap.head.has(s.id);
    const who=role=>Store.office().filter(o=>o.role===role),owner={};['pm','head'].forEach(r=>{owner[r]=new Map(who(r).flatMap(o=>o.s.map(id=>[id,o.id])))});
    const open=Store.schools().filter(s=>!s.closed),closed=Store.schools().filter(s=>s.closed);
    const all=(S.gap==='closed'?closed:open).filter(s=>(S.gap!=='1'||isGap(s))&&(!q||`${s.name} ${s.leader}`.toLowerCase().includes(q))),pages=Math.max(1,Math.ceil(all.length/PAGE_SIZE));S.page=Math.min(Math.max(0,S.page),pages-1);
    const sel=(s,role)=>`<select class="in" id="as-${role}-${s.id}" data-assign="${role}" data-school="${s.id}" aria-label="${ROLES[role].n} for ${esc(s.name)}">${opts([['','Not assigned'],...who(role).map(o=>[o.id,o.n])],owner[role].get(s.id)||'')}</select>`;
    return {sub:'People see only the schools assigned to them here. Changes apply at once.',cta:btn('editschool','Add school',{id:'cta',cls:'p',i:'plus'}),body:`<div class="filters"><label class="f">Search<input class="in" id="sq" type="search" placeholder="School or leader" value="${esc(S.sq)}"></label></div><div class="chips"><button class="chip" id="g0" data-a="gaps" data-v="" aria-pressed="${!S.gap}">Open <b>${open.length}</b></button><button class="chip" id="g1" data-a="gaps" data-v="1" aria-pressed="${S.gap==='1'}">Not fully assigned <b>${open.filter(isGap).length}</b></button><button class="chip" id="g2" data-a="gaps" data-v="closed" aria-pressed="${S.gap==='closed'}">Closed <b>${closed.length}</b></button></div>`
      +table(['School','Programme Manager','Programme Head',''],all.slice(S.page*PAGE_SIZE,(S.page+1)*PAGE_SIZE).map(s=>`<tr><td><b>${esc(s.name)}</b><span class="m">${esc(s.leader)}</span></td><td>${sel(s,'pm')}</td><td>${sel(s,'head')}</td><td class="n">${btn('editschool','Edit',{v:s.id,id:'es-'+s.id,cls:'quiet',i:'edit'})}</td></tr>`),S.gap==='closed'?'No schools are closed.':S.gap?'Every school has a Programme Manager and a Programme Head.':'No schools match.')
      +`<div class="row"><span>Page ${S.page+1} of ${pages}</span><div class="acts"><button class="btn" id="prev" data-a="gaps" data-v="-" ${S.page?'':'disabled'}>Previous</button><button class="btn" id="next" data-a="gaps" data-v="+" ${S.page<pages-1?'':'disabled'}>Next</button></div></div>`};
  },
  staff(){
    const q=S.sq.trim().toLowerCase(),all=[...Store.office(),...users().filter(u=>u.role==='leader')],where=u=>u.role==='admin'?'–':u.role==='leader'?Store.school(u.s[0]).name:plural(u.s.length,'schools');
    const list=all.filter(u=>(!S.gap||u.role===S.gap)&&(!q||`${u.n} ${u.phone||''} ${ROLES[u.role].n} ${u.role==='leader'?where(u):''}`.toLowerCase().includes(q))),pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));S.page=Math.min(Math.max(0,S.page),pages-1);
    return {sub:plural(all.length,'people').replace(/^1 people/,'1 person'),cta:btn('person','Add person',{id:'cta',cls:'p',i:'plus'}),body:`<div class="filters"><label class="f">Search<input class="in" id="sq" type="search" placeholder="Name, school or mobile" value="${esc(S.sq)}"></label></div><div class="chips" role="group" aria-label="Role">${[['','All'],...Object.entries(ROLES).map(([k,r])=>[k,r.n])].map(([k,n])=>`<button class="chip" id="sr-${k||'all'}" data-a="gaps" data-v="${k}" aria-pressed="${S.gap===k}">${n} <b>${k?all.filter(u=>u.role===k).length:all.length}</b></button>`).join('')}</div>`
      +table(['Name','Role','Mobile','Schools',''],list.slice(S.page*PAGE_SIZE,(S.page+1)*PAGE_SIZE).map(u=>`<tr><td><b>${esc(u.n)}</b>${u.id===me().id?'<span class="m">You</span>':''}</td><td>${ROLES[u.role].n}</td><td>${esc(u.phone||'Not entered')}</td><td>${esc(where(u))}</td><td class="n">${btn('person','Edit',{v:u.id,id:'ep-'+u.id,cls:'quiet',i:'edit'})}</td></tr>`),'Nobody matches this search.')
      +`<div class="row"><span>Page ${S.page+1} of ${pages}</span><div class="acts"><button class="btn" id="prev" data-a="gaps" data-v="-" ${S.page?'':'disabled'}>Previous</button><button class="btn" id="next" data-a="gaps" data-v="+" ${S.page<pages-1?'':'disabled'}>Next</button></div></div>`};
  },
  access(){
    return {sub:'What each role can do. Changed by the developers in access.js, not here.',body:table(['Permission',...Object.values(ROLES).map(r=>r.n)],[`<tr><td><b>Which schools</b></td>${Object.values(ROLES).map(r=>`<td>${r.scope}</td>`).join('')}</tr>`,...Object.entries(PERMS).map(([p,n])=>`<tr><td>${n}</td>${Object.values(ROLES).map(r=>`<td>${r.can.includes(p)?`<span class="yes">${ico('check')}Yes</span>`:'<span class="m">No</span>'}</td>`).join('')}</tr>`)],'')};
  }
};
/* ---- side panels for the Office Admin ---- */
const byRole=(role,skip)=>Store.office().filter(o=>o.role===role&&o.id!==skip).map(o=>[o.id,o.n]);
/* A School Leader is kept with their school: one leader per school. A new one takes over from the old. */
function personForm(id){
  const o=users().find(x=>x.id===id),self=id===me().id,lead=o?.role==='leader',role=S.pg==='staff'&&ROLES[S.gap]?S.gap:'pm';
  return `${dlgHead(o?'Edit person':'Add person')}${o?`<p class="m">${ROLES[o.role].n}${lead?`, ${esc(Store.school(o.s[0]).name)}. If someone new takes over, write their name here. Past records keep the old name.`:'. To change a role, remove this person and add them again.'}</p>`:`<label class="f">Role<select class="in" id="pr">${opts(Object.entries(ROLES).map(([k,r])=>[k,r.n]),role)}</select></label>`}${ask('pn','Name',o?.n||'')}${o?'':`<label class="f" id="psf">School<select class="in" id="psch">${opts([['','Choose'],['+','+ Add a new school'],...Store.schools().filter(s=>!s.closed).map(s=>[s.id,s.name])],'')}</select></label><p class="hint" id="pnow" hidden></p>`}${ask('pp','Mobile number (optional)',o?.phone||'','type="tel" inputmode="tel"')}<p class="m">In the real app this number is used to sign in. Do not enter real numbers in the prototype.</p>${dlgErr}<button class="btn p" data-a="saveperson" data-v="${esc(id)}">${o?'Save changes':'Add person'}</button>${o&&!self&&!lead?`<button class="btn bad" data-a="askperson" data-v="${esc(id)}">${ico('bin')}Remove person</button>`:''}`;
}
/* the school is asked only for a School Leader, with a note on whom they replace */
function fitPersonForm(){
  if(!$('#psf'))return;const lead=val('pr')==='leader',v=val('psch');
  if(lead&&v==='+'){const n=val('pn'),p=val('pp');show(schoolForm(''));$('#sl').value=n;$('#sm').value=p;$('#sn').focus();return}
  $('#psf').hidden=!lead;$('#pnow').hidden=!lead||!v;if(lead&&v)$('#pnow').textContent=`${Store.school(+v).leader} is the School Leader there now. The new person will take over. Past records keep the old name.`;
}
/* a message if this mobile number cannot be used */
const phoneError=(phone,id)=>phone&&!/^\d{10}$/.test(phone)?'A mobile number needs 10 digits.':phone&&users().some(u=>u.id!==id&&u.phone===phone)?'Another person already uses this mobile number.':'';
function personRemove(id){
  const o=Store.office().find(x=>x.id===id),n=o.s.length;
  return `${dlgHead(`Remove ${o.n}?`)}<p>They will no longer be able to sign in. School records are not affected.</p>${n?`<label class="f">Give their ${plural(n,'schools')} to<select class="in" id="pt">${opts([...byRole(o.role,id),['','Nobody for now']],'')}</select></label>`:''}<button class="btn bad solid" data-a="dropperson" data-v="${esc(id)}">Remove person</button>`;
}
function schoolForm(v){
  const o=v===''?null:Store.school(+v),has=o&&Store.hasRecords(o.id);
  return `${dlgHead(o?'Edit school':'Add school')}${o?.closed?'<p class="gone">This school is closed.</p>':''}${ask('sn','School name',o?.name||'')}${ask('sl','School Leader',o?.leader||'')}${ask('sm',"School Leader's mobile (optional)",o?.phone||'','type="tel" inputmode="tel"')}${o?'':`<label class="f">Programme Manager<select class="in" id="sp">${opts([['','Not assigned'],...byRole('pm')],'')}</select></label><label class="f">Programme Head<select class="in" id="sh">${opts([['','Not assigned'],...byRole('head')],'')}</select></label><p class="m">The School Leader adds the student names after signing in.</p>`}${dlgErr}<button class="btn p" data-a="saveschool" data-v="${esc(v)}">${o?'Save changes':'Add school'}</button>${!o?'':o.closed?`<button class="btn" data-a="reopen" data-v="${o.id}">Reopen school</button>`:has?`<button class="btn bad" data-a="closeschool" data-v="${o.id}">Close school</button><p class="m">A closed school is no longer expected to report and its leader cannot sign in. Its past records are kept.</p>`:`<button class="btn bad" data-a="deleteschool" data-v="${o.id}">${ico('bin')}Delete school</button><p class="m">This school has no records, so it can be deleted. This cannot be undone.</p>`}`;
}
function adminDash(){
  const np=unassigned('pm').length,nh=unassigned('head').length,gaps=new Set([...unassigned('pm'),...unassigned('head')].map(s=>s.id)).size,staff=Store.office().filter(o=>o.role!=='admin'),open=Store.schools().filter(s=>!s.closed);
  return {sub:'Staff, schools and who sees what',cta:gaps?btn('gaps',`Assign ${plural(gaps,'schools')}`,{v:'1',id:'cta',cls:'p',i:'people'}):btn('person','Add person',{id:'addp',i:'plus'})+btn('editschool','Add school',{id:'cta',cls:'p',i:'plus'}),
    body:`<div class="kpis">${kpi('Open schools',num(open.length),'each with one School Leader')}${kpi('Without a Programme Manager',num(np),np?'Nobody is following these up':'All assigned')}${kpi('Without a Programme Head',num(nh),nh?'Missing from Head dashboards':'All assigned')}${kpi('Office staff',num(staff.length),'Programme Managers and Heads')}</div><section class="panel"><h2>Recent changes</h2>${table(['When','Changed by','Change'],Store.log().slice(0,15).map(l=>`<tr><td>${stamp(l.at)}</td><td>${esc(l.by)}</td><td>${esc(l.what)}</td></tr>`),'No changes yet. Every change to staff, schools, books and assignments is listed here.')}</section>`};
}
const menuItem=(p,id,cls='')=>`<button id="${id}${p}" class="${cls}" data-a="pg" data-v="${p}" ${S.pg===p?'aria-current="page"':''}>${ico(p)}<span class="long">${PAGES[p]}</span><span class="short">${SHORT[p]||PAGES[p]}</span></button>`;
/* a phone menu has room for five: the rest open from More */
const moreMenu=()=>`${dlgHead('More')}<nav class="sheet" aria-label="More pages">${ROLES[me().role].pages.slice(4).map(p=>menuItem(p,'x-')).join('')}</nav>`;
function drawOffice(){
  const u=me(),R=ROLES[u.role];if(!R.pages.includes(S.pg))S.pg='dash';
  const {title=PAGES[S.pg],sub='',month,cta='',body}=OFFICE[S.pg]();
  $('#office').innerHTML=`<aside class="menu"><div class="brand">${LOGO}<b>Masoom M&amp;E</b></div><nav aria-label="Office">${R.pages.map((p,i)=>menuItem(p,'m-',R.pages.length>5&&i>3?'extra':'')).join('')}${R.pages.length>5?`<button id="m-more" class="more" data-a="menu" ${R.pages.indexOf(S.pg)>3?'aria-current="page"':''}>${ico('more')}<span>More</span></button>`:''}</nav><div class="you"><span class="ava">${initials(u.n)}</span><div class="grow"><b>${esc(u.n)}</b><span class="m">${R.scope}</span></div><button id="out" data-a="signout" aria-label="Sign out" title="Sign out">${ico('out')}</button></div></aside>
  <div class="page" id="content" tabindex="-1"><header class="head"><div class="grow"><h1>${title}</h1><p class="m">${sub}</p></div>${month?pickIn('month','Month',officeMonths().map(m=>[m,monthName(m)]),officeMonth()):''}${cta?`<div class="acts">${cta}</div>`:''}</header>${body}</div>`;
}
/* text to paste into WhatsApp or SMS. Nothing is sent from here. */
function reminderText(v){
  const month=officeMonth(),ids=v==='all'?(S.pg==='schools'&&S.pm&&teams().find(o=>o.id===S.pm)?.s||me().s):[+v].filter(id=>allowed(me(),'export',id));
  const list=Store.overview(ids,month).filter(x=>!x.used);
  return list.map(x=>`Dear ${x.leader}, Masoom has not received any M&E records from ${x.name} for ${monthName(month)}. Please open the app and submit the forms for activities held this month.`).join('\n\n');
}
const schoolList=all=>{const q=S.sq.trim().toLowerCase();return all.filter(v=>(!S.st||stateOf(v)===S.st)&&(!q||`${v.name} ${v.leader}`.toLowerCase().includes(q)))};
/* what the Export button offers */
function exportPanel(){
  const recs=Store.query({...filters(),size:Infinity}).rows,on=active(),lines=recs.reduce((a,r)=>a+Store.rowsOf(r,filters()).length,0);
  const card=(k,title,n,about)=>`<div class="card side"><div><h3>${title}</h3><p class="m">${about}</p><p>${plural(n,'rows')}</p></div><div class="acts">${btn('csv','Download file',{v:k,id:'x-'+k,cls:'p',i:'down'})}${btn('copy','Copy',{v:k,id:'y-'+k,i:'copy'})}</div></div>`;
  return `<div class="side"><div class="row"><h2>Export ${plural(recs.length,'records')}</h2><button class="btn" data-a="close">Close</button></div><p>${on.length?`Filters: ${on.map(x=>esc(x[1])).join(', ')}`:'No filters, so this is every record you can see.'}</p>
  ${card('details','Full details',lines,'One row per student, experiment or entry that fits your search. Best for totals and pivot tables.')}${card('summary','Summary',recs.length,'One row per record. Best for a quick list.')}
  <p class="m">Files open in Excel and Google Sheets. They contain student names, so share them with care.</p></div>`;
}
/* every matching row, not only the page on screen. Numbers stay numbers and dates sort correctly. */
function exportRows(kind){
  if(kind==='schools'){
    const month=officeMonth(),T=new Map(teams().flatMap(o=>o.s.map(id=>[id,o.n])));
    return [['Month','School','School Leader','Programme Manager','Status','Categories sent','Records','Students','Last record',...CATS],...schoolList(Store.overview(scope(),month)).map(v=>[month,v.name,v.leader,T.get(v.id)||'',STATES[stateOf(v)][0],v.used,v.n,Store.students(v.id).length,v.last?iso(new Date(v.last)):'',...v.cats])];
  }
  if(kind==='materials')return [['School','Material or book','Standard','Unit','Students','Sent','Received','Not counted yet','Given','Returned','Should be at school'],...scope().flatMap(id=>stockList([id]).map(y=>[Store.school(id).name,y.n,y.std||'',y.unit,y.students,y.sent??'',y.got??'',y.wait??'',y.given,y.back,y.left??'']))];
  if(kind==='deliveries')return [['Delivery ID','Sent on','School','Item','Standard','Sent','Received','Difference','Status','Sent by','Counted on','Counted by','Note from office','Note from school'],...deliveryList().flatMap(d=>d.items.filter(i=>!S.bk||i.k===S.bk).map(i=>{const x=itemInfo(i.k,i.name);return [d.id,d.date,Store.school(d.school).name,x.n,x.std,i.sent,i.got??'',i.got===null?'':i.got-i.sent,DSTATE[dstate(d)][0],d.by,d.check?iso(new Date(d.check.at)):'',d.check?.by||'',d.note,d.check?.note||'']}))];
  const recs=Store.query({...filters(),size:Infinity}).rows,when=ms=>{const d=new Date(ms);return `${iso(d)} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
  const base=r=>{const f=formOf(r.f);return [r.id,when(r.at),Store.school(r.school).name,CATS[f.c],formName(f)]},state=r=>r.history.length?'Corrected':'Submitted';
  if(kind==='summary')return [['Record ID','Submitted','School','Category','Form','Standard','Summary','Submitted by','Status'],...recs.map(r=>[...base(r),stdsOf(r).join(' & '),summary(r),r.by,state(r)])];
  return [['Record ID','Submitted','School','Category','Form','Activity date','Type','Standard','Name or topic','Quantity','Unit','Details','Status'],...recs.flatMap(r=>Store.rowsOf(r,filters()).map(x=>[...base(r),x.date||'',x.type,x.std||'',x.name||'',x.qty??'',x.unit||'',x.detail||'',state(r)]))];
}
/* text starting with = + - or @ could run as a formula in Excel, so it is marked as plain text */
const cell=v=>{if(typeof v==='number')return String(v);v=String(v).replace(/[\t\r\n]+/g,' ');return /^[=+\-@]/.test(v)?"'"+v:v};
const sheetText=kind=>exportRows(kind).map(r=>r.map(cell).join('\t')).join('\n');
const csvText=kind=>'\ufeff'+exportRows(kind).map(r=>r.map(v=>typeof v==='number'?v:`"${cell(v).replace(/"/g,'""')}"`).join(',')).join('\r\n');
