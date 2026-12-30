/**
 * ClassHub — app.js
 * Core: state, auth/login, theme, sidebar & navigation, modal system, dropdowns,
 global search, countdown ticker. Rendering entry point is render() at the top of pages.
 */

/* ---------- state ---------- */
let user=DB.get('user',null);
let section='home';
let ttView='day', ttDay=(new Date().getDay()>=1&&new Date().getDay()<=5)?new Date().getDay():1;
let resFilter={u:'all',k:'all',q:''}, resPage=0;
let memPage=0, memQ='';
let discUnit='DCS2201', discOpen=null;
let fundTab='all', galOpen=null, calRef=new Date();
let vote=DB.get('vote',null);
let readAnn=DB.get('readAnn',{});
let doneMap=DB.get('done',{});
let myPrivacy=DB.get('privacy',{phone:true,email:true,room:true});
let closedPolls=DB.get('closedPolls',[]); // ids of extra archived polls
let poll=DB.get('poll',null)||POLL_BASE; if(!DB.get('poll',null))DB.set('poll',poll);
let suggRead=false;
function isCR(){return user&&user.role==='cr'}
function isAdmin(){return user&&user.role==='admin'}
function canManage(){return isCR()||isAdmin()}
function roleOf(m){return (roleOverrides[m.id])||m.role}

const SECTIONS=[
 {id:'home',label:'Home',icon:'home'},
 {id:'timetable',label:'Timetable',icon:'calendar'},
 {id:'announce',label:'Announcements',icon:'mega'},
 {id:'assign',label:'Assignments & CATs',icon:'clip'},
 {id:'resources',label:'Resources',icon:'folder'},
 {id:'units',label:'Units & Lecturers',icon:'book'},
 {id:'calendar',label:'Calendar',icon:'calendar'},
 {id:'members',label:'Class Members',icon:'users'},
 {id:'disc',label:'Discussions',icon:'chat'},
 {id:'polls',label:'Polls & Suggestions',icon:'chart'},
 {id:'fund',label:'Class Fund',icon:'wallet'},
 {id:'gallery',label:'Gallery',icon:'image'},
 {id:'admin',label:'Admin',icon:'shield',roles:['admin']},
];
function pendingCount(){return uploads.filter(u=>u.status==='pending').length}

/* ---------- auth ---------- */
function loginErr(msg){const e=$('#loginErr');e.textContent=msg;e.classList.remove('hidden');}
function doLogin(){
  const code=$('#code').value.trim().toUpperCase(), mail=$('#mail').value.trim().toLowerCase();
  if(code!==INVITE_CODE){return loginErr('Wrong invite code. Ask your class rep for the current one.');}
  if(mail && !mail.endsWith('@westview.ac.ke')){return loginErr('Only approved college emails (@westview.ac.ke) can sign up.');}
  if(!mail){return loginErr('Enter your college email so we can match you to the class list.');}
  const m=MEMBERS.find(x=>x.email.split('@')[0]===mail.split('@')[0])||MEMBERS.find(x=>x.email===mail);
  if(!m){return loginErr('That email is not on the approved class list.');}
  finishLogin({name:m.n,role:roleOverrides[m.id]||m.role,adm:m.adm,email:m.email});
}
function demoLogin(kind){
  if(kind==='student')finishLogin({name:'Brian Otieno',role:'student',adm:'CS2/0005',email:'b.otieno@student.westview.ac.ke'});
  if(kind==='cr')finishLogin({name:'Faith Wanjiru',role:'cr',adm:'CS2/0002',email:'f.wanjiru@student.westview.ac.ke'});
  if(kind==='admin')finishLogin({name:'Registrar Office',role:'admin',adm:'ADMIN',email:'registrar@westview.ac.ke'});
}
function finishLogin(u){user=u;DB.set('user',u);enterApp();toast('Karibu, '+u.name.split(' ')[0]+'!');}
function logout(){DB.set('user',null);user=null;$('#shell').classList.add('hidden');$('#login').classList.remove('hidden');closeModal();}

/* ---------- theme ---------- */
function setTheme(t){document.documentElement.dataset.theme=t;DB.set('theme',t);$('#themeBtn').innerHTML=ic(t==='dark'?'sun':'moon');}
function toggleTheme(){setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');}

/* ---------- shell ---------- */
function buildShell(){
  $('#tbTitle').innerHTML=esc(CLASS_NAME)+'<small>'+esc(COLLEGE)+'</small>';
  $('#tbDate').textContent=fmtD(new Date());
  $('#mobileHamb').innerHTML=ic('menu');
  $('#searchIc').innerHTML=ic('search');
  const initials=user.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
  $('#profileBtn').innerHTML='<span class="avatar'+(user.role!=='student'?' gold':'')+'">'+initials+'</span>';
  const annCount=ANN.filter(a=>!readAnn[a.id]).length;
  const pd=pendingCount();
  $('#nav').innerHTML=SECTIONS.filter(s=>!s.roles||s.roles.includes(user.role)).map(s=>{
    let b='';
    if(s.id==='announce'&&annCount>0)b='<span class="badge">'+annCount+'</span>';
    if(s.id==='resources'&&pd>0&&canManage())b='<span class="badge">'+pd+'</span>';
    return '<button class="nav-item'+(section===s.id?' active':'')+'" onclick="nav(\''+s.id+'\')">'+ic(s.icon)+'<span class="sb-label">'+s.label+'</span>'+b+'</button>';
  }).join('');
  const rname={student:'Student',cr:'Class Rep ⭐',admin:'Admin 🛡'}[user.role]||user.role;
  $('#sbWho').innerHTML='<span class="avatar'+(user.role!=='student'?' gold':'')+'">'+initials+'</span><span class="t2"><b>'+esc(user.name)+'</b>'+rname+'</span>';
  $('#notifBtn').innerHTML=ic('bell')+(annCount>0?'<span class="dot"></span>':'');
  $('#bottomnav').innerHTML=[['home','Home','home'],['timetable','Timetable','calendar'],['assign','Work','clip'],['announce','News','mega']]
    .map(b=>'<button class="'+(section===b[0]?'active':'')+'" onclick="nav(\''+b[0]+'\')">'+ic(b[2])+b[1]+'</button>').join('')
    +'<button onclick="toggleSidebar(true)">'+ic('menu')+'More</button>';
}
function nav(id){section=id;window.scrollTo(0,0);render();toggleSidebar(false);$('#shell').classList.remove('sbopen');buildShell();}
function toggleCollapse(){$('#shell').classList.toggle('collapsed');DB.set('collapsed',$('#shell').classList.contains('collapsed'));}
function toggleSidebar(force){const s=$('#shell');const open=force===undefined?!s.classList.contains('sbopen'):force;s.classList.toggle('sbopen',open);}
function enterApp(){
  $('#login').classList.add('hidden');$('#shell').classList.remove('hidden');
  if(DB.get('collapsed',false))$('#shell').classList.add('collapsed');
  buildShell();render();
}
/* ---------- modal ---------- */
function openModal(title,body,wide,foot){
  const r=$('#modal-root');
  r.innerHTML='<div class="m-back" onclick="closeModal()"></div><div class="m-box'+(wide?' wide':'')+'"><div class="m-hd"><h3>'+title+'</h3><button class="icon-btn" onclick="closeModal()" aria-label="Close">'+ic('x')+'</button></div><div class="m-body">'+body+'</div>'+(foot?'<div class="m-ft">'+foot+'</div>':'')+'</div>';
  r.classList.add('open');
  const f=r.querySelector('input,textarea,select,button');if(f)f.focus();
}
function closeModal(){$('#modal-root').classList.remove('open');$('#modal-root').innerHTML='';if(discOpen!==null)discOpen=null;}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();hideDds();}});
function viewAll(title,bodyHtml,wide){openModal(title,bodyHtml,wide);}
/* ---------- dropdowns ---------- */
function hideDds(){$$('.dropdown').forEach(d=>d.remove());}
function toggleNotif(ev){if(ev)ev.stopPropagation();if($('.dropdown')){hideDds();return;}
  const annCount=ANN.filter(a=>!readAnn[a.id]).length;
  const items=ANN.slice(0,4).map(a=>'<button class="dd-item" onclick="openAnn(\''+a.id+'\')">'+ic(a.pin?'pin':'mega')+'<p><b>'+esc(a.t)+'</b><br><span class="muted small">'+a.cat+' · '+relD(a.d)+'</span></p></button>').join('');
  let cr='';
  if(canManage()&&pendingCount()>0)cr='<button class="dd-item" onclick="hideDds();nav(\'resources\')">'+ic('alert')+'<p><b>'+pendingCount()+' upload(s) awaiting approval</b><br><span class="muted small">Go to Resources to review</span></p></button>';
  const dueSoon=WORK.filter(w=>w.k==='CAT'&&w.due>new Date()&&w.due-new Date()<48*3600e3).map(w=>'<button class="dd-item" onclick="hideDds();nav(\'assign\')">'+ic('clock')+'<p><b>Due soon: '+esc(w.t)+'</b><br><span class="muted small">'+cdTxt(w.due-new Date())+' remaining</span></p></button>').join('');
  openDD($('#notifBtn'),'<div class="hd">Notifications '+(annCount?'<span class="chip red">'+annCount+' new</span>':'')+'</div><div class="list">'+(cr+dueSoon+items||'<div class="empty">All caught up 🎉</div>')+'</div>');
}
function toggleProfile(ev){if(ev)ev.stopPropagation();if($('.dropdown')){hideDds();return;}
  const body='<div class="list">'
   +'<div style="padding:6px 10px 12px"><b>'+esc(user.name)+'</b><br><span class="muted small">'+esc(user.email)+' · '+user.adm+'</span><br><span class="chip gold" style="margin-top:6px">'+({student:'Student',cr:'Class Rep',admin:'Admin'}[user.role])+'</span></div>'
   +'<button class="dd-item" onclick="hideDds();privacyModal()">'+ic('shield')+'<p><b>My privacy settings</b><br><span class="muted small">Choose what classmates can see</span></p></button>'
   +'<button class="dd-item" onclick="hideDds();toast(\'Demo: connect Supabase for real accounts\')">'+ic('edit')+'<p><b>Edit profile</b></p></button>'
   +'<button class="dd-item" onclick="hideDds();logout()">'+ic('out')+'<p><b>Log out</b></p></button></div>';
  openDD($('#profileBtn'),body);}
function openDD(anchor,html){hideDds();const d=document.createElement('div');d.className='dropdown';d.innerHTML=html;document.body.appendChild(d);
  const r=anchor.getBoundingClientRect();d.style.top=(r.bottom+8)+'px';d.style.right=Math.max(8,innerWidth-r.right)+'px';
  d.addEventListener('click',e=>e.stopPropagation());}
document.addEventListener('click',hideDds);
/* ---------- search ---------- */
function runSearch(q){q=q.trim();if(!q)return;const lq=q.toLowerCase();
  const hit=(arr,fn)=>arr.filter(fn).slice(0,6);
  const res=hit(RES,r=>(r.name+r.topic+r.u).toLowerCase().includes(lq)).map(r=>'<button class="dd-item" onclick="hideDds();nav(\'resources\');openRes(\''+r.id+'\')">'+ic('file')+'<p><b>'+esc(r.name)+'</b><br><span class="muted small">Resource · '+r.kind+' · '+UNITS[r.u].code+'</span></p></button>').join('');
  const ann=hit(ANN,a=>(a.t+a.b).toLowerCase().includes(lq)).map(a=>'<button class="dd-item" onclick="hideDds();openAnn(\''+a.id+'\')">'+ic('mega')+'<p><b>'+esc(a.t)+'</b><br><span class="muted small">Announcement</span></p></button>').join('');
  const mem=hit(MEMBERS,m=>m.n.toLowerCase().includes(lq)).map(m=>'<button class="dd-item" onclick="hideDds();nav(\'members\')">'+ic('users')+'<p><b>'+esc(m.n)+'</b><br><span class="muted small">'+m.adm+'</span></p></button>').join('');
  const units=hit(Object.keys(UNITS),u=>(UNITS[u].code+' '+UNITS[u].name+UNITS[u].lec).toLowerCase().includes(lq)).map(u=>'<button class="dd-item" onclick="hideDds();nav(\'units\')">'+ic('book')+'<p><b>'+esc(UNITS[u].code+' — '+UNITS[u].name)+'</b><br><span class="muted small">Unit · '+esc(UNITS[u].lec)+'</span></p></button>').join('');
  const html=res+ann+mem+units;
  openDD($('#q'),'<div class="hd">Results for “'+esc(q)+'”</div><div class="list">'+(html||'<div class="empty">'+ic('search')+'No matches. Try “AVL”, “CAT” or a name.</div>')+'</div>');
}
/* ---------- countdown ticker ---------- */
setInterval(()=>{$$('[data-cd]').forEach(el=>{const due=+el.dataset.cd;const left=due-Date.now();
  el.textContent=cdTxt(left);const c=el.closest('[data-urg]');if(c)c.dataset.urg=urgCls(new Date(due));});},30000);
/* ---------- misc shared ---------- */
function relD(off){const d=inD(off);const today=new Date();const dd=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(today.getFullYear(),today.getMonth(),today.getDate()))/86400e3);
  if(dd===0)return 'Today';if(dd===1)return 'Tomorrow';if(dd===-1)return 'Yesterday';return d.getDate()+' '+MON[d.getMonth()];}
function markAllRead(){ANN.forEach(a=>readAnn[a.id]=1);DB.set('readAnn',readAnn);buildShell();toast('All announcements marked read');render();}
