/* Made-up schools, students and records. The real app deletes this file and gives Store.init() real data. */
function sampleData(count=108){
  const FN='Aarti Rohan Pooja Sahil Neha Akash Sneha Vishal Komal Omkar Priya Ganesh Rutuja Suraj Kavita Aniket Manisha Tushar Shweta Nilesh Swati Mahesh Dipali Yogesh Sakshi Pratik Ashwini Sachin Vaishali Amol Pallavi Kiran Shital Rahul Madhuri Santosh'.split(' ');
  const LN='Shinde Kamble Gaikwad Jadhav More Patil Waghmare Sawant Bhosale Salvi Kadam Lokhande Pawar Mane Chavan Shelar Gholap Dhuri Kale Parab Desai Rane Surve Tambe Naik Mhatre Jagtap Ghadge Kokate Shirke Dalvi Raut Kharat Bhalerao Pednekar Gurav'.split(' ');
  const schools=Array.from({length:count},(_,k)=>k?{id:k,name:`Sample School ${k+1}`,leader:`School Leader ${k+1}`}:{id:0,name:'Demo Night School',leader:'Sunita Pawar'});
  const students=k=>FN.map((n,i)=>({id:`${k}-${i}`,roll:i%12+1,std:String(8+Math.floor(i/12)),name:`${n} ${LN[(i+k*5)%36]}`,g:i%2?'M':'F',age:14+Math.floor(i/12)+i%3}));
  const records=[],set=std=>BOOKS.filter(b=>b.std===std),set10=set('10').map(b=>b.id);
  schools.forEach(({id:k,leader})=>{
    let n=0,x=k*7919+17;
    const rnd=()=>(x=x*16807%2147483647)/2147483647, day=()=>String(1+Math.floor(rnd()*20)).padStart(2,'0');
    const put=(f,date,d)=>{const r={id:`s${k}-${++n}`,school:k,f,by:leader,at:toDate(date,20,15).getTime(),d,history:[]};records.push(r);return r};
    const pick=(std,q,skip)=>Object.fromEntries(Array.from({length:12},(_,i)=>i).filter(i=>i!==skip).map(i=>[`${k}-${(std-8)*12+i}`,q]));
    const give=(f,std,date,qty,skip)=>put(f,date,{mode:'Give out',std,date,qty,item:'',rows:pick(+std,qty,skip)});
    const lesson=date=>put(18,date,{list:[{date,std:'9',subj:'Science',teacher:'Prakash Jadhav',topic:'Reflection of sound',stu:10,ses:1}]});
    const meeting=date=>put(20,date,{kind:'Staff',date,att:[{name:leader,des:'School Leader',ok:true},{name:'Prakash Jadhav',des:'Teacher',ok:true}],agenda:'Reading of last meeting minutes\nExam preparation',minutes:'Extra science sessions agreed before the exam.',acts:[{what:'Share the session timetable',who:'Prakash Jadhav',by:'2026-12-12'}]});
    if(!k){
      const r=give(1,'8','2026-07-03',6,0);r.d.rows['0-4']=5;
      r.history=[{at:toDate('2026-07-04',19,40).getTime(),by:leader,reason:'Counted again; one notebook short',changes:[['Neha More','6 notebooks','5 notebooks']]}];
      give(2,'10','2026-07-10',set10);put(8,'2026-09-14',{ex:{'8-0':{n:12,r:''},'10-0':{n:11,r:''}}});
      put(15,'2026-11-12',{date:'2026-11-12',rows:pick(9,1,3)});give(3,'10','2026-08-05',1);lesson('2026-12-10');meeting('2026-12-05');return;
    }
    give(1,'8',`2026-07-${day()}`,6,k%12);give(2,'10',`2026-07-${day()}`,set10);
    if(rnd()<.8)give(3,'10',`2026-08-${day()}`,1);
    [['07',6],['08',7],['09',8],['11',9],['12',10]].forEach(([m,sci])=>{
      if(m==='12'&&k%9===4)return; /* some schools have sent nothing this month */
      const p=m==='12'?.55:.8, on=()=>`2026-${m}-${day()}`;
      if(rnd()<p)put(sci,on(),{ex:{'8-0':{n:8+Math.floor(rnd()*5),r:''}}});
      if(rnd()<p)lesson(on());
      if(rnd()<p*.7){const date=on();put(rnd()<.5?15:16,date,{date,rows:pick(9,1,k%12)})}
      if(rnd()<p*.6){const date=on();put(19,date,{std:'8',date,rows:{[`${k}-0`]:'Shyamchi Aai',[`${k}-2`]:'Panchatantra'}})}
      if(rnd()<p*.6)meeting(on());
      if(rnd()<p*.4)give(4,'9',on(),1);
    });
  });
  /* what Masoom sent. Built from what each school gave out, so the sample numbers fit together. */
  const deliveries=[];
  const send=(k,date,items,check)=>{const by=`Programme Manager ${'ABCDEF'[Math.floor(k/18)]||'A'}`;deliveries.push({id:`d${k}-${date}`,school:k,date,by,at:toDate(date,11).getTime(),note:'',items,check:check===undefined?null:{at:toDate(date,40).getTime(),by:schools[k].leader,note:check},history:[]})};
  const books=(std,n)=>set(std).map(b=>({k:'b:'+b.id,name:'',sent:n,got:null}));
  const given=schools.map(()=>new Map());
  records.forEach(r=>{const f=FORMS.find(x=>x.id===r.f);if(f.type==='dist')bits(f,r.d).forEach(([,k,q])=>given[r.school].set(k,(given[r.school].get(k)||0)+q))});
  schools.forEach(({id:k})=>{
    const items=[...given[k]].map(([key,q])=>({k:key,name:'',sent:q+(k?k%4:1),got:q+(k?k%4:1)})),short=k%7===3||!k;
    if(short)items.at(-1).got--;
    send(k,'2026-06-24',items,short?'One missing from the box':'');
    if(!k)send(k,'2026-12-18',[...books('8',12),{k:'b:lib-0',name:'',sent:2,got:null}]);
    else if(k%6===2)send(k,'2026-12-15',books('9',12));
  });
  /* who works at the office, and the schools assigned to them */
  const block=(from,to)=>schools.slice(from,to).map(s=>s.id), office=[];
  for(let i=0;i<6;i++)office.push({id:`pm-${i}`,role:'pm',n:`Programme Manager ${'ABCDEF'[i]}`,s:block(i*18,(i+1)*18)});
  office.push({id:'head-0',role:'head',n:'Programme Head A',s:block(0,54)},{id:'head-1',role:'head',n:'Programme Head B',s:block(54,108)},{id:'admin-0',role:'admin',n:'Office Admin',s:[]});
  return {schools,students,records,office,deliveries};
}
