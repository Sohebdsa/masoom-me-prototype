/* The student list of one school. The School Leader adds, edits and pastes names here; the forms use them. */
const GENDERS=[['','Not recorded'],['F','Female'],['M','Male'],['O','Other']];
const sameName=(a,b)=>low(a.name)===low(b.name)&&a.std===b.std;
Object.assign(SCREENS,{
  students(){
    const all=Store.everyone(mySchool()),now=all.filter(s=>!s.left),gone=all.length-now.length,q=S.rq.trim().toLowerCase();
    const list=(S.ss==='left'?all.filter(s=>s.left):now.filter(s=>!S.ss||s.std===S.ss)).filter(s=>!q||s.name.toLowerCase().includes(q));
    const chip=(v,n,c)=>`<button class="chip" id="ss-${v||'all'}" data-a="sstd" data-v="${v}" aria-pressed="${S.ss===v}">${n} <b>${c}</b></button>`;
    return {title:t('Students'),body:`<div class="two"><button class="btn p" id="addst" data-a="student" data-v="">${ico('plus')}${t('Add student')}</button><button class="btn" id="paste" data-a="paste">${ico('copy')}Paste a list</button></div>
      <label class="f">${t('Search')}<input class="in" id="rq" type="search" placeholder="Student name" value="${esc(S.rq)}"></label>
      <div class="chips" role="group" aria-label="Standard">${chip('',t('All'),now.length)}${stds().map(([v,n])=>[v,n,now.filter(s=>s.std===v).length]).filter(x=>x[2]||x[0]===S.ss).map(x=>chip(...x)).join('')}${gone?chip('left','Left',gone):''}</div>`
      +(list.map(s=>`<button class="item" id="s-${s.id}" data-a="student" data-v="${s.id}"><span><b>${esc(s.name)}</b><span class="m">${[`${stdName(s.std)}`,`Roll ${s.roll}`,s.g,s.age&&`age ${s.age}`].filter(Boolean).map(esc).join(' · ')}</span></span>${s.left?'<span class="pill">Left</span>':ico('edit')}</button>`).join('')||`<p class="card">${all.length?'No students match.':'No students yet. Add them one by one, or paste a list from Google Sheets or Excel.'}</p>`)};
  }
});
function studentForm(id){
  const s=Store.everyone(mySchool()).find(x=>x.id===id),used=s&&Store.usedStudent(mySchool(),id);
  return `${dlgHead(s?'Edit student':'Add student')}${ask('tn','Full name',s?.name||'')}<div class="two"><label class="f">Standard<select class="in" id="ts">${opts(stds(),s?.std||(S.ss&&S.ss!=='left'?S.ss:'8'))}</select></label>${ask('tr','Roll no. (optional)',s?.roll||'','type="number" min="1" inputmode="numeric"')}</div><div class="two"><label class="f">Gender<select class="in" id="tg">${opts(GENDERS,s?.g||'')}</select></label>${ask('ta','Age (optional)',s?.age||'','type="number" min="5" max="99" inputmode="numeric"')}</div>${dlgErr}<button class="btn p" data-a="studentsave" data-v="${esc(id)}">${s?'Save changes':t('Add student')}</button>${!s?'':s.left?`<button class="btn" data-a="studentleft" data-v="${s.id}">Back at school</button>`:`<button class="btn bad" data-a="studentleft" data-v="${s.id}">Has left the school</button><p class="m">They no longer appear in new forms. Their past records stay, and they can still return books.</p>`}${s&&!used?`<button class="btn bad" data-a="studentdelete" data-v="${s.id}">${ico('bin')}Delete, added by mistake</button>`:''}`;
}
const pasteForm=()=>`${dlgHead('Paste a list')}<p>In Google Sheets or Excel, copy the columns in this order, then paste below:</p><p><b>Name, Standard, Roll no., Gender, Age</b></p><p class="m">Only the name and standard are needed. One student per line.</p><label class="f">Students<textarea class="in" rows="10" id="pl" placeholder="Aarti Shinde, 8, 1, F, 14"></textarea></label><div class="err" id="derr" role="alert"></div><button class="btn p" data-a="pastesave">Add students</button>`;
/* "Std 8", "8th" and "8" are the same standard; a named one matches in any case */
const readStd=v=>{const n=String(v).trim().replace(/\s+/g,' ').replace(/^(std|standard|class)\b\.?\s*/i,'').replace(/^(\d+)(st|nd|rd|th)$/i,'$1').replace(/^0+(?=\d)/,'');return stds().find(x=>low(x[0])===low(n))?.[0]??n};
/* text -> {list, errors, same: how many are already there}. Nothing is saved while there are errors. */
function readList(text,have){
  const list=[],errors=[];let same=0;
  text.split(/\r?\n/).forEach((line,i)=>{
    if(!line.trim())return;
    const [name='',std='',roll='',g='',age='']=line.split(line.includes('\t')?'\t':',').map(x=>x.trim());
    if(!list.length&&!errors.length&&/^(full |student )?names?$|^name of/i.test(name))return;
    const s={name:name.replace(/\s+/g,' '),std:readStd(std),roll,g:({m:'M',male:'M',boy:'M',f:'F',female:'F',girl:'F',o:'O',other:'O'})[g.toLowerCase()]||'',age},at=`Line ${i+1}`;
    if(!s.name)errors.push(`${at}: the name is missing.`);
    else if(!stds().some(x=>x[0]===s.std))errors.push(`${at}, ${s.name}: the standard must be ${stds().map(x=>x[0]).join(', ').replace(/, ([^,]+)$/,' or $1')}.`);
    else if(roll&&!whole(roll))errors.push(`${at}, ${s.name}: the roll number must be a number.`);
    else if(g&&!s.g)errors.push(`${at}, ${s.name}: write the gender as F, M or O.`);
    else if(age&&!(whole(age)&&age>=5&&age<=99))errors.push(`${at}, ${s.name}: check the age.`);
    else if([...have,...list].some(x=>sameName(x,s)))same++;
    else list.push({...s,roll:Number(roll)||0,age:Number(age)||''});
  });
  return {list,errors,same};
}
const STUDENT_ACTS={
  sstd:v=>{S.ss=v},
  student:v=>show(studentForm(v)),
  paste:()=>show(pasteForm()),
  studentsave:v=>{
    const s={name:val('tn').replace(/\s+/g,' '),std:val('ts'),roll:val('tr'),g:val('tg'),age:val('ta')},school=mySchool();
    if(!s.name)return bad('Enter the name.');
    if(s.roll&&!whole(s.roll))return bad('The roll number must be a whole number.');
    if(s.age&&!(whole(s.age)&&s.age>=5&&s.age<=99))return bad('Check the age.');
    const twin=Store.everyone(school).find(x=>x.id!==v&&sameName(x,s));
    if(twin)return bad(twin.left?'This student is in the Left list. Open them there and choose Back at school.':`${s.name} is already in ${stdName(s.std)}. If this is someone else, add a middle name.`);
    $('#dlg').close();saved(Store.saveStudents(school,[{...s,...(v?{id:v}:{}),age:Number(s.age)||''}]),v?'Changes saved':`${s.name} added`);
  },
  pastesave:()=>{
    const {list,errors,same}=readList($('#pl').value,Store.everyone(mySchool()));
    if(errors.length)return bad(`Nothing was added yet. ${errors.slice(0,5).join(' ')}${errors.length>5?` And ${errors.length-5} more.`:''}`);
    if(!list.length)return bad(same?'All of these students are already in the list.':'Paste at least one student.');
    $('#dlg').close();saved(Store.saveStudents(mySchool(),list),`${plural(list.length,'students')} added${same?`. ${same} already in the list`:''}`);
  },
  studentleft:v=>{const s=Store.everyone(mySchool()).find(x=>x.id===v);if(!s)return;$('#dlg').close();saved(Store.saveStudents(mySchool(),[{id:v,std:s.std,roll:s.roll,left:!s.left}]),s.left?`${s.name} is back`:`${s.name} marked as left`);if(!Store.everyone(mySchool()).some(x=>x.left)&&S.ss==='left')S.ss=''},
  studentdelete:v=>{$('#dlg').close();saved(Store.deleteStudent(mySchool(),v),'Student deleted')}
};
