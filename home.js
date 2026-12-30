/**
 * ClassHub — pages/home.js
 * router (render), shared card helpers, HOME dashboard, Timetable,
 Announcements, Assignments & CATs.
 */

/* ---------- router ---------- */
function render(){
  const m=$('#main');
  const R={home:renderHome,timetable:renderTT,announce:renderAnn,assign:renderAssign,resources:renderRes,units:renderUnits,calendar:renderCal,members:renderMembers,disc:renderDisc,polls:renderPolls,fund:renderFund,gallery:renderGallery,admin:renderAdmin};
  (R[section]||renderHome).call(null,m);
  $('#shell').classList.remove('sbopen');
}


/* ---------- helpers ---------- */
function nextClass(){
  const now=new Date();
  for(let off=0;off<8;off++){
    const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+off);
    const slots=(TT[d.getDay()]||[]).slice().sort((a,b)=>a.s.localeCompare(b.s));
    for(const s of slots){
      if(s.status==='cancelled')continue;
      const [h,mi]=s.s.split(':').map(Number);
      const start=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,mi);
      const [eh,em]=s.e.split(':').map(Number);
      const end=new Date(d.getFullYear(),d.getMonth(),d.getDate(),eh,em);
      if(end<=now)continue;
      return {s,at:start,off,end};
    }
  }
  return null;
}
function slotsToday(){const k=new Date().getDay();return (TT[k]||[]).slice().sort((a,b)=>a.s.localeCompare(b.s));}
function dayName(k){return DAYS[(k)%7];} /* k stored 1..5 as getDay */




/* ---------- HOME ---------- */
function renderHome(m){
  const nc=nextClass();
  const un=nc?UNITS[nc.s.u]:null;
  const today=slotsToday();
  const work=WORK.slice().sort((a,b)=>a.due-b.due).slice(0,4);
  const anns=ANN.slice().sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.d-a.d).slice(0,3);
  const evs=EVENTS.slice().sort((a,b)=>a.d-b.d).slice(0,4);
  const total=poll.opts.reduce((s,o)=>s+o.v,0);
  m.innerHTML='<div class="cards fade">'


  /* next class */
  +'<section class="card c4"><div class="card-hd">'+ic('clock')+'<h3>Next class</h3></div>'
  +(nc?'<div style="font-size:16px;font-weight:800;margin-bottom:2px">'+un.code+'</div><div class="muted" style="margin-bottom:10px">'+un.name+'</div>'
    +'<dl class="next-grid"><dt>Time</dt><dd>'+nc.s.s+'–'+nc.s.e+(nc.off===0?' · today':dayName(nc.at.getDay()))+'</dd><dt>Room</dt><dd>'+esc(nc.s.room)+'</dd><dt>Lecturer</dt><dd>'+esc(un.lec)+'</dd></dl>'
    +'<span class="big-cd" data-urg="green"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg><span data-cd="'+nc.at.getTime()+'">'+cdTxt(nc.at-Date.now())+'</span>&nbsp;to go</span>'
   :'<div class="empty">'+ic('clock')+'No classes in the next 7 days. Enjoy the break!</div>')
  +'</section>'


  /* today's timetable */
  +'<section class="card c5"><div class="card-hd">'+ic('calendar')+'<h3>Today\u2019s timetable</h3><button class="link" onclick="nav(\'timetable\')">Open</button></div>'
  +(today.length?'<div class="rowlist">'+today.map(s=>{
      const un=UNITS[s.u];const st=s.status==='cancelled'?'<span class="chip red">Cancelled</span>':s.status==='moved'?'<span class="chip amber">Moved</span>':'';
      return '<div class="item'+(s.status?' ':' clickable')+'" onclick="openSlot(\''+s.u+'\')"><span class="tt-time">'+s.s+'–'+s.e+'</span><div class="grow"><div class="t'+(s.status==='cancelled'?' strike':'')+'">'+un.code+' · '+un.name+'</div><div class="s">'+esc(s.room)+' · '+s.type+(s.note?' · '+esc(s.note):'')+'</div></div>'+st+'</div>';
    }).join('')+'</div>'
   :'<div class="empty">'+ic('calendar')+'No classes today — good day for assignments.</div>')
  +'</section>'


  /* quick links */
  +'<section class="card c3"><div class="card-hd">'+ic('folder')+'<h3>Quick links</h3></div><div class="qlinks">'
  +'<button class="qlink" onclick="goRes(\'Notes\')">'+ic('book')+'Notes</button>'
  +'<button class="qlink" onclick="goRes(\'Past Paper\')">'+ic('file')+'Past papers</button>'
  +'<button class="qlink" onclick="toast(\'Demo: paste your student portal URL here\')">'+ic('shield')+'Student portal</button>'
  +'<button class="qlink" onclick="toast(\'Demo: paste your class WhatsApp invite link here\')">'+ic('chat')+'WhatsApp group</button>'
  +'</div></section>'


  /* assignments */
  +'<section class="card c6"><div class="card-hd">'+ic('clip')+'<h3>Assignments &amp; CATs</h3><button class="link" onclick="viewAllWork()">View all</button></div><div class="rowlist">'
  +work.map(w=>{const c=w.k==='CAT'?'red':'blue';const u=urgCls(w.due);
    return '<div class="item clickable" onclick="nav(\'assign\')"><span class="chip '+c+'">'+w.k+'</span><div class="grow"><div class="t">'+esc(w.t)+'</div><div class="s">'+UNITS[w.u].code+(w.room?' · '+w.room:'')+'</div></div>'
    +'<span class="chip" data-urg="'+u+'" style="background:var(--'+(u==='red'?'redbg':u==='amber'?'amberbg':'greenbg')+');color:var(--'+u+')">'+ic('clock',w.due.getTime()>0?'':'')+' '+cdTxt(w.due-Date.now())+'</span>'
    +'<input type="checkbox" class="ck" aria-label="Mark '+esc(w.t)+' done" '+(doneMap[w.id]?'checked':'')+' onclick="event.stopPropagation();toggleDone(\''+w.id+'\')"></div>';
  }).join('')+'</div></section>'


  /* announcements */
  +'<section class="card c6"><div class="card-hd">'+ic('mega')+'<h3>Announcements</h3><button class="link" onclick="nav(\'announce\')">View all</button></div><div class="rowlist">'
  +anns.map(a=>'<div class="item clickable" onclick="openAnn(\''+a.id+'\')">'+(a.pin?'<span class="pin">'+ic('pin')+'</span>':(readAnn[a.id]?'':'<span class="dot-unread" title="Unread"></span>'))
    +'<div class="grow"><div class="t">'+esc(a.t)+'</div><div class="s"><span class="chip grey">'+a.cat+'</span> '+relD(a.d)+'</div></div></div>').join('')
  +'</div></section>'


  /* poll */
  +'<section class="card c5"><div class="card-hd">'+ic('chart')+'<h3>Active poll</h3><span class="chip amber">closes '+cdTxt(poll.closes-Date.now())+'</span></div>'
  +'<div style="font-weight:600;margin-bottom:10px">'+esc(poll.q)+'</div>'
  +(vote!==null||poll.closed?poll.opts.map((o,i)=>{const pc=total?Math.round(o.v/total*100):0;
     return '<div class="poll-opt"><div class="row small"><b>'+esc(o.t)+'</b><span class="muted" style="margin-left:auto">'+pc+'% · '+o.v+' votes</span></div><div class="poll-bar"><i style="width:'+pc+'%"></i></div></div>';}).join('')+'<p class="muted small" style="margin-top:6px">'+(poll.closed?'Poll closed.':'You voted — results shown live.')+'</p>'
   :poll.opts.map((o,i)=>'<button class="btn sm block" style="justify-content:space-between;margin-bottom:7px" onclick="votePoll('+i+')"><span>'+esc(o.t)+'</span><span class="muted">Vote →</span></button>').join(''))
  +'<button class="link" style="color:var(--blue);font-size:12.5px;font-weight:600" onclick="nav(\'polls\')">All polls &amp; suggestion box →</button>'
  +'</section>'

  
  /* events */
  +'<section class="card c7"><div class="card-hd">'+ic('calendar')+'<h3>Upcoming events</h3><button class="link" onclick="nav(\'calendar\')">Calendar</button></div><div class="rowlist">'
  +evs.map(e=>{const d=inD(e.d);return '<div class="item"><span class="chip '+(e.kind==='exam'?'red':e.kind==='deadline'?'amber':'blue')+'">'+d.getDate()+' '+MON[d.getMonth()]+'</span><div class="grow"><div class="t">'+esc(e.t)+'</div><div class="s">'+esc(e.where)+' · '+cdTxt(d.setHours(9,0,0,0)-Date.now())+' to go</div></div></div>';}).join('')
  +'</div></section>'
  +'</div>';
}
function goRes(kind){resFilter={u:'all',k:kind,q:''};nav('resources');}
function toggleDone(id){doneMap[id]=!doneMap[id];DB.set('done',doneMap);render();}
function votePoll(i){vote=i;DB.set('vote',i);poll.opts[i].v++;DB.set('poll',poll);toast('Vote recorded — asante!');render();}
function openAnn(id){const a=ANN.find(x=>x.id===id);readAnn[id]=1;DB.set('readAnn',readAnn);buildShell();
  openModal((a.pin?'📌 ':'')+esc(a.t),'<span class="chip gold">'+a.cat+'</span> <span class="muted small">'+relD(a.d)+' · posted by '+esc(a.by)+'</span><p style="margin-top:12px;line-height:1.6">'+esc(a.b)+'</p>',false,'<button class="btn primary" onclick="closeModal();nav(\'announce\')">See all announcements</button>');
  render();}
function viewAllWork(){viewAll('All assignments & CATs',WORK.slice().sort((a,b)=>a.due-b.due).map(w=>{const u=urgCls(w.due);
  return '<div class="item"><span class="chip '+(w.k==='CAT'?'red':'blue')+'">'+w.k+'</span><div class="grow"><div class="t">'+esc(w.t)+'</div><div class="s">'+UNITS[w.u].code+'</div></div><span class="chip" style="background:var(--'+(u==='red'?'redbg':u==='amber'?'amberbg':'greenbg')+');color:var(--'+u+')">'+cdTxt(w.due-Date.now())+'</span>'
  +'<input type="checkbox" class="ck" '+(doneMap[w.id]?'checked':'')+' onchange="toggleDone(\''+w.id+'\')" aria-label="Done"></div>';}).join(''));}
function openSlot(u){const un=UNITS[u];openModal(esc(un.code+' — '+un.name),'<dl class="next-grid"><dt>Lecturer</dt><dd>'+esc(un.lec)+'</dd><dt>Email</dt><dd>'+esc(un.email)+'</dd><dt>Phone</dt><dd>'+esc(un.phone)+'</dd><dt>Office</dt><dd>'+esc(un.office)+'</dd></dl><p class="muted small" style="margin-top:10px">Outline &amp; resources available under “Units &amp; Lecturers”.</p>',false,'<button class="btn primary" onclick="closeModal();nav(\'units\')">Open unit page</button>');}



/* ---------- TIMETABLE ---------- */
function renderTT(m){
  const days=[1,2,3,4,5];
  let body='';
  if(ttView==='day'){
    const slots=(TT[ttDay]||[]).slice().sort((a,b)=>a.s.localeCompare(b.s));
    body='<div class="rowlist">'+(slots.length?slots.map(s=>{
      const un=UNITS[s.u];const st=s.status==='cancelled'?'<span class="chip red">'+ic('x')+' Cancelled</span>':s.status==='moved'?'<span class="chip amber">Moved</span>':'';
      return '<div class="tt-item '+(s.status||'')+'"><span class="tt-time">'+s.s+'<br>'+s.e+'</span><div style="flex:1;min-width:0"><div style="font-weight:700">'+un.code+' · '+esc(un.name)+(s.status==='cancelled'?'':'')+'</div><div class="small muted">'+s.type+' · Room '+esc(s.room)+' · '+esc(un.lec)+'</div>'+(s.note?'<div class="small" style="color:var(--amber);margin-top:4px">↪ '+esc(s.note)+'</div>':'')+'</div>'+st+(canManage()?'<button class="btn sm" onclick="editSlot('+ttDay+',\''+s.s+'\')" aria-label="Edit class">'+ic('edit')+'</button>':'')+'</div>';
    }).join(''):'<div class="empty">'+ic('calendar')+'No classes on '+dayName(ttDay)+'.</div>')+'</div>';
  }else{
    const times=['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];
    body='<div style="overflow-x:auto"><table class="tt"><tr><th style="width:70px">Time</th>'+days.map(d=>'<th>'+dayName(d)+'</th>').join('')+'</tr>'
      +times.map(t=>{const hr=+t.split(':')[0];
        return '<tr><td class="muted">'+t+'</td>'+days.map(d=>{
          const s=(TT[d]||[]).find(x=>{const [sh]=x.s.split(':').map(Number);return sh===hr||(sh<hr&&+x.e.split(':')[0]>hr);});
          if(!s)return '<td></td>';
          const un=UNITS[s.u];
          return '<td class="'+(s.status==='cancelled'?'strike':'')+'" style="'+(s.status==='cancelled'?'color:var(--red)':s.status==='moved'?'color:var(--amber)':'')+'"><span class="cn">'+un.code+'</span><br><span class="muted">'+esc(s.room)+'</span>'+(s.status?'<br><span class="chip '+(s.status==='cancelled'?'red':'amber')+'">'+s.status+'</span>':'')+'</td>';
        }).join('')+'</tr>';}).join('')+'</table></div>';
  }
  m.innerHTML='<div class="fade"><div class="row" style="margin-bottom:14px;flex-wrap:wrap;gap:8px">'
  +'<div class="tt-tabs">'+days.map(d=>'<button class="tab'+(ttView==='day'&&ttDay===d?' active':'')+'" onclick="ttView=\'day\';ttDay='+d+';render()">'+dayName(d).slice(0,3)+'</button>').join('')
  +'<button class="tab'+(ttView==='week'?' active':'')+'" onclick="ttView=\'week\';render()">'+ic('calendar')+' Week</button></div>'
  +(canManage()?'<button class="btn sm" style="margin-left:auto" onclick="editSlot()">'+ic('edit')+' Edit timetable</button>':'')
  +'</div>'
  +'<div class="card" style="padding:16px">'+body+'</div>'
  +'<p class="small muted" style="margin-top:10px">'+ic('alert')+' Cancelled classes are shown in red with strikethrough · moved classes in amber. Your last-viewed timetable is saved offline.</p></div>';
  DB.set('lastTT',{view:ttView,day:ttDay,at:Date.now()}); /* offline snapshot marker */
}
function editSlot(day,slotS){
  if(!canManage())return toast('Only the class rep can edit the timetable');
  const d=day||ttDay;const slots=(TT[d]||[]);
  const s=slotS?slots.find(x=>x.s===slotS):null;
  const opts=Object.keys(UNITS).map(u=>'<option value="'+u+'"'+(s&&s.u===u?' selected':'')+'>'+UNITS[u].code+'</option>').join('');
  openModal('Edit timetable — '+dayName(d)+(s?' '+s.s:''),
   '<label>Unit</label><select id="e_u">'+opts+'</select>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label>Start</label><input id="e_s" value="'+(s?s.s:'08:00')+'" placeholder="08:00"></div><div><label>End</label><input id="e_e" value="'+(s?s.e:'10:00')+'" placeholder="10:00"></div></div>'
  +'<label>Room</label><input id="e_r" value="'+(s?esc(s.room):'')+'">'
  +'<label>Type</label><select id="e_t">'+['Lecture','Practical','Tutorial','CAT'].map(x=>'<option'+(s&&s.type===x?' selected':'')+'>'+x+'</option>').join('')+'</select>'
  +'<label>Status</label><select id="e_st">'+[['','Normal (ok)'],['cancelled','Cancelled'],['moved','Moved']].map(x=>'<option value="'+x[0]+'"'+(s&&s.status===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select>'
  +'<label>Note (shown to class)</label><input id="e_n" value="'+(s?esc(s.note||''):'')+'">',
   false,'<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="saveSlot('+d+','+(s?'\''+s.s+'\'':'null')+')">Save</button>');
}
function saveSlot(d,origS){
  const rec={s:$('#e_s').value.trim()||'08:00',e:$('#e_e').value.trim()||'10:00',u:$('#e_u').value,room:$('#e_r').value.trim(),type:$('#e_t').value,status:$('#e_st').value||undefined,note:$('#e_n').value.trim()||undefined};
  const arr=TT[d]||[];const i=origS?arr.findIndex(x=>x.s===origS):-1;
  if(i>=0)arr[i]=rec;else arr.push(rec);
  TT[d]=arr;DB.set('tt',TT);closeModal();render();toast('Timetable updated — class notified');
}
/* ---------- ANNOUNCEMENTS ---------- */
function renderAnn(m){
  const cats=['all',...new Set(ANN.map(a=>a.cat))];
  window._annCat=window._annCat||'all';
  const list=ANN.slice().sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.d-a.d).filter(a=>window._annCat==='all'||a.cat===window._annCat);
  m.innerHTML='<div class="fade"><div class="row" style="margin-bottom:14px;flex-wrap:wrap;gap:8px">'
  +'<div class="tt-tabs">'+cats.map(c=>'<button class="tab'+(window._annCat===c?' active':'')+'" onclick="window._annCat=\''+c+'\';render()">'+(c==='all'?'All':c)+'</button>').join('')+'</div>'
  +'<div style="margin-left:auto;display:flex;gap:8px"><button class="btn sm" onclick="markAllRead()">'+ic('check')+' Mark all read</button>'
  +(canManage()?'<button class="btn sm primary" onclick="newAnn()">'+ic('plus')+' Post</button>':'')+'</div></div>'
  +'<div class="cards">'+list.map(a=>{
    const unread=!readAnn[a.id];
    return '<section class="card c6" style="cursor:pointer" onclick="openAnn(\''+a.id+'\')" tabindex="0" onkeydown="if(event.key===\'Enter\')openAnn(\''+a.id+'\')">'
    +'<div class="row"><span class="chip gold">'+a.cat+'</span>'+(a.pin?'<span class="pin">'+ic('pin')+'</span><span class="chip amber">Pinned</span>':unread?'<span class="dot-unread"></span>':'')
    +'<span class="muted small" style="margin-left:auto">'+relD(a.d)+'</span></div>'
    +'<div style="font-weight:700;margin:8px 0 4px;font-size:14.5px">'+esc(a.t)+'</div>'
    +'<p class="small muted" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">'+esc(a.b)+'</p>'
    +'<p class="small muted" style="margin-top:8px">Posted by '+esc(a.by)+'</p></section>';
  }).join('')+'</div>'
  +(canManage()?'':'<p class="small muted" style="margin-top:12px">'+ic('shield')+' Only the class rep can post announcements. Suggestions go to the anonymous box under Polls.</p>')+'</div>';
}
function newAnn(){
  if(!canManage())return;
  openModal('Post announcement','<label>Title</label><input id="a_t"><label>Category</label><select id="a_c">'+['General','Exam','Event','Timetable'].map(c=>'<option>'+c+'</option>').join('')+'</select><label>Message</label><textarea id="a_b" rows="5"></textarea><label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="a_p" class="ck" style="width:auto"> Pin to top (urgent)</label>',
   false,'<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="postAnn()">Post to class</button>');
}
function postAnn(){
  const t=$('#a_t').value.trim(),b=$('#a_b').value.trim();
  if(!t||!b)return toast('Title and message are required');
  ANN.unshift({id:'a'+Date.now(),t,b,cat:$('#a_c').value,d:0,pin:$('#a_p').checked,by:user.name});
  closeModal();buildShell();render();toast('Announcement posted');
}
/* ---------- ASSIGNMENTS & CATs ---------- */
function renderAssign(m){
  const list=WORK.slice().sort((a,b)=>a.due-b.due);
  const done=list.filter(w=>doneMap[w.id]).length;
  m.innerHTML='<div class="fade"><div class="row" style="margin-bottom:14px;flex-wrap:wrap;gap:8px">'
  +'<span class="chip green">'+done+' done</span><span class="chip red">'+list.filter(w=>!doneMap[w.id]&&w.due<Date.now()).length+' overdue</span>'
  +'<span class="chip grey">'+list.length+' total</span>'
  +(canManage()?'<button class="btn sm primary" style="margin-left:auto" onclick="newWork()">'+ic('plus')+' Add</button>':'')+'</div>'
  +'<div class="cards">'+list.map(w=>{
    const u=urgCls(w.due);const overdue=w.due<Date.now();
    return '<section class="card c6"><div class="row"><span class="chip '+(w.k==='CAT'?'red':'blue')+'">'+w.k+'</span>'
    +'<span class="chip" style="background:var(--'+(u==='red'?'redbg':u==='amber'?'amberbg':'greenbg')+');color:var(--'+u+')" data-urg="'+u+'">'+ic('clock')+' '+cdTxt(w.due-Date.now())+'</span>'
    +(overdue?'<span class="chip red">Overdue</span>':'')
    +'<span class="muted small" style="margin-left:auto">due '+fmtDT(w.due)+'</span></div>'
    +'<div style="font-weight:700;margin:9px 0 3px">'+esc(w.t)+'</div>'
    +'<p class="small muted">'+UNITS[w.u].code+' · '+esc(UNITS[w.u].name)+(w.room?' · Room '+w.room:'')+'</p>'
    +(w.desc?'<p class="small" style="margin-top:6px">'+esc(w.desc)+'</p>':'')
    +'<div class="row" style="margin-top:12px;gap:8px">'
    +(w.att?'<span class="chip grey">'+ic('file')+' '+esc(w.att)+'</span><button class="btn sm" onclick="toast(\'Downloading \'+\''+esc(w.att)+'\')">'+ic('dl')+'</button>':'')
    +(canManage()?'<button class="btn sm" onclick="editWork(\''+w.id+'\')">'+ic('edit')+' Deadline</button>':'')
    +'<label class="row small" style="margin-left:auto;cursor:pointer;gap:7px"><input type="checkbox" class="ck" '+(doneMap[w.id]?'checked':'')+' onchange="toggleDone(\''+w.id+'\')"> I\u2019m done</label>'
    +'</div></section>';
  }).join('')+'</div></div>';
}
function newWork(){openModal('Add assignment / CAT','<label>Title</label><input id="w_t"><label>Unit</label><select id="w_u">'+Object.keys(UNITS).map(u=>'<option value="'+u+'">'+UNITS[u].code+'</option>').join('')+'</select><label>Type</label><select id="w_k"><option>Assignment</option><option>CAT</option></select><label>Due (hours from now)</label><input id="w_d" type="number" value="72"><label>Room (CATs)</label><input id="w_r"><label>Details</label><textarea id="w_s" rows="3"></textarea>',false,'<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="postWork()">Add</button>');}
function postWork(){const t=$('#w_t').value.trim();if(!t)return toast('Title required');
  WORK.push({id:'w'+Date.now(),t,u:$('#w_u').value,k:$('#w_k').value,due:inH(+$('#w_d').value||72),room:$('#w_r').value.trim()||undefined,desc:$('#w_s').value.trim()||undefined});
  closeModal();render();toast('Added — class notified');}
function editWork(id){const w=WORK.find(x=>x.id===id);if(!w)return;
  openModal('Edit deadline — '+esc(w.t),'<label>Due (hours from now)</label><input id="w_d" type="number" value="'+Math.round((w.due-Date.now())/3600e3)+'">',false,'<button class="btn primary" onclick="saveWork(\''+id+'\')">Save</button>');}
function saveWork(id){const w=WORK.find(x=>x.id===id);w.due=inH(+$('#w_d').value||0);closeModal();render();toast('Deadline updated — class notified');}
