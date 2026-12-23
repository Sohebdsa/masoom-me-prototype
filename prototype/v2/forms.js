/* One entry per form layout. To add a layout, add an entry here with the same seven parts:
   blank   an empty form
   fields  the inputs, as HTML
   check   an error message, or '' when the form is complete
   sum     one line for lists
   flat    [label, value, key] rows, used for the detail view, the correction history and copying
   out     rows for the spreadsheet: {date, type, std, name, qty, unit, detail}. qty is always a number, so it can be added up
   same    [key, label] for each thing recorded. Two records sharing a key may be duplicates, so the leader is asked first
   x is {f: form, d: values, school, edit: id of the record being corrected or ''} */
const late=v=>!v||v>today();
const count=d=>Object.keys(d.rows).length;
/* a student who has left is still listed when returning something, or in a record that already has them */
const pupils=x=>Store.everyone(x.school).filter(s=>!s.left||x.d.mode==='Return'||s.id in (x.d.rows||{}));
/* the name is saved with the record, so it survives a student leaving the sheet */
const pupilName=(d,id)=>d.who?.[id]??Store.everyone(+id.split('-')[0]).find(s=>s.id===id)?.name??'Former student';
/* so is the standard, because students move up */
const pupilStd=(d,id)=>d.cls?.[id]??Store.everyone(+id.split('-')[0]).find(s=>s.id===id)?.std??'';
const pupilRows=(d,v)=>Object.entries(d.rows).map(([id,q])=>[pupilName(d,id),v(q),id]);
const sumOf=m=>[...m.values()].reduce((a,q)=>a+q,0);
const keyOf=(f,item)=>f.named?'o:'+low(item):'f:'+f.id;
/* how many of this form's item a student holds. For textbooks, how many books. */
const held=(x,id)=>{const H=Store.holding(x.school,id,x.edit);return x.f.titled?sumOf(heldBooks(H)):H.get(keyOf(x.f,x.d.item))||0};
const heldBooks=H=>new Map([...H].filter(([k,q])=>k[0]==='b'&&q>0));
/* the books being given in this form: every current book of the standard, unless some were unticked */
const stdBooks=std=>Store.books().filter(b=>b.std===std&&!b.off).map(b=>b.id);
const chosen=d=>d.books??stdBooks(d.std);
/* the books that can be ticked for one student */
const canHave=(x,id)=>x.d.mode==='Return'?[...heldBooks(Store.holding(x.school,id,x.edit)).keys()].map(k=>k.slice(2)):[...new Set([...chosen(x.d),...(x.d.rows[id]||[])])];
const inOrder=ids=>{const all=Store.books().map(b=>b.id);return [...ids].sort((a,b)=>all.indexOf(a)-all.indexOf(b))};
const bookList=(d,ids)=>{const n=new Map();inOrder(ids).forEach(b=>n.set(b,(n.get(b)||0)+1));return [...n].map(([b,q])=>(Store.book(b)?.std===d.std?Store.book(b).n:bookName(b))+(q>1?` × ${q}`:'')).join(', ')};

const inp=(p,label,v,a='')=>`<label class="f">${esc(t(label))}<input class="in" id="i-${p}" data-p="${p}" value="${esc(v)}" ${a}></label>`;
const numIn=(p,l,v,a='')=>inp(p,l,v,`type="number" min="1" inputmode="numeric" ${a}`);
const dateIn=(p,l,v,max=today())=>inp(p,l,v,`type="date" ${max&&`max="${max}"`}`);
const areaIn=(p,l,v)=>`<label class="f">${esc(t(l))}<textarea class="in" rows="4" id="i-${p}" data-p="${p}">${esc(v)}</textarea></label>`;
/* data-r: redraw the form when this changes. data-clear: also clear the ticks. */
const selIn=(p,l,v,o,a='')=>`<label class="f">${esc(t(l))}<select class="in" id="i-${p}" data-p="${p}" data-r="1" ${a}>${o.map(y=>`<option value="${esc(y[0])}" ${y[0]===v?'selected':''}>${esc(y[1])}</option>`).join('')}</select></label>`;
const stdIn=x=>selIn('std','Standard',x.d.std,stds(),`data-clear="1" ${x.edit?'disabled':''}`);
const delBtn=(l,i,n)=>`<button class="btn" id="del-${l}-${i}" data-a="del" data-l="${l}" data-v="${i}">Remove ${n} ${i+1}</button>`;
const addBtn=(l,n)=>`<button class="btn" id="more-${l}" data-a="more" data-l="${l}">Add ${n}</button>`;

/* the tick list. note = small text under a name, extra = input shown once ticked */
function tickList(x,{note=()=>'',extra=()=>''}={}){
  const v=TYPES[x.f.type].visible(x),d=x.d,all=v.length&&v.every(s=>s.id in d.rows);
  const seen=Object.keys(d.rows).every(id=>v.some(s=>s.id===id));
  return `<div class="row"><b>${count(d)}${seen&&v.length?` of ${v.length}`:''} ticked</b><button class="btn" id="all" data-a="all">${t(all?'Untick all':'Tick all')}</button></div><div class="ticks">${v.map(s=>`<div class="st"><label><input type="checkbox" id="c-${s.id}" data-a="tick" data-v="${s.id}" ${s.id in d.rows?'checked':''}><span>${s.roll}. ${esc(s.name)}<span class="m">${note(s)}</span></span></label>${s.id in d.rows?extra(s):''}</div>`).join('')||`<p class="card">${d.mode==='Return'?'No student in this standard holds this item.':'No students here yet. Add them under Students.'}</p>`}</div>`;
}
/* The countdown while giving out: what the school had before this record, and what is left once it is saved.
   For a return it counts down what the listed students still hold. A correction leaves out its own earlier numbers.
   short: [item, how many too many]. null when the item has no name yet. */
function countdown(x){
  const {f,d}=x,back=d.mode==='Return',n=v=>Number(v)>0?Number(v):0;
  if(f.type!=='dist'||f.named&&!d.item.trim())return null;
  const now=new Map();bits(f,d).forEach(([,k,q])=>now.set(k,(now.get(k)||0)+n(q)));
  const sum=l=>l.reduce((a,b)=>a+b,0),using=sum([...now.values()]);
  if(back){
    const had=sum(TYPES.dist.visible(x).map(s=>sum([...Store.holding(x.school,s.id,x.edit)].filter(([k])=>f.titled?k[0]==='b':k===keyOf(f,d.item)).map(y=>n(y[1])))));
    return {back,had,using,left:Math.max(0,had-using),short:[]};
  }
  const old=x.edit&&Store.get(x.edit),stock=new Map(Store.stock([x.school]).map(y=>[y.k,y.left]));
  if(old)bits(f,old.d).forEach(([,k,q])=>stock.set(k,(stock.get(k)||0)+q));
  const keys=[...new Set([...(f.titled?chosen(d).map(b=>'b:'+b):[keyOf(f,d.item)]),...now.keys()])],had=k=>Math.max(0,stock.get(k)||0);
  return {back,using,had:sum(keys.map(had)),left:sum(keys.map(k=>Math.max(0,had(k)-(now.get(k)||0)))),
    short:keys.map(k=>[itemInfo(k,d.item).n,(now.get(k)||0)-had(k)]).filter(y=>y[1]>0)};
}
let barWas={};
function countBar(x){
  const c=countdown(x);if(!c)return '';
  /* with nothing at school there is no stock to count down, so it counts the students still to tick */
  const v=TYPES.dist.visible(x),none=!c.had&&!c.back&&v.length>0,todo=v.filter(s=>!(s.id in x.d.rows)).length;
  const pc=none?Math.round(todo/v.length*100):c.had?Math.round(c.left/c.had*100):0,key=[x.f.id,x.d.std,x.d.mode,x.edit].join(),from=barWas.key===key?barWas.pc:pc;barWas={key,pc};
  const short=!c.short.length?'':x.f.titled?`Not enough: ${c.short.slice(0,2).map(y=>`${y[0]} (${y[1]} short)`).join(', ')}${c.short.length>2?` and ${c.short.length-2} more`:''}`:`${num(c.short[0][1])} more than the school has`;
  return `<div class="left" id="left"><div class="row"><b>${none?`${plural(todo,'students')} left to tick`:c.had?`${plural(c.left,x.f.unit)} ${c.back?'still with students':'left at school'}`:c.back?'Nothing to return':'None left at school'}</b><span class="m">${none?'None at school yet':`${c.back?'Returning':'Giving'} ${num(c.using)} of ${num(c.had)}`}</span></div><div class="drain ${short?'over':''}" aria-hidden="true"><i style="width:${pc}%;--from:${from}%"></i></div>${short?`<p class="err">${ico('warn')}${esc(short)}</p>`:''}</div>`;
}
/* textbooks: the books in this set, and for one student the books they got */
function titlePick(x){
  if(!x.f.titled||x.d.mode==='Return')return '';
  const left=new Map(Store.stock([x.school]).map(y=>[y.k,y.left])),on=chosen(x.d),all=[...new Set([...stdBooks(x.d.std),...on])];
  return `<div class="card"><b>Books being given</b><span class="m">Untick any book that is not being given today.</span><div class="picks">${inOrder(all).map(b=>`<label class="ck"><input type="checkbox" id="b-${b}" data-a="title" data-v="${b}" ${on.includes(b)?'checked':''}><span>${esc(Store.book(b).n)}<span class="m">${left.get('b:'+b)??0} should be at school</span></span></label>`).join('')||'<p class="m">No books are listed for this standard. Ask your Programme Manager to add them.</p>'}</div></div>`;
}
function bookPick(x,s){
  const got=x.d.rows[s.id],can=inOrder(canHave(x,s.id)),open=S.who===s.id;
  return `<button class="btn quiet" id="w-${s.id}" data-a="which" data-v="${s.id}" aria-expanded="${open}" aria-label="Books for ${esc(s.name)}">${got.length} of ${can.length} books</button>${open?`<div class="chips each">${can.map(b=>`<button class="chip" id="k-${s.id}-${b}" data-a="book" data-v="${s.id}|${b}" aria-pressed="${got.includes(b)}">${esc(Store.book(b)?.std===x.d.std?Store.book(b).n:bookName(b))}</button>`).join('')}</div>`:''}`;
}
const byStd=x=>pupils(x).filter(s=>s.std===x.d.std);

/* a school year starts in June */
const schoolYear=ms=>{const m=monthOf(ms);return +m.slice(0,4)-(+m.slice(5)<6?1:0)};

const TYPES={
  /* material given out or returned */
  dist:{
    blank:()=>({mode:'Give out',std:'8',date:today(),qty:1,item:'',rows:{}}),
    start:(x,id)=>x.f.titled?inOrder(canHave(x,id)):x.d.qty,
    visible:x=>byStd(x).filter(s=>x.d.mode!=='Return'||held(x,s.id)>0),
    fields:x=>`<p class="hint">Record only material supplied by Masoom.</p>${x.f.named?`<datalist id="mats">${Store.stock([x.school]).filter(y=>y.k[0]==='o').map(y=>`<option value="${esc(y.n)}">`).join('')}</datalist>`+inp('item','Item name',x.d.item,'data-r="1" list="mats"'):''}<div class="two">${x.f.returns?selIn('mode','Type',x.d.mode,[['Give out',t('Give out')],['Return',t('Return')]],`data-clear="1" ${x.edit?'disabled':''}`):''}${stdIn(x)}${dateIn('date','Date',x.d.date)}${x.f.titled?'':numIn('qty','Quantity each',x.d.qty,'data-r="1"')}</div>${titlePick(x)}`+tickList(x,{
      note:s=>{const h=held(x,s.id);return (s.left?'Has left the school. ':'')+(h>0?`Has ${x.f.titled?plural(h,'books'):h} already`:'')},
      extra:s=>x.f.titled?bookPick(x,s):`<input class="in" type="number" min="1" inputmode="numeric" aria-label="Quantity for ${esc(s.name)}" id="q-${s.id}" data-p="rows.${s.id}" value="${esc(x.d.rows[s.id])}">`}),
    check(x){
      const d=x.d,old=x.edit&&Store.get(x.edit).d;
      if(late(d.date))return 'Enter a date that is not in the future.';
      if(x.f.named&&!d.item.trim())return 'Enter the name of the item.';
      if(!count(d))return 'Tick at least one student.';
      if(x.f.titled?Object.values(d.rows).some(q=>!q.length):Object.values(d.rows).some(q=>!whole(q)))return x.f.titled?'Every ticked student needs at least one book.':'Every quantity must be a whole number above 0.';
      /* nobody may end up with less than nothing, now or because of what a correction takes away */
      const now=bits(x.f,d);
      for(const id of new Set([...Object.keys(d.rows),...Object.keys(old?old.rows:{})])){
        const H=Store.holding(x.school,id,x.edit);
        now.forEach(([sid,k,q])=>{if(sid===id)H.set(k,(H.get(k)||0)+(d.mode==='Return'?-q:q))});
        for(const [k,q] of H)if(q<0)return old&&x.f.named&&low(old.item)!==low(d.item)&&k===keyOf(x.f,old.item)?'This item already has returns, so its name cannot change.':`${pupilName(d,id)} would have returned more than they were given.`;
      }
      return '';
    },
    sum:({f,d})=>`${d.mode==='Return'?'Returned':'Given'}: ${plural(bits(f,d).reduce((a,b)=>a+b[2],0),f.unit)}, ${plural(count(d),'students')}, ${stdName(d.std)}`,
    flat:({f,d})=>[...(f.named?[['Item',d.item]]:[]),['Type',d.mode],['Standard',d.std],['Date',fmt(d.date)],...pupilRows(d,q=>f.titled?`${plural(q.length,'books')}: ${bookList(d,q)}`:plural(q,f.unit))],
    out:({f,d})=>bits(f,d).map(([id,k,qty])=>({date:d.date,type:d.mode==='Return'?'Returned':'Given',std:d.std,name:pupilName(d,id),qty,unit:f.unit,detail:f.titled?bookName(k.slice(2)):f.named?d.item:''})),
    same:({f,d})=>bits(f,d).map(([id,k])=>[[d.mode,d.date,k,id].join('|'),pupilName(d,id)+(f.titled?`: ${bookName(k.slice(2))}`:'')])
  },
  /* science experiments for one month. The title is saved, so later changes to the list are harmless. */
  sci:{
    blank:()=>({ex:{}}),
    fields(x){
      const past=Store.records(x.school).filter(r=>r.f===x.f.id&&r.id!==x.edit);
      return Object.entries(SCI[x.f.n]).map(([s,list])=>`<div class="card side"><h3>${stdName(s)}${x.f.n==='December'&&s==='10'?' (any two)':''}</h3>${list.map((n,i)=>{const k=`${s}-${i}`,e=x.d.ex[k];return `<label class="ck"><input type="checkbox" id="x-${k}" data-a="exp" data-v="${k}" data-t="${esc(n)}" ${e?'checked':''}><span>${esc(n)}${past.some(r=>r.d.ex[k])?'<span class="m">Already recorded once</span>':''}</span></label>${e?`<div class="two">${numIn(`ex.${k}.n`,'Student strength',e.n)}${inp(`ex.${k}.r`,'Remarks',e.r)}</div>`:''}`}).join('')}</div>`).join('');
    },
    check({d}){const e=Object.values(d.ex);return !e.length?'Tick at least one experiment.':e.some(y=>!whole(y.n))?'Enter the student strength for every ticked experiment.':''},
    sum:({d})=>plural(Object.keys(d.ex).length,'experiments'),
    flat:({f,d})=>Object.entries(d.ex).map(([k,e])=>{const [s,i]=k.split('-');return [`${stdName(s)}: ${e.t??SCI[f.n][s]?.[i]??'Experiment'}`,plural(e.n,'students')+(e.r?`. ${e.r}`:''),k]}),
    out:({f,d})=>Object.entries(d.ex).map(([k,e])=>{const [std,i]=k.split('-');return {type:'Experiment',std,name:e.t??SCI[f.n][std]?.[i]??'Experiment',qty:Number(e.n),unit:'students',detail:e.r||''}}),
    same:({f,d,at})=>Object.entries(d.ex).map(([k,e])=>[`${schoolYear(at)}|${k}`,`${stdName(k.split('-')[0])}: ${e.t??'Experiment'}`])
  },
  /* who attended a session or was selected */
  sess:{
    blank:()=>({date:today(),rows:{},show:''}),
    start:()=>1,
    visible:x=>pupils(x).filter(s=>!x.d.show||s.std===x.d.show),
    fields:x=>`<div class="two">${dateIn('date','Date',x.d.date)}${selIn('show','Standard',x.d.show,[['','All'],...stds()])}</div>`+tickList(x,{note:s=>[`${stdName(s.std)}`,s.g,s.age&&`age ${s.age}`].filter(Boolean).join(' · ')}),
    check:({d})=>late(d.date)?'Enter a date that is not in the future.':count(d)?'':'Tick at least one student.',
    sum:({d})=>plural(count(d),'students'),
    flat:({f,d})=>[['Date',fmt(d.date)],...pupilRows(d,()=>f.n==='Monitor Selection'?'Selected':'Present')],
    out:({f,d})=>Object.keys(d.rows).map(id=>({date:d.date,type:f.n==='Monitor Selection'?'Selected':'Present',std:pupilStd(d,id),name:pupilName(d,id),qty:1,unit:'students'})),
    same:({d})=>Object.keys(d.rows).map(id=>[`${d.date}|${id}`,pupilName(d,id)])
  },
  lib:{
    blank:()=>({std:'8',date:today(),rows:{}}),
    start:()=>'',
    visible:byStd,
    fields:x=>`<datalist id="libbooks">${Store.books().filter(b=>!b.std&&!b.off).map(b=>`<option value="${esc(b.n)}">`).join('')}</datalist><div class="two">${stdIn(x)}${dateIn('date','Date',x.d.date)}</div>`+tickList(x,{extra:s=>`<input class="in bk" list="libbooks" placeholder="Book name" aria-label="Book for ${esc(s.name)}" id="q-${s.id}" data-p="rows.${s.id}" value="${esc(x.d.rows[s.id])}">`}),
    check:({d})=>late(d.date)?'Enter a date that is not in the future.':!count(d)?'Tick at least one student.':Object.values(d.rows).some(b=>!b.trim())?'Enter a book name for every ticked student.':'',
    sum:({d})=>`${plural(count(d),'books')}, ${stdName(d.std)}`,
    flat:({d})=>[['Standard',d.std],['Date',fmt(d.date)],...pupilRows(d,b=>b)],
    out:({d})=>pupilRows(d,b=>b).map(([name,detail])=>({date:d.date,type:'Book given',std:d.std,name,qty:1,unit:'books',detail})),
    same:({d})=>Object.entries(d.rows).map(([id,b])=>[`${d.date}|${id}|${low(b)}`,`${pupilName(d,id)}: ${b}`])
  },
  alumni:{
    row:{list:()=>({name:'',age:'',mob:''})},
    blank(){return {list:[this.row.list()]}},
    fields:({d})=>`<p class="hint">Alumni are typed in, because they are not in the school's student sheet.</p>`+d.list.map((y,i)=>`<div class="card side">${inp(`list.${i}.name`,'Name',y.name)}<div class="two">${numIn(`list.${i}.age`,'Age',y.age)}${inp(`list.${i}.mob`,'Mobile no.',y.mob,'type="tel"')}</div>${d.list.length>1?delBtn('list',i,'person'):''}</div>`).join('')+addBtn('list','person'),
    check:({d})=>d.list.some(y=>!y.name.trim()||!whole(y.age))?'Enter a name and age for every person.':d.list.some(y=>!/^\d{10}$/.test(y.mob.replace(/\s/g,'')))?'Mobile numbers need 10 digits.':'',
    sum:({d})=>`${d.list.length} alumni`,
    flat:({d})=>d.list.map((y,i)=>[`Alumni ${i+1}`,`${y.name}, age ${y.age}, ${y.mob}`]),
    out:({d})=>d.list.map(y=>({type:'Alumni',name:y.name,qty:1,unit:'people',detail:`Age ${y.age}, mobile ${y.mob}`})),
    same:({d})=>d.list.map(y=>[`${low(y.name)}|${y.mob.replace(/\s/g,'')}`,y.name])
  },
  elearn:{
    row:{list:()=>({date:today(),std:'8',subj:'',teacher:'',topic:'',stu:'',ses:1})},
    blank(){return {list:[this.row.list()]}},
    fields:({d})=>d.list.map((y,i)=>`<div class="card side"><div class="two">${dateIn(`list.${i}.date`,'Date',y.date)}${selIn(`list.${i}.std`,'Standard',y.std,stds())}</div>${inp(`list.${i}.subj`,'Subject',y.subj)}${inp(`list.${i}.teacher`,"Teacher's name",y.teacher)}${inp(`list.${i}.topic`,'Topic',y.topic)}<div class="two">${numIn(`list.${i}.stu`,'No. of students',y.stu)}${numIn(`list.${i}.ses`,'No. of sessions',y.ses)}</div>${d.list.length>1?delBtn('list',i,'entry'):''}</div>`).join('')+addBtn('list','entry'),
    check:({d})=>d.list.some(y=>late(y.date)||!y.subj.trim()||!y.teacher.trim()||!y.topic.trim()||!whole(y.stu)||!whole(y.ses))?'Complete every field in each entry. Dates cannot be in the future.':'',
    sum:({d})=>plural(d.list.length,'entries'),
    flat:({d})=>d.list.map((y,i)=>[`Entry ${i+1}`,`${fmt(y.date)}, ${stdName(y.std)}, ${y.subj}: ${y.topic}. Teacher ${y.teacher}. ${plural(y.stu,'students')}, ${plural(y.ses,'sessions')}`]),
    out:({d})=>d.list.map(y=>({date:y.date,type:'E-learning',std:y.std,name:y.topic,qty:Number(y.stu),unit:'students',detail:`${y.subj}, teacher ${y.teacher}, ${plural(y.ses,'sessions')}`})),
    same:({d})=>d.list.map(y=>[[y.date,y.std,low(y.subj),low(y.topic)].join('|'),`${fmt(y.date)}, ${stdName(y.std)}, ${y.subj}: ${y.topic}`])
  },
  meet:{
    row:{att:()=>({name:'',des:'',ok:true}),acts:()=>({what:'',who:'',by:''})},
    blank:school=>({kind:'SMDC',date:today(),att:[{name:Store.school(school).leader,des:'School Leader',ok:true}],agenda:'Reading of last meeting minutes',minutes:'',acts:[]}),
    fields:({d})=>`<div class="two">${selIn('kind','Meeting',d.kind,[['SMDC','SMDC'],['Staff','Staff']])}${dateIn('date','Date',d.date)}</div><h3>Attendance</h3>${d.att.map((y,i)=>`<div class="card side"><label class="ck"><input type="checkbox" id="a-${i}" data-a="att" data-v="${i}" ${y.ok?'checked':''}>Present</label><div class="two">${inp(`att.${i}.name`,'Name',y.name)}${inp(`att.${i}.des`,'Designation',y.des)}</div>${d.att.length>1?delBtn('att',i,'attendee'):''}</div>`).join('')}${addBtn('att','attendee')}${areaIn('agenda','Agenda',d.agenda)}${areaIn('minutes','Minutes',d.minutes)}<h3>Action points</h3>${d.acts.map((y,i)=>`<div class="card side">${inp(`acts.${i}.what`,'Action',y.what)}<div class="two">${inp(`acts.${i}.who`,'Responsible person',y.who)}${dateIn(`acts.${i}.by`,'Deadline',y.by,'')}</div>${delBtn('acts',i,'action')}</div>`).join('')}${addBtn('acts','action')}`,
    check:({d})=>late(d.date)?'Enter a date that is not in the future.':!d.att.some(y=>y.ok)?'Tick at least one person present.':d.att.some(y=>!y.name.trim())?'Enter a name for every attendee.':!d.minutes.trim()?'Enter the minutes.':d.acts.some(y=>!y.what.trim()||!y.who.trim()||!y.by)?'Complete every action point.':'',
    sum:({d})=>`${d.kind}, ${d.att.filter(y=>y.ok).length} present`,
    flat:({d})=>[['Meeting',d.kind],['Date',fmt(d.date)],...d.att.map((y,i)=>[`Attendee ${i+1}`,`${y.name}, ${y.des}: ${y.ok?'present':'absent'}`]),['Agenda',d.agenda],['Minutes',d.minutes],...d.acts.map((y,i)=>[`Action ${i+1}`,`${y.what}. ${y.who}, by ${fmt(y.by)}`])],
    out:({d})=>[...d.att.map(y=>({date:d.date,type:y.ok?'Present':'Absent',name:y.name,qty:y.ok?1:0,unit:'people',detail:y.des})),{date:d.date,type:'Agenda',detail:d.agenda},{date:d.date,type:'Minutes',detail:d.minutes},...d.acts.map(y=>({date:d.date,type:'Action point',name:y.who,detail:`${y.what} (by ${y.by})`}))],
    same:({d})=>[[`${d.kind}|${d.date}`,`${d.kind} meeting, ${fmt(d.date)}`]]
  }
};
const blankForm=(f,school)=>TYPES[f.type].blank(school);
const checkForm=x=>TYPES[x.f.type].check(x);
const flatForm=(f,d)=>TYPES[f.type].flat({f,d});
const outRows=r=>safe(()=>TYPES[formOf(r.f).type].out({f:formOf(r.f),d:r.d}),[]);
const stdsOf=r=>[...new Set(outRows(r).map(x=>x.std).filter(Boolean))];
const summary=r=>safe(()=>TYPES[formOf(r.f).type].sum({f:formOf(r.f),d:r.d}),'This record could not be read');
/* earlier records of the same school and form that share something with this one: [{r, labels}], newest first.
   In a correction, only what the correction adds is compared, so an old overlap is not asked about again. */
function twins(x){
  const T=TYPES[x.f.type],keys=(d,at)=>safe(()=>T.same({f:x.f,d,at}),[]),old=x.edit&&Store.get(x.edit);
  const had=new Set(old?keys(old.d,old.at).map(k=>k[0]):[]),mine=new Set(keys(x.d,old?old.at:Date.now()).map(k=>k[0]).filter(k=>!had.has(k)));
  return !mine.size?[]:Store.records(x.school).filter(r=>r.f===x.f.id&&r.id!==x.edit).map(r=>({r,labels:keys(r.d,r.at).filter(k=>mine.has(k[0])).map(k=>k[1])})).filter(y=>y.labels.length);
}
/* what changed between two versions of a form */
function changesIn(f,a,b){
  const m=d=>new Map(flatForm(f,d).map(([l,v,k])=>[k??l,[l,v]])),A=m(a),B=m(b);
  return [...new Set([...A.keys(),...B.keys()])].filter(k=>A.get(k)?.[1]!==B.get(k)?.[1]).map(k=>[(B.get(k)||A.get(k))[0],A.get(k)?.[1]||'not recorded',B.get(k)?.[1]||'removed']);
}
