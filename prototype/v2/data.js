/* The only file that knows where data lives. Screens ask Store and never touch records directly.
   This prototype keeps everything in memory and saves only new or corrected records in the browser. */
const Store=(()=>{
  const KEY='masoom-me-v3', OLD='masoom-me-v2', ASSIGN='masoom-me-v3-assign', ADMIN='masoom-me-v3-admin', STUDENTS='masoom-me-v3-students', DELIVERIES='masoom-me-v3-deliveries', TITLES='masoom-me-v3-books', LISTS='masoom-me-v3-lists';
  let src,byId,bySchool,schoolById,cache,changed,moves,admin,pupils,sent,titles,own,lists;
  /* textbooks used to be saved as a number of sets. A set was every book of that standard. */
  const modern=r=>formOf(r.f).titled&&Object.values(r.d.rows||{}).some(q=>!Array.isArray(q))?{...r,d:{...r.d,rows:Object.fromEntries(Object.entries(r.d.rows).map(([id,q])=>[id,Array.isArray(q)?q:BOOKS.filter(b=>b.std===r.d.std).flatMap(b=>Array(Math.min(50,Number(q)||0)).fill(b.id))]))}}:r;
  const put=r=>{
    r=modern(r);
    const old=byId.get(r.id),list=bySchool.get(r.school);
    old?list[list.indexOf(old)]=r:list.push(r);byId.set(r.id,r);
  };
  const usable=r=>r&&r.id&&r.d&&typeof r.at==='number'&&schoolById.has(r.school)&&FORMS.some(f=>f.id===r.f)&&Array.isArray(r.history);
  /* search text, built once per record and only when needed */
  const texts=new WeakMap();
  function indexOf(r){
    if(!texts.has(r)){
      const f=formOf(r.f),o=schoolById.get(r.school);let lines;
      texts.set(r,{head:`${o.name} ${o.leader} ${formName(f)} ${CATS[f.c]} ${r.by}`.toLowerCase(),
        lines:()=>lines??=safe(()=>flatForm(f,r.d),[]).map(([a,b])=>({low:`${a} ${b}`.toLowerCase(),show:`${a}: ${b}`}))});
    }
    return texts.get(r);
  }
  const of=ids=>ids.flatMap(id=>bySchool.get(id)||[]);
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
  /* staff and schools added or changed by the Office Admin, on top of the starting lists */
  function putPerson(p){
    const old=src.office.find(o=>o.id===p.id);
    if(p.gone)src.office=src.office.filter(o=>o.id!==p.id);
    else if(old)Object.assign(old,{n:p.n,phone:p.phone});
    else src.office.push({id:p.id,role:p.role,n:p.n,phone:p.phone,s:[]});
  }
  function putSchool(x){
    const old=schoolById.get(x.id);
    if(x.gone){src.schools=src.schools.filter(s=>s.id!==x.id);schoolById.delete(x.id);bySchool.delete(x.id);src.office.forEach(o=>{o.s=o.s.filter(id=>id!==x.id)})}
    else if(old){Object.assign(old,x);bySchool.get(x.id)?.forEach(r=>texts.delete(r))} /* search looks for the leader's name too */
    else{const s={...x};src.schools.push(s);schoolById.set(s.id,s);bySchool.set(s.id,[])}
  }
  /* every admin change is noted here; screens can read the list but not edit it */
  const note=(by,what)=>{admin.log=[{at:Date.now(),by,what},...admin.log].slice(0,300);return write(ADMIN,admin)};
  function move(school,role,person){if(!place(school,role,person))return false;moves[`${role}:${school}`]=person;return write(ASSIGN,moves)}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...changed.values()]));return true}catch{return false}};
  const keep=r=>{put(r);changed.set(r.id,r);return save()};
  const newId=()=>`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
  /* students added or changed by a School Leader, on top of the starting names */
  function putStudent(s){pupils.set(s.id,s);cache.delete(s.school);bySchool.get(s.school)?.forEach(r=>texts.delete(r))}
  const everyone=id=>{
    if(!cache.has(id)){
      const mine=[...pupils.values()].filter(s=>s.school===id),known=new Map(mine.map(s=>[s.id,s])),base=schoolById.get(id)?.added?[]:src.students(id);
      cache.set(id,[...base.map(s=>known.get(s.id)||s),...mine.filter(s=>!base.some(b=>b.id===s.id))].filter(s=>!s.gone).sort((a,b)=>stdOrder(a.std,b.std)||a.roll-b.roll||a.name.localeCompare(b.name)));
    }
    return cache.get(id);
  };
  const saveStudents=()=>write(STUDENTS,[...pupils.values()]);
  const keepDelivery=d=>{sent.set(d.id,d);own.add(d.id);return write(DELIVERIES,[...own].map(id=>sent.get(id)))};
  const goodDelivery=d=>d?.id&&schoolById.has(d.school)&&d.date&&Array.isArray(d.items)&&Array.isArray(d.history);
  /* one Programme Manager and one Programme Head per school. An empty person leaves the school unassigned. */
  function place(school,role,person){
    const team=src.office.filter(o=>o.role===role),to=team.find(o=>o.id===person);
    if(!schoolById.has(school)||!team.length||person&&!to)return false;
    team.forEach(o=>{o.s=o.s.filter(id=>id!==school)});
    if(to)to.s=[...to.s,school].sort((a,b)=>a-b);
    return true;
  }
  /* entries typed into the earlier single-file v2 */
  function fromOld(){
    const o=JSON.parse(localStorage.getItem(OLD)||'null');if(!o||!Array.isArray(o.recs))return;
    o.recs.filter(r=>r.school===0).forEach(r=>{
      const same=bySchool.get(0).find(x=>x.f===r.f&&x.at===r.at);
      const n={...r,id:same?same.id:`v2-${r.id}`};
      if(usable(n)&&(!same||r.history.length!==same.history.length))keep(n);
    });
  }
  return {
    init(source){
      src=source;byId=new Map();cache=new Map();changed=new Map();
      schoolById=new Map(src.schools.map(s=>[s.id,s]));bySchool=new Map(src.schools.map(s=>[s.id,[]]));
      admin={people:{},schools:{},log:[]};
      try{
        const a=JSON.parse(localStorage.getItem(ADMIN))||{};
        for(const x of Object.values(a.schools||{}))if(Number.isInteger(x?.id)&&(x.gone||x.name)){putSchool(x);admin.schools[x.id]=x}
        for(const p of Object.values(a.people||{}))if(p?.id&&(p.gone||p.n)){putPerson(p);admin.people[p.id]=p}
        if(Array.isArray(a.log))admin.log=a.log.filter(l=>l?.at&&l.what);
      }catch(e){console.error(e)}
      src.records.forEach(r=>{if(usable(r))put(r)});
      try{const s=localStorage.getItem(KEY);if(s)JSON.parse(s).filter(usable).forEach(r=>{put(r);changed.set(r.id,r)});else fromOld()}catch(e){console.error(e)}
      pupils=new Map();sent=new Map((src.deliveries||[]).map(d=>[d.id,d]));own=new Set();titles=new Map(BOOKS.map(b=>[b.id,b]));
      const load=(k,f)=>{try{(JSON.parse(localStorage.getItem(k))||[]).forEach(f)}catch(e){console.error(e)}};
      lists={stds:[],items:{}};
      try{const l=JSON.parse(localStorage.getItem(LISTS))||{};if(Array.isArray(l.stds))lists.stds=l.stds.filter(v=>typeof v==='string'&&v);for(const [k,i] of Object.entries(l.items||{}))if(i?.n)lists.items[k]=i}catch(e){console.error(e)}
      load(TITLES,b=>{if(b?.id&&b.n)titles.set(b.id,b)});
      load(STUDENTS,s=>{if(s?.id&&schoolById.has(s.school)&&(s.gone||s.name))putStudent(s)});
      load(DELIVERIES,d=>{if(goodDelivery(d)){sent.set(d.id,d);own.add(d.id)}});
      moves={};try{for(const [k,v] of Object.entries(JSON.parse(localStorage.getItem(ASSIGN))||{})){const [role,id]=k.split(':');if(place(+id,role,v))moves[k]=v}}catch(e){console.error(e)}
    },
    reset(){changed.clear();const ok=save();write(ASSIGN,{});write(ADMIN,{});write(LISTS,{});[STUDENTS,DELIVERIES,TITLES].forEach(k=>write(k,[]));this.init(src=sampleData());return ok},
    assign(school,role,person,by){if(!move(school,role,person))return false;const o=src.office.find(x=>x.id===person);return by?note(by,`${schoolById.get(school).name}: ${ROLES[role].n} set to ${o?o.n:'nobody'}`):true},
    savePerson({id,role,n,phone=''},by){
      const old=id&&src.office.find(o=>o.id===id);if(id&&!old||!id&&!ROLES[role]?.pages)return false;
      const p={id:id||`p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`,role:old?old.role:role,n,phone},was=old&&`${old.n}${old.phone?', '+old.phone:''}`;
      putPerson(p);admin.people[p.id]=p;
      return note(by,old?`Changed ${ROLES[p.role].n} ${was} to ${n}${phone?', '+phone:''}`:`Added ${ROLES[p.role].n} ${n}`);
    },
    /* their schools go to another person with the same role, or are left unassigned */
    removePerson(id,to,by){
      const o=src.office.find(x=>x.id===id),next=src.office.find(x=>x.id===to&&x.role===o?.role&&x.id!==id);
      if(!o||to&&!next||o.role==='admin'&&src.office.filter(x=>x.role==='admin').length<2)return false;
      const n=o.s.length;[...o.s].forEach(s=>move(s,o.role,next?next.id:''));
      const p={id,gone:true};putPerson(p);admin.people[id]=p;
      return note(by,`Removed ${ROLES[o.role].n} ${o.n}${n?`; ${plural(n,'schools')} ${next?'moved to '+next.n:'left unassigned'}`:''}`);
    },
    saveSchool({id,name,leader,phone,pm='',head=''},by){
      const isNew=id===undefined,old=isNew?null:schoolById.get(id);if(!isNew&&!old)return false;
      const x=isNew?{id:Math.max(999,...src.schools.map(s=>s.id))+1,name,leader,phone:phone||'',added:true}:{...admin.schools[id],id,name,leader,phone:phone??old.phone??''},text=s=>`${s.name} (${s.leader}${s.phone?', '+s.phone:''})`,was=old&&text(old);
      putSchool(x);admin.schools[x.id]=x;
      if(isNew){if(pm)move(x.id,'pm',pm);if(head)move(x.id,'head',head)}
      return note(by,isNew?`Added school ${text(x)}`:`Changed ${was} to ${text(x)}`);
    },
    closeSchool(id,closed,by){const o=schoolById.get(id);if(!o)return false;const x={...admin.schools[id],id,name:o.name,leader:o.leader,closed};putSchool(x);admin.schools[id]=x;return note(by,`${closed?'Closed':'Reopened'} school ${o.name}`)},
    hasRecords:id=>!!bySchool.get(id)?.length||[...sent.values()].some(d=>d.school===id)||[...pupils.values()].some(s=>s.school===id&&!s.gone),
    /* only a school with no records, deliveries or students can be deleted; any other can be closed */
    deleteSchool(id,by){const o=schoolById.get(id);if(!o||this.hasRecords(id))return false;['pm','head'].forEach(r=>delete moves[`${r}:${id}`]);write(ASSIGN,moves);const x={id,gone:true};putSchool(x);admin.schools[id]=x;return note(by,`Deleted school ${o.name}`)},
    log:()=>admin.log,
    schools:()=>src.schools, office:()=>src.office, school:id=>schoolById.get(id), get:id=>byId.get(id),
    /* students: only those still at the school. everyone: also those who left, whose records must stay readable */
    students:id=>everyone(id).filter(s=>!s.left), everyone,
    /* adds or changes any number of students at once */
    saveStudents(school,list){
      if(!schoolById.has(school))return false;
      for(const s of list){
        const old=s.id&&everyone(school).find(x=>x.id===s.id);if(s.id&&!old)return false;
        putStudent({...old,...s,id:s.id||`${school}-n${newId().replace('-','')}`,school,roll:Number(s.roll)||Math.max(0,...everyone(school).filter(x=>x.std===s.std&&x.id!==s.id).map(x=>x.roll))+1});
      }
      return saveStudents();
    },
    usedStudent:(school,id)=>(bySchool.get(school)||[]).some(r=>r.d.rows&&id in r.d.rows),
    /* only a student who is in no record can be deleted; any other can be marked as left */
    deleteStudent(school,id){if(this.usedStudent(school,id)||!everyone(school).some(s=>s.id===id))return false;putStudent({id,school,gone:true});return saveStudents()},

    books:()=>[...titles.values()], book:id=>titles.get(id),
    saveBook({id,std,n,off=false},by){
      const old=id&&titles.get(id);if(id&&!old)return false;
      const b={id:id||'t'+newId().replace('-',''),std:old?old.std:std,n,off};titles.set(b.id,b);
      const base=new Map(BOOKS.map(x=>[x.id,x]));write(TITLES,[...titles.values()].filter(x=>base.get(x.id)!==x));
      return note(by,!old?`Added book ${bookName(b.id)}`:!!old.off!==off?`${off?'Stopped using':'Started using'} book ${bookName(b.id)}`:`Renamed book ${old.n} to ${n}`);
    },

    /* standards added in the app, on top of STDS in config.js */
    stds:()=>lists.stds,
    addStd(v,by){if(!v||stds().some(x=>low(x[0])===low(v)))return false;lists.stds=[...lists.stds,v].sort(stdOrder);write(LISTS,lists);return note(by,`Added standard ${stdName(v)}`)},
    usedStd:v=>[...titles.values()].some(b=>b.std===v)||[...pupils.values()].some(s=>s.std===v)||[...byId.values()].some(r=>stdsOf(r).includes(v)),
    /* only one that no book, student or record uses */
    removeStd(v,by){if(!lists.stds.includes(v)||this.usedStd(v))return false;lists.stds=lists.stds.filter(x=>x!==v);write(LISTS,lists);return note(by,`Removed standard ${stdName(v)}`)},

    /* materials other than books and the fixed forms: added in the app, or sent before under a typed name */
    materials(){
      const M=new Map();for(const d of sent.values())for(const i of d.items)if(i.k[0]==='o'&&!M.has(i.k))M.set(i.k,{k:i.k,n:itemInfo(i.k,i.name).n,off:false});
      for(const [k,i] of Object.entries(lists.items))M.set('o:'+k,{k:'o:'+k,n:i.n,off:!!i.off});
      return [...M.values()].sort((a,b)=>a.n.localeCompare(b.n));
    },
    saveMaterial(n,off,by){const k=low(n);if(!k)return false;const old=lists.items[k];lists.items[k]={n:old?.n||n,off};const ok=write(LISTS,lists);return note(by,off?`Stopped using material ${n}`:old?.off?`Started using material ${n}`:`Added material ${n}`)&&ok},

    /* what Masoom sent to schools, newest first */
    deliveries:ids=>{const s=new Set(ids);return [...sent.values()].filter(d=>s.has(d.school)).sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at)},
    delivery:id=>sent.get(id),
    /* items: [{k,name,sent}]. Once the school has counted, only the quantities can change and a reason is needed. */
    saveDelivery({id,school,date,note:text='',items},by,reason=''){
      const old=id&&sent.get(id);if(id&&(!old||old.cancel)||!schoolById.has(school)||!items.length)return false;
      if(!old)return keepDelivery({id:'d'+newId(),school,date,by,at:Date.now(),note:text,items:items.map(i=>({...i,got:null})),check:null,history:[]});
      if(old.check&&(old.school!==school||!reason||items.length!==old.items.length||items.some((i,n)=>i.k!==old.items[n].k)))return false;
      const was=new Map(old.items.map(i=>[i.k,i])),now=new Map(items.map(i=>[i.k,i]));
      const changes=[...new Set([...was.keys(),...now.keys()])].filter(k=>was.get(k)?.sent!==now.get(k)?.sent).map(k=>[itemInfo(k,(now.get(k)||was.get(k)).name).n+' sent',String(was.get(k)?.sent??'not listed'),String(now.get(k)?.sent??'taken off')]);
      if(old.school!==school)changes.push(['School',schoolById.get(old.school).name,schoolById.get(school).name]);
      if(old.date!==date)changes.push(['Date sent',fmt(old.date),fmt(date)]);
      if(old.note!==text)changes.push(['Note',old.note||'none',text||'none']);
      return keepDelivery({...old,school,date,note:text,items:items.map(i=>({...i,got:was.get(i.k)?.got??null})),history:changes.length?[...old.history,{at:Date.now(),by,reason:reason||'Changed before it was counted',changes}]:old.history});
    },
    /* the School Leader's count. Counting again needs a reason. */
    countDelivery(id,got,text,by,reason=''){
      const old=sent.get(id);if(!old||old.cancel||got.length!==old.items.length||got.some(n=>!Number.isInteger(n)||n<0)||old.check&&!reason)return false;
      const changes=old.check?old.items.map((i,n)=>[itemInfo(i.k,i.name).n+' received',String(i.got),String(got[n])]).filter(c=>c[1]!==c[2]):[];
      return keepDelivery({...old,items:old.items.map((i,n)=>({...i,got:got[n]})),check:{at:Date.now(),by,note:text},history:old.check?[...old.history,{at:Date.now(),by,reason,changes}]:old.history});
    },
    /* only before the school has counted. It stays in the list as cancelled. */
    cancelDelivery(id,by){const old=sent.get(id);if(!old||old.check||old.cancel)return false;return keepDelivery({...old,cancel:{at:Date.now(),by}})},
    records:id=>[...(bySchool.get(id)||[])].sort((a,b)=>b.at-a.at),
    /* both return false if the browser could not save */
    add(r){return keep({...r,id:`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`,at:Date.now(),history:[]})},
    correct(id,d,entry){const r=byId.get(id);return keep({...r,d,history:[...r.history,{...entry,at:Date.now()}]})},

    /* what a student still holds: item key -> quantity, leaving out one record */
    holding(school,sid,skip){
      const H=new Map();
      (bySchool.get(school)||[]).forEach(r=>{const f=formOf(r.f);if(f.type==='dist'&&r.id!==skip&&sid in r.d.rows)bits(f,{...r.d,rows:{[sid]:r.d.rows[sid]}}).forEach(([,k,q])=>H.set(k,(H.get(k)||0)+(r.d.mode==='Return'?-q:q)))});
      return H;
    },
    months:ids=>[...new Set(of(ids).map(r=>monthOf(r.at)))].sort().reverse(),
    /* Every word typed must be found together: in the record's heading (school, leader, form, category),
       or in that heading plus ONE line inside it, so "Rohan Kamble" never mixes two students.
       from and to are dates of submission, both included. hits says which line matched. */
    query({ids,cat='',form='',std='',status='',from='',to='',text='',page=0,size=PAGE_SIZE}){
      const words=text.toLowerCase().split(/\s+/).filter(Boolean),hits=new Map();
      const start=from?toDate(from).getTime():-Infinity,end=to?toDate(to,24).getTime():Infinity;
      const all=of(ids).filter(r=>{
        const f=formOf(r.f);
        if(r.at<start||r.at>=end||cat!==''&&f.c!==+cat||form!==''&&f.id!==+form||status&&(status==='fixed')!==r.history.length>0)return false;
        if(std&&!stdsOf(r).includes(std))return false;
        if(!words.length)return true;
        const x=indexOf(r),left=words.filter(w=>!x.head.includes(w));
        if(!left.length)return true;
        const hit=x.lines().find(l=>left.every(w=>l.low.includes(w)));
        if(hit)hits.set(r.id,hit.show);
        return !!hit;
      }).sort((a,b)=>b.at-a.at);
      const pages=Math.max(1,Math.ceil(all.length/size)),p=Math.min(Math.max(0,page),pages-1);
      return {rows:size===Infinity?all:all.slice(p*size,(p+1)*size),total:all.length,pages,page:p,hits};
    },
    /* the export rows of one record that fit the search and the standard. If the search matched
       something that has no row of its own, such as a date, the whole record is kept. */
    rowsOf(r,{text='',std=''}){
      const head=indexOf(r).head,left=text.toLowerCase().split(/\s+/).filter(w=>w&&!head.includes(w));
      const rows=outRows(r).filter(x=>!std||x.std===std),fit=rows.filter(x=>{const s=`${x.type} ${x.name||''} ${x.detail||''}`.toLowerCase();return left.every(w=>s.includes(w))});
      return fit.length?fit:rows;
    },
    /* records per school and category in one month, quietest schools first */
    overview(ids,month){
      return ids.map(id=>{const cats=CATS.map(()=>0);let n=0,last=0;(bySchool.get(id)||[]).forEach(r=>{if(r.at>last)last=r.at;if(monthOf(r.at)===month){cats[formOf(r.f).c]++;n++}});
        return {id,name:schoolById.get(id).name,leader:schoolById.get(id).leader,cats,n,last,used:cats.filter(Boolean).length}}).filter(v=>v.n||!schoolById.get(v.id).closed).sort((a,b)=>a.used-b.used||a.id-b.id);
    },
    /* records and reporting schools for the months up to and including one month */
    trend(ids,end,size=6){
      const [y,m]=end.split('-').map(Number),T=new Map(Array.from({length:size},(_,i)=>[iso(new Date(y,m-size+i,1)).slice(0,7),{n:0,s:new Set()}]));
      of(ids).forEach(r=>{const x=T.get(monthOf(r.at));if(x){x.n++;x.s.add(r.school)}});
      return [...T].map(([month,x])=>({month,n:x.n,schools:x.s.size}));
    },
    /* One row per material or book: sent by Masoom, counted by the school, given to students, returned, left.
       Dates: deliveries by the day sent, records by the day submitted. A number that cannot be known is null:
       notebooks are not sent for a standard, and "left" makes no sense for part of the year. */
    stock(ids,{from='',to='',std=''}={}){
      const start=from?toDate(from).getTime():-Infinity,end=to?toDate(to,24).getTime():Infinity,T=new Map(),mine=new Set(ids);
      const row=(k,name)=>{if(!T.has(k))T.set(k,{k,...itemInfo(k,name),sent:0,got:0,wait:0,short:0,given:0,back:0,students:new Set()});return T.get(k)};
      for(const d of sent.values()){
        if(d.cancel||!mine.has(d.school)||from&&d.date<from||to&&d.date>to)continue;
        for(const i of d.items){const x=itemInfo(i.k,i.name);if(std&&x.std!==std&&x.book)continue;const y=row(i.k,i.name);y.sent+=i.sent;if(d.check){y.got+=i.got;y.short+=i.sent-i.got}else y.wait+=i.sent}
      }
      of(ids).forEach(r=>{
        const f=formOf(r.f);if(f.type!=='dist'||r.at<start||r.at>=end||std&&r.d.std!==std)return;
        bits(f,r.d).forEach(([sid,k,q])=>{const y=row(k,r.d.item);if(r.d.mode==='Return')y.back+=q;else{y.given+=q;y.students.add(sid)}});
      });
      const order=y=>y.book?(y.std?1:2):y.k[0]==='f'?0:3;
      return [...T.values()].map(y=>{const part=std&&!y.book;return {...y,students:y.students.size,...(part?{sent:null,got:null,wait:null,short:null}:{}),left:part||from||to?null:y.got-y.given+y.back}})
        .filter(y=>y.sent||y.given||y.back).sort((a,b)=>order(a)-order(b)||stdOrder(a.std,b.std)||a.k.localeCompare(b.k));
    }
  };
})();
const FORM_BY_ID=new Map(FORMS.map(f=>[f.id,f]));
const formOf=id=>FORM_BY_ID.get(id);
const formName=f=>f.type==='sci'?`Science practicals: ${f.n}`:f.n;

/* ---- materials. Every material has one key, the same in deliveries and in records:
   f:1 a plain material (form 1), b:8-0 a book from the book list, o:school bag anything typed by name ---- */
const low=v=>String(v??'').trim().toLowerCase().replace(/\s+/g,' ');
/* standards: numbers in order, then named ones such as Balwadi; '' (no standard) comes last */
const stds=()=>[...STDS,...Store.stds().map(v=>[v,stdName(v)])];
const stdName=v=>/^\d/.test(v)?`Std ${v}`:String(v);
const stdPlace=v=>v===''?1e6:/^\d+$/.test(v)?Number(v):1e5;
const stdOrder=(a,b)=>stdPlace(a)-stdPlace(b)||String(a).localeCompare(String(b));
const bookName=id=>{const b=Store.book(id);return b?(b.std?`${stdName(b.std)} ${b.n}`:b.n):'Unknown book'};
function itemInfo(k,name=''){
  if(k[0]==='b'){const std=Store.book(k.slice(2))?.std||'';return {n:bookName(k.slice(2)),unit:'books',std,book:true,lib:!std}}
  if(k[0]==='f'){const f=formOf(+k.slice(2));return {n:f.n,unit:f.unit,std:''}}
  return {n:String(name||k.slice(2)).trim(),unit:'items',std:''};
}
/* one [student, item key, quantity] for each thing in a distribution record */
const bits=(f,d)=>Object.entries(d.rows).flatMap(([sid,q])=>f.titled?q.map(b=>[sid,'b:'+b,1]):[[sid,f.named?'o:'+low(d.item):'f:'+f.id,Number(q)]]);
const DSTATE={wait:['Not counted yet','wa'],diff:['Count differs','ba'],ok:['All received','ok'],off:['Cancelled','']};
const dstate=d=>d.cancel?'off':!d.check?'wait':d.items.some(i=>i.got!==i.sent)?'diff':'ok';
