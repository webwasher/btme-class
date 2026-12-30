/**
 * ClassHub — pages/community.js
 * Discussions, Polls & anonymous suggestions, Class Fund, Gallery, Admin,
 and the app init() boot code.
 */

/* ---------- DISCUSSIONS ---------- */
function renderDisc(m){
  const threads=THREADS[discUnit]||[];
  m.innerHTML='<div class="fade"><div class="row" style="margin-bottom:12px;flex-wrap:wrap;gap:8px">'
  +'<select style="width:auto" onchange="discUnit=this.value;render()" aria-label="Choose unit">'+Object.keys(UNITS).map(u=>'<option value="'+u+'"'+(discUnit===u?' selected':'')+'>'+UNITS[u].code+' — '+UNITS[u].name+'</option>').join('')+'</select>'
  +'<button class="btn sm primary" style="margin-left:auto" onclick="newThread()">'+ic('plus')+' Ask a question</button></div>'
  +(threads.length?'<div class="cards">'+threads.map(t=>'<section class="card c6 clickable" onclick="openThread(\''+t.id+'\')" tabindex="0" onkeydown="if(event.key===\'Enter\')openThread(\''+t.id+'\')">'
    +'<div class="row">'+ic('msg')+'<div class="grow"><div class="t" style="white-space:normal;font-size:14px">'+esc(t.q)+'</div><div class="s">asked by '+esc(t.by)+' · '+relD(t.d)+'</div></div>'
    +'<span class="chip '+(t.replies.length?'gold':'grey')+'">'+t.replies.length+' repl'+(t.replies.length===1?'y':'ies')+'</span></div>'
    +(t.replies.length?'<p class="small muted" style="margin-top:8px;border-top:1px solid var(--line);padding-top:8px">Latest: '+esc(t.replies[t.replies.length-1].body.slice(0,110))+(t.replies[t.replies.length-1].body.length>110?'…':'')+'</p>':'')
    +'</section>').join('')+'</div>'
   :'<div class="card"><div class="empty">'+ic('chat')+'No questions yet for this unit.<br><button class="btn sm primary" onclick="newThread()">Be the first to ask</button></div></div>')+'</div>';
}
function openThread(id){
  const t=(THREADS[discUnit]||[]).find(x=>x.id===id);if(!t)return;discOpen=id;
  const body='<div style="font-weight:700;margin-bottom:4px">'+esc(t.q)+'</div><p class="small muted" style="margin-bottom:14px">asked by '+esc(t.by)+' · '+relD(t.d)+'</p>'
  +'<div class="rowlist">'+(t.replies.length?t.replies.map(r=>'<div class="item" style="align-items:flex-start"><span class="avatar" style="width:30px;height:30px;font-size:11px">'+esc(r.by.split(' ').map(w=>w[0]).slice(0,2).join(''))+'</span><div class="grow"><div class="small"><b>'+esc(r.by)+'</b> <span class="muted">· '+relD(r.d)+'</span></div><div style="margin-top:3px">'+esc(r.body)+'</div></div></div>').join(''):'<div class="empty">No replies yet</div>')+'</div>'
  +'<div style="margin-top:14px"><label class="small" style="font-weight:600">Your reply</label><textarea id="rp_b" rows="3" placeholder="Share notes, links or an explanation…"></textarea><button class="btn primary sm" style="margin-top:8px" onclick="postReply(\''+discUnit+'\',\''+t.id+'\')">'+ic('msg')+' Post reply</button></div>';
  openModal(UNITS[discUnit].code+' — discussion',body,true);
}
function postReply(u,tid){const b=$('#rp_b').value.trim();if(!b)return toast('Write something first');
  const t=THREADS[u].find(x=>x.id===tid);t.replies.push({by:user.name,d:0,body:b});DB.set('threads',THREADS);
  openThread(tid);toast('Reply posted');renderDisc($('#main'));}
function newThread(){openModal('Ask a question — '+UNITS[discUnit].code,'<label>Your question</label><textarea id="t_q" rows="3" placeholder="Be specific — include the topic or slide number."></textarea>',false,'<button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="postThread()">Post</button>');}
function postThread(){const q=$('#t_q').value.trim();if(!q)return toast('Type your question');
  THREADS[discUnit]=THREADS[discUnit]||[];THREADS[discUnit].unshift({id:'t'+Date.now(),q,by:user.name,d:0,replies:[]});DB.set('threads',THREADS);
  closeModal();render();toast('Question posted — classmates will see it');}
/* ---------- POLLS & SUGGESTIONS ---------- */
function renderPolls(m){
  const total=poll.opts.reduce((s,o)=>s+o.v,0);
  m.innerHTML='<div class="fade"><div class="cards">'
  +'<section class="card c6"><div class="card-hd">'+ic('chart')+'<h3>Active poll</h3><span class="chip amber">'+(poll.closed?'closed':'closes '+cdTxt(poll.closes-Date.now()))+'</span></div>'
  +'<div style="font-weight:700;margin-bottom:12px">'+esc(poll.q)+'</div>'
  +poll.opts.map((o,i)=>{const pc=total?Math.round(o.v/total*100):0;const mine=vote===i;
    return '<div class="poll-opt">'+(vote===null&&!poll.closed
      ?'<button class="btn sm block" style="justify-content:space-between" onclick="votePoll('+i+')"><span>'+esc(o.t)+'</span><span class="muted">Vote →</span></button>'
      :'<div class="row small"><b>'+esc(o.t)+(mine?' <span class="chip gold">your vote</span>':'')+'</b><span class="muted" style="margin-left:auto">'+pc+'% · '+o.v+' votes</span></div><div class="poll-bar"><i style="width:'+pc+'%"></i></div>')
    +'</div>';}).join('')
  +'<p class="small muted" style="margin-top:10px">'+total+' votes · one vote per student'+(canManage()&&!poll.closed?' · <button class="link" style="color:var(--red);font-weight:600" onclick="closePoll()">Close poll</button>':'')+'</p></section>'
  +(canManage()?'<section class="card c6"><div class="card-hd">'+ic('plus')+'<h3>Start a new poll</h3></div><label>Question</label><input id="np_q"><label>Options (comma separated)</label><input id="np_o" placeholder="Option A, Option B, Option C"><button class="btn primary sm" style="margin-top:10px" onclick="newPoll()">'+ic('check')+' Launch</button></section>':'')
  +'<section class="card c'+(canManage()?12:6)+'"><div class="card-hd">'+ic('msg')+'<h3>Anonymous suggestion box</h3><span class="chip grey">'+SUGG.filter(s=>s.status==='open').length+' open</span></div>'
  +'<div class="row" style="margin-bottom:12px"><textarea id="sg_b" rows="2" placeholder="Suggest anything — it is completely anonymous…"></textarea><button class="btn primary sm" onclick="postSugg()">'+ic('up')+' Send</button></div><div class="rowlist">'
  +SUGG.slice().sort((a,b)=>b.d-a.d).map(s=>'<div class="item" style="align-items:flex-start">'+ic('msg')+'<div class="grow"><div>'+esc(s.body)+'</div><div class="small muted" style="margin-top:4px">Anonymous · '+relD(s.d)+' · <span class="chip '+(s.status==='responded'?'green':'amber')+'">'+(s.status==='responded'?'Responded':'Under review')+'</span></div>'
  +(s.resp?'<div class="small" style="background:var(--greenbg);color:var(--green);border-radius:9px;padding:7px 10px;margin-top:7px">↪ '+esc(s.resp)+'</div>':'')
  +(canManage()&&s.status==='open'?'<div class="row" style="margin-top:7px;gap:6px"><input id="sr_'+s.id+'" placeholder="Respond as class rep…" style="max-width:300px"><button class="btn sm primary" onclick="respSugg(\''+s.id+'\')">Reply</button></div>':'')
  +'</div></div>').join('')+'</div></section>'
  +'</div></div>';
}
function newPoll(){const q=$('#np_q').value.trim();const o=$('#np_o').value.split(',').map(s=>s.trim()).filter(Boolean);
  if(!q||o.length<2)return toast('Need a question and at least 2 options');
  poll={q,opts:o.map(t=>({t,v:0})),closes:inD(7).getTime(),closed:false};vote=null;DB.set('vote',null);DB.set('poll',poll);render();toast('Poll launched — class notified');}
function closePoll(){poll.closed=true;DB.set('poll',poll);render();toast('Poll closed');}
function postSugg(){const b=$('#sg_b').value.trim();if(!b)return toast('Write your suggestion first');
  SUGG.unshift({id:'s'+Date.now(),body:b,d:0,status:'open',resp:''});DB.set('sugg',SUGG);render();toast('Sent — thank you. Your name is not recorded.');}
function respSugg(id){const s=SUGG.find(x=>x.id===id);const r=$('#sr_'+id).value.trim();if(!r)return toast('Type a response');
  s.status='responded';s.resp=r;DB.set('sugg',SUGG);render();toast('Response posted anonymously');}
/* ---------- CLASS FUND ---------- */
function renderFund(m){
  const inAmt=FUND.filter(f=>f.type==='Contribution').reduce((s,f)=>s+f.amt,0);
  const outAmt=FUND.filter(f=>f.type==='Expense').reduce((s,f)=>s+f.amt,0);
  const mine=FUND.filter(f=>f.adm===user.adm&&f.type==='Contribution');
  const myTot=mine.reduce((s,f)=>s+f.amt,0);
  const list=(fundTab==='mine'?mine:fundTab==='in'?FUND.filter(f=>f.type==='Contribution'):fundTab==='out'?FUND.filter(f=>f.type==='Expense'):FUND.slice()).sort((a,b)=>b.d-a.d);
  const per=8;const pages=Math.max(1,Math.ceil(list.length/per));
  const page=list.slice(0,per);
  m.innerHTML='<div class="fade"><div class="cards">'
  +'<section class="card c12"><div class="stats">'
  +'<div class="stat"><b>'+inAmt.toLocaleString()+'</b><span>Contributions (KSh)</span></div>'
  +'<div class="stat"><b>'+outAmt.toLocaleString()+'</b><span>Expenses (KSh)</span></div>'
  +'<div class="stat"><b style="color:var(--gold)">'+(inAmt-outAmt).toLocaleString()+'</b><span>Balance (KSh)</span></div>'
  +'</div>'
  +(user.role==='student'
    ?'<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><span class="chip gold">You have paid KSh '+myTot.toLocaleString()+'</span>'
    +(myTot<2000?'<span class="chip amber">Trip deposit KSh 1,500 + registration KSh 500 expected</span>':'<span class="chip green">All up to date 🎉</span>')+'</div>'
    :'<div class="row" style="margin-top:12px;gap:8px"><button class="btn sm primary" onclick="addTx()">'+ic('plus')+' Record transaction</button><button class="btn sm" onclick="exportFund()">'+ic('dl')+' Export CSV</button></div>')
  +'</section>'
  +'<section class="card c12"><div class="card-hd">'+ic('wallet')+'<h3>Transactions</h3>'
  +'<div class="tt-tabs" style="margin-left:auto">'+[['all','All'],['in','Contributions'],['out','Expenses'],['mine','My payments']].map(t=>'<button class="tab'+(fundTab===t[0]?' active':'')+'" onclick="fundTab=\''+t[0]+'\';render()">'+t[1]+'</button>').join('')+'</div></div>'
  +(page.length?'<div class="rowlist">'+page.map(f=>'<div class="item"><span class="chip '+(f.type==='Contribution'?'green':'red')+'">'+f.type+'</span>'
    +'<div class="grow"><div class="t">'+esc(f.who)+(f.adm!=='—'?' <span class="muted small">'+f.adm+'</span>':'')+'</div><div class="s">'+esc(f.note)+' · '+relD(f.d)+'</div></div>'
    +'<b style="color:'+(f.type==='Contribution'?'var(--green)':'var(--red)')+'">'+(f.type==='Contribution'?'+':'−')+'KSh '+f.amt.toLocaleString()+'</b></div>').join('')+'</div>'
   :'<div class="empty">'+ic('wallet')+'Nothing here yet.</div>')
  +'</section></div>'
  +'<p class="small muted" style="margin-top:10px">'+ic('shield')+' Students see their own payments and class totals only. Records are editable by the class rep; everything is exported for transparency.</p></div>';
}
function addTx(){openModal('Record transaction','<label>Type</label><select id="tx_t"><option>Contribution</option><option>Expense</option></select><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label>Student name (contributions)</label><input id="tx_w" placeholder="e.g. Peter Kimani"></div><div><label>Admission no.</label><input id="tx_a" placeholder="CS2/0003"></div></div><label>Amount (KSh)</label><input id="tx_m" type="number" value="1500"><label>Note</label><input id="tx_n" placeholder="e.g. Trip deposit">',false,'<button class="btn primary" onclick="saveTx()">Record</button>');}
function saveTx(){const t=$('#tx_t').value;const amt=+$('#tx_m').value;if(!amt)return toast('Enter an amount');
  FUND.unshift({id:'f'+Date.now(),who:t==='Contribution'?($('#tx_w').value.trim()||'Anonymous'):user.name,adm:t==='Contribution'?($('#tx_a').value.trim()||'—'):user.adm,type:t,amt,d:0,note:$('#tx_n').value.trim()||'—'});
  DB.set('fund',FUND);closeModal();render();toast('Transaction recorded');}
function exportFund(){const rows=[['Name','Adm','Type','Amount','When','Note']].concat(FUND.slice().sort((a,b)=>b.d-a.d).map(f=>{const d=inD(f.d);return [f.who,f.adm,f.type,f.amt,d.toISOString().slice(0,10),f.note];}));
  download('class-fund.csv',rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n'),'text/csv');}
/* ---------- GALLERY ---------- */
function renderGallery(m){
  m.innerHTML='<div class="fade"><div class="row" style="margin-bottom:12px"><span class="chip grey">'+GALLERY.length+' photos</span><span class="muted small">Tap a photo to view it large.</span></div>'
  +'<div class="gal">'+GALLERY.map((p,i)=>'<button class="gal-item '+p.g+'" onclick="lightbox('+i+')" aria-label="Photo: '+esc(p.t)+'"><span class="em">'+p.em+'</span><span class="cap">'+esc(p.t)+'</span></button>').join('')+'</div>'
  +'<p class="small muted" style="margin-top:12px">'+ic('shield')+' In the live app photos are stored in Supabase Storage with class-only read access.</p></div>';
}
function lightbox(i){galOpen=i;const p=GALLERY[i];
  openModal('Photo '+(i+1)+' of '+GALLERY.length,'<div class="'+p.g+'" style="border-radius:12px;height:min(46dvh,420px);display:grid;place-items:center"><span style="font-size:64px">'+p.em+'</span></div><p style="text-align:center;font-weight:600;margin-top:10px">'+esc(p.t)+'</p>',false,
  '<button class="btn" onclick="lightbox('+(i===0?GALLERY.length-1:i-1)+')">'+ic('left')+' Prev</button><button class="btn primary" onclick="lightbox('+(i===GALLERY.length-1?0:i+1)+')">Next '+ic('right')+'</button>');}
/* ---------- ADMIN ---------- */
function renderAdmin(m){
  const users=MEMBERS.slice().sort((a,b)=>a.n.localeCompare(b.n));
  m.innerHTML='<div class="fade"><div class="row" style="margin-bottom:12px;flex-wrap:wrap;gap:8px"><span class="chip red">Admin only</span><span class="muted small">Manage users, roles and units.</span><button class="btn sm primary" style="margin-left:auto" onclick="toast(\'Demo: new students sign up with invite code \'+\''+INVITE_CODE+'\')">'+ic('plus')+' Add user</button></div>'
  +'<div class="card" style="padding:4px 16px 12px;overflow-x:auto"><table class="tbl"><tr><th>Name</th><th>Adm No.</th><th>Email</th><th>Role</th></tr>'
  +users.map(x=>{const r=roleOf(x);return '<tr><td><b>'+esc(x.n)+'</b></td><td class="muted">'+x.adm+'</td><td class="muted">'+esc(x.email)+'</td>'
  +'<td><select style="width:auto;padding:5px 8px" onchange="setRole('+x.id+',this.value)" aria-label="Role for '+esc(x.n)+'">'
  +[['student','Student'],['cr','Class Rep'],['admin','Admin']].map(o=>'<option value="'+o[0]+'"'+(r===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></td></tr>';}).join('')
  +'</table></div>'
  +'<div class="card" style="margin-top:14px"><div class="card-hd">'+ic('book')+'<h3>Units</h3></div><div class="rowlist">'
  +Object.keys(UNITS).map(u=>'<div class="item"><span class="chip gold">'+UNITS[u].code+'</span><div class="grow"><div class="t">'+esc(UNITS[u].name)+'</div><div class="s">'+esc(UNITS[u].lec)+' · '+UNITS[u].topics.length+' outline topics</div></div><button class="btn sm" onclick="editOutline(\''+u+'\')">'+ic('edit')+' Outline</button></div>').join('')
  +'</div></div></div>';
}
function setRole(id,r){roleOverrides[id]=r;DB.set('roles',roleOverrides);toast('Role updated');}
/* ---------- init ---------- */
(function init(){
  const saved=DB.get('theme',null)||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
  setTheme(saved);
  if(user)enterApp();
})();
