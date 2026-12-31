/**
 * ClassHub — data.js
 * CONFIG (class name, college, invite code, upload limits) + all sample data:
 units, timetable, announcements, assignments, resources, events, members, fund, threads,
 gallery, suggestions. Edit this file to rebrand for another class.
 */

'use strict';
/* =====================================================================
   ClassHub — Bachelor of technology in mechanical engineering Year 3, technical university of mombasa. Demo build with sample data + localStorage.
   CONFIG — change these three lines to rebrand for any class.
===================================================================== */

const CLASS_NAME='bachelor of technology in mechanical engineering · Year 3';
const COLLEGE='technical university of mombasa';
const INVITE_CODE='BTME-2024';
const UPLOAD_MAX_MB=10;
const UPLOAD_TYPES=['pdf','doc','docx','ppt','pptx','jpg','jpeg','png','zip'];

/* ---------- tiny helpers ---------- */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DB={get(k,d){try{const v=localStorage.getItem('cs2.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('cs2.'+k,JSON.stringify(v))}catch(e){}}};
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmtD=d=>DAYS[d.getDay()].slice(0,3)+', '+d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear();
const fmtDT=d=>d.getDate()+' '+MON[d.getMonth()]+', '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
const inH=h=>new Date(Date.now()+h*3600000);
const inD=d=>new Date(Date.now()+d*86400000);
function cdTxt(ms){if(ms<=0)return 'now';const t=Math.floor(ms/60000);const d=Math.floor(t/1440),h=Math.floor((t%1440)/60),m=t%60;if(d>0)return d+'d '+h+'h';if(h>0)return h+'h '+m+'m';return m+'m';}
function urgCls(due){const ms=due-Date.now();if(ms<0)return 'red';if(ms<48*3600e3)return 'red';if(ms<120*3600e3)return 'amber';return 'green';}
const dayKey=d=>((d.getDay()+6)%7); // Mon=0..Sun=6
function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;$('#toasts').appendChild(t);setTimeout(()=>t.remove(),2600);}
function download(name,content,type){const b=new Blob([content],{type:type||'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Downloading '+name);}


/* ---------- icons (feather-style inline SVG) ---------- */
const P={
home:'<path d="M3 9.5 12 3l9 6.5V20a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 20z"/><path d="M9 21v-8h6v8"/>',
calendar:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
mega:'<path d="M3 10v4l11 4.5V5.5L3 10z"/><path d="M14 8.5a4.5 4.5 0 0 1 0 7"/><path d="M6 15v4"/>',
clip:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 13h6M9 17h4"/>',
folder:'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
book:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8.5z"/>',
chart:'<path d="M18 20V10M12 20V4M6 20v-6"/>',
wallet:'<rect x="2" y="5" width="20" height="15" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>',
image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
search:'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/>',
moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
x:'<path d="M18 6 6 18M6 6l12 12"/>',
out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
dl:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
up:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
check:'<path d="M20 6 9 17l-5-5"/>',
pin:'<path d="M12 17v5"/><path d="M9 3h6l-1 8 3 3v2H7v-2l3-3-1-8z"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
edit:'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z"/>',
left:'<path d="M15 18l-6-6 6-6"/>',
right:'<path d="M9 18l6-6-6-6"/>',
alert:'<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
eye:'<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
};
function ic(n,cls){return '<svg class="ic '+(cls||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(P[n]||'')+'</svg>';}

/* ---------- sample data ---------- */
const UNITS={
 TMC4315:{code:'TMC 4315',name:'ENG. THERM. 2',lec:'Mr. OYUGI',email:'georoys77@gmail.com',phone:'+254 725 753 700',venue:'FET 109',topics:['Arrays, linked lists & complexity','Stacks & queues','Trees: BST, AVL, B-trees','Sorting & searching algorithms','Hash tables','Graphs & shortest paths']},


 TMC4311:{code:'TMC 4311',name:'ENG. DESIGN 1',lec:'Mr. MUTIE',email:'l.achieng@westview.ac.ke',phone:'+254 733 218 405',venue:'MB 16',topics:['HTML5 & semantic markup','CSS: flexbox, grid, responsive design','JavaScript fundamentals','DOM & events','Forms, validation & accessibility','Intro to hosting & deployment']},


 DCS2203:{code:'DCS 2203',name:'Database Systems',lec:'Mr. James Kimani',email:'j.kimani@westview.ac.ke',phone:'+254 701 665 240',office:'Block B, Office 21',topics:['Relational model & ER diagrams','SQL: DDL, DML, joins','Normalization (1NF–3NF)','Transactions & concurrency','Indexes & query tuning','Intro to NoSQL']},


 DCS2204:{code:'DCS 2204',name:'Discrete Mathematics',lec:'Dr. Miriam Wanjiru',email:'m.wanjiru@westview.ac.ke',phone:'+254 726 990 134',office:'Block A, Office 3',topics:['Logic & proofs','Sets, relations & functions','Combinatorics','Graph theory','Number theory & modular arithmetic','Recurrence relations']},


 DCS2205:{code:'DCS 2205',name:'OOP with Java',lec:'Mr. Patrick Mutua',email:'p.mutua@westview.ac.ke',phone:'+254 714 502 876',office:'Block C, Office 15',topics:['Classes, objects & constructors','Inheritance & polymorphism','Interfaces & abstract classes','Collections framework','Exceptions & file I/O','GUI basics (Swing)']},


 DCS2206:{code:'DCS 2206',name:'Computer Networks',lec:'Ms. Esther Naliaka',email:'e.naliaka@westview.ac.ke',phone:'+254 720 477 319',office:'Block B, Office 9',topics:['OSI & TCP/IP models','IP addressing & subnetting','Switching & routing basics','Wireless networks','Network security essentials','Troubleshooting labs']},
};




/* Timetable keyed Mon=1..Fri=5 as in JS getDay() */
const TT_BASE={
 1:[{s:'07:00',e:'10:00',u:'TMC4315',room:'MB 03',type:'Lecture'},
    {s:'10:00',e:'13:00',u:'TMC4311',room:'MB 16',type:'Lecture'},
    {s:'14:00',e:'17:00',u:'TEE4341',room:'MB 03',type:'Lecture'}],
 
 2:[{s:'07:00',e:'10:00',u:'NIL2027',room:'HOME',type:'HOME'},
    {s:'10:00',e:'13:00',u:'TMC4311',room:'FET 108',type:'Lecture'},
    {s:'14:00',e:'17:00',u:'TMC4311',room:'LAB',type:'Practical'}],
 
 3:[{s:'07:00',e:'10:00',u:'TMC 4319',room:'FET 109',type:'Lecture'},
    {s:'14:00',e:'16:00',u:'TMC 4317',room:'MB 02',type:'Lecture',status:'moved',note:'Moved to Fri 14:00–16:00, Room MB 02'},
    {s:'16:00',e:'18:00',u:'TMC4301',room:'LAB',type:'Practical'}],
 
 4:[{s:'07:00',e:'10:00',u:'TMC4315',room:'LAB',type:'Lecture'},
    {s:'11:00',e:'13:00',u:'DCS2206',room:'Lab 4',type:'Practical'},
    {s:'14:00',e:'17:00',u:'DCS2205',room:'Lab 1',type:'Practical'}],
 
 5:[{s:'07:00',e:'10:00',u:'NIL2027',room:'HOME',type:'CAT'},
    {s:'11:00',e:'13:00',u:'DCS2201',room:'B12',type:'Lecture'},
    {s:'14:00',e:'16:00',u:'DCS2202',room:'A2',type:'Lecture',note:'Rescheduled from Wed'}],
};

let TT=DB.get('tt',null); if(!TT){TT=TT_BASE;DB.set('tt',TT);}
const ANN=[
 {id:'a1',t:'DCS 2204 Discrete Maths CAT on Friday',b:'The DCS 2204 CAT will be held this Friday at 09:00 in Room B8 as scheduled on the timetable. It covers weeks 1–5 (logic, sets, relations, combinatorics). Bring your student ID — no ID, no entry.',cat:'Exam',d:0,pin:true,by:'Faith Wanjiru'},
 {id:'a2',t:'Class trip deposit due next Wednesday',b:'Please send KSh 1,500 (trip deposit) to the class treasurer by Wednesday next week. Paybill 400200, account: your admission number. Receipts will be posted in the Class Fund section automatically.',cat:'Event',d:0,pin:true,by:'Faith Wanjiru'},
 {id:'a3',t:'Wed DCS 2202 lecture moved to Friday 2–4 p.m.',b:'Ms Achieng will be attending a curriculum workshop on Wednesday. The Web Development lecture moves to Friday 14:00–16:00 in Room A2. Please update your personal plans.',cat:'Timetable',d:1,pin:true,by:'Faith Wanjiru'},
 {id:'a4',t:'Lab 3 closed for maintenance Thursday',b:'Networking Lab 3 is under maintenance on Thursday, so the DCS 2206 practical moves to Lab 4 for this week only.',cat:'General',d:2,by:'Faith Wanjiru'},
 {id:'a5',t:'Class photo session after Friday lecture',b:'We are refreshing the class gallery! Meet at the quadrangle right after the Friday 11:00 lecture. Wear something decent — the photo goes on the noticeboard too.',cat:'Event',d:3,by:'Faith Wanjiru'},
 {id:'a6',t:'Draft end-sem exam timetable released',b:'The exams office has published the draft timetable on the student portal. Check for clashes and report to your class rep by Friday so corrections can be filed early.',cat:'Exam',d:5,by:'Faith Wanjiru'},
];
const WORK=[
 {id:'w1',t:'CAT 1 — Discrete Mathematics',u:'DCS2204',k:'CAT',due:inH(26),room:'B8',desc:'Written CAT, weeks 1–5. Calculators allowed.'},
 {id:'w2',t:'Assignment 2 — AVL Tree Implementation',u:'DCS2201',k:'Assignment',due:inH(50),att:'avl-starter.zip',desc:'Implement insert + rotations. Submit via portal.'},
 {id:'w3',t:'CAT 2 — Database Systems',u:'DCS2203',k:'CAT',due:inH(98),room:'B12',desc:'SQL joins & normalization.'},
 {id:'w4',t:'Assignment 3 — Portfolio Website',u:'DCS2202',k:'Assignment',due:inD(9),desc:'Deploy a responsive portfolio. URL to be submitted.'},
 {id:'w5',t:'Group Presentation — Network Topologies',u:'DCS2206',k:'Assignment',due:inD(13),att:'presentation-brief.pdf',desc:'Groups of 5. 10 minutes + questions.'},
 {id:'w6',t:'Assignment 1 — Java Inheritance Worksheet',u:'DCS2205',k:'Assignment',due:inH(-30),desc:'Was due last week — late submissions carry a penalty.'},
];
const RES=[
 {id:'r1',name:'AVL & Red-Black Trees — Full Notes',u:'DCS2201',topic:'Trees',kind:'Notes',by:'Mr. David Okoth',d:-12,size:'2.4 MB',ext:'pdf'},
 {id:'r2',name:'Sorting Algorithms Cheatsheet',u:'DCS2201',topic:'Sorting',kind:'Notes',by:'Faith Wanjiru',d:-9,size:'0.6 MB',ext:'pdf'},
 {id:'r3',name:'DCS 2201 CAT 1 — 2025 Past Paper',u:'DCS2201',topic:'Assessment',kind:'Past Paper',by:'Brian Otieno',d:-30,size:'0.9 MB',ext:'pdf'},
 {id:'r4',name:'DCS 2201 Endsem 2024 Paper',u:'DCS2201',topic:'Assessment',kind:'Past Paper',by:'Faith Wanjiru',d:-45,size:'1.1 MB',ext:'pdf'},
 {id:'r5',name:'Flexbox & Grid Lab Manual',u:'DCS2202',topic:'CSS Layout',kind:'Notes',by:'Ms. Lucy Achieng',d:-7,size:'3.2 MB',ext:'pdf'},
 {id:'r6',name:'Portfolio Site Brief & Rubric',u:'DCS2202',topic:'Assignment',kind:'Notes',by:'Ms. Lucy Achieng',d:-5,size:'0.3 MB',ext:'pdf'},
 {id:'r7',name:'DCS 2202 Endsem 2024 Paper',u:'DCS2202',topic:'Assessment',kind:'Past Paper',by:'Kevin Mutua',d:-50,size:'1.4 MB',ext:'pdf'},
 {id:'r8',name:'Normalization — Worked Examples',u:'DCS2203',topic:'Normalization',kind:'Notes',by:'Mr. James Kimani',d:-10,size:'1.8 MB',ext:'pdf'},
 {id:'r9',name:'ER Modelling Slides',u:'DCS2203',topic:'ER Diagrams',kind:'Notes',by:'Mr. James Kimani',d:-14,size:'4.0 MB',ext:'ppt'},
 {id:'r10',name:'DCS 2203 CAT 2 — 2025 Past Paper',u:'DCS2203',topic:'Assessment',kind:'Past Paper',by:'Grace Achieng',d:-20,size:'0.7 MB',ext:'pdf'},
 {id:'r11',name:'Graph Theory Notes',u:'DCS2204',topic:'Graph theory',kind:'Notes',by:'Dr. Miriam Wanjiru',d:-6,size:'2.1 MB',ext:'pdf'},
 {id:'r12',name:'DCS 2204 Endsem 2024 Paper',u:'DCS2204',topic:'Assessment',kind:'Past Paper',by:'Faith Wanjiru',d:-60,size:'0.8 MB',ext:'pdf'},
 {id:'r13',name:'Java OOP Worksheet Pack (weeks 1–6)',u:'DCS2205',topic:'Collections',kind:'Notes',by:'Mr. Patrick Mutua',d:-8,size:'1.5 MB',ext:'pdf'},
 {id:'r14',name:'DCS 2205 Endsem 2024 Paper',u:'DCS2205',topic:'Assessment',kind:'Past Paper',by:'Victor Omondi',d:-55,size:'0.9 MB',ext:'pdf'},
 {id:'r15',name:'Subnetting Cheatsheet + Practice',u:'DCS2206',topic:'Subnetting',kind:'Notes',by:'Ms. Esther Naliaka',d:-4,size:'0.5 MB',ext:'pdf'},
 {id:'r16',name:'DCS 2206 CAT 1 — 2025 Past Paper',u:'DCS2206',topic:'Assessment',kind:'Past Paper',by:'Diana Njeri',d:-25,size:'0.6 MB',ext:'pdf'},
];
const EVENTS=[
 {id:'e1',t:'Hackathon (Inter-college)',d:5,where:'Multipurpose Hall',kind:'event'},
 {id:'e2',t:'Class trip deposit deadline',d:12,where:'Paybill 400200',kind:'deadline'},
 {id:'e3',t:'Career talk — alumni panel',d:2,where:'Auditorium, 2 p.m.',kind:'event'},
 {id:'e4',t:'Sports Day',d:18,where:'Main field',kind:'event'},
 {id:'e5',t:'End-semester exams begin',d:25,where:'Exam halls',kind:'exam'},
];
let CALEX=DB.get('calex',{}); // custom calendar entries by iso date
const EXAMS=[{t:'DCS 2201 exam',d:26},{t:'DCS 2203 exam',d:28},{t:'DCS 2204 exam',d:31},{t:'DCS 2205 exam',d:33},{t:'DCS 2202 exam',d:35},{t:'DCS 2206 exam',d:37}];
const POLL_BASE={q:'Where should this year\u2019s class trip go?',opts:[{t:'Diani Beach',v:14},{t:'Naivasha',v:9},{t:'Nakuru',v:7}],closes:inD(6).getTime(),closed:false};
let SUGG=DB.get('sugg',[
 {id:'s1',body:'Could the CR share recording links after every lecture? Some of us commute long distances.',d:-3,status:'responded',resp:'Good idea — lecturers were asked; recordings will be posted in Resources where allowed.'},
 {id:'s2',body:'Please add a dustbin near Lab 3 corridor. It gets messy before 8 a.m. classes.',d:-6,status:'responded',resp:'Raised with the estate office on Monday. Two bins placed; thank you!'},
 {id:'s3',body:'The Friday timetable is too packed. Can we request the CAT to move to Wednesday?',d:-1,status:'open',resp:''},
 {id:'s4',body:'More past papers for DCS 2205 please — only one is on the portal.',d:-2,status:'open',resp:''},
]);
let THREADS=DB.get('threads',null)||{
 DCS2201:[{id:'t1',q:'How exactly do AVL rotations rebalance after an LL insert?',by:'Brian Otieno',d:-2,replies:[{by:'Faith Wanjiru',d:-2,body:'After an LL insert you do a single right rotation at the first unbalanced node. Dr. Okoth drew the case table on slide 18 of the trees notes.'},{by:'Mr. David Okoth',d:-1,body:'Correct. Also remember to update heights bottom-up after rotating. The cheatsheet in Resources covers all four cases.'}]},{id:'t2',q:'What topics usually appear in the DCS 2201 CAT?',by:'Kevin Mutua',d:-5,replies:[{by:'Diana Njeri',d:-5,body:'Last year\u2019s CAT (in Resources) was mostly complexity analysis + one linked-list trace.'}]}],
 DCS2202:[{id:'t3',q:'Flexbox or CSS Grid for the portfolio site layout?',by:'Grace Achieng',d:-1,replies:[{by:'Faith Wanjiru',d:-1,body:'Grid for the overall page skeleton, flexbox inside components. That combo is what the rubric mentions under "responsive design".'}]}],
 DCS2203:[{id:'t4',q:'Is a table in 2NF automatically in 1NF?',by:'Victor Omondi',d:-3,replies:[{by:'Samuel Kariuki',d:-3,body:'Yes — 2NF requires 1NF first. Normal forms stack: each level implies the ones below it.'},{by:'Mr. James Kimani',d:-2,body:'Well put. But watch out: a table can satisfy 2NF tests yet still have transitive dependencies — that\u2019s what 3NF catches.'}]}],
};
const GALLERY=[
 {t:'Orientation hike — Mt. Longonot',em:'⛰️',g:'g1'},{t:'Hackathon night, 2 a.m.',em:'💻',g:'g5'},
 {t:'Database practical, Lab 2',em:'🗄️',g:'g3'},{t:'Class trip — Naivasha boat ride',em:'⛵',g:'g6'},
 {t:'Sports Day relay team',em:'🏆',g:'g4'},{t:'Cultural day group photo',em:'🎭',g:'g2'},
 {t:'Networking lab session',em:'🔌',g:'g6'},{t:'Java demo day',em:'☕',g:'g1'},
 {t:'Career talk with alumni',em:'🎤',g:'g5'},{t:'Freshers\u2019 bootcamp',em:'🎒',g:'g4'},
 {t:'Web portfolio showcase',em:'🌐',g:'g2'},{t:'End of semester party',em:'🎉',g:'g3'},
];
const NAMES=['Amina Yusuf','Faith Wanjiru','Peter Kimani','Grace Achieng','Brian Otieno','Kevin Mutua','Diana Njeri','Samuel Kariuki','Joy Nasimiyu','Victor Omondi','Cynthia Chebet','Eric Mwangi','Linda Atieno','Duncan Kiptoo','Sharon Wafula','Felix Otieno','Hellen Mutinda','George Njoroge','Stella Kemunto','Moses Barasa','Rita Chelangat','Simon Mbugua','Vivian Adhiambo','Timothy Kipchumba','Caroline Muthoni','Oscar Ochieng','Nancy Wairimu','Denis Kipruto','Beverly Shikuku','Antony Mwendwa','Purity Gakuo','Lawrence Kirui','Maureen Awuor','Steve Kilonzo','Betty Kerubo','Charles Maina','Wendy Moraa','Hassan Abdi','Lydia Chepkemoi','Jacob Onduso','Christine Nduta','Bramuel Magak','Sylvia Anyango','Gordon Rotich','Neema Mcharo'];
const MEMBERS=NAMES.map((n,i)=>({id:i+1,n,adm:'CS2/'+String(i+1).padStart(4,'0'),phone:'+254 7'+String(10+(i%80)).padStart(2,'0')+' '+(100+((i*37)%900))+' '+String(100+((i*53)%900)),email:n.toLowerCase().split(' ')[0].slice(0,1)+'.'+n.toLowerCase().split(' ')[1]+'@student.westview.ac.ke',room:'H'+(2+Math.floor(i/12))+'-'+(i%30+1),priv:{phone:i%5!==0,email:i%7!==0,room:i%4!==0},role:'student'}));
const FUND=DB.get('fund',null)||[
 {id:'f1',who:'Peter Kimani',adm:'CS2/0003',type:'Contribution',amt:1500,d:-14,note:'Trip deposit'},
 {id:'f2',who:'Grace Achieng',adm:'CS2/0004',type:'Contribution',amt:1500,d:-14,note:'Trip deposit'},
 {id:'f3',who:'Brian Otieno',adm:'CS2/0005',type:'Contribution',amt:1500,d:-13,note:'Trip deposit'},
 {id:'f4',who:'Joy Nasimiyu',adm:'CS2/0009',type:'Contribution',amt:500,d:-12,note:'Registration fee'},
 {id:'f5',who:'Faith Wanjiru',adm:'CS2/0002',type:'Contribution',amt:1500,d:-12,note:'Trip deposit'},
 {id:'f6',who:'Victor Omondi',adm:'CS2/0010',type:'Contribution',amt:1500,d:-11,note:'Trip deposit'},
 {id:'f7',who:'Cynthia Chebet',adm:'CS2/0011',type:'Contribution',amt:1000,d:-10,note:'Trip deposit'},
 {id:'f8',who:'Eric Mwangi',adm:'CS2/0012',type:'Contribution',amt:1500,d:-9,note:'Trip deposit'},
 {id:'f9',who:'Duncan Kiptoo',adm:'CS2/0014',type:'Contribution',amt:750,d:-8,note:'Printing — project booklets'},
 {id:'f10',who:'Class Fund',adm:'—',type:'Expense',amt:2500,d:-8,note:'Printing — project booklets'},
 {id:'f11',who:'Sharon Wafula',adm:'CS2/0015',type:'Contribution',amt:1500,d:-7,note:'Trip deposit'},
 {id:'f12',who:'Felix Otieno',adm:'CS2/0016',type:'Contribution',amt:1500,d:-6,note:'Trip deposit'},
 {id:'f13',who:'Class Fund',adm:'—',type:'Expense',amt:12000,d:-5,note:'Bus hire quote — Naivasha trip'},
 {id:'f14',who:'Hellen Mutinda',adm:'CS2/0017',type:'Contribution',amt:1500,d:-4,note:'Trip deposit'},
 {id:'f15',who:'Brian Otieno',adm:'CS2/0005',type:'Contribution',amt:500,d:-3,note:'Registration fee'},
 {id:'f16',who:'Class Fund',adm:'—',type:'Expense',amt:1800,d:-2,note:'First-aid kit for trip'},
 {id:'f17',who:'Evans Mugendi',adm:'BTME/018J/2024',type:'Contribution',amt:1500,d:-1,note:'Trip deposit'},
 {id:'f18',who:'Isaack Kimani',adm:'BTME/054J/2024',type:'Contribution',amt:1500,d:0,note:'Trip deposit'},
];
let uploads=DB.get('uploads',[]);
let roleOverrides=DB.get('roles',{});
