/* Sign-in for the prototype: choose a sample person. The real app checks a mobile number and one-time code. */
const LOGO='<svg class="logo" viewBox="0 0 52 40" aria-hidden="true"><path d="M2 6c8-4 17-4 24 1 7-5 16-5 24-1v29c-8-4-17-4-24 1-7-5-16-5-24-1z" fill="#2e3192" stroke="#fff" stroke-width="2"/><path d="M26 16l2.200 4.600 5 .6-3.700 3.400 1 5-4.500-2.500-4.500 2.500 1-5-3.700-3.400 5-.6z" fill="#f5b800"/></svg>';
function drawLogin(){
  const people=users().filter(u=>u.role===S.lr),pick=people.find(u=>u.id===S.lp)||people[0];S.lp=pick?.id||'';
  $('#login').innerHTML=`<div class="intro">${LOGO}<h1>Every school's records, in one place</h1><p>School Leaders fill in forms and count deliveries on their phone. The office sees who has reported and who needs a call.</p></div>
  <div class="signin"><h2>Sign in</h2><p class="m">Prototype with sample data. Choose a role to see what that person sees.</p>
  <div class="roles" role="group" aria-label="Role">${Object.entries(ROLES).map(([k,r])=>`<button id="r-${k}" data-a="role" data-v="${k}" aria-pressed="${S.lr===k}"><b>${r.n}</b><span class="m">${r.about}</span></button>`).join('')}</div>
  ${people.length>1?`<label class="f">Person<select class="in" id="lp" data-s="lp">${opts(people.map(u=>[u.id,u.role==='admin'?u.n:`${u.n} (${u.role==='leader'?Store.school(u.s[0]).name:plural(u.s.length,'schools')})`]),pick.id)}</select></label>`:''}
  ${pick?`<button class="btn p big" id="signin" data-a="signin">Continue as ${esc(pick.n)}${ico('next')}</button>`:'<p class="hint">Nobody has this role now. The Office Admin can add someone, or reopen the school.</p>'}
  <button class="btn quiet" id="reset" data-a="askreset">Reset sample data</button>
  <div class="see"><h2>How it works</h2><div class="acts"><a class="btn" href="../../docs/swimlane-v3.html">Swimlane chart</a><a class="btn" href="../../docs/flowchart-v3.html">Flow chart</a></div></div></div>`;
}
