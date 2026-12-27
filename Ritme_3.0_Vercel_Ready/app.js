"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY="ritme-habits-v1", colors=["purple","teal","orange","blue","pink","yellow"], cats=["Belajar","Rutinitas","Kesehatan","Personal","Produktivitas"], dayNames=["Sen","Sel","Rab","Kam","Jum","Sab","Min"], labels={dashboard:"Ringkasan",habits:"Kebiasaan",calendar:"Kalender",analytics:"Statistik",settings:"Pengaturan"};
const fmt=(d,opts)=>new Intl.DateTimeFormat("id-ID",opts).format(d), key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"), date=k=>new Date(k+"T12:00:00"), today=()=>key(new Date()), shift=(k,n)=>{let d=date(k);d.setDate(d.getDate()+n);return key(d)}, monday=k=>shift(k,-((date(k).getDay()+6)%7)), dow=k=>(date(k).getDay()+6)%7, week=k=>Array.from({length:7},(_,i)=>shift(monday(k),i)), uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2), safe=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const defaults=()=>({name:"Pengguna",theme:"light",goals:{},habits:[["Belajar UTBK / kuliah","Belajar","Review materi atau latihan soal","purple"],["Membaca buku","Belajar","","blue"],["Bangun tepat waktu","Rutinitas","","orange"],["Jalan santai atau olahraga ringan","Kesehatan","","teal"],["Merapikan kamar","Personal","","pink"],["Evaluasi kegiatan harian","Produktivitas","","yellow"]].map(([name,category,note,color])=>({id:uid(),name,category,note,color,days:[0,1,2,3,4,5,6],start:today()})),logs:{}});
function validate(s){if(!s||typeof s!=="object"||!Array.isArray(s.habits)||!s.logs||typeof s.logs!=="object"||Array.isArray(s.logs))throw Error("Format cadangan tidak valid.");
const ids=new Set();const habits=s.habits.map(h=>{if(!h||typeof h.id!=="string"||ids.has(h.id)||typeof h.name!=="string"||!h.name.trim()||!Array.isArray(h.days)||!h.days.length||h.days.some(x=>!Number.isInteger(x)||x<0||x>6)||!/^\d{4}-\d{2}-\d{2}$/.test(h.start)||!Number.isFinite(date(h.start).getTime()))throw Error("Data habit tidak valid.");ids.add(h.id);return {id:h.id,name:h.name.slice(0,80),category:cats.includes(h.category)?h.category:"Personal",note:String(h.note??"").slice(0,120),color:colors.includes(h.color)?h.color:"purple",days:[...new Set(h.days)],start:h.start,history:Array.isArray(h.history)?h.history.filter(v=>v&&typeof v.from==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v.from)&&Array.isArray(v.days)&&v.days.length&&v.days.every(x=>Number.isInteger(x)&&x>=0&&x<=6)).map(v=>({from:v.from,days:[...new Set(v.days)]})):[]};});
const logs={};for(const [k,v] of Object.entries(s.logs)){if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!Number.isFinite(date(k).getTime())||!Array.isArray(v))continue;logs[k]=[...new Set(v.filter(id=>ids.has(id)))];}const goals={};for(const [k,v] of Object.entries(s.goals||{})){if(/^\d{4}-\d{2}$/.test(k)&&Number.isInteger(v)&&v>=0&&v<=10000)goals[k]=v;}return {name:String(s.name||"Pengguna").slice(0,40),theme:s.theme==="dark"?"dark":"light",goals,habits,logs};}
let state;try{const saved=localStorage.getItem(KEY);state=saved?validate(JSON.parse(saved)):defaults()}catch(e){state=defaults()}
let dailyFilter="all";
let page="dashboard",selected=today(),month=selected.slice(0,7),analyticsRange=7,habitFilter="Semua",editDays=[],toastTimer,storageOK=true;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true}catch(e){storageOK=false;toast("Penyimpanan browser tidak tersedia. Ekspor cadangan agar data tidak hilang.")}}
function toast(msg,undo){const t=$("#toast"),u=$("#undo");t.querySelector("span").textContent=msg;u.hidden=!undo;u.onclick=undo?()=>{t.classList.remove("show");u.hidden=true;undo()}:null;const already=t.classList.contains("show");t.classList.add("show");if(already)motion(t.querySelector("span"),[{opacity:.3,transform:"translateY(4px)"},{opacity:1,transform:"translateY(0)"}],{duration:260});clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.classList.remove("show");u.hidden=true},undo?5000:3200)}
function scheduled(h,k){let version=(h.history||[]).filter(v=>v.from<=k).sort((a,b)=>b.from.localeCompare(a.from))[0];return k>=h.start&&(version?.days||h.days).includes(dow(k))}function completed(h,k){return (state.logs[k]||[]).includes(h.id)}function dayStats(k){const hs=state.habits.filter(h=>scheduled(h,k));let done=hs.filter(h=>completed(h,k)).length;return {total:hs.length,done,pct:hs.length?Math.round(done/hs.length*100):0}}
function rangeStats(keys){let total=0,done=0;for(const k of keys.filter(k=>k<=today())){let s=dayStats(k);total+=s.total;done+=s.done}return {total,done,pct:total?Math.round(done/total*100):0}}
function lastDays(n,end=today()){return Array.from({length:n},(_,i)=>shift(end,i-n+1))}
function streak(h){let n=0,k=today(),first=true;for(let count=0;count<3660&&k>=h.start;count++,k=shift(k,-1)){if(!scheduled(h,k))continue;if(completed(h,k))n++;else if(first&&k===today()){first=false;continue}else break;first=false}return n}
function flip(id,k){const logs=state.logs[k]||[];state.logs[k]=logs.includes(id)?logs.filter(x=>x!==id):[...logs,id];if(!state.logs[k].length)delete state.logs[k];save();render();animateHabit(id,k)}
function toggle(id,k){const h=state.habits.find(h=>h.id===id);if(!h||k>today()||!scheduled(h,k))return;const was=completed(h,k);flip(id,k);const st=dayStats(k),all=!was&&st.total&&st.done===st.total;if(all)celebrate();toast(was?"Ditandai belum selesai.":all?"Semua habit selesai. Bagus, semua tercatat!":h.name+" selesai.",()=>flip(id,k))}
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const ICONS={Belajar:'<path d="M12 6.5C10 5 7 4.500 3.500 5v13c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500Zm0 0v13"/>',Rutinitas:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',Kesehatan:'<path d="M12 20S3.500 15 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15 12 20 12 20Z"/>',Personal:'<path d="M12 3.500 14.200 9.800 20.500 12l-6.300 2.200L12 20.500l-2.200-6.300L3.500 12l6.300-2.200Z"/>',Produktivitas:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>'};
const icon=h=>svg(ICONS[h.category]||ICONS.Personal), TICK=svg('<path d="m5 12.500 4.500 4.500L19 7.500"/>'), EDIT=svg('<path d="M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4"/>'), TRASH=svg('<path d="M4 7h16M10 4h4M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/>');
function check(h,k){let on=completed(h,k),allowed=k<=today()&&scheduled(h,k);return '<button class="check '+(on?"on":"")+'" data-toggle="'+safe(h.id)+'" data-date="'+k+'" aria-label="'+safe(h.name)+' · '+k+'" aria-pressed="'+on+'" '+(!allowed?"disabled":"")+'>'+TICK+'</button>'}
const habitIcon=h=>'<span class="habit-icon '+h.color+'">'+icon(h)+'</span>';
const heading=(title,subtitle,extra="")=>'<div class="heading"><div><h1>'+title+'</h1><p>'+subtitle+'</p></div>'+extra+'</div>';
function period(type="day"){const t=type==="day"?(selected===today()?"Hari ini":fmt(date(selected),{day:"numeric",month:"short"})):type==="week"?fmt(date(monday(selected)),{day:"numeric",month:"short"})+" – "+fmt(date(shift(monday(selected),6)),{day:"numeric",month:"short"}):fmt(date(month+"-01"),{month:"long",year:"numeric"});
 const end=type==="month"?month>=today().slice(0,7):type==="week"?monday(selected)>=monday(today()):selected>=today();
 const away=type==="month"?month!==today().slice(0,7):type==="week"?monday(selected)!==monday(today()):selected!==today();
 return '<div class="period"><button class="icon-btn" data-shift="-1" data-type="'+type+'" aria-label="Sebelumnya">‹</button><span class="date-text">'+t+'</span><button class="icon-btn" data-shift="1" data-type="'+type+'" '+(end?"disabled":"")+' aria-label="Berikutnya">›</button>'+(away?'<button class="secondary" data-today>Ke hari ini</button>':'')+'</div>'}
const metric=(c,label,value,sub)=>'<div class="metric '+c+'"><span>'+label+'</span><strong>'+value+'</strong><p>'+sub+'</p></div>';
const streakLabel=h=>{const n=streak(h);return n?'<span class="tag">'+n+' hari beruntun</span>':''};
function habitList(k,filtered=false){const all=state.habits.filter(h=>scheduled(h,k)),list=filtered?all.filter(h=>dailyFilter==="all"||(dailyFilter==="done")===completed(h,k)):all;
 if(!list.length)return '<div class="empty">'+(all.length?(dailyFilter==="todo"?"Tidak ada yang tersisa. Semua sudah selesai.":"Belum ada yang selesai. Centang satu habit untuk memulai."):'Tidak ada habit terjadwal pada tanggal ini.<br><button class="primary" data-add>Tambah habit</button>')+'</div>';
 return '<ul class="habit-list">'+list.map(h=>'<li class="habit-row '+h.color+(completed(h,k)?" done":"")+'">'+check(h,k)+'<div class="habit-body"><h3>'+safe(h.name)+'</h3><p>'+safe(h.note||h.category)+'</p></div>'+streakLabel(h)+habitIcon(h)+'<button class="tiny-btn" data-edit="'+safe(h.id)+'" aria-label="Edit '+safe(h.name)+'">'+EDIT+'</button></li>').join("")+'</ul>'}
function skyName(){const h=new Date().getHours();return h>=4&&h<11?"pagi":h>=11&&h<15?"siang":h>=15&&h<18?"sore":"malam"}
function sunPosition(){const n=new Date(),t=n.getHours()+n.getMinutes()/60,day=t>=6&&t<18,p=day?(t-6)/12:((t+6)%24)/12;return {day,x:52+p*26,y:62-Math.sin(p*Math.PI)*48}}
function hero(s){const hs=state.habits.filter(h=>scheduled(h,selected)),isToday=selected===today(),sun=sunPosition(),left=s.total-s.done;
 const line=!s.total?"Belum ada jadwal. Tambahkan satu kebiasaan untuk mulai.":!left?"Semua "+s.total+" habit selesai.":s.done?left+" lagi untuk melengkapi hari.":s.total+" habit menunggu. Mulai dari yang paling ringan.";
 const beats=hs.map((h,i)=>{const on=completed(h,selected);return '<button class="beat '+h.color+(on?" on":"")+'" style="--h:'+[94,116,80,106,88,112][i%6]+'px;--i:'+i+'" data-toggle="'+safe(h.id)+'" data-date="'+selected+'" aria-pressed="'+on+'" aria-label="'+safe(h.name)+'" title="'+safe(h.name)+'"><span class="bar"><span class="cap">'+(on?TICK:icon(h))+'</span></span><small>'+safe(h.name)+'</small></button>'}).join("");
 return '<section class="hero"><span class="sun '+(sun.day?"":"moon")+'" style="left:'+sun.x+'%;top:'+sun.y+'%" aria-hidden="true"></span>'+
 '<svg class="hills" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90C180 30 320 140 540 90S900 20 1200 80V160H0Z"/><path d="M0 125C220 75 400 165 660 118S1000 80 1200 125V160H0Z"/></svg>'+
 '<div class="hero-text"><h1>'+(isToday?"Selamat "+skyName()+", "+safe(state.name):fmt(date(selected),{weekday:"long",day:"numeric",month:"long"}))+'</h1><p>'+(isToday?fmt(date(selected),{weekday:"long",day:"numeric",month:"long",year:"numeric"})+'<br>':'')+line+'</p></div>'+
 '<div class="hero-score" aria-label="'+s.done+' dari '+s.total+' habit selesai"><div class="score-ring" style="--score:'+s.pct+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="score-track" cx="50" cy="50" r="43"/><circle class="score-fill" cx="50" cy="50" r="43" pathLength="100"/></svg><strong><b data-number="score">'+s.done+'</b><span>/'+s.total+'</span></strong></div><small>'+s.pct+'% selesai</small></div>'+
 (hs.length?'<div class="beats" role="group" aria-label="Ketuk untuk menandai selesai">'+beats+'</div>':'')+'</section>'}
function weekStrip(){return '<div class="week-grid">'+week(selected).map((k,i)=>{const x=dayStats(k),future=k>today();return '<button class="week-day '+(k===selected?"selected ":"")+(k===today()?"is-today":"")+'" data-select="'+k+'" '+(future?"disabled":"")+' aria-pressed="'+(k===selected)+'" aria-label="'+fmt(date(k),{weekday:"long",day:"numeric",month:"long"})+', '+x.done+' dari '+x.total+' selesai"><span>'+dayNames[i]+'</span><i class="ring" style="--p:'+(future?0:x.pct)+'"><b>'+date(k).getDate()+'</b></i></button>'}).join("")+'</div>'}
function chart(keys){return '<div class="chart" role="img" aria-label="Grafik penyelesaian: '+keys.map(k=>dayNames[dow(k)]+" "+dayStats(k).pct+"%").join(", ")+'">'+keys.map(k=>{const s=dayStats(k),f=k>today();return '<div class="bar-col'+(k===selected?" now":"")+'" title="'+k+': '+s.done+'/'+s.total+'"><b>'+(f||!s.total?"–":s.pct+"%")+'</b><div class="bar-track"><div class="bar-fill" style="height:'+(f?0:s.pct)+'%"></div></div><span>'+dayNames[dow(k)]+'</span></div>'}).join("")+'</div>'}
function breakdown(keys){return state.habits.length?state.habits.map(h=>{const ks=keys.filter(k=>k<=today()&&scheduled(h,k)),n=ks.filter(k=>completed(h,k)).length,pct=ks.length?Math.round(n/ks.length*100):0;return '<div class="progress-row '+h.color+'"><div><span>'+safe(h.name)+'</span><span>'+n+'/'+ks.length+'</span></div><div class="track"><div class="fill" style="width:'+pct+'%"></div></div></div>'}).join(""):'<p class="empty">Belum ada habit.</p>'}
function goalPanel(m=today().slice(0,7)){const first=m+"-01",d=date(first),n=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),stats=rangeStats(Array.from({length:n},(_,i)=>shift(first,i))),goal=state.goals[m]||0,pct=goal?Math.min(100,Math.round(stats.done/goal*100)):0;
 return '<section class="panel goal"><h2>Target '+fmt(d,{month:"long"})+'</h2><p class="subtle">'+(goal?stats.done+' dari '+goal+' penyelesaian ('+pct+'%)':stats.done+' penyelesaian. Pasang target agar ada yang dikejar.')+'</p>'+(goal?'<div class="track big"><div class="fill" style="width:'+pct+'%"></div></div>':'')+'<form id="goalForm" data-month="'+m+'"><input type="number" min="0" max="10000" name="goal" value="'+(goal||"")+'" placeholder="Jumlah target" aria-label="Target jumlah penyelesaian" required><button class="secondary" type="submit">Simpan</button></form></section>'}
function dashboard(){const s=dayStats(selected),w=rangeStats(week(selected)),best=Math.max(0,...state.habits.map(streak)),left=s.total-s.done;
 const filters=[["all","Semua",s.total],["todo","Belum",left],["done","Selesai",s.done]].map(([id,label,num])=>'<button class="'+(dailyFilter===id?"active":"")+'" data-daily-filter="'+id+'" aria-pressed="'+(dailyFilter===id)+'">'+label+' <span>'+num+'</span></button>').join("");
 return hero(s)+'<div class="week-card">'+weekStrip()+period()+'</div>'+
 '<div class="layout"><section class="panel daily"><div class="panel-head"><h2>'+(selected===today()?"Daftar hari ini":"Daftar habit")+'</h2><div class="segmented">'+filters+'</div></div>'+habitList(selected,true)+'<button class="add-line" data-add>＋ Tambah kebiasaan</button></section>'+
 '<aside class="side-col"><section class="panel"><div class="duo"><div><strong>'+best+'</strong><span>hari streak terbaik saat ini</span></div><div><strong>'+w.pct+'%</strong><span>selesai minggu ini</span></div></div>'+chart(week(selected))+'<button class="text-button" data-page="analytics">Lihat statistik lengkap</button></section>'+goalPanel()+'</aside></div>'}
function habitTable(keys,hs=state.habits){return hs.length?'<div class="table-wrap"><table class="habit-table"><thead><tr><th>Kebiasaan</th>'+keys.map(k=>'<th class="'+(k===today()?"now":"")+'">'+dayNames[dow(k)]+'<br>'+date(k).getDate()+'</th>').join("")+'<th>Selesai</th></tr></thead><tbody>'+hs.map(h=>{const ks=keys.filter(k=>k<=today()&&scheduled(h,k));return '<tr class="'+h.color+'"><td><div class="table-habit">'+habitIcon(h)+'<b>'+safe(h.name)+'</b></div></td>'+keys.map(k=>'<td><span class="mobile-day">'+dayNames[dow(k)]+' '+date(k).getDate()+'</span>'+check(h,k)+'</td>').join("")+'<td><span class="mobile-total">Selesai </span>'+ks.filter(k=>completed(h,k)).length+'/'+ks.length+'</td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">Belum ada kebiasaan.<br><button class="primary" data-add>Tambah habit</button></div>'}
function habits(){const hs=state.habits.filter(h=>habitFilter==="Semua"||h.category===habitFilter);
 return heading("Kebiasaan","Kelola jadwal dan catatan habit kamu.",'<button class="primary" data-add>＋ Habit baru</button>')+
 '<section class="panel"><div class="panel-head"><div><h2>Pelacak mingguan</h2><p>Centang untuk menandai selesai.</p></div>'+period("week")+'</div>'+habitTable(week(selected))+'</section>'+
 '<div class="chips" role="group" aria-label="Filter kategori">'+["Semua",...cats].map(c=>'<button class="'+(habitFilter===c?"active":"")+'" data-cat="'+c+'" aria-pressed="'+(habitFilter===c)+'">'+c+'</button>').join("")+'</div>'+
 (hs.length?'<div class="cards">'+hs.map(h=>'<article class="habit-card '+h.color+'"><div class="card-top">'+habitIcon(h)+'<div class="card-actions"><button class="tiny-btn" data-edit="'+safe(h.id)+'" aria-label="Edit '+safe(h.name)+'">'+EDIT+'</button><button class="tiny-btn" data-delete="'+safe(h.id)+'" aria-label="Hapus '+safe(h.name)+'">'+TRASH+'</button></div></div><h3>'+safe(h.name)+'</h3><p>'+safe(h.note||h.category)+'</p><div class="days">'+dayNames.map((d,i)=>'<span class="'+(h.days.includes(i)?"on":"")+'">'+d+'<em class="sr">'+(h.days.includes(i)?" aktif":" libur")+'</em></span>').join("")+'</div><div class="card-foot"><strong>'+streak(h)+'</strong> hari beruntun</div></article>').join("")+'</div>':'<div class="panel empty">Tidak ada habit dalam kategori ini.<br><button class="primary" data-add>Tambah habit</button></div>')}
function calendar(){const first=month+"-01",d=date(first),num=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),keys=Array.from({length:num},(_,i)=>shift(first,i)),m=rangeStats(keys);
 return heading("Kalender","Makin pekat warnanya, makin lengkap harinya.",period("month"))+
 '<div class="metrics">'+metric("purple","Penyelesaian",m.pct+"%","Bulan ini, hingga hari ini")+metric("teal","Habit selesai",m.done,"Dari "+m.total+" terjadwal")+metric("orange","Hari lengkap",keys.filter(k=>k<=today()&&dayStats(k).total&&dayStats(k).pct===100).length,"Semua habit selesai")+'</div>'+
 '<div class="layout"><section class="panel"><div class="calendar">'+dayNames.map(n=>'<div class="calendar-label">'+n+'</div>').join("")+Array.from({length:dow(first)},()=>'<div></div>').join("")+keys.map(k=>{const s=dayStats(k),f=k>today(),lv=f||!s.done?0:s.pct===100?4:s.pct>=67?3:s.pct>=34?2:1;return '<button class="calendar-day lv'+lv+(k===selected?" selected":"")+(k===today()?" is-today":"")+'" data-select="'+k+'" '+(f?"disabled":"")+' aria-pressed="'+(k===selected)+'"><b>'+date(k).getDate()+'</b><span>'+(f||!s.total?"":s.done+"/"+s.total)+'</span></button>'}).join("")+'</div></section>'+
 '<div class="side-col"><section class="panel"><div class="panel-head"><h2>'+fmt(date(selected),{weekday:"long",day:"numeric",month:"short"})+'</h2></div>'+habitList(selected)+'</section>'+goalPanel(month)+'</div></div>'}
function heatmap(){const start=shift(monday(today()),-7*15);return '<div class="table-wrap"><div class="heat">'+Array.from({length:112},(_,i)=>{const k=shift(start,i);if(k>today())return '<i class="future"></i>';const s=dayStats(k),lv=!s.done?0:s.pct===100?4:s.pct>=67?3:s.pct>=34?2:1;return '<i class="lv'+lv+'" title="'+fmt(date(k),{day:"numeric",month:"long"})+': '+s.done+'/'+s.total+'"></i>'}).join("")+'</div></div><div class="legend"><span>Sedikit</span><i class="lv0"></i><i class="lv1"></i><i class="lv2"></i><i class="lv3"></i><i class="lv4"></i><span>Lengkap</span></div>'}
function analytics(){const keys=lastDays(analyticsRange),s=rangeStats(keys),best=Math.max(0,...state.habits.map(streak));
 return heading("Statistik","Pola rutinitas dan perkembanganmu.",'<div class="segmented"><button class="'+(analyticsRange===7?"active":"")+'" data-range="7">7 hari</button><button class="'+(analyticsRange===30?"active":"")+'" data-range="30">30 hari</button></div>')+
 '<div class="metrics">'+metric("purple","Penyelesaian",s.pct+"%","Dalam "+analyticsRange+" hari")+metric("teal","Total selesai",s.done,"Dari "+s.total+" terjadwal")+metric("orange","Streak tertinggi",best,"Hari beruntun")+metric("blue","Hari lengkap",keys.filter(k=>dayStats(k).total&&dayStats(k).pct===100).length,"Dalam "+analyticsRange+" hari")+'</div>'+
 '<section class="panel"><div class="panel-head"><div><h2>Irama 16 minggu</h2><p>Satu kotak untuk satu hari.</p></div></div>'+heatmap()+'</section>'+
 '<div class="analytics-grid"><section class="panel"><div class="panel-head"><h2>Tren 7 hari</h2></div>'+chart(lastDays(7))+'</section><section class="panel"><div class="panel-head"><h2>Per kebiasaan, '+analyticsRange+' hari</h2></div>'+breakdown(keys)+'</section></div>'+
 '<section class="panel"><details><summary>Riwayat harian '+analyticsRange+' hari</summary>'+keys.slice().reverse().map(k=>{const d=dayStats(k);return '<div class="setting-row"><div><h3>'+fmt(date(k),{weekday:"short",day:"numeric",month:"short"})+'</h3><p>'+d.done+'/'+d.total+' habit selesai</p></div><strong>'+(d.total?d.pct+"%":"–")+'</strong></div>'}).join("")+'</details></section>'}
function settings(){const row=(t,p,btn)=>'<div class="setting-row"><div><h3>'+t+'</h3><p>'+p+'</p></div>'+btn+'</div>';
 return heading("Pengaturan","Sesuaikan MyMomentum dan kelola data pribadimu.")+'<div class="analytics-grid"><section class="panel"><div class="panel-head"><h2>Profil</h2></div><form id="profileForm"><label>Nama panggilan<input name="name" required maxlength="40" value="'+safe(state.name)+'"></label><button class="primary" type="submit">Simpan profil</button></form>'+row("Tema","Mode terang atau gelap",'<button class="secondary" data-theme-text data-theme>'+(state.theme==="dark"?"Mode terang":"Mode gelap")+'</button>')+'</section><section class="panel"><div class="panel-head"><div><h2>Data dan cadangan</h2><p>Data tersimpan di browser ini, bukan di akun cloud.</p></div></div>'+row("Ekspor JSON","Unduh semua kebiasaan dan riwayat.",'<button class="secondary" data-export>Ekspor</button>')+row("Pulihkan JSON","Ganti data dengan berkas cadangan.",'<button class="secondary" data-import>Pulihkan</button>')+row("Hapus riwayat","Habit dan jadwal tetap tersimpan.",'<button class="danger" data-reset="logs">Hapus</button>')+row("Reset semua data","Hapus habit, riwayat, dan pengaturan.",'<button class="danger" data-reset="all">Reset</button>')+'</section></div>'}

const SUN=svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>'),MOON=svg('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z"/>');
function focusKey(el){if(!el||!$("#page").contains(el)||el.tagName!=="BUTTON")return null;const a=[...el.attributes].filter(a=>a.name.startsWith("data-")).map(a=>"["+a.name+'="'+CSS.escape(a.value)+'"]').join("");return a?(el.classList.contains("beat")?".beat":el.classList.contains("check")?".check":"button")+a:null}
const motionOK=()=>!matchMedia("(prefers-reduced-motion: reduce)").matches;
let themeTimer,closing=false;
const ease="cubic-bezier(.22,1,.36,1)";
const spring="cubic-bezier(.16,1.32,.4,1)";
const pageOrder=["dashboard","habits","calendar","analytics","settings"];
function motion(el,frames,opts={}){if(!el||!motionOK()||!el.animate)return;return el.animate(frames,{duration:400,easing:ease,...opts})}
function captureMotion(){
 const root=$("#page");
 return {page:root.dataset.page,score:Number($(".score-ring")?.style.getPropertyValue("--score")||0),num:Number($("[data-number=score]")?.textContent||0),
 bars:$$(".bar-fill").map(x=>x.style.height),fills:$$(".fill").map(x=>x.style.width),metrics:$$(".metric strong,.duo strong").map(x=>x.textContent)};
}
function rollNumber(el,old){if(!el||!motionOK())return;const target=el.textContent,match=/^(\d+)(%?)$/.exec(target),prev=/^(\d+)(%?)$/.exec(String(old));if(!match||!prev||target===String(old))return;
 const n=Number(match[1]),from=Number(prev[1]),start=performance.now();const step=now=>{if(!el.isConnected)return;const p=Math.min(1,(now-start)/520);el.textContent=Math.round(from+(n-from)*(1-Math.pow(1-p,3)))+match[2];if(p<1)requestAnimationFrame(step);else el.textContent=target};requestAnimationFrame(step);
}
function applyMotion(before){
 if(!motionOK())return;
 const fresh=before.page!==page;
 const sign=before.page&&pageOrder.indexOf(page)<pageOrder.indexOf(before.page)?-1:1;
 if(fresh){
  const root=$("#page");
  const horizontal=matchMedia("(max-width:860px)").matches&&before.page;
  motion(root,[{opacity:.65,transform:horizontal?"translateX("+(sign*14)+"px)":"translateY(8px)"},{opacity:1,transform:"translate(0,0)"}],{duration:360});
  $$("#page > *").slice(0,9).forEach((el,i)=>motion(el,[{opacity:0,transform:"translateY(13px) scale(.99)"},{opacity:1,transform:"translateY(0) scale(1)"}],{delay:Math.min(i*45,180),duration:420,fill:"backwards"}));
  $$(".beat .bar").slice(0,12).forEach((el,i)=>motion(el,[{opacity:.15,transform:"scaleY(.48)",transformOrigin:"bottom"},{opacity:1,transform:"scaleY(1)",transformOrigin:"bottom"}],{delay:60+i*27,duration:430,easing:spring,fill:"backwards"}));
 }
 const ring=$(".score-fill"),pct=Number($(".score-ring")?.style.getPropertyValue("--score")||0);
 if(ring&&(fresh||pct!==before.score))motion(ring,[{strokeDashoffset:100-(fresh?0:before.score)},{strokeDashoffset:100-pct}],{duration:760,easing:ease});
 if(!fresh)rollNumber($("[data-number=score]"),before.num);
 $$(".bar-fill").forEach((el,i)=>{
  const old=fresh?"0%":before.bars[i]||"0%",height=el.style.height;
  if(old!==height)motion(el,[{height:old,opacity:.55},{height,opacity:1}],{duration:620,delay:fresh?i*34:0,fill:"backwards"});
 });
 $$(".fill").forEach((el,i)=>{const old=fresh?"0%":before.fills[i]||"0%";if(old!==el.style.width)motion(el,[{width:old},{width:el.style.width}],{duration:660,delay:fresh?Math.min(i*42,160):0,fill:"backwards"})});
 $$(".metric strong,.duo strong").forEach((el,i)=>rollNumber(el,fresh?"0":before.metrics[i]||"0"));
}
function animateSelection(selector){
 const item=$(selector);
 motion(item,[{transform:"scale(.87)"},{transform:"scale(1.06)",offset:.58},{transform:"scale(1)"}],{duration:350,easing:spring});
}
function animateSection(selector){
 motion($(selector),[{opacity:.2,transform:"translateY(9px)"},{opacity:1,transform:"translateY(0)"}],{duration:340});
}
function animateHabit(id,k){
 if(!motionOK())return;
 $$("[data-toggle]").filter(b=>b.dataset.toggle===id&&b.dataset.date===k).forEach(b=>{
 const on=b.getAttribute("aria-pressed")==="true",beat=b.classList.contains("beat"),target=beat?b.querySelector(".bar"):b;
 motion(target,[{transform:"scale(.86)"},{transform:beat?"scale(1.06) translateY(-4px)":"scale(1.15)",offset:.56},{transform:"scale(1)"}],{duration:450,easing:spring});
 if(on){
  const path=b.querySelector("svg path");
  if(path){let len=24;try{len=path.getTotalLength()||24}catch(e){}motion(path,[{strokeDasharray:len,strokeDashoffset:len},{strokeDasharray:len,strokeDashoffset:0}],{duration:320,delay:70,fill:"backwards"})}
  const row=b.closest(".habit-row");
  if(row){row.classList.add("completion-wave");setTimeout(()=>row.classList.remove("completion-wave"),700)}
  if(beat){target?.classList.add("completion-wave");setTimeout(()=>target?.classList.remove("completion-wave"),700)}
 }else{
  motion(b.closest(".habit-row"),[{opacity:.75},{opacity:1}],{duration:240});
 }
 });
}
function celebrate(){const hero=$(".hero");if(!hero||!motionOK())return;hero.classList.add("celebrate");const ring=hero.querySelector(".score-ring");motion(ring,[{transform:"scale(.95)"},{transform:"scale(1.13)",offset:.55},{transform:"scale(1)"}],{duration:600,easing:spring});setTimeout(()=>hero.classList.remove("celebrate"),1050)}
function closeHabit(){if(!dialog.open||closing)return;if(!motionOK()){dialog.close();return}closing=true;const anim=motion(dialog,[{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(40px) scale(.985)"}],{duration:250,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"});if(!anim){closing=false;dialog.close();return}const finish=()=>{anim.oncancel=null;anim.cancel();closing=false;if(dialog.open)dialog.close()};anim.onfinish=finish;anim.oncancel=()=>{closing=false;if(dialog.open)dialog.close()}}
function render(){const before=captureMotion();const dark=state.theme==="dark",f=focusKey(document.activeElement);
 document.body.classList.toggle("dark",dark);document.body.dataset.sky=skyName();$('meta[name="theme-color"]').content=dark?"#202725":"#f8f7f3";
 $$("[data-theme]:not([data-theme-text])").forEach(b=>b.innerHTML=dark?SUN:MOON);
 $$(".profile-name").forEach(e=>e.textContent=state.name);$$(".avatar").forEach(e=>e.textContent=state.name[0]?.toUpperCase()||"R");
 $$("nav button[data-page]").forEach(b=>{const on=b.dataset.page===page;b.classList.toggle("active",on);on?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current")});
 const scroll=$(".beats")?.scrollLeft||0,tableScroll=$(".table-wrap")?.scrollLeft||0,chipScroll=$(".chips")?.scrollLeft||0;
 $("#page").innerHTML=({dashboard,habits,calendar,analytics,settings}[page])();
 if(before.page===page){if($(".beats"))$(".beats").scrollLeft=scroll;if($(".table-wrap"))$(".table-wrap").scrollLeft=tableScroll;if($(".chips"))$(".chips").scrollLeft=chipScroll;}
 applyMotion(before);$("#page").dataset.page=page;
 if(f)$("#page").querySelector(f)?.focus({preventScroll:true})}
function go(p){if(!labels[p])return;page=p;if(p==="dashboard"){selected=today();dailyFilter="all"}if(p==="calendar")month=selected.slice(0,7);render();const el=$("#page");el.classList.remove("enter");window.scrollTo(0,0)}
const dialog=$("#habitDialog"),form=$("#habitForm");
dialog.addEventListener("close",()=>{document.body.classList.remove("dialog-open");closing=false});
dialog.addEventListener("cancel",e=>{e.preventDefault();closeHabit()});
$$(".logo img").forEach(img=>{const show=()=>{if(img.naturalWidth){img.hidden=false;img.previousElementSibling.hidden=true}};img.addEventListener("load",show);if(img.complete)show()});
const IDEAS=[["Minum 8 gelas air","Kesehatan","blue"],["Latihan soal 30 menit","Belajar","purple"],["Tidur sebelum jam 11","Rutinitas","orange"],["Olahraga ringan","Kesehatan","teal"]];
function updateDialog(){const col=form.elements.color.value;$("#swatches").innerHTML=colors.map(c=>'<button type="button" class="swatch '+c+(c===col?" selected":"")+'" data-color="'+c+'" aria-label="Warna '+c+'" aria-pressed="'+(c===col)+'"></button>').join("");$("#dayPicks").innerHTML=dayNames.map((d,i)=>'<button type="button" class="'+(editDays.includes(i)?"selected":"")+'" data-day="'+i+'" aria-pressed="'+editDays.includes(i)+'">'+d+'</button>').join("")}
function openHabit(id){const h=state.habits.find(h=>h.id===id);form.reset();form.elements.id.value=h?.id||"";form.elements.name.value=h?.name||"";form.elements.category.value=h?.category||"Belajar";form.elements.note.value=h?.note||"";form.elements.color.value=h?.color||"purple";editDays=h?[...h.days]:[0,1,2,3,4,5,6];$("#dialogTitle").textContent=h?"Edit habit":"Habit baru";$("#ideas").innerHTML=h?"":IDEAS.map(([n],i)=>'<button type="button" data-idea="'+i+'">'+n+'</button>').join("");updateDialog();dialog.showModal();dialog.scrollTop=0;document.body.classList.add("dialog-open");if(matchMedia("(pointer:fine)").matches)form.elements.name.focus({preventScroll:true});else $("[data-close]").focus({preventScroll:true})}
form.addEventListener("submit",e=>{e.preventDefault();if(closing)return;if(!editDays.length){toast("Pilih minimal satu hari.");return}const f=form.elements,h=state.habits.find(h=>h.id===f.id.value),data={name:f.name.value.trim(),category:f.category.value,note:f.note.value.trim(),color:f.color.value,days:[...editDays].sort()};if(!data.name)return;if(h){if(h.days.join()!==data.days.join()){const history=h.history?.length?[...h.history]:[{from:h.start,days:[...h.days]}];h.history=[...history.filter(v=>v.from!==today()),{from:today(),days:data.days}]}Object.assign(h,data)}else state.habits.push({id:uid(),start:today(),...data});save();closeHabit();render();toast(h?"Habit diperbarui.":"Habit baru ditambahkan.")});
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.close!==undefined){closeHabit();return}
 if(d.color!==undefined){form.elements.color.value=d.color;updateDialog();return}
 if(d.day!==undefined){const n=Number(d.day);editDays=editDays.includes(n)?editDays.filter(i=>i!==n):[...editDays,n];updateDialog();return}
 if(d.preset){editDays=[...d.preset].map(Number);updateDialog();return}
 if(d.idea!==undefined){const [name,category,color]=IDEAS[d.idea];form.elements.name.value=name;form.elements.category.value=category;form.elements.color.value=color;updateDialog();return}
 if(d.page){go(d.page);return}
 if(d.toggle){toggle(d.toggle,d.date);return}
 if(d.select){selected=d.select;render();animateSelection(".week-day.selected, .calendar-day.selected");return}
 if(d.add!==undefined){openHabit();return}
 if(d.edit){openHabit(d.edit);return}
 if(d.delete){const h=state.habits.find(h=>h.id===d.delete);if(h&&confirm('Hapus "'+h.name+'" dan seluruh catatannya?')){state.habits=state.habits.filter(x=>x.id!==h.id);for(const k of Object.keys(state.logs))state.logs[k]=state.logs[k].filter(id=>id!==h.id);save();render();toast("Habit dihapus.")}return}
 if(d.shift){const n=Number(d.shift);if(d.type==="month"){const m=date(month+"-01");m.setMonth(m.getMonth()+n);const k=key(m);if(k.slice(0,7)<=today().slice(0,7)){month=k.slice(0,7);selected=month===today().slice(0,7)?today():k}}else{const k=shift(selected,n*(d.type==="week"?7:1));if(k<=today())selected=k;else if(d.type==="week"&&monday(k)<=today())selected=today()}render();return}
 if(d.today!==undefined){selected=today();month=selected.slice(0,7);render();return}
 if(d.dailyFilter){dailyFilter=d.dailyFilter;render();animateSection(".daily .habit-list, .daily .empty");return}
 if(d.cat){habitFilter=d.cat;render();animateSection(".cards");return}
 if(d.range){analyticsRange=Number(d.range);render();animateSection(".metrics");return}
 if(d.theme!==undefined){document.body.classList.add("theme-changing");clearTimeout(themeTimer);themeTimer=setTimeout(()=>document.body.classList.remove("theme-changing"),320);state.theme=state.theme==="dark"?"light":"dark";save();render();return}
 if(d.export!==undefined){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="mymomentum-backup-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);toast("Cadangan diunduh.");return}
 if(d.import!==undefined){$("#importFile").click();return}
 if(d.reset){if(confirm(d.reset==="logs"?"Hapus seluruh riwayat?":"Reset semua data ke pengaturan awal?")){if(d.reset==="logs")state.logs={};else state=defaults();save();render();toast("Data berhasil direset.")}}});
document.addEventListener("submit",e=>{if(e.target.id==="goalForm"){e.preventDefault();const v=Number(e.target.elements.goal.value);if(Number.isInteger(v)&&v>=0&&v<=10000){state.goals[e.target.dataset.month]=v;save();render();toast("Target bulanan disimpan.")}return}if(e.target.id==="profileForm"){e.preventDefault();const name=e.target.elements.name.value.trim();if(!name)return;state.name=name;save();render();toast("Profil disimpan.")}});
$("#importFile").addEventListener("change",async e=>{const file=e.target.files[0];e.target.value="";if(!file)return;try{if(file.size>5*1024*1024)throw Error("Berkas terlalu besar.");const restored=validate(JSON.parse(await file.text()));if(confirm("Ganti data sekarang dengan data cadangan?")){state=restored;save();render();toast("Cadangan berhasil dipulihkan.")}}catch(err){toast(err.message||"Cadangan tidak valid.")}});
// Pindah ke tanggal baru jika tab dibiarkan terbuka melewati tengah malam.
let seenDay=today();
function syncDay(){if(document.hidden||dialog.open)return;if(seenDay!==today()){const previous=seenDay;seenDay=today();if(selected===previous){selected=seenDay;month=seenDay.slice(0,7)}render()}else if(document.body.dataset.sky!==skyName())render()}
document.addEventListener("visibilitychange",syncDay);
window.addEventListener("pageshow",syncDay);
setInterval(syncDay,30000);
save();render();
