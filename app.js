'use strict';
/* Cocktail spinner. No libraries. Access is enforced by the rules in the database;
   the address and publishable key below are meant to be public. */
const SB='https://uwaktpipsjadlbeoomje.supabase.co',SBKEY='sb_publishable_IFsPRxd52g2LQ6R2mxgDdg_S_j_UhYD';
const $=s=>document.querySelector(s),app=$('#app'),over=$('#over');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const id=()=>crypto.randomUUID(),clone=o=>JSON.parse(JSON.stringify(o));
const TH={Dusk:['#3b5bdb','#7c3aed','#74c0fc','#b197fc'],Ocean:['#2563eb','#38bdf8','#1e40af','#93c5fd'],Orchid:['#6d28d9','#c084fc','#4338ca','#e9d5ff'],
Meadow:['#2f6b3a','#8cc152','#f2d649','#b7d88b'],Citrus:['#f6c324','#a7c623','#f79a1e','#fbe682'],Harvest:['#6b7b2a','#d9a21b','#a65f1e','#f0d58c'],
Sunset:['#d7263d','#f46b25','#f0528c','#ffb088'],Berry:['#a4133c','#e8447a','#ff8fab','#c9184a'],Coral:['#f25c54','#f79d65','#f7b2bd','#d94f70']};
const shade=(th,i,n)=>(TH[th]||TH.Dusk)[i===n-1&&n>4&&i%4===0?2:i%4];
const GROUPS={'Blue and purple':['Dusk','Ocean','Orchid'],'Green, yellow and warm':['Meadow','Citrus','Harvest'],'Red, orange and pink':['Sunset','Berry','Coral']};
const swatch=n=>`<span style="display:block;width:72px;height:12px;flex:none;border-radius:6px;background:linear-gradient(90deg,${TH[n]})"></span>`;
const ink=h=>{const n=parseInt(h.slice(1),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>140?'#171717':'#fff'};
let S={items:{},trees:[],last:decodeURIComponent((document.cookie.match(/(?:^|; )last_tree=([^;]+)/)||[])[1]||'')};
let hist=[],V={n:'login'},pop=null,sel=null,draft=null,me=null,version='',busy=false,writing=0,touching=false;
const I=k=>S.items[k],tree=()=>S.trees.find(t=>t.id===S.last)||S.trees[0];
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;
const ph=$('#phone').getBoundingClientRect(),k=ph.width/$('#phone').offsetWidth,by=over.querySelector('.sheet .pri')||over.querySelector('.sheet .sec')||app.querySelector('.act')||app.querySelector('.dock');
t.style.bottom=Math.min(ph.height/k-140,Math.max(24,by?(ph.bottom-by.getBoundingClientRect().top)/k+12:0))+'px';clearTimeout(t.x);t.x=setTimeout(()=>t.hidden=true,3000)}
const remember=k=>{S.last=k;document.cookie=`last_tree=${encodeURIComponent(k||'')};max-age=31536000;path=${location.pathname};samesite=lax${location.protocol==='https:'?';secure':''}`};
const mk=o=>({t:'s',name:'',body:'',img:'',crop:[50,50,1],theme:'Dusk',sectors:[],...o});
const COLS='id,t,name,body,img,crop,theme,sectors,updated_at',TCOLS='id,root,off,position,updated_at';
/* server */
let session=null,refreshing=null;try{session=JSON.parse(localStorage.getItem('session'))}catch(e){}
function keep(s){session=s&&s.access_token?{access_token:s.access_token,refresh_token:s.refresh_token,until:Date.now()+(s.expires_in-60)*1000}:null;try{session?localStorage.setItem('session',JSON.stringify(session)):localStorage.removeItem('session')}catch(e){}}
async function token(kind,body){const r=await fetch(`${SB}/auth/v1/token?grant_type=${kind}`,{method:'POST',headers:{apikey:SBKEY,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok){const e=new Error('Sign-in failed');e.status=r.status;throw e}keep(await r.json())}
async function fresh(){if(!session)throw Object.assign(new Error('Signed out'),{status:401});if(Date.now()<session.until)return;
refreshing||=token('refresh_token',{refresh_token:session.refresh_token}).catch(e=>{if(e.status>=400&&e.status<500){keep(null);show('login')}throw e}).finally(()=>refreshing=null);await refreshing}
async function api(path,{method='GET',body,headers={},raw}={}){await fresh();
const r=await fetch(SB+path,{method,headers:{apikey:SBKEY,Authorization:'Bearer '+session.access_token,...(body&&!raw?{'Content-Type':'application/json'}:{}),...headers},body:raw?body:body&&JSON.stringify(body)});
if(!r.ok)throw Object.assign(new Error((await r.text()).slice(0,200)),{status:r.status});return r}
const json=async(...a)=>{const t=await(await api(...a)).text();return t?JSON.parse(t):null};
/* Google sends people straight back here, so its page names this site. If that ever fails, the next try goes through Supabase. */
const GID='984053598189-pe57439tk2f4clk0jjm8a7839li7d902.apps.googleusercontent.com';let viaSB=false;
async function signIn(){const b=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),here=new URL('.',location.href).href;
const v=b(crypto.getRandomValues(new Uint8Array(48)));localStorage.setItem('verifier',v);
const d=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
location.href=viaSB?`${SB}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(here)}&code_challenge=${b(d)}&code_challenge_method=s256`
:'https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:GID,redirect_uri:here,response_type:'id_token',scope:'openid email profile',nonce:[...d].map(x=>x.toString(16).padStart(2,'0')).join(''),prompt:'select_account'})}
function signOut(){if(session)fetch(SB+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:SBKEY,Authorization:'Bearer '+session.access_token}}).catch(()=>{});keep(null);me=null;hist=[];S.items={};S.trees=[];version='';photos.forEach(u=>URL.revokeObjectURL(u));photos.clear();show('login')}
const tidy=x=>{x.theme=TH[x.theme]?x.theme:'Dusk';x.sectors=x.sectors.map((s,i)=>({...s,w:Math.max(1,Math.min(9,Math.round(+s.w)||1)),c:/^#[0-9a-f]{6}$/i.test(s.c)?s.c:shade(x.theme,i,x.sectors.length)}));return x};
const steady=t=>{t.off=Object.fromEntries(Object.entries(t.off||{}).map(([k,o])=>[k,[+o?.[0]||0,+o?.[1]||0]]));return t};
/* a right PIN signs this device in as a guest until the PIN is changed */
let trying=false;async function enterPin(p){if(trying)return;trying=true;$('#pin').disabled=true;let e='Can’t connect. Try again.';
try{const r=await fetch(SB+'/functions/v1/pin',{method:'POST',headers:{apikey:SBKEY,'Content-Type':'application/json'},body:JSON.stringify({pin:p})}),d=await r.json();if(r.ok){keep(d);trying=false;return start()}e={wrong:'That PIN isn’t right.',wait:'Too many wrong tries. Try again later.',off:'No PIN has been set yet.'}[d.error]||e}catch(x){}
trying=false;const i=$('#pin');if(i){i.disabled=false;i.value='';i.focus();$('.or').textContent=e}}
async function pull(){const[v,items,trees]=await Promise.all([json('/rest/v1/rpc/library_version',{method:'POST',body:{}}),json(`/rest/v1/items?select=${COLS}&order=name&limit=5000`),json(`/rest/v1/trees?select=${TCOLS}&order=position,updated_at`)]);
version=v;S.items=Object.fromEntries(items.map(x=>[x.id,tidy(x)]));items.forEach(x=>x.sectors=x.sectors.filter(s=>S.items[s.to]));S.trees=trees.filter(t=>S.items[t.root]).map(steady)}
/* pick up other people's changes while nothing is being edited */
async function sync(){if(!me||document.hidden||writing||busy||spinning||touching||pop||sel!==null||!['board','spin','card'].includes(V.n))return;
try{const v=await json('/rest/v1/rpc/library_version',{method:'POST',body:{}});if(v===null)return start();if(v===version||writing||pop||sel!==null||spinning||touching)return;const at=V;await pull();if(V!==at||pop||sel!==null||spinning||touching)return;
if((V.stack||[]).concat(V.id||[]).some(k=>!I(k)))return go({n:'board'});if(V.n==='spin')V.res=null;render()}catch(e){}}
const strip=o=>{const{updated_at,...r}=o;return JSON.stringify(r)};
const index=l=>Object.fromEntries(l.map(t=>[t.id,t]));
const UP={method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'}};
async function put(table,rows){if(!rows.length)return[];return json(`/rest/v1/${table}?on_conflict=id&select=${table==='items'?COLS:TCOLS}`,{...UP,body:rows.map(({updated_at,...r})=>r)})}
/* apply a change on screen, send only what changed, and put it back if it could not be saved */
let queue=Promise.resolve();
function mutate(f){const before=clone({items:S.items,trees:S.trees,last:S.last});f();
const ob=index(before.trees),I2=Object.values(S.items).filter(x=>!before.items[x.id]||strip(x)!==strip(before.items[x.id])).map(clone),T2=S.trees.filter(x=>!ob[x.id]||strip(x)!==strip(ob[x.id])).map(clone);
const step={items:I2.map(x=>({id:x.id,old:before.items[x.id]||null})),trees:T2.map(x=>({id:x.id,old:ob[x.id]||null}))};
if(!I2.length&&!T2.length)return Promise.resolve(true);
hist.push(step);if(hist.length>15)hist.shift();writing++;
return queue=queue.then(async()=>{const a=await put('items',I2),b=await put('trees',T2);
a.forEach(r=>{if(S.items[r.id])S.items[r.id].updated_at=r.updated_at;step.items.find(x=>x.id===r.id).now=r.updated_at});b.forEach(r=>{const t=S.trees.find(t=>t.id===r.id);if(t)t.updated_at=r.updated_at;step.trees.find(x=>x.id===r.id).now=r.updated_at});
if(a.length)learn();return true}).catch(async e=>{hist=hist.filter(h=>h!==step);S.items=before.items;S.trees=before.trees;remember(before.last);
toast(e.status===401||e.status===403?'You no longer have access. Sign in again.':'Not saved. Check your connection and try again.');if(['board','spin'].includes(V.n)){sel=null;pop=null;render()}return false}).finally(()=>writing--)}
/* undo only ever reverses this person's own last change, and never over someone else's newer one */
async function undo(){if(busy||!hist.length)return;busy=true;const h=hist.at(-1);try{await queue;
const now=async(t,l)=>l.length?index(await json(`/rest/v1/${t}?select=id,updated_at&id=in.(${l.map(x=>x.id)})`)):{};
const[a,b]=await Promise.all([now('items',h.items),now('trees',h.trees)]);
if(h.items.some(x=>a[x.id]?.updated_at!==x.now)||h.trees.some(x=>b[x.id]?.updated_at!==x.now)){hist.pop();await pull();toast('Someone has changed this since, so it can’t be undone.')}
else{await put('items',h.items.filter(x=>x.old).map(x=>x.old));await put('trees',h.trees.filter(x=>x.old).map(x=>x.old));
for(const x of h.trees)if(!x.old)await api(`/rest/v1/trees?id=eq.${x.id}`,{method:'DELETE'});
for(const x of h.items)if(!x.old)await api('/rest/v1/rpc/delete_item',{method:'POST',body:{target:x.id}});
hist.pop();await pull();
/* our own undo gives rows a new time; let the step before it still be undone */
for(const g of hist){for(const x of g.items){const y=h.items.find(z=>z.id===x.id);if(y&&y.old&&x.now===y.old.updated_at)x.now=I(x.id)?.updated_at}for(const x of g.trees){const y=h.trees.find(z=>z.id===x.id);if(y&&y.old&&x.now===y.old.updated_at)x.now=S.trees.find(t=>t.id===x.id)?.updated_at}}
toast('Undone.')}}catch(e){toast('Could not undo. Check your connection.')}finally{busy=false;go({n:'board'})}}
/* photos are private, so they are fetched with the person's sign-in */
const photos=new Map();
async function photo(p){if(!photos.has(p))photos.set(p,URL.createObjectURL(await(await api('/storage/v1/object/authenticated/photos/'+p)).blob()));return photos.get(p)}
const upload=(p,blob)=>api('/storage/v1/object/photos/'+p,{method:'POST',raw:true,body:blob,headers:{'Content-Type':'image/jpeg','x-upsert':'true'}});
/* meaning-based search: refresh missing search data quietly after edits */
let learning=false;async function learn(){if(learning)return;learning=true;try{for(let n=0;n<80;n++){const r=await json('/functions/v1/search',{method:'POST',body:{embed:true}});if(!r.done)break}}catch(e){}learning=false}
let qTimer,similar={q:'',ids:[]};
function ask(q){clearTimeout(qTimer);q=q.trim();if(q.length<3){similar={q:'',ids:[]};return}qTimer=setTimeout(async()=>{try{const r=await json('/functions/v1/search',{method:'POST',body:{q}});similar={q,ids:r.filter(x=>x.score>.77).map(x=>x.id)};if(pop?.k==='folder'&&(pop.q||'').trim()===q)$('#list').innerHTML=matches(pop.q)}catch(e){}},350)}
/* recipes are shared between people, so only plain formatting is ever shown */
const OK=new Set(['B','STRONG','I','EM','H3','UL','OL','LI','P','DIV','BR']);
function clean(h){const walk=n=>[...n.childNodes].map(c=>c.nodeType===3?esc(c.data):c.nodeType!==1||/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName)?'':!OK.has(c.tagName)?walk(c):c.tagName==='BR'?'<br>':`<${c.tagName.toLowerCase()}>${walk(c)}</${c.tagName.toLowerCase()}>`).join('');return walk(new DOMParser().parseFromString(h||'','text/html').body)}
/* start */
async function start(){const u=new URLSearchParams(location.search+'&'+location.hash.slice(1));
if(u.has('id_token')||u.has('code')||u.has('error')){history.replaceState(null,'',location.pathname);let v;try{v=localStorage.getItem('verifier');localStorage.removeItem('verifier')}catch(e){}
if(u.has('error'))toast('Google sign-in did not finish. '+(u.get('error_description')||''));
else if(v)try{await(u.has('id_token')?token('id_token',{provider:'google',id_token:u.get('id_token'),nonce:v}):token('pkce',{auth_code:u.get('code'),code_verifier:v}))}catch(e){viaSB=u.has('id_token');toast('Google sign-in did not finish. Try again.')}}
if(!session)return show('login');show('loading');
try{me=await json('/rest/v1/rpc/my_access',{method:'POST',body:{}});if(!me){const u=JSON.parse(decodeURIComponent(escape(atob(session.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))));
if(u.app_metadata?.providers?.includes('google'))return show('denied',u.email);keep(null);show('login');return toast('The PIN has changed. Enter the new one.')}
await pull();V={n:'board'};pop={k:'trees'};render();learn()}
catch(e){if(e.status===401){keep(null);show('login')}else show('offline')}}
const show=(n,x)=>{V={n:'gate',g:n,x};pop=null;sel=null;render()};
function gate(){const g=V.g,t={login:['Cocktail spinner',btn('signIn','Continue with Google','pri')+`<div class="or" role="status">or</div><input type="text" id="pin" class="pin" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Enter PIN" aria-label="4-digit PIN">`],loading:['Loading…',''],denied:['Use the PIN instead',`<p>${esc(V.x)} can’t sign in with Google here. Ask for the 4-digit PIN.</p>`+btn('signOut','Enter PIN','pri')],offline:['Can’t connect','<p>Check your connection and try again.</p>'+btn('retry','Try again','pri')]}[g];
return`<div class="login"><img src="icon.svg?v=6" alt=""><h1>${t[0]}</h1>${t[1]}</div>`}
function inTree(){const seen=new Set(),walk=k=>{if(seen.has(k)||!I(k))return;seen.add(k);(I(k).sectors||[]).forEach(s=>walk(s.to))};const t=tree();if(t)walk(t.root);return seen}
const title=s=>s.n||I(s.to).name;
const reaches=(a,b,seen=new Set())=>a===b||!seen.has(a)&&!!seen.add(a)&&(I(a)?.sectors||[]).some(s=>reaches(s.to,b,seen));
const ic=p=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={glass:ic('<path d="M4 5h16l-8 8zM12 13v7M8 20h8M7 8h10"/>'),wheel:ic('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9"/><circle cx="12" cy="12" r="2.500" fill="currentColor"/>'),tree:ic('<path d="M12 8v4M6 16v-4h12v4"/><circle cx="12" cy="5" r="3"/><circle cx="6" cy="19" r="3"/><circle cx="18" cy="19" r="3"/>'),undo:ic('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>'),play:ic('<path d="M8 5l11 7-11 7z" fill="currentColor"/>'),pen:ic('<path d="M4 20l1-5L16 4l4 4L9 19z"/>'),snip:ic('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 8L20 17M8.5 16L20 7"/>'),bin:ic('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')};
const btn=(a,l,c='',x='')=>`<button type="button" class="${c}" data-a="${a}" ${x}>${l}</button>`;
function go(v){V=v;pop=v.pop||null;delete v.pop;sel=null;render();app.scrollTop=0;if(pop?.y)over.querySelector('.sheet').scrollTop=pop.y}
/* board */
let pos={};
function layout(){pos={};const t=tree();if(!t)return{w:0,h:0};let x=0,depth=0;
let count=0;const drawn=new Set([t.root]);
const place=(k,path,d,ch,leaf)=>{depth=Math.max(depth,d);const from=x,list=count++>800||leaf||ch.split('>').slice(0,-1).includes(k)?[]:(I(k).sectors||[]).map((s,i)=>{const end=!(I(s.to).sectors||[]).length||drawn.has(s.to);drawn.add(s.to);return{to:s.to,i,end}});
const ends=list.filter(s=>s.end),pile=ends.length>6,rows=ends.length>9?5:3,kids=[];
for(const s of list)if(!(pile&&s.end))kids.push(place(s.to,[...path,s.i],d+1,ch+'>'+s.to,s.end));
if(pile){const x0=x;ends.forEach((s,n)=>{const c=ch+'>'+s.to,o=t.off?.[c]||[0,0],p=[...path,s.i];pos[p.join('.')]={k:s.to,path:p,ch:c,pile:true,x:x0+(n/rows|0)*110+66+o[0],y:20+(d+1)*130+n%rows*62+o[1]}});x=x0+Math.ceil(ends.length/rows)*110+10}
const cx=pile?(from+x)/2:kids.length?(kids[0]+kids.at(-1))/2:(x+=96)-48,o=t.off?.[ch]||[0,0];pos[path.join('.')]={k,path,ch,x:cx+o[0],y:20+d*130+o[1]};return cx};
place(t.root,[],0,t.root);wrap();return{w:x,h:depth*130+90}}
/* when the first spinner opens many others, stack them in rows of three so the tree stays readable */
function wrap(){const all=Object.values(pos).filter(p=>p.path.length),t=tree(),base=p=>{const o=t.off?.[p.ch]||[0,0];return[p.x-o[0],p.y-o[1]]},groups=new Map();
for(const p of all){const g=p.path[0],k=pos[g].pile?-1:g;groups.has(k)||groups.set(k,[]);groups.get(k).push(p)}
if([...groups.values()].filter(g=>g.length>1).length<5)return;
const cells=[...groups].sort((a,b)=>a[0]-b[0]).map(([k,g])=>{const b=g.map(base),l=Math.min(...b.map(q=>q[0]))-66;return{g,l,w:Math.max(...b.map(q=>q[0]))+48-l,h:Math.max(...b.map(q=>q[1]))+48-150}});
const cw=[0,1,2].map(c=>Math.max(0,...cells.filter((_,i)=>i%3===c).map(q=>q.w))),rh=[];cells.forEach((q,i)=>rh[i/3|0]=Math.max(rh[i/3|0]||0,q.h));
let y=0;const top=rh.map(h=>{const v=y;y+=h+64;return v}),left=[24,64+cw[0],104+cw[0]+cw[1]];
cells.forEach((q,i)=>{const c=i%3,r=i/3|0,dx=left[c]+(cw[c]-q.w)/2-q.l;for(const p of q.g){p.x+=dx;p.y+=top[r];if(r&&p.path.length===1)p.via=left[c]-14}});
const o=t.off?.[t.root]||[0,0];pos[''].x=(left[2]+cw[2])/2+o[0]}
/* a line through the given corners, with rounded turns */
function bend(pts){const to=(b,a,r)=>{const d=Math.hypot(a[0]-b[0],a[1]-b[1])||1;return[b[0]+(a[0]-b[0])*r/d,b[1]+(a[1]-b[1])*r/d]},len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let d='M'+pts[0];for(let i=1;i<pts.length-1;i++){const[a,b,c]=pts.slice(i-1,i+2),r=Math.min(12,len(a,b)/2,len(b,c)/2);d+=`L${to(b,a,r)}Q${b} ${to(b,c,r)}`}return d+'L'+pts.at(-1)}
/* side entry for stacked nodes: down, along the bus, down the trunk, into the node */
function trunk(q,p){const y0=q.y+48,bus=y0+41,tx=p.x-54,ty=p.y+24,d=tx<q.x?-1:1,r=Math.min(10,Math.abs(tx-q.x)/2);if(ty<bus+20)return elbow(q.x,y0,p.x,p.y);
return`M${q.x} ${y0}`+(r<1?'':`V${bus-r}Q${q.x} ${bus} ${q.x+r*d} ${bus}H${tx-r*d}Q${tx} ${bus} ${tx} ${bus+r}`)+`V${ty-10}Q${tx} ${ty} ${tx+10} ${ty}H${p.x-42}`}
function elbow(x1,y1,x2,y2){const m=y1+(y2-y1)/2,d=x2<x1?-1:1,r=Math.min(12,Math.abs(x2-x1)/2,Math.abs(y2-y1)/2),v=y2<y1?-1:1;
return`M${x1} ${y1}V${m-r*v}Q${x1} ${m} ${x1+r*d} ${m}H${x2-r*d}Q${x2} ${m} ${x2} ${m+r*v}V${y2}`}
function edgePaths(){return Object.values(pos).filter(p=>p.path.length).map(p=>{const q=pos[p.path.slice(0,-1).join('.')];return`<path d="${p.via!=null?bend([[q.x,q.y+48],[q.x,q.y+89],[p.via,q.y+89],[p.via,p.y-24],[p.x,p.y-24],[p.x,p.y]]):p.pile?trunk(q,p):elbow(q.x,q.y+48,p.x,p.y)}"/>`}).join('')}
function board(){const t=tree(),L=layout(),all=Object.values(pos),X=all.map(p=>p.x),Y=all.map(p=>p.y);
V.bx=all.length?Math.min(...X)-48:0;V.by=all.length?Math.min(...Y)-20:0;V.w=all.length?Math.max(...X)+48-V.bx:0;V.h=all.length?Math.max(...Y)+70-V.by:0;
let nodes='';for(const[key,p]of Object.entries(pos)){const it=I(p.k);const nm=p.path.length?title(I(pos[p.path.slice(0,-1).join('.')].k).sectors[p.path.at(-1)]):it.name;nodes+=`<button class="node ${it.t==='c'?'c':''} ${sel===key?'sel':''} ${nm.length>16?'long':''}" style="left:${p.x-42}px;top:${p.y}px" data-node="${key}"><span>${esc(nm)}</span></button>`}
let acts='';if(sel!==null&&pos[sel]){const p=pos[sel],b=[[IC.pen,'editSel','Edit']];if(I(p.k).sectors.length)b.unshift([IC.play,'playSel','Spin from here']);if(sel)b.push([IC.snip,'cutAsk','Cut link']);
acts=`<div class="tools" data-half="${b.length*28}" style="left:${p.x}px;top:${p.y+56}px">`+b.map(([c,a,l],n)=>btn(a,c,'round',`aria-label="${l}" style="left:${n*56-b.length*28+4}px;top:0"`)).join('')+'</div>'}
return`<div class="top"><span>${t?esc(I(t.root).name):'No tree yet'}</span>${t?btn('spin','Spin ›'):''}</div><h1>Linkages</h1>
<div class="board"><div class="grid" style="width:${L.w}px;height:${L.h}px"><svg width="${L.w}" height="${L.h}" fill="none" stroke="#8a8a8a" stroke-width="2" style="position:absolute;left:0;top:0"><g id="edges">${edgePaths()}</g><path id="draw" stroke="#171717" stroke-width="3" stroke-dasharray="7 5"/></svg>${nodes}${acts}</div></div>
<div style="color:var(--mut)">${t?'Tap a node to spin from it, edit or cut. Drag from a spinner to add a link. Hold a node to drag it around. Pinch to zoom.':'Open My trees to start a new one.'}</div>
<div class="dock">${btn('folder',IC.glass,'','data-v="c" aria-label="Cocktails"')}${btn('folder',IC.wheel,'','data-v="s" aria-label="Spinners"')}${btn('trees',IC.tree,'','aria-label="My trees"')}${btn('undo',IC.undo,'',`aria-label="Undo" ${hist.length?'':'disabled'}`)}</div>`}
let opened=0;
function newLink(path){opened=Date.now();const p=pos[path];if(!p||I(p.k).t!=='s')return;pop={k:'menu',parent:p.k};sel=path;render()}
function place(){const bd=$('.board'),g=$('.grid'),{z,x,y}=V;g.style.transform=`translate(${x}px,${y}px) scale(${z})`;
bd.style.backgroundSize=`${20*z}px ${20*z}px`;bd.style.backgroundPosition=`${x}px ${y}px`;const t=$('.tools');if(t){const c=x+parseFloat(t.style.left)*z,h=+t.dataset.half+4,w=bd.clientWidth,go=c<0||c>w?0:Math.max(h,Math.min(w-h,c))-c,up=y+parseFloat(t.style.top)*z+52>bd.clientHeight?-56*z-56:0;t.style.transform=`translate(${go/z}px,${up/z}px) scale(${1/z})`}}
function fit(){const bd=$('.board'),w=bd.clientWidth,h=bd.clientHeight;V.z=Math.min(1.2,(w-24)/(V.w||1),(h-40)/(V.h||1));V.x=(w-V.w*V.z)/2-V.bx*V.z;V.y=20-V.by*V.z}
const K=()=>$('#phone').getBoundingClientRect().width/$('#phone').offsetWidth;
function zoom(f,cx,cy){const r=$('.board').getBoundingClientRect(),k=K(),px=(cx-r.left)/k,py=(cy-r.top)/k,z=Math.max(.2,Math.min(3,V.z*f));V.x=px-(px-V.x)*z/V.z;V.y=py-(py-V.y)*z/V.z;V.z=z;place()}
function wireBoard(){const bd=$('.board'),g=$('.grid');if(V.z===undefined)fit();place();
const pts=new Map();let node=null,from,moved=false,multi=false,gs=1,timer,lift=null;
const nodeEl=k=>g.querySelector(`[data-node="${k}"]`);
const drop=()=>{clearTimeout(timer);if(lift){nodeEl(lift.key).classList.remove('lift');g.classList.remove('jiggle');lift=null}};
bd.oncontextmenu=e=>e.preventDefault();
const at=e=>{const r=g.getBoundingClientRect();const k=V.z*K();return[(e.clientX-r.left)/k,(e.clientY-r.top)/k]};
const clear=()=>$('#draw').removeAttribute('d');
const two=()=>{const[a,b]=[...pts.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
bd.onpointerdown=e=>{if(e.target.closest('[data-a]')||e.button>0)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});bd.setPointerCapture(e.pointerId);
clearTimeout(timer);if(pts.size===1){node=e.target.closest('[data-node]')?.dataset.node??null;from={x:e.clientX,y:e.clientY};moved=multi=false;
if(node!==null)timer=setTimeout(()=>{if(moved||multi||!pts.size)return;const n=pos[node];lift={key:node,x:n.x,y:n.y,dx:0,dy:0};sel=null;g.querySelector('.tools')?.remove();nodeEl(node).classList.add('lift');g.classList.add('jiggle')},400)}else{multi=true;clear();drop()}};
bd.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;const old={x:p.x,y:p.y},was=pts.size===2?two():null;p.x=e.clientX;p.y=e.clientY;
if(was){const n=two(),k=K();V.x+=(n.x-was.x)/k;V.y+=(n.y-was.y)/k;zoom(was.d?n.d/was.d:1,n.x,n.y);return}
if(pts.size>1)return;
if(lift){const k=V.z*K(),n=pos[lift.key];lift.dx=(p.x-from.x)/k;lift.dy=(p.y-from.y)/k;n.x=lift.x+lift.dx;n.y=lift.y+lift.dy;const el=nodeEl(lift.key);el.style.left=n.x-42+'px';el.style.top=n.y+'px';$('#edges').innerHTML=edgePaths();return}if(Math.hypot(p.x-from.x,p.y-from.y)>8)moved=true;if(!moved)return;clearTimeout(timer);
if(node!==null&&I(pos[node].k).t==='s'&&!multi){const n=pos[node];$('#draw').setAttribute('d',elbow(n.x,n.y+48,...at(e)))}else{const k=K();V.x+=(p.x-old.x)/k;V.y+=(p.y-old.y)/k;place()}};
bd.onpointercancel=e=>{pts.delete(e.pointerId);clear();if(lift){drop();render()}clearTimeout(timer)};
bd.onpointerup=e=>{if(!pts.delete(e.pointerId))return;clearTimeout(timer);if(pts.size||multi)return;
if(lift){const{key,dx,dy}=lift,ch=pos[key].ch;lift=null;if(dx||dy)mutate(()=>{const t=tree(),o=(t.off||={})[ch]||[0,0];t.off[ch]=[o[0]+dx,o[1]+dy]});render();return}
if(node!==null){if(!moved){sel=node;render()}else if(I(pos[node].k).t==='s'){const h=document.elementFromPoint(e.clientX,e.clientY);clear();if(bd.contains(h)&&!h.closest('[data-node]'))newLink(node)}}
else if(!moved){if(sel!==null&&I(pos[sel].k).t==='s')newLink(sel);else if(sel!==null){sel=null;render()}}};
bd.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey)zoom(Math.exp(-Math.max(-50,Math.min(50,e.deltaY))*.01),e.clientX,e.clientY);else{V.x-=e.deltaX;V.y-=e.deltaY;place()}},{passive:false});
bd.addEventListener('gesturestart',e=>{e.preventDefault();gs=1});
bd.addEventListener('gesturechange',e=>{e.preventDefault();if(!pts.size)zoom(e.scale/gs,e.clientX,e.clientY);gs=e.scale});
g.querySelectorAll('[data-node]').forEach(n=>n.onclick=e=>{if(e.detail===0){sel=n.dataset.node;render()}})}
const sizePhone=()=>$('#phone').style.setProperty('--k',Math.min(1,(innerHeight-24)/866,(innerWidth-24)/412));
sizePhone();addEventListener('resize',()=>{sizePhone();if(V.n==='board'){delete V.z;render()}});
/* editors */
function editSpinner(k,extra={}){const it=k&&I(k);draft={id:k||null,name:it?it.name:'',theme:it?.theme||'Dusk',rows:it?it.sectors.map(s=>({to:s.to,n:s.n,name:title(s),w:s.w,c:s.c})):[],...extra};
if(extra.create)while(draft.rows.length<4)addRow();go({n:'editor',back:V})}
function addRow(){draft.rows.push({to:null,name:'',w:1,c:shade(draft.theme,draft.rows.length,draft.rows.length+1)})}
function editor(){const d=draft;return`<div class="top">${btn('back','Cancel')}<span></span>${d.create?'':btn('saveSpin','Save')}</div><h1>${d.create?'New tree':d.id?'Edit spinner':'New spinner'}</h1>
<label>Spinner name<input type="text" id="nm" value="${esc(d.name)}" placeholder="Type"></label>
${d.create?`<div class="row"><span class="grow">Number of sectors</span>${btn('less','−','','aria-label="Fewer sectors"')}<b>${d.rows.length}</b>${btn('more','+','','aria-label="More sectors"')}</div>`:''}
${btn('themes',`<span class="row">${swatch(d.theme)}<span class="grow" style="text-align:left">Theme: ${d.theme}</span><span aria-hidden="true">${d.themes?'▴':'▾'}</span></span>`,'',`aria-expanded="${!!d.themes}" style="padding:0 12px;flex:none"`)}
${d.themes?Object.entries(GROUPS).map(([g,l])=>`<div style="color:var(--mut)">${g}</div>${l.map(n=>btn('theme',`<span class="row">${swatch(n)}<span>${n}</span></span>`,'',`data-v="${n}" aria-pressed="${d.theme===n}" style="padding:0 12px;text-align:left;flex:none;${d.theme===n?'border:2px solid var(--ink)':''}"`)).join('')}`).join(''):''}
<div class="top"><span>${d.create?'Title':'Destination'}</span><span>Color and weight</span></div>
${d.rows.map((r,i)=>`<div class="row">${btn('color','','',`aria-label="Color of sector ${i+1}" data-v="${i}" style="background:${r.c}"`)}<input type="text" class="grow" data-row="${i}" value="${esc(r.name)}" placeholder="${d.create?'Sector '+(i+1):r.to?'Name':r.t==='c'?'New card':'New spinner'}" aria-label="${d.create?'Title':'Destination'} ${i+1}">${btn('wd','−','',`data-v="${i}" aria-label="Less weight"`)}<b>${r.w}</b>${btn('wu','+','',`data-v="${i}" aria-label="More weight"`)}${d.create?'':btn('rm','×','',`data-v="${i}" aria-label="Remove sector"`)}</div>`).join('')}
${d.create?'':`<div class="row">${btn('addDest','Card','sec grow','data-v="c" aria-label="Add card destination"')}${btn('addDest','Sector','sec grow','data-v="s" aria-label="Add sector"')}</div>`}<div class="act">${d.create?btn('saveSpin','Next','pri'):btn('saveSpin','View linkages','pri','data-v="board"')}</div>`}
async function saveSpin(toBoard){if(busy)return;const d=draft,name=d.name.trim(),rows=d.rows.filter(r=>r.name.trim());if(!name)return toast('Give the spinner a name.');if(d.create&&!rows.length)return toast('Add at least one sector title.');
const key=d.id||id();let made='';busy=true;const ok=await mutate(()=>{const sectors=rows.map(r=>{let to=r.to;if(!to||!I(to)){to=id();S.items[to]=mk({id:to,t:r.t==='c'?'c':'s',name:r.name.trim()})}else if(!r.n)I(to).name=r.name.trim();return{to,w:r.w,c:r.c,...(r.n&&r.to===to?{n:r.name.trim()}:{})}});
S.items[key]=mk({...I(key),id:key,name,sectors,theme:d.theme});if(d.parent&&I(d.parent))attach(d.parent,key);if(d.create){made=id();S.trees.push({id:made,root:key,off:{},position:S.trees.length})}});busy=false;if(!ok)return;if(made)remember(made);
const back=V.back;if(d.create||d.parent||toBoard)go({n:'board'});else{if(back.n==='spin'){back.res=null;back.rot=0}go(back)}}
function attach(parent,child){const s=I(parent).sectors;s.push({to:child,w:1,c:shade(I(parent).theme,s.length,s.length+1)})}
function editCard(k,parent){const it=k&&I(k);draft={id:k||null,name:it?it.name:'',body:it?it.body:'',img:it?it.img:'',crop:[...(it?.crop||[50,50,1])],blob:null,url:'',parent};go({n:'cardEdit',back:V})}
/* crop = [left-right %, up-down %, zoom] */
const cropCss=c=>{const[x,y,z]=[0,1,2].map(i=>+c?.[i]||(i>1?1:0));return`object-position:${x}% ${y}%;transform-origin:${x}% ${y}%;transform:scale(${z})`};
const banner=(c,src,alt)=>`<div class="banner"><img ${src} alt="${alt}" style="${cropCss(c)}" draggable="false"></div>`;
function wireCrop(){const f=app.querySelector('.banner'),d=draft,zm=$('#zm');if(!f)return;const im=f.firstChild,at=new Map(),lim=(v,a,b)=>Math.round(Math.max(a,Math.min(b,v))*100)/100;f.classList.add('move');
const draw=()=>{im.style.cssText=cropCss(d.crop);zm.value=d.crop[2]},gap=()=>{const[a,b]=[...at.values()];return b?Math.hypot(a.x-b.x,a.y-b.y):0};
f.onpointerdown=e=>{f.setPointerCapture(e.pointerId);at.set(e.pointerId,{x:e.clientX,y:e.clientY})};
f.onpointermove=e=>{const p=at.get(e.pointerId);if(!p||!im.naturalWidth)return;const was=gap(),dx=e.clientX-p.x,dy=e.clientY-p.y,b=f.getBoundingClientRect();p.x=e.clientX;p.y=e.clientY;
if(at.size>1)d.crop[2]=lim(d.crop[2]*gap()/(was||1),1,4);
else{const k=Math.max(b.width/im.naturalWidth,b.height/im.naturalHeight)*d.crop[2],w=im.naturalWidth*k-b.width,h=im.naturalHeight*k-b.height;if(w>1)d.crop[0]=lim(d.crop[0]-dx/w*100,0,100);if(h>1)d.crop[1]=lim(d.crop[1]-dy/h*100,0,100)}draw()};
f.onpointerup=f.onpointercancel=e=>at.delete(e.pointerId);zm.oninput=()=>{d.crop[2]=+zm.value;draw()}}
function cardEdit(){const d=draft;return`<div class="top">${btn('back','Cancel')}${btn('saveCard','Save')}</div><h1>${d.id?'Edit card':'New card'}</h1><input type="text" id="nm" value="${esc(d.name)}" placeholder="Cocktail name" aria-label="Cocktail name">
${d.url||d.img?banner(d.crop,d.url?`src="${d.url}"`:`data-photo="${esc(d.img)}"`,'Banner')+`<div class="hint">Drag the photo to choose what shows.</div><label class="zoom">Zoom<input type="range" id="zm" min="1" max="4" step="0.01" value="${+d.crop[2]||1}"></label>`:''}<label class="pick">Set banner photo<input type="file" id="pic" accept="image/*"></label>
<div class="row">${[['bold','<b>B</b>'],['italic','<i>I</i>'],['formatBlock','Heading'],['insertUnorderedList','• List']].map(([c,l])=>btn('fmt',l,'grow',`data-v="${c}"`)).join('')}</div>
<div class="rich" id="body" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Recipe">${clean(d.body)}</div>`}
function card(){const c=I(V.id);return`${spinTop('back',btn('editThis',IC.pen,'','aria-label="Edit card"'))}<h1>${esc(c.name)}</h1>${c.img?banner(c.crop,`data-photo="${esc(c.img)}"`,esc(c.name)):''}<div class="rich">${clean(c.body)||'No recipe yet.'}</div><div class="act">${btn('restart','Start over','pri')}</div>`}
/* spinning */
function arcs(k){const s=I(k).sectors,tot=s.reduce((a,r)=>a+r.w,0);let a=0;return s.map(r=>{const from=a;a+=r.w/tot*360;return{...r,from,to2:a,mid:(from+a)/2}})}
function label(text,deg){const words=text.split(/\s+/);let best={fs:0};
for(let n=1;n<=Math.min(3,words.length);n++){let cap=Math.max(Math.ceil(text.length/n),...words.map(w=>w.length)),lines;do{lines=[''];for(const w of words)lines.at(-1)&&(lines.at(-1)+' '+w).length>cap?lines.push(w):lines[lines.length-1]=(lines.at(-1)+' '+w).trim();cap++}while(lines.length>n);
const len=Math.max(...lines.map(l=>[...l].reduce((a,c)=>a+(c>'\u2fff'?1.3:.58),0))),h=lines.length*1.08,T=deg>=150?9:2*Math.tan(deg*Math.PI/360),fs=Math.min(19,114/len,150*T/(h+len*T));
if(fs>best.fs+.4)best={fs,lines,r:Math.min(151-len*fs/2,Math.max(93,len*fs/2+h*fs/T))}}return best}
function slice(a,hi){const P=d=>[160+156*Math.sin(d*Math.PI/180),160-156*Math.cos(d*Math.PI/180)];const L=label(title(a),a.to2-a.from);
const shape=a.to2-a.from>359.9?`<circle cx="160" cy="160" r="156"`:`<path d="M160 160L${P(a.from)}A156 156 0 ${a.to2-a.from>180?1:0} 1 ${P(a.to2)}Z"`;
return`${shape} fill="${a.c}" ${hi?'stroke="#fff" stroke-width="5"':''}/><text transform="rotate(${a.mid-90} 160 160)" text-anchor="middle" font-size="${L.fs.toFixed(1)}" font-weight="700" fill="${ink(a.c)}">${L.lines.map((l,i)=>`<tspan x="${(160+L.r).toFixed(1)}" y="${(160+L.fs*.35+(i-(L.lines.length-1)/2)*L.fs*1.08).toFixed(1)}">${esc(l)}</tspan>`).join('')}</text>`}
const spinTop=(a,x='')=>`<div class="top">${a==='ret'&&V.stack.length<2?'<span></span>':btn(a,ic('<path d="M19 12H5M11 6l-6 6 6 6"/>'),'','aria-label="Back"')}<div>${x}${btn('toBoard',IC.tree,'','aria-label="Linkages"')}</div></div>`;
function spin(){const k=V.stack.at(-1),it=I(k),A=arcs(k),r=V.res;
const head=`${spinTop('ret')}<h1>${esc(it.name)}</h1>`;
if(!A.length)return head+`<p>Nothing here yet.</p><div class="act">${btn('editThis','Add sectors','pri')}${btn('addCard','Add a card','sec')}${btn('restart','Start over')}</div>`;
let acts=btn('doSpin','Spin','pri');if(r!==null){const x=I(A[r].to);acts=btn('open',(x.t==='c'?'See “':'Spin “')+esc(x.name)+'”','pri')+btn('doSpin','Spin again','sec')}
return head+`<div class="ptr"></div><div class="wheel"><svg id="wh" viewBox="0 0 320 320" role="img" aria-label="Wheel: ${esc(A.map(title).join(', '))}" style="transform:rotate(${V.rot}deg)">${A.map(a=>slice(a)).join('')}</svg>
${r===null?'':`<svg viewBox="0 0 320 320" style="transform:rotate(${V.rot}deg);z-index:6;pointer-events:none"><g data-a="open" style="pointer-events:auto;cursor:pointer">${slice(A[r],true)}</g></svg>`}</div>${r===null?'':'<div class="veil"></div>'}<div class="act ${r===null?'':'up'}">${acts}</div>`}
let spinning=false;
function doSpin(){if(spinning)return;V.res=null;render();const v=V,A=arcs(V.stack.at(-1));let n=Math.random()*360,i=A.findIndex(a=>n<a.to2);
const a=A[i],land=a.from+(a.to2-a.from)*(.2+Math.random()*.6),rot=V.rot+1800+((360-land-V.rot)%360+360)%360;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,w=$('#wh');spinning=true;app.style.pointerEvents='none';w.getBoundingClientRect();
if(!calm)w.style.transition='transform 3s cubic-bezier(.15,.7,.1,1)';w.style.transform=`rotate(${rot}deg)`;
setTimeout(()=>{spinning=false;app.style.pointerEvents='';v.rot=rot;v.res=i;if(V===v)render()},calm?50:3050)}
/* popovers */
const row=x=>{const t=inTree();return`<div class="li"><${x.t==='c'?`button type="button" data-a="view" data-v="${x.id}"`:'div'} class="grow name"><b>${esc(x.name)}</b><small>${x.t==='c'?'Card':'Spinner'}${t.has(x.id)?' · in this tree':''}</small></${x.t==='c'?'button':'div'}>${x.t==='c'||t.has(x.id)?btn('fEdit',IC.pen,'',`data-v="${x.id}" aria-label="Edit ${esc(x.name)}"`):''}${btn('delAsk',IC.bin,'',`data-v="${x.id}" aria-label="Delete ${esc(x.name)}" style="color:var(--bad)"`)}</div>`};
const byName=()=>Object.values(S.items).sort((a,b)=>a.name.localeCompare(b.name));
function matches(q){const w=q.toLowerCase().split(/\s+/).filter(Boolean),hit=byName().filter(x=>x.t===pop.t).filter(x=>{const h=(x.name+' '+(x.body||'').replace(/<[^>]+>/g,' ')).toLowerCase();return w.every(s=>h.includes(s))});
const more=similar.q&&similar.q===q.trim()?similar.ids.map(I).filter(x=>x&&x.t===pop.t&&!hit.includes(x)):[];
return hit.map(row).join('')+(more.length?`<div style="color:var(--mut);padding-top:12px">Similar</div>${more.map(row).join('')}`:'')||'<p>No matches.</p>'}
const modal=(h,t,ok,a)=>`<div class="veil" style="z-index:6"></div><div class="sheet modal" role="dialog"><h3>${h}</h3><div>${t}</div>${btn(a,ok,'pri')}${btn('cancel','Cancel','sec')}</div>`;
function popup(){const p=pop;if(!p)return'';const sheet=h=>`<div class="veil" data-a="close"></div><div class="sheet" role="dialog">${h}</div>`;
if(p.k==='trees')return sheet('<h3>My trees</h3>'+S.trees.map(t=>btn('pick',esc(I(t.root).name),'',`data-v="${t.id}" style="${t.id===S.last?'border:2px solid var(--pri)':''}"`)).join('')+btn('newTree','+ New tree','sec')+`<div class="links">${me==='owner'?btn('guest','Guest PIN'):''}${btn('signOut','Sign out')}</div>`);
if(p.k==='guest')return sheet(`<h3>Guest PIN</h3><div>${p.on?'A PIN is set. Anyone who has it can sign in and edit drinks and spinners.':'No PIN is set, so only you can sign in. Anyone you give it to can edit drinks and spinners.'}</div><label>${p.on?'New PIN':'4-digit PIN'}<input type="text" id="npin" class="pin" inputmode="numeric" maxlength="4" autocomplete="off"></label>${p.on?'<div class="hint">Changing it signs out everyone who used the old one.</div>':''}${btn('savePin','Save PIN','pri')}${p.on?btn('offAsk','Turn off PIN'):''}${btn('close','Cancel','sec')}`)+(p.off?modal('Turn off the PIN?','Everyone who used it will be signed out.','Turn off','offPin'):'');
if(p.k==='folder'||p.k==='del'){let h=sheet(`<h3>${p.t==='c'?'Cocktails':'Spinners'}</h3><input type="search" id="q" placeholder="Search by name or vibe" aria-label="Search" value="${esc(p.q||'')}"><div id="list">${matches(p.q||'')}</div>`);
if(p.k==='del'){const x=I(p.id),isRoot=S.trees.some(t=>t.root===p.id);h+=modal(`Delete ${esc(x.name)}?`,`This removes the ${x.t==='c'?'card':'spinner'} for everyone, from every tree${isRoot?', including the tree that starts with it':''}. This can’t be undone.`,'Delete','del')}return h}
if(p.k==='cut'){const x=I(pos[sel].k);return modal('Cut this link?',`The ${esc(x.name)} ${x.t==='c'?'card':'spinner'} stays saved. You can find it any time under ${x.t==='c'?'the glass':'the spinner'} button.`,'Cut link','cut')}
const opts=t=>byName().filter(x=>x.t===t&&!(t==='s'&&reaches(x.id,p.parent))).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('');
return sheet(`<h3>Add under ${esc(I(p.parent).name)}</h3>${btn('mSpin','New spinner')}<select data-link aria-label="Existing spinner"><option value="">Existing spinner…</option>${opts('s')}</select>${btn('mCard','New cocktail card')}<select data-link aria-label="Existing cocktail"><option value="">Existing cocktail…</option>${opts('c')}</select>${btn('close','Cancel','sec')}`)}
function colorSheet(i){const r=draft.rows[i];pop=null;over.innerHTML=`<div class="veil"></div><div class="sheet" role="dialog"><h3>Sector color</h3><canvas id="cw" width="240" height="240" style="align-self:center;touch-action:none;max-width:100%" aria-label="Color wheel"></canvas><label>Brightness<input type="range" id="br" min="30" max="100" value="95" style="width:100%"></label><div id="sw" style="height:44px;border-radius:12px;background:${r.c}"></div>${btn('colorDone','Use this color','pri')}</div>`;
const c=$('#cw'),x=c.getContext('2d');let h=250,s=.7;
const hex=(h,s,v)=>'#'+[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round(255*v*(1-s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')}).join('');
for(let a=0;a<360;a++){x.beginPath();x.moveTo(120,120);x.arc(120,120,118,(a-.7)*Math.PI/180,(a+.7)*Math.PI/180);x.fillStyle=`hsl(${a},100%,50%)`;x.fill()}
const g=x.createRadialGradient(120,120,0,120,120,118);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.beginPath();x.arc(120,120,118,0,7);x.fill();
const set=()=>{r.c=hex(h,s,$('#br').value/100);$('#sw').style.background=r.c};
const pick=e=>{const b=c.getBoundingClientRect(),dx=(e.clientX-b.left)/b.width-.5,dy=(e.clientY-b.top)/b.height-.5;h=(Math.atan2(dy,dx)*180/Math.PI+360)%360;s=Math.min(1,Math.hypot(dx,dy)*2);set()};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pick(e)};c.onpointermove=e=>{if(e.buttons)pick(e)};$('#br').oninput=set}
function render(){app.classList.toggle('onboard',V.n==='board');app.innerHTML={board,editor,cardEdit,card,spin,gate}[V.n]();over.innerHTML=popup();if(V.n==='board')wireBoard();if(V.n==='cardEdit')wireCrop();app.querySelectorAll('[data-photo]').forEach(i=>photo(i.dataset.photo).then(u=>i.src=u).catch(()=>i.remove()))}
const acts={
spin:()=>spinFrom(tree().root),playSel:()=>spinFrom(pos[sel].k),toBoard:()=>go({n:'board'}),ret:()=>go(V.stack.length>1?{n:'spin',stack:V.stack.slice(0,-1),res:null,rot:0}:{n:'board'}),doSpin,
open:()=>{const k=V.stack.at(-1),to=I(k).sectors[V.res].to;if(I(to).t==='c')go({n:'card',id:to,back:{...V,res:null,rot:0}});else go({n:'spin',stack:[...V.stack,to],res:null,rot:0})},
restart:acts0,editThis:()=>V.n==='card'?editCard(V.id):editSpinner(V.stack.at(-1)),addCard:()=>editCard(null,V.stack.at(-1)),
back:()=>{const b=V.back||{n:'board'};go(b)},
editSel:()=>{const k=pos[sel].k;I(k).t==='c'?editCard(k):editSpinner(k)},
cutAsk:()=>{pop={k:'cut'};render()},cut:()=>{const p=pos[sel],parent=pos[p.path.slice(0,-1).join('.')].k;mutate(()=>I(parent).sectors.splice(p.path.at(-1),1));go({n:'board'})},
view:v=>go({n:'card',id:v,back:{n:'board'}}),folder:v=>{pop={k:'folder',t:v};render()},trees:()=>{pop={k:'trees'};render()},close:()=>{if(Date.now()-opened<350)return;pop=null;sel=null;render()},cancel:()=>{pop=pop.k==='del'?{k:'folder',t:pop.t,q:pop.q}:pop.k==='guest'?{k:'guest',on:pop.on}:null;render()},
undo,
pick:v=>{remember(v);go({n:'board'})},newTree:()=>editSpinner(null,{create:true}),
fEdit:v=>{V={...V,pop:{...pop,y:over.querySelector('.sheet').scrollTop}};I(v).t==='c'?editCard(v):editSpinner(v)},delAsk:v=>{pop={k:'del',id:v,t:pop.t,q:pop.q};render()},
del:async()=>{if(busy)return;busy=true;const k=pop.id,q=pop.q,ty=pop.t,img=I(k)?.img;try{await queue;await api('/rest/v1/rpc/delete_item',{method:'POST',body:{target:k}});if(img)api('/storage/v1/object/photos/'+img,{method:'DELETE'}).catch(()=>{});hist=[];await pull();if(!S.trees.some(t=>t.id===S.last))remember(S.trees[0]?.id);sel=null;toast('Deleted.')}catch(e){toast('Could not delete. Check your connection.')}busy=false;pop={k:'folder',t:ty,q};render()},
mSpin:()=>editSpinner(null,{parent:pop.parent}),mCard:()=>editCard(null,pop.parent),
themes:()=>{draft.themes=!draft.themes;render()},theme:v=>{draft.theme=v;draft.themes=false;draft.rows.forEach((r,i)=>r.c=shade(v,i,draft.rows.length));render()},
more:()=>{addRow();render()},addDest:v=>{addRow();draft.rows.at(-1).t=v;render();app.querySelector(`[data-row="${draft.rows.length-1}"]`).focus()},less:()=>{if(draft.rows.length>1)draft.rows.pop();render()},
wu:v=>{draft.rows[v].w=Math.min(9,draft.rows[v].w+1);render()},wd:v=>{draft.rows[v].w=Math.max(1,draft.rows[v].w-1);render()},rm:v=>{draft.rows.splice(v,1);render()},
color:v=>colorSheet(+v),colorDone:()=>render(),saveSpin:v=>saveSpin(v==='board'),
fmt:v=>{$('#body').focus();document.execCommand(v,false,v==='formatBlock'?'h3':null)},
saveCard:async()=>{const d=draft;if(busy)return;if(!d.name.trim())return toast('Give the cocktail a name.');d.body=clean($('#body').innerHTML);busy=true;const k=d.id||id();
try{if(d.blob){const p=id()+'.jpg';await upload(p,d.blob);photos.set(p,d.url);d.img=p;d.blob=null}}catch(e){busy=false;return toast('The photo could not be saved. Check your connection and try again.')}
const ok=await mutate(()=>{S.items[k]=mk({...I(k),id:k,t:'c',name:d.name.trim(),body:d.body,img:d.img,crop:d.crop});if(d.parent&&I(d.parent))attach(d.parent,k)});busy=false;if(!ok)return;
const b=V.back;if(d.parent&&b.n==='spin'){b.res=null;b.rot=0}go(d.parent&&b.n==='board'?{n:'board'}:b)},
signIn,signOut,retry:()=>start(),guest:async()=>{try{const on=await json('/rest/v1/rpc/pin_is_set',{method:'POST',body:{}});pop={k:'guest',on};render()}catch(e){toast('Can’t connect. Try again.')}},
savePin:async()=>{const p=$('#npin').value;if(!/^\d{4}$/.test(p))return toast('Enter 4 digits.');if(busy)return;busy=true;try{await api('/rest/v1/rpc/set_pin',{method:'POST',body:{new_pin:p}});pop=null;render();toast('PIN saved.')}catch(e){toast(e.status===400?'That PIN is too easy to guess. Pick another.':'Not saved. Check your connection and try again.')}busy=false},
offAsk:()=>{pop={...pop,off:true};render()},offPin:async()=>{try{await api('/rest/v1/rpc/set_pin',{method:'POST',body:{new_pin:''}});pop=null;render();toast('PIN turned off.')}catch(e){toast('Could not turn it off. Check your connection.')}}};
/* Start over goes back to wherever this round began */
let began=null;function spinFrom(k){began=k;go({n:'spin',stack:[k],res:null,rot:0})}
function acts0(){spinFrom(I(began)?.sectors.length?began:tree().root)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)acts[b.dataset.a](b.dataset.v)});
document.addEventListener('mousedown',e=>{if(e.target.closest('[data-a=fmt]'))e.preventDefault()});
document.addEventListener('input',e=>{const t=e.target;if(t.classList.contains('pin')){t.value=t.value.replace(/\D/g,'');if(t.id==='pin'&&t.value.length===4)enterPin(t.value);return}if(t.id==='nm')draft.name=t.value;else if(t.dataset.row)draft.rows[t.dataset.row].name=t.value;else if(t.id==='q'){pop.q=t.value;$('#list').innerHTML=matches(t.value);ask(t.value)}});
document.addEventListener('paste',e=>{if(e.target.closest?.('[contenteditable]')){e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}});
document.addEventListener('change',e=>{const t=e.target;
if(t.hasAttribute('data-link')&&t.value){mutate(()=>attach(pop.parent,t.value));go({n:'board'})}
if(t.id==='pic'&&t.files[0]){const d=draft,im=new Image();d.body=$('#body').innerHTML;im.onload=()=>{const k=Math.min(1,900/im.width),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>{d.blob=b;d.crop=[50,50,1];d.url=URL.createObjectURL(b);URL.revokeObjectURL(im.src);if(draft===d&&V.n==='cardEdit')render()},'image/jpeg',.8)};im.onerror=()=>toast('That photo could not be read. Try a JPEG or PNG.');im.src=URL.createObjectURL(t.files[0])}});
addEventListener('pointerdown',()=>touching=true,true);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>touching=false,true);
document.addEventListener('visibilitychange',sync);setInterval(sync,20000);
start();
