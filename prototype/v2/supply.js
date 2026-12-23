/* What Masoom sends to schools: the Programme Manager records it, the School Leader counts it, and both see the stock. */
const dPill=d=>{const [n,c]=DSTATE[dstate(d)];return `<span class="pill ${c}">${n}</span>`};
const dSum=d=>{const n=d.items.reduce((a,i)=>a+i.sent,0),one=d.items.length===1;return one?`${itemInfo(d.items[0].k,d.items[0].name).n}: ${n}`:`${d.items.length} kinds, ${num(n)} in all`};
const toCount=()=>Store.deliveries([mySchool()]).filter(d=>dstate(d)==='wait');
function deliveryDetail(d){
  const last=d.history;
  return `<div class="card"><h3>${esc(Store.school(d.school).name)}</h3><p class="m">Sent ${fmt(d.date)}, recorded by ${esc(d.by)}${d.note?`<br>Note: ${esc(d.note)}`:''}</p>${dPill(d)}</div>
  <div class="scroll slim"><table><thead><tr><th>Item</th><th class="n">Sent</th><th class="n">Received</th></tr></thead><tbody>${d.items.map(i=>`<tr><td>${esc(itemInfo(i.k,i.name).n)}</td><td class="n">${i.sent}</td><td class="n">${i.got===null?'–':i.got===i.sent?i.got:`<b class="err">${i.got}</b>`}</td></tr>`).join('')}</tbody></table></div>
  ${d.check?`<div class="card"><b>Counted by ${esc(d.check.by)}</b><span class="m">${stamp(d.check.at)}</span>${d.check.note?`<p>${esc(d.check.note)}</p>`:''}</div>`:''}${d.cancel?`<p class="gone">Cancelled by ${esc(d.cancel.by)}, ${stamp(d.cancel.at)}</p>`:''}
  ${last.length?`<div class="card"><h3>Changes</h3>${[...last].reverse().map(h=>`<div class="hist"><b>${esc(h.reason)}</b><p class="m">${esc(h.by)}, ${stamp(h.at)}</p>${h.changes.map(c=>`<p>${esc(c[0])}: <s>${esc(c[1])}</s> → ${esc(c[2])}</p>`).join('')}</div>`).join('')}</div>`:''}`;
}
const dItem=d=>`<button class="item" id="dl-${d.id}" data-a="dlv" data-v="${d.id}"><span><b>${dSum(d)}</b><span class="m">Sent ${fmt(d.date)}</span></span>${dPill(d)}</button>`;

/* ---- School Leader ---- */
Object.assign(SCREENS,{
  stock(){
    const D=Store.deliveries([mySchool()]).filter(d=>!d.cancel),wait=D.filter(d=>!d.check),done=D.filter(d=>d.check),Y=Store.stock([mySchool()]);
    return {title:t('Stock'),body:(wait.length?`<h3>To count (${wait.length})</h3>${wait.map(dItem).join('')}`:'')
      +`<h3>At school now</h3>${Y.filter(y=>y.got||y.given).map(y=>`<div class="card stk"><div><b>${esc(y.n)}</b><span class="m">Received ${y.got}${y.lib?'':`, given ${y.given}`}${y.back?`, returned ${y.back}`:''}</span></div><div class="big ${y.left<0?'err':''}">${y.left}</div>${y.left<0?'<p class="err">More was given than received. Check the count and the forms.</p>':''}</div>`).join('')||'<p class="card">Nothing has been received yet.</p>'}`
      +(done.length?`<h3>Counted</h3>${done.map(dItem).join('')}`:'')};
  },
  dlv(){
    const d=Store.delivery(S.dlv),x=S.d;
    if(!x)return {title:'Delivery',back:'stock',body:deliveryDetail(d)+`<div class="stick"><button class="btn p" id="recount" data-a="recount">Count again</button></div>`};
    return {title:d.check?'Count again':'Count the delivery',back:'stock',body:`<p class="hint">Count what is really there, then write each number. Write 0 if something did not arrive.</p><p class="m">Sent ${fmt(d.date)} by ${esc(d.by)}${d.note?`. Note: ${esc(d.note)}`:''}</p>
      <div class="ticks">${d.items.map((i,n)=>`<div class="st"><label for="i-got.${n}"><span>${esc(itemInfo(i.k,i.name).n)}<span class="m">Masoom sent ${i.sent}</span></span></label><input class="in" type="number" min="0" inputmode="numeric" id="i-got.${n}" data-p="got.${n}" value="${esc(x.got[n])}" aria-label="Number received: ${esc(itemInfo(i.k,i.name).n)}"></div>`).join('')}</div>
      ${inp('note','Note: anything missing or damaged?',x.note)}${d.check?inp('reason','Reason for counting again',x.reason):''}
      <div class="stick"><p class="err" id="err" role="alert">${esc(S.err)}</p><button class="btn p" id="countsave" data-a="countsave">${ico('check')}${t('Confirm count')}</button></div>`};
  }
});

/* ---- office ---- */
const itemPick=()=>{const Y=Store.stock(me().s);return pickIn('bk','Material or book',[['','All'],...Y.map(y=>[y.k,y.n])],S.bk)};
const deliveryList=()=>{const {from,to}=range();return badRange()?[]:Store.deliveries(scope()).filter(d=>(!S.ds||dstate(d)===S.ds)&&(!S.bk||d.items.some(i=>i.k===S.bk))&&(!from||d.date>=from)&&(!to||d.date<=to))};
const stockList=ids=>(badRange()?[]:Store.stock(ids,{...range(),std:S.std})).filter(y=>!S.bk||y.k===S.bk);
const cellOf=v=>`<td class="n">${v===null?'–':num(v)}</td>`;
const leftCell=y=>`<td class="n">${y.left===null?'–':y.left<0?`<span class="pill ba">${ico('warn')}${num(y.left)}</span>`:num(y.left)}</td>`;
const STOCK_HEADS=['#Sent','#Received','#Not counted yet','#Given','#Returned','#Should be at school'];
const stockCells=y=>[y.sent,y.got,y.wait].map(cellOf).join('')+(y.lib?'<td class="n">Library</td><td class="n">Library</td>':[y.given,y.back].map(cellOf).join(''))+leftCell(y);
const itemOpts=v=>{const g=(n,l)=>l.length?`<optgroup label="${esc(n)}">${opts(l,v)}</optgroup>`:'',B=Store.books().filter(b=>!b.off||'b:'+b.id===v),M=Store.materials().filter(m=>!m.off||m.k===v);
  return `<option value="">Choose</option><option value="+">+ Add an item not in this list</option>${g('Materials',[...plainForms().map(f=>['f:'+f.id,f.n]),...M.map(m=>[m.k,m.n])])}${stds().map(([s,n])=>g(n+' books',B.filter(b=>b.std===s).map(b=>['b:'+b.id,bookName(b.id)]))).join('')}${g('Library books',B.filter(b=>!b.std).map(b=>['b:'+b.id,b.n]))}`};
const plainForms=()=>FORMS.filter(f=>f.type==='dist'&&!f.titled&&!f.named);
function sendForm(){
  const x=S.d,old=x.id&&Store.delivery(x.id),lock=!!old?.check;
  return {title:old?'Change delivery':'Record delivery',sub:lock?'The school has already counted this, so only the quantities and note can change.':'What Masoom is sending to one school',cta:btn('sendback','Cancel',{id:'sendback'}),body:`<div class="panel form">
    <div class="filters grid open"><label class="f">School<select class="in" id="i-school" data-p="school" data-r="1" ${lock?'disabled':''}>${opts([['','Choose'],...me().s.filter(i=>!Store.school(i).closed||String(i)===String(x.school)).map(i=>[i,Store.school(i).name])],x.school)}</select></label>${dateIn('date','Date sent',x.date)}${inp('note','Note (optional)',x.note)}</div>
    ${x.school!==''?`<p class="m">${esc(Store.school(+x.school).name)} has ${stds().map(([s,n])=>[Store.students(+x.school).filter(p=>p.std===s).length,n]).filter(y=>y[0]).map(([c,n])=>`${plural(c,'students')} in ${n}`).join(', ')||'no students in its list yet'}.</p>`:''}
    ${lock?'':`<div class="quick"><label class="f">Add all books of<select class="in" id="qs">${opts([...stds().map(([v,n])=>[v,stdBooks(v).length?n:n+' (no books yet)']),['+','+ Add another standard']],S.qs||'8')}</select></label><label class="f">Copies of each<input class="in" id="qn" type="number" min="1" inputmode="numeric" value="${esc(S.qn||'')}"></label>${btn('sendset','Add set',{i:'plus'})}</div>`}
    <h2>Items</h2>${x.items.map((i,n)=>`<div class="sline"><label class="f">Item<select class="in" id="i-items.${n}.k" data-p="items.${n}.k" data-r="1" ${lock?'disabled':''}>${itemOpts(i.k)}</select></label><label class="f qty">Quantity<input class="in" id="i-items.${n}.sent" data-p="items.${n}.sent" type="number" min="${lock?0:1}" inputmode="numeric" value="${esc(i.sent)}"></label>${lock||x.items.length<2?'':`<button class="btn quiet" id="sd-${n}" data-a="senddrop" data-v="${n}" aria-label="Remove item ${n+1}">${ico('bin')}</button>`}</div>`).join('')}
    ${lock?'':btn('sendadd','Add item',{i:'plus'})}${old?inp('reason',lock?'Reason for the change':'Reason for the change (optional)',x.reason):''}
    <p class="err" id="err" role="alert">${esc(S.err)}</p>${btn('sendsave',old?'Save changes':'Save delivery',{cls:'p',i:'check'})}</div>`};
}
Object.assign(OFFICE,{
  deliveries(){
    const may=allowed(me(),'send');if(S.d&&may)return sendForm();
    const all=deliveryList(),pages=Math.max(1,Math.ceil(all.length/PAGE_SIZE)),every=Store.deliveries(me().s);S.page=Math.min(Math.max(0,S.page),pages-1);
    return {sub:active().length?`${all.length} of ${plural(every.length,'deliveries')}`:'What Masoom sent, and what each school counted',cta:btn('csv','Download',{v:'deliveries',i:'down'})+(may&&me().s.length?btn('sendnew','Record delivery',{id:'cta',cls:'p',i:'plus'}):''),
      body:filterBar(pickIn('ds','Status',[['','All'],...Object.entries(DSTATE).map(([k,v])=>[k,v[0]])],S.ds)+periodPick('Sent',[...new Set(every.map(d=>d.date.slice(0,7)))])+teamPick()+schoolPick()+itemPick())
      +table(['Sent','School','What','#Sent','#Received','Status',''],all.slice(S.page*PAGE_SIZE,(S.page+1)*PAGE_SIZE).map(d=>`<tr><td>${fmt(d.date)}</td><td><b>${esc(Store.school(d.school).name)}</b></td><td>${esc(d.items.slice(0,2).map(i=>itemInfo(i.k,i.name).n).join(', '))}${d.items.length>2?` and ${d.items.length-2} more`:''}</td>${cellOf(d.items.reduce((a,i)=>a+i.sent,0))}${cellOf(d.check?d.items.reduce((a,i)=>a+i.got,0):null)}<td>${dPill(d)}</td><td class="n">${btn('sendopen','Open',{v:d.id,id:'so-'+d.id,cls:'quiet'})}</td></tr>`),every.length?'No deliveries match these filters.':'No deliveries recorded yet.')
      +`<div class="row"><span>Page ${S.page+1} of ${pages}</span><div class="acts"><button class="btn" id="prev" data-a="page" data-v="-1" ${S.page?'':'disabled'}>Previous</button><button class="btn" id="next" data-a="page" data-v="1" ${S.page<pages-1?'':'disabled'}>Next</button></div></div>`};
  },
  materials(){
    const ids=scope(),Y=stockList(ids),one=S.bk&&Y[0],by=one?ids.map(id=>({id,y:stockList([id])[0]})).filter(x=>x.y).sort((a,b)=>(a.y.left??0)-(b.y.left??0)):[];
    return {sub:'Sent by Masoom, received, given to students and left at school',cta:btn('csv','Download by school',{v:'materials',cls:'p',i:'down'}),body:filterBar(itemPick()+stdPick()+teamPick()+schoolPick()+periodPick('Period'))
      +table(['Material or book',...STOCK_HEADS],Y.map(y=>`<tr><td><b>${esc(y.n)}</b></td>${stockCells(y)}</tr>`),'Nothing matches these filters.')
      +(one?`<h2>${esc(one.n)}, by school</h2>${table(['School',...STOCK_HEADS],by.map(({id,y})=>`<tr><td><b>${esc(Store.school(id).name)}</b></td>${stockCells(y)}</tr>`),'')}`:'<p class="m">Choose a material or book above to compare schools.</p>')
      +`<p class="m">Should be at school = received − given + returned. A red number means more was given than received. ${S.per||S.std?'With a date or standard filter, numbers that cannot be known show –.':''}</p>`};
  },
  books(){
    const q=S.sq.trim().toLowerCase(),std=S.std,fits=n=>!q||n.toLowerCase().includes(q);
    const list=Store.books().filter(b=>fits(b.n)&&std!=='mat'&&(!std||b.std===(std==='lib'?'':std))).sort((a,b)=>stdOrder(a.std,b.std)),mats=std&&std!=='mat'?[]:Store.materials().filter(m=>fits(m.n));
    const row=(n,kind,off,b)=>`<tr><td><b>${esc(n)}</b></td><td>${kind}</td><td>${off?'<span class="pill">No longer used</span>':'<span class="pill ok">In use</span>'}</td><td class="n">${b}</td></tr>`;
    return {sub:'What can be chosen in deliveries and forms',cta:btn('stdnew','Standards',{id:'stdnew'})+btn('bookedit','Add item',{id:'cta',cls:'p',i:'plus'}),body:`<div class="filters"><label class="f">Search<input class="in" id="sq" type="search" placeholder="Book or material" value="${esc(S.sq)}"></label>${pickIn('std','Show',[['','All'],...stds(),['lib','Library books'],['mat','Other materials']],std)}</div>`
      +table(['Name','For','Status',''],[...list.map(b=>row(b.n,b.std?stdName(b.std):'Library',b.off,btn('bookedit','Edit',{v:b.id,id:'be-'+b.id,cls:'quiet',i:'edit'}))),...mats.map((m,n)=>row(m.n,'Material',m.off,btn('matstop',m.off?'Use again':'Stop using',{v:m.k,id:'ms-'+n,cls:'quiet'})))],std&&!q?'Nothing here yet. Choose Add item.':'Nothing matches.')};
  }
});
function bookForm(id){
  const b=Store.book(id);
  return `${dlgHead('Edit book')}<p class="m">${b.std?stdName(b.std):'Library'}. The new title also shows in past records.</p>${ask('bn','Title',b.n)}${dlgErr}<button class="btn p" data-a="booksave" data-v="${esc(id)}">Save changes</button><button class="btn" data-a="bookstop" data-v="${b.id}">${b.off?'Use again':'Stop using'}</button><p class="m">A book that is no longer used stays in past records.</p>`;
}
/* add books or materials to the lists. to: the delivery line to fill, 'set' from "Add all books of", '' from the list page */
const itemForm=(to,std='8')=>`${dlgHead('Add to the list')}<p class="m">Everyone can choose it from now on.</p>
  <label class="f">Kind<select class="in" id="nk">${opts([['std','Textbook'],['lib','Library book'],['mat','Other material']],std==='lib'||std==='mat'?std:'std')}</select></label>
  <label class="f" id="nsf">Standard<select class="in" id="ns">${opts([...stds(),['+','+ Add another standard']],std)}</select></label>
  <label class="f" id="nnf">New standard<input class="in" id="nn" maxlength="20" placeholder="11, or a name such as Balwadi"></label>
  <label class="f">Name<textarea class="in" rows="3" id="nt" placeholder="One per line to add several"></textarea></label>${dlgErr}<button class="btn p" data-a="itemsave" data-v="${to}">Add</button>`;
/* only the fields that fit the chosen kind and standard are shown */
const fitItemForm=()=>{const book=$('#nk')?.value==='std';if($('#nsf')){$('#nsf').hidden=!book;$('#nnf').hidden=!book||$('#ns').value!=='+'}};
const showItemForm=(to,std)=>{show(itemForm(to,std));fitItemForm();(std==='+'?$('#nn'):$('#nt')).focus()};
const stdForm=()=>`${dlgHead('Standards')}<p>${esc(STDS[0][1])} to ${esc(STDS.at(-1)[1])} are always there.</p>${Store.stds().map(v=>`<div class="line"><b class="grow">${esc(stdName(v))}</b>${Store.usedStd(v)?'<span class="m">In use</span>':`<button class="btn bad" data-a="stddrop" data-v="${esc(v)}">Remove</button>`}</div>`).join('')}${ask('nn','New standard','','maxlength="20" placeholder="11, or a name such as Balwadi"').replace(' maxlength="80"','')}${dlgErr}<button class="btn p" data-a="stdsave">Add standard</button>`;
/* the standard typed in, or '' with a message on screen */
function newStd(){
  const v=readStd(val('nn'));
  if(!v){bad('Enter the standard.');return ''}
  if(!/^[\p{L}\p{M}\d][\p{L}\p{M}\d ]*$/u.test(v)||['left','lib','mat'].includes(low(v))){bad('Use only letters, numbers and spaces.');return ''}
  return v;
}
/* how deliveries stand, for the dashboard */
function supplyPanel(){
  const D=Store.deliveries(me().s),wait=D.filter(d=>dstate(d)==='wait').length,diff=D.filter(d=>dstate(d)==='diff').length;
  const line=(n,what,k)=>`<div class="line"><div class="grow"><b>${plural(n,'deliveries')}</b><span class="m">${what}</span></div><span class="acts">${btn('sendlist','View',{v:k,id:'sl-'+k,cls:'quiet'})}</span></div>`;
  return `<section class="panel"><h2>Deliveries from Masoom</h2>${wait?line(wait,'Not counted by the school yet','wait'):''}${diff?line(diff,'School counted a different number','diff'):''}${wait||diff?'':'<p class="empty">Every delivery has been counted and matches.</p>'}</section>`;
}
const blankItem=()=>({k:'',name:'',sent:''});
/* the delivery typed in, ready to save, or an error message */
function readDelivery(x){
  const items=x.items.filter(i=>i.k||i.sent!==''),old=x.id&&Store.delivery(x.id);
  if(x.school==='')return 'Choose the school.';
  if(late(x.date))return 'Enter a date that is not in the future.';
  if(!items.length)return 'Add at least one item.';
  const out=items.map(i=>({k:i.k==='o'?'o:'+low(i.name):i.k,name:i.k==='o'?i.name.trim():i.k[0]==='o'?itemInfo(i.k,Store.materials().find(m=>m.k===i.k)?.n).n:'',sent:Number(i.sent)}));
  if(items.some(i=>!i.k||i.k==='o'&&!i.name.trim()))return 'Choose an item on every line.';
  if(items.some((i,n)=>i.sent===''||!(whole(i.sent)||old?.check&&out[n].sent===0)))return 'Every quantity must be a whole number above 0.';
  const twice=out.find((i,n)=>out.findIndex(j=>j.k===i.k)!==n);
  if(twice)return `${itemInfo(twice.k,twice.name).n} is listed twice. Put the total on one line.`;
  if(old?.check&&!x.reason.trim())return 'Enter a reason for the change.';
  return out;
}
const SUPPLY_ACTS={
  dlv:v=>{const d=Store.delivery(v);if(!d||!allowed(me(),'verify',d.school))return;Object.assign(S,{dlv:v,scr:'dlv',err:'',d:d.check||d.cancel?null:{got:d.items.map(()=>''),note:'',reason:''}})},
  recount:()=>{const d=Store.delivery(S.dlv);S.err='';S.d={got:d.items.map(i=>i.got),note:d.check.note,reason:''}},
  countsave:()=>{
    const d=Store.delivery(S.dlv),x=S.d;if(!allowed(me(),'verify',d?.school)||!x)return;
    const got=x.got.map(v=>String(v).trim()===''?NaN:Number(v)),differs=got.some((n,i)=>n!==d.items[i].sent);
    S.err=got.some(n=>!Number.isInteger(n)||n<0)?'Write a number for every item. Use 0 if it did not arrive.':differs&&!x.note.trim()?'The count differs from what was sent. Write what is missing, extra or damaged.':d.check&&!x.reason.trim()?'Enter a reason for counting again.':'';
    if(S.err)return;
    saved(Store.countDelivery(d.id,got,x.note.trim(),Store.school(d.school).leader,x.reason.trim()),differs?'Count sent. Your Programme Manager will see the difference.':'Count sent to the office');
    Object.assign(S,{d:null,scr:'stock'});
  },
  sendlist:v=>{ACT.pg('deliveries');S.ds=v},
  sendopen:v=>{const d=Store.delivery(v);if(!allowed(me(),'view',d?.school))return;const may=allowed(me(),'send',d.school)&&!d.cancel;show(`${dlgHead('Delivery')}${deliveryDetail(d)}${may?`<button class="btn p" data-a="sendedit" data-v="${d.id}">${ico('edit')}Change delivery</button>${d.check?'':`<button class="btn bad" data-a="sendcancel" data-v="${d.id}">Cancel this delivery</button><p class="m">Use this if it was never sent. It stays in the list as cancelled.</p>`}`:''}`)},
  sendnew:()=>{S.err='';S.d={id:'',school:S.os||'',date:today(),note:'',reason:'',items:[blankItem()]};scrollTo(0,0)},
  sendedit:v=>{const d=Store.delivery(v);if(!allowed(me(),'send',d?.school)||d.cancel)return;$('#dlg').close();S.err='';S.d={id:d.id,school:d.school,date:d.date,note:d.note,reason:'',items:d.items.map(({k,name,sent})=>({k,name:name||(k[0]==='o'?k.slice(2):''),sent}))};scrollTo(0,0)},
  sendback:()=>{S.d=null;S.err=''},
  sendadd:()=>{S.d.items.push(blankItem())}, senddrop:v=>{S.d.items.splice(+v,1)},
  sendset:()=>{
    const std=val('qs'),n=val('qn');S.qs=std;S.qn=n;S.err='';if(!stdBooks(std).length){showItemForm('set',std);return}
    if(!whole(n)){S.err='Enter how many copies of each book.';return}S.err='';
    const have=new Set(S.d.items.map(i=>i.k)),more=stdBooks(std).filter(b=>!have.has('b:'+b));
    S.d.items=[...S.d.items.filter(i=>i.k||i.sent!==''),...more.map(b=>({k:'b:'+b,name:'',sent:n}))];if(!S.d.items.length)S.d.items=[blankItem()];S.qn='';
    if(!more.length)toast('These books are already in the list.');
  },
  sendsave:()=>{
    const x=S.d;if(!x)return;const got=readDelivery(x);S.err=typeof got==='string'?got:'';if(S.err)return;
    const old=x.id&&Store.delivery(x.id);if(!allowed(me(),'send',x.school)||old&&!allowed(me(),'send',old.school))return;
    /* the school may have counted it while this form was open */
    if(old&&old.check&&!x.reason.trim()){S.err='The school has just counted this. Enter a reason for the change.';return}
    if(!old&&S.sure!==JSON.stringify(got)&&Store.deliveries([+x.school]).some(d=>!d.cancel&&d.date===x.date&&d.items.some(i=>got.some(j=>j.k===i.k)))){S.sure=JSON.stringify(got);S.err=`A delivery of some of these items to this school on ${fmt(x.date)} is already recorded. If this is another one, choose Save delivery again.`;return}
    S.sure='';const ok=Store.saveDelivery({id:x.id,school:+x.school,date:x.date,note:x.note.trim(),items:got},me().n,x.reason.trim());
    saved(ok,old?'Changes saved':`Saved. ${Store.school(+x.school).leader} will see it to count.`);S.d=null;
  },
  sendcancel:v=>{const d=Store.delivery(v);if(!allowed(me(),'send',d?.school))return;$('#dlg').close();saved(Store.cancelDelivery(v,me().n),'Delivery cancelled')},
  bookedit:v=>v?show(bookForm(v)):showItemForm('',S.pg==='books'&&S.std||'8'),
  booksave:v=>{
    const n=val('bn').replace(/\s+/g,' '),old=Store.book(v);if(!old)return;if(!n)return bad('Enter the title.');
    if(Store.books().some(b=>b.id!==v&&b.std===old.std&&low(b.n)===low(n)))return bad('This book is already in the list.');
    $('#dlg').close();saved(Store.saveBook({id:v,std:old.std,n,off:old.off},me().n),'Changes saved');
  },
  itemsave:to=>{
    const kind=val('nk'),names=[...new Map(val('nt').split(/\r?\n/).map(n=>n.trim().replace(/\s+/g,' ')).filter(Boolean).reverse().map(n=>[low(n),n])).values()].reverse();
    let std=kind==='std'?val('ns'):'';if(std==='+'){std=newStd();if(!std)return}
    if(!names.length)return bad('Enter the name.');
    if(names.some(n=>n.length>80))return bad('Keep each name under 80 letters.');
    if(kind==='mat'&&names.some(n=>low(n)==='textbooks'))return bad('Add textbooks one title at a time: choose Textbook above.');
    const isOn=n=>kind==='mat'?plainForms().some(f=>low(f.n)===low(n))||Store.materials().some(m=>m.k==='o:'+low(n)&&!m.off):Store.books().some(b=>b.std===std&&low(b.n)===low(n)&&!b.off);
    const fresh=names.filter(n=>!isOn(n));if(to===''&&!fresh.length)return bad(names.length>1?'These are already in the list.':'This is already in the list.');
    let ok=true;if(std&&!stds().some(x=>x[0]===std))ok=Store.addStd(std,me().n);
    const keys=names.map(n=>{
      if(kind==='mat'){const f=plainForms().find(f=>low(f.n)===low(n));if(f)return 'f:'+f.id;if(!isOn(n))ok=Store.saveMaterial(n,false,me().n)&&ok;return 'o:'+low(n)}
      const find=()=>Store.books().find(b=>b.std===std&&low(b.n)===low(n)),b=find();
      if(!b||b.off)ok=Store.saveBook(b?{...b,off:false}:{std,n},me().n)&&ok;return 'b:'+find().id;
    });
    /* put them in the delivery being written: the line that asked first, then empty lines, then new ones */
    if(to!==''&&S.d?.items){
      const I=S.d.items,sent=to==='set'&&whole(S.qn)?S.qn:'';let at=to==='set'?-1:Number(to);
      keys.filter(k=>!I.some(i=>i.k===k)).forEach(k=>{if(!I[at])at=I.findIndex(i=>!i.k&&i.sent==='');if(at<0)at=I.push(blankItem())-1;I[at]={k,name:'',sent:I[at].sent||sent};at=-1});
      if(to==='set')S.qs=std||S.qs;
    }
    $('#dlg').close();saved(ok,!fresh.length?'Already in the list, so it was chosen':fresh.length>1?`${fresh.length} items added`:`${fresh[0]} added`);
  },
  matstop:k=>{const m=Store.materials().find(x=>x.k===k);if(m)saved(Store.saveMaterial(m.n,!m.off,me().n),m.off?`${m.n} is in use again`:`${m.n} is no longer used`)},
  stdnew:()=>show(stdForm()),
  stdsave:()=>{const v=newStd();if(!v)return;if(stds().some(x=>low(x[0])===low(v)))return bad(`${stdName(v)} is already in the list.`);const ok=Store.addStd(v,me().n);show(stdForm());saved(ok,`${stdName(v)} added`)},
  stddrop:v=>{const ok=Store.removeStd(v,me().n);show(stdForm());toast(ok?`${stdName(v)} removed`:'This standard is in use, so it cannot be removed.')},
  bookstop:v=>{const b=Store.book(v);$('#dlg').close();saved(Store.saveBook({...b,off:!b.off},me().n),b.off?`${b.n} is in use again`:`${b.n} is no longer used`)},
  /* textbooks in the School Leader's form */
  title:v=>{const d=S.d,on=chosen(d),has=on.includes(v);d.books=has?on.filter(b=>b!==v):[...on,v];for(const id in d.rows)d.rows[id]=has?d.rows[id].filter(b=>b!==v):inOrder([...new Set([...d.rows[id],v])])},
  which:v=>{S.who=S.who===v?'':v},
  book:v=>{const [id,b]=v.split('|'),r=S.d.rows;if(!r[id])return;r[id]=r[id].includes(b)?r[id].filter(x=>x!==b):inOrder([...r[id],b])}
};
