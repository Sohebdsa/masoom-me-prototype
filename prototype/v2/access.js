/* Who can do what. Every button and every school's data passes through allowed().
   The real app must repeat these same checks on the server; a browser check alone protects nothing. */
const PERMS={
  create:'Fill in and submit forms',
  correct:'Correct submitted records, with a reason',
  students:'Add and edit student names',
  verify:'Count deliveries from Masoom',
  view:'View submitted records and correction history',
  dash:'See dashboards and material totals',
  export:'Export records and copy reminders',
  compare:'Compare Programme Managers',
  send:'Record what Masoom sends to schools',
  books:'Keep the lists of books, materials and standards',
  assign:'Assign schools to Programme Managers and Heads',
  manage:'Add, edit and remove staff and schools'
};
const ROLES={
  leader:{n:'School Leader',scope:'Own school only',about:'Fill in forms, count deliveries, keep the student list',can:['create','correct','students','verify','view']},
  pm:{n:'Programme Manager',scope:'Assigned schools',about:'Record deliveries and follow up your schools',can:['view','dash','export','send','books'],pages:['dash','schools','records','deliveries','materials','books']},
  head:{n:'Programme Head',scope:'Assigned schools',about:'Compare teams across your schools',can:['view','dash','export','compare'],pages:['dash','schools','records','deliveries','materials']},
  admin:{n:'Office Admin',scope:'No school records',about:'Manage staff, schools and who sees what',can:['books','assign','manage'],pages:['dash','people','staff','books','access']}
};
/* What each button needs. '' = anyone, signed in or not. A button missing from this list is refused. */
const NEEDS={
  signin:'',signout:'',role:'',home:'',lang:'',reset:'',askreset:'',leave:'',close:'',
  go:'create',cat:'create',older:'create',form:'create',rec:'create',tick:'create',all:'create',exp:'create',att:'create',more:'create',del:'create',submit:'create',title:'create',which:'create',book:'create',correct:'correct',
  student:'students',studentsave:'students',studentleft:'students',studentdelete:'students',paste:'students',pastesave:'students',sstd:'students',
  dlv:'verify',recount:'verify',countsave:'verify',
  sendnew:'send',sendedit:'send',sendback:'send',sendadd:'send',senddrop:'send',sendset:'send',sendsave:'send',sendcancel:'send',sendopen:'dash',sendlist:'dash',
  bookedit:'books',booksave:'books',bookstop:'books',itemsave:'books',matstop:'books',stdnew:'books',stdsave:'books',stddrop:'books',
  open:'view',page:'view',school:'view',status:'dash',team:'compare',export:'export',copy:'export',csv:'export',remind:'export',clear:'view',drop:'view',filters:'view',
  pg:'office',menu:'office',gaps:'assign',
  person:'manage',saveperson:'manage',askperson:'manage',dropperson:'manage',
  editschool:'manage',saveschool:'manage',closeschool:'manage',reopen:'manage',deleteschool:'manage'
};
/* every open school has one School Leader; a closed school's can no longer sign in */
const users=()=>[...Store.schools().filter(s=>!s.closed).map(s=>({id:`sl-${s.id}`,role:'leader',n:s.leader,phone:s.phone||'',s:[s.id]})),...Store.office()];
/* may this person use this permission, and (when given) on this school? */
function allowed(u,perm,school){
  if(perm==='')return true;
  if(!u||!ROLES[u.role]||perm===undefined)return false;
  if(perm==='office')return !!ROLES[u.role].pages;
  return ROLES[u.role].can.includes(perm)&&(school===undefined||u.s.includes(+school));
}
