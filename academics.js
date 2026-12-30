/**
 * ClassHub — pages/academics.js
 * Resources (+ upload/approval), Units & Lecturers, Calendar, Class Members
 (+ privacy settings).
 */

/* ---------- RESOURCES ---------- */
function renderRes(m){
  const f=resFilter;
  const pd=uploads.filter(u=>u.status==='pending');
  const approved=uploads.filter(u=>u.status==='approved');
  let list=RES.concat(approved).map(r=>r);
  if(f.u!=='all')list=list.filter(r=>r.u===f.u);
  if(f.k!=='all')list=list.filter(r=>r.kind===f.k);
  if(f.q)list=list.filter(r=>(r.name+r.topic).toLowerCase().includes(f.q.toLowerCase()));
  list.sort((a,b)=>b.d-a.d);
  const per=8;const pages=Math.max(1,Math.ceil(list.length/per));resPage=Math.min(resPage,pages-1);
  const page=list.slice(resPage*per,resPage*per+per);
  m.innerHTML='<div class="fade"><div class="row" style="margin-bottom:12px;flex-wrap:wrap;gap:8px">'
  +'<select style="width:auto" onchange="resFilter.u=this.value;resPage=0;render()" aria-label="Filter unit"><option value="all">All units</option>'+Object.keys(UNITS).map(u=>'<option value="'+u+'"'+(f.u===u?' selected':'')+'>'+UNITS[u].code+'</option>').join('')+'</select>'
  +'<div class="tt-tabs">'+['all','Notes','Past Paper'].map(k=>'<button class="tab'+(f.k===k?' active':'')+'" onclick="resFilter.k=\''+k+'\';resPage=0;render()">'+(k==='all'?'All types':k)+'</button>').join('')+'</div>'
  +'<input style="max-width:230px" placeholder="Search by name or topic…" value="'+esc(f.q)+'" oninput="resFilter.q=this.value;resPage=0;clearTimeout(window._rt);window._rt=setTimeout(render,300)" aria-label="Search resources">'
  +'<button class="btn sm primary" style="margin-left:auto" onclick="uploadModal()">'+ic('up')+' Upload for approval</button></div>'
  +(canManage()&&pd.length?'<div class="card" style="border-left:4px solid var(--amber);margin-bottom:14px"><div class="card-hd">'+ic('alert')+'<h3>Awaiting your approval</h3></div>'+pd.map(u=>'<div class="item"><span class="chip amber">Pending</span><div class="grow"><div class="t">'+esc(u.name)+'</div><div class="s">'+UNITS[u.u].code+' · '+esc(u.topic)+' · uploaded by '+esc(u.by)+' · '+u.size+'</div></div><button class="btn sm primary" onclick="approveUp(\''+u.id+'\')">'+ic('check')+' Approve</button><button class="btn sm danger" onclick="rejectUp(\''+u.id+'\')">Reject</button></div>').join('')+'</div>':'')
  +'<div class="card" style="padding:6px 16px 12px"><div class="rowlist">'+page.map(r=>resRow(r)).join('')+'</div>'
  +'<div class="pager"><span>Page '+(resPage+1)+' of '+pages+' · '+list.length+' files</span>'
  +'<button class="btn sm" onclick="if(resPage>0){resPage--;render()}" '+(resPage===0?'disabled':'')+'>'+ic('left')+' Prev</button>'
  +'<button class="btn sm" onclick="if(resPage<'+(pages-1)+'){resPage++;render()}" '+(resPage>=pages-1?'disabled':'')+'+">Next '+ic('right')+'</button></div></div>'
  +'<p class="small muted" style="margin-top:10px">'+ic('shield')+' Uploads: '+UPLOAD_TYPES.join(', ')+' · max '+UPLOAD_MAX_MB+' MB. Files go live after class-rep approval.</p></div>';
}
function resRow(r){
  const kindChip=r.kind==='Notes'?'blue':'gold';
  return '<div class="item clickable" onclick="openRes(\''+r.id+'\')"><span class="chip '+kindChip+'">'+r.kind+'</span>'
  +'<div class="grow"><div class="t">'+esc(r.name)+'</div><div class="s">'+UNITS[r.u].code+' · '+esc(r.topic)+' · '+esc(r.by)+' · '+r.size+' · '+relD(r.d)+'</div></div>'
  +'<span class="chip grey">'+r.ext.toUpperCase()+'</span>'
  +'<button class="icon-btn" onclick="event.stopPropagation();toast(\'Downloading \'+\''+esc(r.name).replace(/'/g,'')+'.pdf\')" aria-label="Download">'+ic('dl')+'</button></div>';
}
function openRes(id){const r=RES.find(x=>x.id===id)||uploads.find(x=>x.id===id);if(!r)return;
  openModal(esc(r.name),'<span class="chip '+(r.kind==='Notes'?'blue':'gold')+'">'+r.kind+'</span> <span class="chip grey">'+UNITS[r.u].code+'</span> <span class="chip grey">'+esc(r.topic)+'</span>'
  +'<div style="background:var(--bg);border:1px dashed var(--line);border-radius:12px;height:200px;display:grid;place-items:center;margin:14px 0;text-align:center" class="muted">'+ic('eye',':big')+''+ic('file')+'<div>Preview unavailable in demo<br><span class="small">'+esc(r.name)+' · '+r.size+'</span></div></div>'
  +'<p class="small muted">Shared by '+esc(r.by)+' · '+relD(r.d)+'</p>',false,
  '<button class="btn" onclick="closeModal()">Close</button><button class="btn primary" onclick="toast(\'Downloading \'+\''+esc(r.name).replace(/'/g,'')+'\')">'+ic('dl')+' Download</button>');}
function uploadModal(){
  openModal('Upload resource (for approval)','<label>File name / title</label><input id="u_n" placeholder="e.g. Subnetting worked examples">'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label>Unit</label><select id="u_u">'+Object.keys(UNITS).map(u=>'<option value="'+u+'">'+UNITS[u].code+'</option>').join('')+'</select></div>'
  +'<div><label>Type</label><select id="u_k"><option>Notes</option><option>Past Paper</option></select></div></div>'
  +'<label>Topic</label><input id="u_t" placeholder="e.g. Subnetting">'
  +'<label>Choose file</label><input id="u_f" type="file" style="padding:7px">'
  +'<p class="small muted" id="u_msg" style="margin-top:8px">Allowed: '+UPLOAD_TYPES.join(', ')+' · up to '+UPLOAD_MAX_MB+' MB</p>',false,
  '<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="doUpload()">Submit</button>');
  const fi=$('#u_f');fi.addEventListener('change',()=>{
    const f=fi.files[0];if(!f)return;const ext=f.name.split('.').pop().toLowerCase();
    if(!UPLOAD_TYPES.includes(ext)){$('#u_msg').innerHTML='<span style="color:var(--red)">Not allowed: .'+esc(ext)+'. Allowed: '+UPLOAD_TYPES.join(', ')+'</span>';fi.value='';return;}
    if(f.size>UPLOAD_MAX_MB*1048576){$('#msg'); $('#u_msg').innerHTML='<span style="color:var(--red)">File is '+(f.size/1048576).toFixed(1)+' MB — limit is '+UPLOAD_MAX_MB+' MB.</span>';fi.value='';return;}
    if(!$('#u_n').value)$('#u_n').value=f.name.replace(/\.[^.]+$/,'');
    $('#u_msg').innerHTML='<span style="color:var(--green)">✓ '+esc(f.name)+' ('+(f.size/1048576).toFixed(1)+' MB) ready</span>';
  });
}
function doUpload(){
  const f=$('#u_f').files[0];const n=$('#u_n').value.trim();
  if(!n)return toast('Give the file a title');
  if(!f)return toast('Choose a file to upload');
  const ext=f.name.split('.').pop().toLowerCase();
  if(!UPLOAD_TYPES.includes(ext)||f.size>UPLOAD_MAX_MB*1048576)return toast('File type or size not allowed');
  uploads.unshift({id:'up'+Date.now(),name:n,u:$('#u_u').value,topic:$('#u_t').value.trim()||'General',kind:$('#u_k').value,by:user.name,d:0,size:(f.size/1048576).toFixed(1)+' MB',ext,status:'pending'});
  DB.set('uploads',uploads);closeModal();buildShell();render();
  toast('Submitted — waiting for class-rep approval');
}
function approveUp(id){const u=uploads.find(x=>x.id===id);u.status='approved';u.d=0;DB.set('uploads',uploads);buildShell();render();toast('Approved and published');}
function rejectUp(id){uploads=uploads.filter(x=>x.id!==id);DB.set('uploads',uploads);buildShell();render();toast('Upload rejected');}
/* ---------- UNITS & LECTURERS ---------- */
function renderUnits(m){
  let outlines=DB.get('outlines',{});
  m.innerHTML='<div class="fade"><div class="cards">'+Object.keys(UNITS).map(u=>{const un=UNITS[u];const ol=outlines[u]||un.topics;
    return '<section class="card c6"><div class="row"><span class="chip gold">'+un.code+'</span><div class="grow"><div class="t" style="white-space:normal;font-size:14.5px">'+esc(un.name)+'</div></div>'
    +(isAdmin()?'<button class="btn sm" onclick="editOutline(\''+u+'\')">'+ic('edit')+'</button>':'')+'</div>'
    +'<div class="next-grid" style="margin:10px 0"><dt style="color:var(--muted)">Lecturer</dt><dd>'+esc(un.lec)+'</dd><dt>Email</dt><dd><a style="color:var(--blue)" href="mailto:'+un.email+'">'+un.email+'</a></dd><dt>Phone</dt><dd>'+un.phone+'</dd><dt>Office</dt><dd>'+esc(un.office)+'</dd></div>'
    +'<details><summary class="small" style="cursor:pointer;font-weight:600;color:var(--blue)">Course outline ('+ol.length+' topics)</summary><ul class="small" style="margin:8px 0 0 18px;line-height:1.8">'+ol.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></details>'
    +'<div class="row" style="margin-top:12px;gap:8px"><button class="btn sm" onclick="resFilter={u:\''+u+'\',k:\'all\',q:\'\'};nav(\'resources\')">'+ic('folder')+' Resources</button>'
    +'<button class="btn sm" onclick="discUnit=\''+u+'\';nav(\'disc\')">'+ic('chat')+' Discussion</button>'
    +'<button class="btn sm" onclick="viewTTUnit(\''+u+'\')">'+ic('calendar')+' Classes</button></div></section>';
  }).join('')+'</div></div>';
}
function viewTTUnit(u){const rows=[];[1,2,3,4,5].forEach(d=>(TT[d]||[]).forEach(s=>{if(s.u===u&&s.status!=='cancelled')rows.push('<b>'+dayName(d)+'</b> '+s.s+'–'+s.e+' · '+esc(s.room)+' · '+s.type);}));
  openModal(UNITS[u].code+' — weekly classes','<div class="rowlist">'+rows.map(r=>'<div class="item">'+ic('calendar')+'<div class="t">'+r+'</div></div>').join('')+'</div>');}
function editOutline(u){const un=UNITS[u];
  openModal('Edit outline — '+un.code,'<label>Topics (one per line)</label><textarea id="o_t" rows="8">'+esc(un.topics.join('\n'))+'</textarea>',false,
  '<button class="btn primary" onclick="saveOutline(\''+u+'\')">Save</button>');}
function saveOutline(u){const ol=$('#o_t').value.split('\n').map(s=>s.trim()).filter(Boolean);const o=DB.get('outlines',{});o[u]=ol;DB.set('outlines',o);UNITS[u].topics=ol;closeModal();render();toast('Outline updated');}
/* ---------- CALENDAR ---------- */
function renderCal(m){
  const ref=calRef;const y=ref.getFullYear(),mo=ref.getMonth();
  const first=new Date(y,mo,1);const startDow=(first.getDay()+6)%7;
  const dim=new Date(y,mo+1,0).getDate();
  const evMap={};
  EVENTS.forEach(e=>{const d=inD(e.d);const k=d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();(evMap[k]=evMap[k]||[]).push({t:e.t,kind:e.kind});});
  WORK.forEach(w=>{const k=w.due.getFullYear()+'-'+w.due.getMonth()+'-'+w.due.getDate();(evMap[k]=evMap[k]||[]).push({t:w.k+': '+w.t,kind:'deadline'});});
  EXAMS.forEach(e=>{const d=inD(e.d);const k=d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();(evMap[k]=evMap[k]||[]).push({t:e.t,kind:'exam'});});
  Object.keys(CALEX).forEach(k=>{const [Y,M,D]=k.split('-').map(Number);(evMap[Y+'-'+M+'-'+D]=evMap[Y+'-'+M+'-'+D]||[]).push({t:CALEX[k],kind:'event'});});
  let cells='';
  for(let i=0;i<startDow;i++)cells+='<td class="other"></td>';
  const todayK=new Date().getFullYear()+'-'+new Date().getMonth()+'-'+new Date().getDate();
  for(let d=1;d<=dim;d++){
    const k=y+'-'+mo+'-'+d;
    const evs=evMap[k]||[];
    cells+='<td class="'+(k===todayK?'today':'')+'"><span class="dnum">'+d+'</span>'+evs.slice(0,3).map(e=>'<span class="ev-dot '+e.kind+'" title="'+esc(e.t)+'">'+esc(e.t)+'</span>').join('')+(evs.length>3?'<span class="muted">+'+(evs.length-3)+' more</span>':'')+'</td>';
  }
  const trail=(7-((startDow+dim)%7))%7;for(let i=0;i<trail;i++)cells+='<td class="other"></td>';
  const upcoming=EVENTS.slice().sort((a,b)=>a.d-b.d);
  m.innerHTML='<div class="fade"><div class="row" style="margin-bottom:12px;flex-wrap:wrap;gap:8px">'
  +'<button class="btn sm" onclick="calRef=new Date(calRef.getFullYear(),calRef.getMonth()-1,1);render()" aria-label="Previous month">'+ic('left')+'</button>'
  +'<b style="font-size:15px">'+['January','February','March','April','May','June','July','August','September','October','November','December'][mo]+' '+y+'</b>'
  +'<button class="btn sm" onclick="calRef=new Date(calRef.getFullYear(),calRef.getMonth()+1,1);render()" aria-label="Next month">'+ic('right')+'</button>'
  +'<button class="btn sm" onclick="calRef=new Date();render()">Today</button>'
  +(canManage()?'<button class="btn sm primary" style="margin-left:auto" onclick="addEvent()">'+ic('plus')+' Add event</button>':'')+'</div>'
  +'<div class="card" style="padding:10px"><table class="cal"><tr><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th><th>Sun</th></tr><tr>'+cells+'</tr></table></div>'
  +'<div class="card" style="margin-top:14px"><div class="card-hd">'+ic('calendar')+'<h3>Key dates</h3></div><div class="rowlist">'
  +upcoming.map(e=>{const d=inD(e.d);return '<div class="item"><span class="chip '+(e.kind==='exam'?'red':e.kind==='deadline'?'amber':'blue')+'">'+d.getDate()+' '+MON[d.getMonth()]+'</span><div class="grow"><div class="t">'+esc(e.t)+'</div><div class="s">'+esc(e.where)+'</div></div><span class="muted small">'+cdTxt(d.setHours(9,0,0,0)-Date.now())+'</span></div>';}).join('')
  +'</div></div></div>';
}
function addEvent(){openModal('Add event / deadline','<label>Title</label><input id="ev_t"><label>Date</label><input id="ev_d" type="date" min="'+new Date().toISOString().slice(0,10)+'"><label>Type</label><select id="ev_k"><option value="event">Event</option><option value="deadline">Deadline</option><option value="exam">Exam</option></select><label>Where</label><input id="ev_w">',false,'<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="saveEvent()">Add</button>');}
function saveEvent(){const t=$('#ev_t').value.trim(),dv=$('#ev_d').value;if(!t||!dv)return toast('Title and date required');
  const [Y,M,D]=dv.split('-').map(Number);CALEX[Y+'-'+M+'-'+(D-1)]=t;DB.set('calex',CALEX);
  EVENTS.push({id:'e'+Date.now(),t,d:Math.round((new Date(Y,M,D-1)-inD(0))/86400e3),where:$('#ev_w').value.trim()||'TBA',kind:$('#ev_k').value});
  closeModal();render();toast('Event added — class notified');}
/* ---------- MEMBERS ---------- */
function renderMembers(m){
  let q=memQ.toLowerCase();
  let list=MEMBERS.slice().sort((a,b)=>a.n.localeCompare(b.n));
  if(q)list=list.filter(x=>x.n.toLowerCase().includes(q)||x.adm.toLowerCase().includes(q));
  const per=10;const pages=Math.max(1,Math.ceil(list.length/per));memPage=Math.min(memPage,pages-1);
  const page=list.slice(memPage*per,memPage*per+per);
  m.innerHTML='<div class="fade"><div class="row" style="margin-bottom:12px;flex-wrap:wrap;gap:8px">'
  +'<input style="max-width:280px" placeholder="Search name or admission no…" value="'+esc(memQ)+'" oninput="memQ=this.value;memPage=0;clearTimeout(window._mt);window._mt=setTimeout(render,250)" aria-label="Search members">'
  +'<span class="chip grey">'+MEMBERS.length+' students</span>'
  +'<button class="btn sm" style="margin-left:auto" onclick="privacyModal()">'+ic('shield')+' My privacy settings</button></div>'
  +'<div class="card" style="padding:4px 16px 12px;overflow-x:auto"><table class="tbl"><tr><th></th><th>Name</th><th>Adm No.</th><th>Phone</th><th>Email</th><th>Hostel</th><th>Role</th></tr>'
  +page.map(x=>{const r=roleOf(x);const isMe=x.n===user.name&&user.adm===x.adm;
    return '<tr><td><span class="avatar" style="width:28px;height:28px;font-size:10.5px">'+x.n.split(' ').map(w=>w[0]).slice(0,2).join('')+'</span></td>'
    +'<td><b>'+esc(x.n)+'</b>'+(isMe?' <span class="chip gold">You</span>':'')+'</td><td class="muted">'+x.adm+'</td>'
    +'<td>'+(x.priv.phone||isMe?esc(x.phone):'<span class="muted">🔒 hidden</span>')+'</td>'
    +'<td>'+(x.priv.email||isMe?'<a style="color:var(--blue)" href="mailto:'+x.email+'">'+esc(x.email.split('@')[0])+'</a>':'<span class="muted">🔒 hidden</span>')+'</td>'
    +'<td>'+(x.priv.room||isMe?esc(x.room):'<span class="muted">🔒 hidden</span>')+'</td>'
    +'<td><span class="chip '+(r==='cr'?'gold':r==='admin'?'red':'grey')+'">'+(r==='cr'?'Class Rep':r==='admin'?'Admin':'Student')+'</span></td></tr>';
  }).join('')+'</table>'
  +'<div class="pager"><span>Page '+(memPage+1)+' of '+pages+'</span><button class="btn sm" onclick="if(memPage>0){memPage--;render()}" '+(memPage===0?'disabled':'')+'>'+ic('left')+' Prev</button><button class="btn sm" onclick="if(memPage<'+(pages-1)+'){memPage++;render()}" '+(memPage>=pages-1?'disabled':'')+'>Next '+ic('right')+'</button></div></div>'
  +'<p class="small muted" style="margin-top:10px">'+ic('shield')+' Every student controls what contact details classmates can see. 🔒 = hidden by that student.</p></div>';
}
function privacyModal(){
  openModal('My privacy settings','<p class="small muted" style="margin-bottom:10px">Choose what other classmates can see about you.</p>'
  +'<label style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" class="ck" id="p_phone" style="width:auto" '+(myPrivacy.phone?'checked':'')+'> Show my phone number</label>'
  +'<label style="display:flex;gap:10px;align-items:center;font-weight:600;margin-top:8px"><input type="checkbox" class="ck" id="p_email" style="width:auto" '+(myPrivacy.email?'checked':'')+'> Show my email</label>'
  +'<label style="display:flex;gap:10px;align-items:center;font-weight:600;margin-top:8px"><input type="checkbox" class="ck" id="p_room" style="width:auto" '+(myPrivacy.room?'checked':'')+'> Show my hostel room</label>',false,
  '<button class="btn primary" onclick="savePrivacy()">Save</button>');
}
function savePrivacy(){myPrivacy={phone:$('#p_phone').checked,email:$('#p_email').checked,room:$('#p_room').checked};DB.set('privacy',myPrivacy);
  const me=MEMBERS.find(x=>x.n===user.name);if(me)me.priv=myPrivacy;closeModal();render();toast('Privacy settings saved');}
