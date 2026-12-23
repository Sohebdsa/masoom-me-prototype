/* Small helpers with no knowledge of forms or records. */
const $=q=>document.querySelector(q);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copyOf=o=>JSON.parse(JSON.stringify(o));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>iso(new Date());
const toDate=(s,h=0,m=0)=>{const [y,mo,d]=s.split('-').map(Number);return new Date(y,mo-1,d||1,h,m)};
/* formatting a date is slow and the same dates repeat, so each is worked out once */
const DAYS=new Map();
const fmt=s=>{if(!s)return '';if(!DAYS.has(s))DAYS.set(s,toDate(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}));return DAYS.get(s)};
const stamp=ms=>new Date(ms).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const monthOf=ms=>iso(new Date(ms)).slice(0,7);
const monthName=m=>toDate(m).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const plural=(n,w)=>`${Number(n).toLocaleString('en-IN')} ${Number(n)===1?w.replace(/ies$/,'y').replace(/s$/,''):w}`;
const whole=x=>Number.isInteger(Number(x))&&Number(x)>0;
/* line icons */
const ICONS={more:'M5 12h.01M12 12h.01M19 12h.01',dash:'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z',home:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',schools:'M3 21h18M5 21V9l7-5 7 5v12M10 21v-5h4v5M10 11h4',records:'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',deliveries:'M3 6h11v10H3zM14 9h4l3 4v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4',books:'M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a1 1 0 0 0 1 1h14v-3M9 7h6',materials:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',people:'M3 21h18M5 21V9l7-5 7 5v12M10 21v-5h4v5M10 11h4',edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',bin:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5',staff:'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-1a4 4 0 0 0-3-3.8M16 4.2a3.5 3.5 0 0 1 0 6.6',access:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',out:'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',plus:'M12 5v14M5 12h14',back:'M15 18l-6-6 6-6',next:'M9 18l6-6-6-6',copy:'M9 9h11v11H9zM5 15H4V4h11v1',down:'M12 4v11M7 11l5 5 5-5M5 20h14',warn:'M12 4l9 16H3zM12 10v4M12 17v.5',check:'M5 12l5 5 9-10',c0:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',c1:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8',c2:'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M17 11l2 2 3-4',c3:'M3 5h18v11H3zM8 20h8M12 16v4M10 8l4 2.500-4 2.500z',c4:'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',c5:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5'};
const ico=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
/* One damaged record must never blank the whole page. */
const safe=(fn,fallback)=>{try{return fn()}catch(e){console.error(e);return fallback}};
