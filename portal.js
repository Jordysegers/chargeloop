/* ChargeLoop partnerportaal: inloggen, cijfers per terminal en beheer van partners. */
(function(){
var root=document.getElementById('pt');if(!root)return;
var C=window.SB_CONFIG||null,DEMO=!C,KEY='cl_session',ADMIN_MAIL='jordysegers@hotmail.com';
var RANGES=[['today','Vandaag'],['week','7 dagen'],['month','Deze maand'],['lastmonth','Vorige maand'],['year','Dit jaar']];
var st={range:'week',view:'overview',partnerId:null,data:null,tab:'cijfers',timer:null,first:true,readers:null,partners:null,demoAdmin:false,email:'',loading:false,pay:null,payTab:'open',payBusy:false,setup:false};
function $(s,r){return (r||document).querySelector(s)}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var EUR=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'});
function eur(c){return EUR.format((c||0)/100)}
function pct(n){return String(Number(n)).replace('.',',')+'%'}
var TZ='Europe/Amsterdam';
function fmtTime(ms){return new Date(ms).toLocaleTimeString('nl-NL',{timeZone:TZ,hour:'2-digit',minute:'2-digit',second:'2-digit'})}
function fmtDT(ms){return new Date(ms).toLocaleString('nl-NL',{timeZone:TZ,day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
function ago(ms){if(!ms)return 'nog niet';var s=Math.max(0,(Date.now()-ms)/1000);if(s<60)return 'zojuist';if(s<3600)return Math.floor(s/60)+' min geleden';if(s<86400)return Math.floor(s/3600)+' uur geleden';return fmtDT(ms)}
function toast(t,err,act){var n=$('#pt-toast');if(!n){n=document.createElement('p');n.id='pt-toast';n.setAttribute('role','status');document.body.appendChild(n)}n.className='pt-toast on'+(err?' err':'');n.textContent=t;if(act){var b=document.createElement('button');b.type='button';b.textContent=act.t;b.onclick=function(){n.className='pt-toast';act.f()};n.appendChild(b)}clearTimeout(n._t);n._t=setTimeout(function(){n.className='pt-toast'},act?10000:6000)}

/* ---------- sessie (zelfde opslag als de beheeromgeving) ---------- */
function rd(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
function wr(s){try{s?localStorage.setItem(KEY,JSON.stringify(s)):localStorage.removeItem(KEY)}catch(e){}}
async function aj(path,body,method,tok,q){var h={'apikey':C.key,'Content-Type':'application/json'};if(tok)h.Authorization='Bearer '+tok;var r=await fetch(C.url+'/auth/v1'+path+(q||''),{method:method||'POST',headers:h,body:body?JSON.stringify(body):undefined});var j=await r.json().catch(function(){return{}});if(!r.ok){var e=new Error(j.msg||j.error_description||j.message||'Mislukt');e.code=j.error_code||j.code||r.status;throw e}return j}
function keep(j,email){var s={access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Date.now()+(j.expires_in||3600)*1000-60000,email:(j.user&&j.user.email)||email||''};wr(s);return s}
async function token(){var s=rd();if(!s)return null;if(Date.now()<s.expires_at)return s.access_token;try{var j=await aj('/token?grant_type=refresh_token',{refresh_token:s.refresh_token});var n=keep(j,s.email);if(!n.email)n.email=s.email;wr(n);return n.access_token}catch(e){wr(null);return null}}
function isAdmin(){if(DEMO)return st.demoAdmin;var s=rd();return !!(s&&String(s.email||'').toLowerCase()===ADMIN_MAIL)}

/* ---------- periodes (zelfde regels als lib/payouts.js) ---------- */
var FM={month:1,quarter:3,halfyear:6,year:12},FREQ=[['month','Elke maand'],['quarter','Elk kwartaal'],['halfyear','Elk halfjaar'],['year','Elk jaar']];
var MONL=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
function sp(d){return d.split('-').map(Number)}
function dt(d){var p=sp(d);return Date.UTC(p[0],p[1]-1,p[2],12)}
function addD(d,n){return new Date(dt(d)+n*864e5).toISOString().slice(0,10)}
function perEnd(s,f){var p=sp(s),n=FM[f]||1,m=Math.ceil(p[1]/n)*n;return new Date(Date.UTC(p[0],m,0,12)).toISOString().slice(0,10)}
function curStart(d,f){var p=sp(d),n=FM[f]||1,m=Math.floor((p[1]-1)/n)*n+1;return p[0]+'-'+('0'+m).slice(-2)+'-01'}
function dl(d,noY){var p=sp(d);return p[2]+' '+MONL[p[1]-1]+(noY?'':' '+p[0])}
function perLabel(s,e){var a=sp(s),b=sp(e);if(a[2]===1&&a[0]===b[0]&&perEnd(s,'month')===e)return MONL[a[1]-1]+' '+a[0];
 if(curStart(e,'quarter')===s&&perEnd(s,'quarter')===e)return Math.ceil(b[1]/3)+'e kwartaal '+b[0];
 if(curStart(e,'halfyear')===s&&perEnd(s,'halfyear')===e)return (b[1]>6?'2e':'1e')+' halfjaar '+b[0];
 if(curStart(e,'year')===s&&perEnd(s,'year')===e)return 'heel '+b[0];
 return dl(s,a[0]===b[0])+' t/m '+dl(e)}
var MIN_CENTS=1000,VAT=21; // drempel voor een uitbetaling, en het btw-tarief. Alle bedragen zijn inclusief btw.
function ex(c){return Math.round((c||0)/(1+VAT/100))}
function vatOf(c){return (c||0)-ex(c)}
// Zet uitbetalingen bij elkaar tot een overboeking. Open periodes van een partner tellen op tot de drempel is gehaald.
function bundle(rows,key){var m={},o=[];rows.forEach(function(x){var k=key(x);if(!m[k]){m[k]={partner_id:x.partner_id,partner_name:x.partner_name,rows:[]};o.push(m[k])}m[k].rows.push(x)});
 o.forEach(function(g){g.rows.sort(function(a,b){return a.period_start<b.period_start?-1:1});g.amount_cents=sum(g.rows);g.ids=g.rows.map(function(x){return x.id});g.period_end=g.rows[g.rows.length-1].period_end;g.paid_at=g.rows[0].paid_at;g.paid_iban=g.rows[0].paid_iban;
  g.label=perLabel(g.rows[0].period_start,g.rows[0].period_end)+(g.rows.length>1?' t/m '+perLabel(g.rows[g.rows.length-1].period_start,g.period_end):'')});return o}
// Bedrag per station. Een cent afrondingsverschil gaat naar het grootste station, zodat de som klopt (zelfde als lib/payouts.js).
function stations(rows){var m={},o=[];rows.forEach(function(x){(x.readers||[]).forEach(function(q){var k=m[q.id];if(!k){k=m[q.id]={id:q.id,label:q.label,rentals:0,amount_cents:0};o.push(k)}k.label=q.label;k.rentals+=q.rentals;k.amount_cents+=q.amount_cents})});
 o.sort(function(a,b){return b.amount_cents-a.amount_cents});if(o.length)o[0].amount_cents+=sum(rows)-sum(o);return o}
function stationList(rows){var l=stations(rows);return l.length?'<div class="pt-sta"><small>Per station</small><dl class="pt-calc">'+l.map(function(q){return '<div><dt>'+esc(q.label)+'<span>'+q.rentals+' '+(q.rentals===1?'verhuur':'verhuren')+'</span></dt><dd>'+eur(q.amount_cents)+'</dd></div>'}).join('')+'</dl></div>':''}
function stationLine(rows){var l=stations(rows);return l.length>1?'<small>'+l.map(function(q){return esc(q.label)+' '+eur(q.amount_cents)}).join(' · ')+'</small>':''}
function pkey(x){return x.partner_id||x.partner_name}
function openGroups(rows){var g=bundle(rows.filter(function(x){return x.status==='open'}),pkey);return {due:g.filter(function(x){return x.amount_cents>=MIN_CENTS}),saved:g.filter(function(x){return x.amount_cents<MIN_CENTS})}}
function paidGroups(rows){return bundle(rows.filter(function(x){return x.status==='paid'}),function(x){return pkey(x)+'|'+x.paid_at})}
function dayT(iso){return day(iso)+', '+new Date(iso).toLocaleTimeString('nl-NL',{timeZone:TZ,hour:'2-digit',minute:'2-digit'})}
function day(iso){return new Date(iso).toLocaleDateString('nl-NL',{timeZone:TZ,day:'numeric',month:'long',year:'numeric'})}
function cap(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function ibanF(t){return String(t||'').replace(/(.{4})(?=.)/g,'$1 ')}
function ibanOk(t){if(!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(t)||(/^NL/.test(t)&&!/^NL\d{2}[A-Z]{4}\d{10}$/.test(t)))return false;var n=(t.slice(4)+t.slice(0,4)).replace(/[A-Z]/g,function(c){return c.charCodeAt(0)-55}),m=0;for(var i=0;i<n.length;i++)m=(m*10+ +n[i])%97;return m===1}

/* ---------- gegevenslaag: echt of demo ---------- */
var N=DEMO?demoLayer():realLayer();
function realLayer(){
 async function call(url,opt){var t=await token();if(!t){var e=new Error('Niet ingelogd');e.code='geen_sessie';throw e}opt=opt||{};opt.headers=Object.assign({Authorization:'Bearer '+t},opt.headers||{});var r=await fetch(url,opt);var j=await r.json().catch(function(){return{}});if(!r.ok||j.ok===false){var er=new Error(j.message||j.msg||('Fout '+r.status));er.code=j.error||j.code||r.status;er.status=r.status;throw er}return j}
 function rest(path,method,body,prefer){return token().then(function(t){if(!t){var e=new Error('Niet ingelogd');e.code='geen_sessie';throw e}var h={apikey:C.key,Authorization:'Bearer '+t,'Content-Type':'application/json'};if(prefer)h.Prefer=prefer;return fetch(C.url+'/rest/v1/'+path,{method:method||'GET',headers:h,body:body?JSON.stringify(body):undefined})}).then(async function(r){var j=r.status===204?null:await r.json().catch(function(){return null});if(!r.ok){var e=new Error((j&&(j.message||j.hint))||('Fout '+r.status));e.code=(j&&j.code)||r.status;e.status=r.status;throw e}return j})}
 return {
  portal:function(range,pid){return call('/api/portal?range='+encodeURIComponent(range)+(pid?'&partner='+encodeURIComponent(pid):''))},
  readers:function(){return call('/api/readers')},
  list:function(){return rest('partners?select=id,name,email,share_pct,active,created_at,partner_readers(reader_id,label)&order=name.asc')},
  savePartner:async function(p){
   var body={name:p.name,email:p.email,share_pct:p.share_pct,active:p.active},id=p.id;if(p.start)body.created_at=p.start+'-01T12:00:00Z';
   if(id)await rest('partners?id=eq.'+id,'PATCH',body);else{var r=await rest('partners','POST',body,'return=representation');id=r[0].id}
   var have={};(p._orig||[]).forEach(function(x){have[x.reader_id]=1});var want={};p.readers.forEach(function(x){want[x.reader_id]=1});
   for(var k in have)if(!want[k])await rest('partner_readers?reader_id=eq.'+encodeURIComponent(k)+'&partner_id=eq.'+id,'DELETE');
   for(var i=0;i<p.readers.length;i++){var x=p.readers[i];if(have[x.reader_id])await rest('partner_readers?reader_id=eq.'+encodeURIComponent(x.reader_id),'PATCH',{label:x.label});else await rest('partner_readers','POST',{reader_id:x.reader_id,partner_id:id,label:x.label})}
   return id},
  deletePartner:function(id){return rest('partners?id=eq.'+id,'DELETE')},
  payouts:function(pid){return pid?call('/api/payouts?partner='+encodeURIComponent(pid)):isAdmin()?call('/api/payouts',{method:'POST'}):call('/api/payouts')},
  saveSettings:function(pid,b){return rest('partner_payout_settings?on_conflict=partner_id','POST',{partner_id:pid,freq:b.freq,account_name:b.account_name,iban:b.iban},'resolution=merge-duplicates,return=minimal')},
  setPaid:async function(ids,paid,iban){var r=await rest('payouts?id=in.('+ids.join(',')+')&status=eq.'+(paid?'open':'paid'),'PATCH',paid?{status:'paid',paid_at:new Date().toISOString(),paid_iban:iban||null}:{status:'open',paid_at:null,paid_iban:null},'return=representation');if(!r||r.length!==ids.length)throw new Error('de status was al aangepast. Ververs de pagina en controleer het bedrag')},
  mailNow:function(){return call('/api/payout-mail',{method:'POST'})},
  setPassword:function(email,pw){return call('/api/partner-account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email,password:pw})})},
  changePassword:async function(cur,nw){var s=rd(),em=s&&s.email;if(!em){var e0=new Error('Niet ingelogd');e0.code='geen_sessie';throw e0}
   var j;try{j=await aj('/token?grant_type=password',{email:em,password:cur})}catch(x){var e=new Error('Huidig wachtwoord klopt niet');e.code='huidig';throw e}
   keep(j,em);await aj('/user',{password:nw},'PUT',j.access_token)}
 }}
function demoLayer(){
 var seed=7;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280}
 var P=[{id:'d1',name:'Café De Haven',email:'info@dehaven.nl',share_pct:20,active:true,partner_readers:[{reader_id:'tmr_demo_1',label:'Bar'},{reader_id:'tmr_demo_2',label:'Terras'}]},
  {id:'d2',name:'Hotel Zeezicht',email:'balie@zeezicht.nl',share_pct:15,active:true,partner_readers:[{reader_id:'tmr_demo_3',label:'Lobby'}]},
  {id:'d3',name:'Festival Zeeland',email:'crew@festival.nl',share_pct:25,active:true,partner_readers:[{reader_id:'tmr_demo_4',label:'Hoofdpodium'},{reader_id:'tmr_demo_5',label:'Camping'},{reader_id:'tmr_demo_6',label:'Foodcourt'}]},
  {id:'d4',name:'Lunchroom Noord',email:'hallo@lunchroomnoord.nl',share_pct:20,active:true,partner_readers:[{reader_id:'tmr_demo_8',label:'Balie'}]}];
 function dkey(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
 function span(range){var n=new Date(),d0=new Date(n.getFullYear(),n.getMonth(),n.getDate()),from,to=n;
  if(range==='today')from=d0;else if(range==='week')from=new Date(d0.getTime()-6*864e5);else if(range==='month')from=new Date(n.getFullYear(),n.getMonth(),1);else if(range==='lastmonth'){from=new Date(n.getFullYear(),n.getMonth()-1,1);to=new Date(n.getFullYear(),n.getMonth(),0,23,59,59)}else from=new Date(n.getFullYear(),0,1);return {from:from,to:to}}
 function build(p,range){var s=span(range),share=p.share_pct/100,days=[],map={};seed=p.id.length*13+p.share_pct;
  for(var t=new Date(s.from);t<=s.to;t=new Date(t.getTime()+864e5)){var k=dkey(t),w=t.getDay()===5||t.getDay()===6?1.7:1,n=p.id==='d4'?(t.getDate()%14===3?1:0):Math.round((2+rnd()*5)*w*p.partner_readers.length);var g=0;for(var i=0;i<n;i++)g+=[300,300,450,600,750][Math.floor(rnd()*5)];if(range==='today'){n=Math.round(n*.5);g=Math.round(g*.5)}var o={d:k,rentals:n,gross_cents:g,net_cents:g-n*28,partner_cents:Math.round((g-n*28)*share)};days.push(o);map[k]=o}
  var rentals=0,gross=0;days.forEach(function(x){rentals+=x.rentals;gross+=x.gross_cents});
  var tot=0,nets=gross-rentals*28,readers=p.partner_readers.map(function(r,i){var f=(i===0?.55:.45/Math.max(1,p.partner_readers.length-1)),g=Math.round(gross*(p.partner_readers.length===1?1:f)),n=Math.round(rentals*(p.partner_readers.length===1?1:f));var nt=g-n*28;return {id:r.reader_id,label:r.label,rentals:n,gross_cents:g,net_cents:nt,partner_cents:Math.round(nt*share),last_at:Date.now()-Math.round(rnd()*50)*60000}});
  var recent=[],tt=Date.now()-3*60000;for(var j=0;j<12;j++){var a=[300,450,600,750,300][Math.floor(rnd()*5)];tt-=(6+Math.round(rnd()*30))*60000;recent.push({at:tt,amount_cents:a,fee_cents:28,partner_cents:Math.round((a-28)*share),reader:p.partner_readers[j%p.partner_readers.length].label})}
  return {id:p.id,name:p.name,email:p.email,share_pct:p.share_pct,active:p.active,totals:{gross_cents:gross,fee_cents:rentals*28,net_cents:nets,partner_cents:Math.round(nets*share),rentals:rentals,avg_cents:rentals?Math.round(gross/rentals):0},readers:readers,days:days,recent:recent}}
 function wait(v){return new Promise(function(r){setTimeout(function(){r(JSON.parse(JSON.stringify(v)))},250)})}
 var today=dkey(new Date()),SET={d1:{freq:'month',account_name:'Café De Haven B.V.',iban:'NL91ABNA0417164300',iban_changed_at:null},d2:{freq:'quarter',account_name:'',iban:'',iban_changed_at:null},d3:{freq:'month',account_name:'Stichting Festival Zeeland',iban:'NL02ABNA0123456789',iban_changed_at:new Date(Date.now()-3*864e5).toISOString()},d4:{freq:'month',account_name:'Lunchroom Noord',iban:'NL91ABNA0417164300',iban_changed_at:null}},PO=[];
 function fig(p,k){seed=p.id.length*31+p.share_pct*7+k*17;var n=Math.round((70+rnd()*60)*p.partner_readers.length*(FM[SET[p.id].freq]||1)*(k===0?.9:1));if(p.id==='d4')n=2;var g=n*420,f=n*28;var am=Math.round((g-f)*p.share_pct/100),L=p.partner_readers.length;return {rentals:n,gross_cents:g,fee_cents:f,net_cents:g-f,amount_cents:am,share_pct:p.share_pct,readers:p.partner_readers.map(function(q,i){var w=L===1?1:i===0?.5:.5/(L-1);return {id:q.reader_id,label:q.label,rentals:i===0?n-Math.floor(n*(L===1?0:.5)/Math.max(1,L-1))*(L-1):Math.floor(n*.5/(L-1)),amount_cents:Math.round(am*w)}})}}
 P.forEach(function(p){var f=SET[p.id].freq,s=curStart(today,f);for(var k=1;k<=(p.id==='d4'?3:f==='month'?4:2);k++){var e=addD(s,-1);s=curStart(e,f);if(k===1&&addD(e,6)>today)continue;var x=fig(p,k),open=p.id==='d4'||!PO.some(function(q){return q.partner_id===p.id});PO.push(Object.assign(x,{id:p.id+'-'+k,partner_id:p.id,partner_name:p.name,freq:f,period_start:s,period_end:e,status:open?'open':'paid',paid_at:open?null:new Date(dt(addD(e,8))).toISOString(),paid_iban:open?null:'NL91ABNA0417164300'}))}});
 function pview(p){var st0=SET[p.id]||(SET[p.id]={freq:'month',account_name:'',iban:'',iban_changed_at:null}),mine=PO.filter(function(q){return q.partner_id===p.id}).map(function(q){return q.period_end}).sort(),s=mine.length?addD(mine[mine.length-1],1):curStart(today,st0.freq),nx=[];for(var i=0;i<9;i++){var e=perEnd(s,st0.freq);nx.push(Object.assign(fig(p,0),{start:s,end:e,final_on:addD(e,6),state:today>e?'pending':'current',freq:st0.freq}));if(today<=e)break;s=addD(e,1)}return {id:p.id,name:p.name,active:p.active,share_pct:p.share_pct,terminals:p.partner_readers.length,settings:st0,next:nx}}
 var LABEL={today:'Vandaag',week:'Laatste 7 dagen',month:'Deze maand',lastmonth:'Vorige maand',year:'Dit jaar'};
 return {
  portal:function(range,pid){var rg={key:range,label:LABEL[range]};if(st.demoAdmin&&!pid)return wait({ok:true,admin:true,range:rg,generated_at:Date.now(),other_fee_cents:56,partners:P.map(function(p){return build(p,range)})});
   var p=P.filter(function(x){return x.id===(pid||'d1')})[0];return wait({ok:true,admin:st.demoAdmin,range:rg,generated_at:Date.now(),partner:build(p,range)})},
  readers:function(){return wait({ok:true,recent:{total:100,without_reader:6,by_reader:{tmr_demo_1:31,tmr_demo_2:22,tmr_demo_3:19,tmr_demo_4:12,tmr_demo_6:10}},readers:[{id:'tmr_demo_1',label:'Bar',status:'online',device_type:'bbpos_wisepos_e'},{id:'tmr_demo_2',label:'Terras',status:'online'},{id:'tmr_demo_3',label:'Lobby',status:'online'},{id:'tmr_demo_4',label:'Hoofdpodium',status:'online'},{id:'tmr_demo_5',label:'Camping',status:'offline'},{id:'tmr_demo_6',label:'Foodcourt',status:'online'},{id:'tmr_demo_7',label:'Nieuw station',status:'online'}],linked:[]})},
  list:function(){return wait(P)},
  savePartner:function(p){if(!p.id){p.id='d'+(P.length+1+Math.floor(Math.random()*999));P.push({id:p.id,name:p.name,email:p.email,share_pct:p.share_pct,active:p.active,created_at:p.start?p.start+'-01T12:00:00Z':undefined,partner_readers:p.readers.map(function(r){return {reader_id:r.reader_id,label:r.label}})})}else{var x=P.filter(function(q){return q.id===p.id})[0];x.name=p.name;x.email=p.email;x.share_pct=p.share_pct;x.active=p.active;if(p.start)x.created_at=p.start+'-01T12:00:00Z';x.partner_readers=p.readers.map(function(r){return {reader_id:r.reader_id,label:r.label}})}return wait(p.id)},
  deletePartner:function(id){P=P.filter(function(x){return x.id!==id});return wait(1)},
  first:function(on){SET.d1=on?{freq:'month',account_name:'',iban:'',iban_changed_at:null}:{freq:'month',account_name:'Café De Haven B.V.',iban:'NL91ABNA0417164300',iban_changed_at:null}},
  payouts:function(pid){if(st.demoAdmin&&!pid)return wait({ok:true,partners:P.map(pview),payouts:PO.slice().sort(function(a,b){return a.period_end<b.period_end?1:-1})});var p=P.filter(function(x){return x.id===(pid||'d1')})[0],v=pview(p);v.payouts=PO.filter(function(q){return q.partner_id===p.id});return wait({ok:true,partner:v})},
  saveSettings:function(pid,b){var o=SET[pid]||{};SET[pid]={freq:b.freq,account_name:b.account_name,iban:b.iban,iban_changed_at:o.iban&&o.iban!==b.iban?new Date().toISOString():o.iban_changed_at||null};return wait(1)},
  setPaid:function(ids,paid,iban){var at=new Date().toISOString();PO.forEach(function(q){if(ids.indexOf(q.id)>=0){q.status=paid?'paid':'open';q.paid_at=paid?at:null;q.paid_iban=paid?iban:null}});return wait(1)},
  mailNow:function(){return wait({ok:true,auto:true})},
  setPassword:function(){return wait({ok:true,created:true})},
  changePassword:function(){return wait(1)}}}

/* ---------- schermen ---------- */
function shell(inner){root.innerHTML=inner}
function loginView(msg,mode){
 stop();var forgot=mode==='forgot';
 shell('<div class="pt-login"><div class="pt-card"><span class="label">Partnerportaal</span><h2>'+(forgot?'Wachtwoord vergeten':'Inloggen')+'</h2><p class="pt-sub">'+(forgot?'Vul je e-mailadres in. Je krijgt een link om een nieuw wachtwoord te kiezen.':'Bekijk realtime hoe vaak jouw ChargeLoop-station is gebruikt en wat jouw deel is.')+'</p><form id="pt-lf" class="it"><label>E-mailadres<input id="pt-e" type="email" autocomplete="username" required></label>'+(forgot?'':'<label>Wachtwoord<input id="pt-p" type="password" autocomplete="current-password" required></label>')+'<p id="pt-m" class="pt-m'+(msg&&msg.ok?' ok':'')+'" role="alert">'+esc(msg&&msg.t||'')+'</p><div class="acts"><button type="submit" class="btn btn-or">'+(forgot?'Stuur link':'Inloggen')+'</button></div></form><p class="pt-alt"><a href="#" id="pt-sw">'+(forgot?'Terug naar inloggen':'Wachtwoord vergeten?')+'</a></p>'+(DEMO?'':'<p class="pt-hint">Nog geen account? Je krijgt je inloggegevens van ChargeLoop zodra je partner bent.</p>')+'</div></div>');
 $('#pt-sw').onclick=function(e){e.preventDefault();loginView(null,forgot?'':'forgot')};
 $('#pt-lf').onsubmit=async function(e){e.preventDefault();var m=$('#pt-m');m.className='pt-m';m.textContent='Bezig...';var em=$('#pt-e').value.trim();
  try{if(forgot){await aj('/recover',{email:em},'POST',null,'?redirect_to='+encodeURIComponent(location.origin+'/portaal'));loginView({ok:1,t:'Als dit e-mailadres bekend is, is er een mail onderweg. Check ook je spam.'},'forgot')}
  else{var j=await aj('/token?grant_type=password',{email:em,password:$('#pt-p').value});keep(j,em);start()}}
  catch(x){m.className='pt-m';m.textContent=forgot?'Versturen mislukt. Probeer het later opnieuw.':'Inloggen mislukt: controleer je e-mailadres en wachtwoord.'}}}
function passwordView(){
 stop();shell('<div class="pt-login"><div class="pt-card"><span class="label">Partnerportaal</span><h2>Kies een wachtwoord</h2><p class="pt-sub">Dit wachtwoord gebruik je voortaan om in te loggen.</p><form id="pt-pf" class="it"><label>Nieuw wachtwoord (minimaal 8 tekens)<input id="pt-n" type="password" autocomplete="new-password" minlength="8" required></label><p id="pt-m" class="pt-m" role="alert"></p><div class="acts"><button type="submit" class="btn btn-or">Opslaan</button></div></form></div></div>');
 $('#pt-pf').onsubmit=async function(e){e.preventDefault();var m=$('#pt-m');m.textContent='Bezig...';try{var t=await token();await aj('/user',{password:$('#pt-n').value},'PUT',t);start()}catch(x){m.textContent='Opslaan mislukt: '+(x.message||'probeer het opnieuw')}}}
function pwChangeView(){
 stop();shell('<div class="pt-login"><div class="pt-card"><span class="label">Account</span><h2>Wachtwoord wijzigen</h2><p class="pt-sub">Vul je huidige wachtwoord in en kies een nieuw wachtwoord van minimaal 8 tekens.</p><form id="pt-cf" class="it"><label>Huidig wachtwoord<input id="pt-c0" type="password" autocomplete="current-password" required></label><label>Nieuw wachtwoord<input id="pt-c1" type="password" autocomplete="new-password" minlength="8" required></label><label>Nieuw wachtwoord nogmaals<input id="pt-c2" type="password" autocomplete="new-password" minlength="8" required></label><p id="pt-m" class="pt-m" role="alert"></p><div class="acts"><button type="submit" class="btn btn-or">Opslaan</button><button type="button" class="btn btn-out" id="pt-cx">Annuleren</button></div></form></div></div>');
 $('#pt-cx').onclick=function(){load(true)};
 $('#pt-cf').onsubmit=async function(e){e.preventDefault();var m=$('#pt-m'),a=$('#pt-c0').value,b=$('#pt-c1').value,c=$('#pt-c2').value;
  if(b.length<8){m.textContent='Het nieuwe wachtwoord moet minimaal 8 tekens hebben.';return}
  if(b!==c){m.textContent='De twee nieuwe wachtwoorden zijn niet hetzelfde.';return}
  if(b===a){m.textContent='Kies een wachtwoord dat anders is dan het huidige.';return}
  m.className='pt-m';m.textContent='Bezig...';
  try{await N.changePassword(a,b);toast('Wachtwoord gewijzigd.');load(true)}
  catch(x){m.textContent=x.code==='huidig'?'Het huidige wachtwoord klopt niet.':'Wijzigen mislukt: '+(x.message||'probeer het opnieuw')}}}
function msgView(title,text,logout){stop();shell('<div class="pt-login"><div class="pt-card"><h2>'+esc(title)+'</h2><p class="pt-sub">'+text+'</p>'+(logout?'<div class="acts"><button class="btn btn-navy" id="pt-lo2">Uitloggen</button></div>':'')+'</div></div>');if(logout)$('#pt-lo2').onclick=logoutNow}
function logoutNow(){wr(null);st.data=null;st.pay=null;st.setup=false;st.partnerId=null;st.view='overview';st.first=true;DEMO?demoStart():loginView()}

function bar(who,extra){return '<div class="pt-bar"><div><span class="label">'+(isAdmin()?'Beheerder':'Partner')+'</span><h2>'+esc(who)+'</h2></div><div class="pt-bar-r">'+(extra||'')+(st.tab==='cijfers'||st.tab==='terminals'?'<span class="pt-live" id="pt-live"><i></i><span>Live</span></span>':'')+'<button class="pt-link" id="pt-pw">Wachtwoord wijzigen</button><button class="pt-link" id="pt-lo">Uitloggen</button></div></div>'}
function rangeTabs(){return '<div class="tabs pt-tabs" role="group" aria-label="Periode">'+RANGES.map(function(r){return '<button data-r="'+r[0]+'" class="'+(st.range===r[0]?'on':'')+'" aria-pressed="'+(st.range===r[0])+'">'+r[1]+'</button>'}).join('')+'</div>'}
function bind(){var lo=$('#pt-lo');if(lo)lo.onclick=logoutNow;var pw=$('#pt-pw');if(pw)pw.onclick=pwChangeView;root.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){st.range=b.getAttribute('data-r');load(true)}})}

/* ---------- grafiek ---------- */
var MON=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'],DAY=['zo','ma','di','wo','do','vr','za'];
function chart(days){
 var pts=days.map(function(d){var p=d.d.split('-');var dt=new Date(+p[0],+p[1]-1,+p[2]);return {v:d.partner_cents,n:d.rentals,g:d.gross_cents,l:dt.getDate()+' '+MON[dt.getMonth()],ll:days.length<=10?DAY[dt.getDay()]+' '+dt.getDate():dt.getDate()+' '+MON[dt.getMonth()],t:DAY[dt.getDay()]+' '+dt.getDate()+' '+MON[dt.getMonth()]}});
 if(days.length>62){var g={},o=[];days.forEach(function(d){var k=d.d.slice(0,7);if(!g[k]){g[k]={v:0,n:0,g:0,l:MON[+k.slice(5)-1],ll:MON[+k.slice(5)-1],t:MON[+k.slice(5)-1]+' '+k.slice(0,4)};o.push(g[k])}g[k].v+=d.partner_cents;g[k].n+=d.rentals;g[k].g+=d.gross_cents});pts=o}
 var max=0;pts.forEach(function(p){if(p.v>max)max=p.v});
 if(!max)return '<p class="pt-empty">Nog geen verhuren in deze periode.</p>';
 var W=Math.max(280,Math.min(720,Math.round((root.clientWidth||720)-(root.clientWidth<600?44:56)))),H=W<420?190:220,pl=4,pr=4,pt=22,pb=26,n=pts.length,bw=(W-pl-pr)/n,gap=Math.min(12,bw*.28),ch=H-pt-pb,every=Math.ceil(n/7),s='';
 pts.forEach(function(p,i){var h=Math.max(p.v?3:0,Math.round(p.v/max*ch)),x=pl+i*bw+gap/2,w=Math.max(2,bw-gap),y=pt+ch-h;
  s+='<g class="pt-b"><rect x="'+x.toFixed(1)+'" y="'+pt+'" width="'+w.toFixed(1)+'" height="'+ch+'" fill="transparent"/>'+(h?'<rect class="pt-bar-r" x="'+x.toFixed(1)+'" y="'+y+'" width="'+w.toFixed(1)+'" height="'+h+'" rx="'+Math.min(8,w/2).toFixed(1)+'"/>':'')+'<title>'+esc(p.t+': '+eur(p.v)+' voor jou, '+p.n+' '+(p.n===1?'verhuur':'verhuren'))+'</title></g>';
  if(i%every===0||i===n-1&&every===1)s+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(H-7)+'" text-anchor="middle">'+esc(n<=10?p.ll:(n>31?p.l:p.ll))+'</text>'});
 return '<svg class="pt-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Staafgrafiek van jouw deel per '+(days.length>62?'maand':'dag')+'"><text x="'+pl+'" y="12" class="pt-max">'+esc(eur(max))+'</text><line x1="0" x2="'+W+'" y1="'+(pt+ch)+'" y2="'+(pt+ch)+'" class="pt-base"/>'+s+'</svg>'}

/* ---------- dashboard van één partner ---------- */
function dashPartner(d,rangeLabel){
 var t=d.totals;
 return '<div class="pt-kpis pt-k2"><div class="pt-k main"><small>Jouw deel</small><b>'+eur(t.partner_cents)+'</b><span>'+esc(rangeLabel)+'</span></div><div class="pt-k"><small>Verhuren</small><b>'+t.rentals+'</b><span>keer een powerbank gehuurd</span></div></div>'+
 '<div class="pt-card"><div class="pt-ch"><h3>Verloop</h3><span class="pt-sub">Jouw deel per '+(d.days.length>62?'maand':'dag')+'</span></div>'+chart(d.days)+'</div>'+
 '<div class="pt-card"><h3>Jouw stations</h3>'+(d.readers.length?'<div class="pt-t pt-t4"><div class="pt-th"><span>Station</span><span>Verhuren</span><span>Jouw deel</span><span>Laatste verhuur</span></div>'+d.readers.map(function(r){return '<div class="pt-tr"><span data-l="Station"><b>'+esc(r.label)+'</b></span><span data-l="Verhuren">'+r.rentals+'</span><span data-l="Jouw deel"><b>'+eur(r.partner_cents)+'</b></span><span data-l="Laatste verhuur">'+(r.last_at?ago(r.last_at):'-')+'</span></div>'}).join('')+'</div>':'<p class="pt-empty">Er zijn nog geen stations aan dit account gekoppeld.</p>')+'</div>'+
 '<div class="pt-card"><h3>Laatste verhuren</h3>'+(d.recent.length?'<ul class="pt-rec">'+d.recent.map(function(r){return '<li><span class="pt-dot"></span><div><b>'+esc(r.reader)+'</b><small>'+esc(fmtDT(r.at))+'</small></div><div class="pt-amt"><b>'+eur(r.partner_cents)+'</b><small>voor jou</small></div></li>'}).join('')+'</ul>':'<p class="pt-empty">Nog geen verhuren in deze periode.</p>')+'</div>'+
 '<p class="pt-note">Jouw deel is '+pct(d.share_pct)+' van de netto opbrengst, dus na transactiekosten. Bedragen zijn inclusief '+VAT+'% btw. Dit scherm ververst zichzelf elke 30 seconden.</p>'}
// uitgebreide versie, alleen voor de beheerder
function dash(d,rangeLabel){
 var t=d.totals;
 return '<div class="pt-kpis pt-k5"><div class="pt-k main"><small>Deel partner, incl. btw</small><b>'+eur(t.partner_cents)+'</b><span>'+eur(ex(t.partner_cents))+' excl. btw</span><span>'+pct(d.share_pct)+' van de netto opbrengst · '+esc(rangeLabel)+'</span></div>'+
 '<div class="pt-k"><small>Verhuren</small><b>'+t.rentals+'</b><span>gemiddeld '+eur(t.avg_cents)+'</span></div>'+
 '<div class="pt-k"><small>Omzet, incl. btw</small><b>'+eur(t.gross_cents)+'</b><span>'+eur(ex(t.gross_cents))+' excl. btw</span></div>'+
 '<div class="pt-k"><small>Transactiekosten Stripe</small><b>'+eur(t.fee_cents)+'</b><span>'+(t.missing_fees?'nog niet allemaal bekend':'ingehouden door Stripe')+'</span></div>'+
 '<div class="pt-k"><small>Netto opbrengst</small><b>'+eur(t.net_cents)+'</b><span>omzet min transactiekosten</span></div></div>'+
 '<div class="pt-card"><div class="pt-ch"><h3>Verloop</h3><span class="pt-sub">Deel partner per '+(d.days.length>62?'maand':'dag')+'</span></div>'+chart(d.days)+'</div>'+
 '<div class="pt-card"><h3>Terminals</h3>'+(d.readers.length?'<div class="pt-t pt-t6"><div class="pt-th"><span>Terminal</span><span>Verhuren</span><span>Omzet</span><span>Kosten</span><span>Deel partner</span><span>Laatste verhuur</span></div>'+d.readers.map(function(r){return '<div class="pt-tr"><span data-l="Terminal"><b>'+esc(r.label)+'</b></span><span data-l="Verhuren">'+r.rentals+'</span><span data-l="Omzet">'+eur(r.gross_cents)+'</span><span data-l="Kosten">'+eur(r.gross_cents-r.net_cents)+'</span><span data-l="Deel partner"><b>'+eur(r.partner_cents)+'</b></span><span data-l="Laatste verhuur">'+(r.last_at?ago(r.last_at):'-')+'</span></div>'}).join('')+'</div>':'<p class="pt-empty">Er zijn nog geen terminals aan dit account gekoppeld.</p>')+'</div>'+
 '<div class="pt-card"><h3>Laatste verhuren</h3>'+(d.recent.length?'<ul class="pt-rec">'+d.recent.map(function(r){return '<li><span class="pt-dot"></span><div><b>'+esc(r.reader)+'</b><small>'+esc(fmtDT(r.at))+'</small></div><div class="pt-amt"><b>'+eur(r.partner_cents)+'</b><small>van '+eur(r.amount_cents)+', '+(r.fee_cents==null?'kosten volgen':eur(r.fee_cents)+' kosten')+'</small></div></li>'}).join('')+'</ul>':'<p class="pt-empty">Nog geen verhuren in deze periode.</p>')+'</div>'+
 '<p class="pt-note">Omzet is wat klanten betaald hebben voor het huren, zonder borg en na terugbetalingen. Trek je daar de transactiekosten vanaf die Stripe inhoudt, dan heb je de netto opbrengst. Bedragen zijn inclusief '+VAT+'% btw, tenzij er excl. btw bij staat. Dit scherm ververst zichzelf elke 30 seconden.</p>'}

function render(){
 var d=st.data;if(!d)return;var admin=isAdmin(),html='',who;
 if(admin&&d.partners){ // overzicht van alle partners
  html=bar('Alle partners','')+nav()+(st.tab==='beheer'?'<div id="pt-manage"></div>':st.tab==='uit'?'<div id="pt-pay"></div>':st.tab==='terminals'?rangeTabs()+'<div id="pt-term"></div>':rangeTabs()+feeWarn(d)+overview(d));
 }else{
  var p=d.partner;who=p.name;
  var back=admin?'<button class="pt-link" id="pt-back">← Alle partners</button>':'';
  if(st.tab!=='uit')st.tab='cijfers';
  html=bar(who,back)+nav()+(st.tab==='uit'?'<div id="pt-pay"></div>':rangeTabs()+feeWarn(d)+(d.truncated?'<p class="pt-warn">Er zijn heel veel betalingen in deze periode. De cijfers zijn mogelijk niet volledig. Kies een kortere periode.</p>':'')+(admin?dash:dashPartner)(p,d.range.label));
 }
 root.innerHTML=html;bind();stamp();
 var b=$('#pt-back');if(b)b.onclick=function(){st.partnerId=null;st.view='overview';st.pay=null;load(true)};
 root.querySelectorAll('[data-open]').forEach(function(r){r.onclick=function(){st.partnerId=r.getAttribute('data-open');st.pay=null;load(true)};r.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();r.onclick()}}});
 root.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){st.tab=b.getAttribute('data-tab');st.tr=st.tab==='terminals'?null:st.tr;render();window.scrollTo({top:0});if(st.tab==='cijfers')load(false);else schedule()}});
 if(st.tab==='uit')payouts(!st.pay);
 if(admin&&d.partners&&st.tab==='beheer')manage();
 if(admin&&d.partners&&st.tab==='terminals')terminals(!st.tr);
}
function feeWarn(d){return d.fees===false?'<p class="pt-warn">'+(isAdmin()?'De transactiekosten zijn niet te lezen, dus deze bedragen zijn te hoog. Geef de Stripe-sleutel ook leesrecht op saldotransacties (Balance).':'Deze bedragen zijn nog een schatting.')+'</p>':''}
function nav(){var a=isAdmin()&&!st.partnerId,T=[['cijfers','Cijfers'],['uit','Uitbetalingen']];if(a)T.push(['terminals','Terminals'],['beheer','Partners']);
 var n=a&&st.pay&&st.pay.payouts?openGroups(st.pay.payouts).due.length:0;
 return '<nav class="pt-nav" aria-label="Portaal">'+T.map(function(t){return '<button data-tab="'+t[0]+'"'+(st.tab===t[0]?' class="on" aria-current="page"':'')+'>'+t[1]+(t[0]==='uit'?'<i id="pt-badge"'+(n?'':' hidden')+'>'+n+'</i>':'')+'</button>'}).join('')+'</nav>'}
function overview(d){
 var gt=0,pt=0,rn=0,nt=0;d.partners.forEach(function(p){nt+=p.totals.net_cents;gt+=p.totals.gross_cents;pt+=p.totals.partner_cents;rn+=p.totals.rentals});
 var of=d.other_fee_cents||0;
 return '<div class="pt-kpis pt-k5"><div class="pt-k main"><small>Totale omzet, incl. btw</small><b>'+eur(gt)+'</b><span>'+eur(ex(gt))+' excl. btw</span><span>'+esc(d.range.label)+' · alle partners</span></div><div class="pt-k"><small>Verhuren</small><b>'+rn+'</b><span>keer gebruikt</span></div><div class="pt-k"><small>Transactiekosten Stripe</small><b>'+eur(gt-nt)+'</b><span>'+(of?'plus '+eur(of)+' op andere betalingen':'ingehouden door Stripe')+'</span></div><div class="pt-k"><small>Naar partners, incl. btw</small><b>'+eur(pt)+'</b><span>'+eur(ex(pt))+' excl. btw</span></div><div class="pt-k"><small>Voor ChargeLoop</small><b>'+eur(nt-pt)+'</b><span>na kosten en partnerdeel, incl. btw</span></div></div>'+
 '<div class="pt-card"><h3>Partners</h3>'+(d.partners.length?'<div class="pt-t pt-t7"><div class="pt-th"><span>Partner</span><span>%</span><span>Verhuren</span><span>Omzet</span><span>Kosten</span><span>Aan partner</span><span>Voor jou</span></div>'+d.partners.map(function(p){return '<div class="pt-tr click" tabindex="0" role="button" data-open="'+esc(p.id)+'"><span data-l="Partner"><b>'+esc(p.name)+'</b>'+(p.active?'':' <em class="pt-off">inactief</em>')+'<small>'+p.readers.length+' '+(p.readers.length===1?'terminal':'terminals')+'</small></span><span data-l="%">'+pct(p.share_pct)+'</span><span data-l="Verhuren">'+p.totals.rentals+'</span><span data-l="Omzet">'+eur(p.totals.gross_cents)+'</span><span data-l="Kosten">'+eur(p.totals.fee_cents)+'</span><span data-l="Aan partner">'+eur(p.totals.partner_cents)+'</span><span data-l="Voor jou"><b>'+eur(p.totals.net_cents-p.totals.partner_cents)+'</b></span></div>'}).join('')+'</div><p class="pt-sub" style="margin-top:12px">Klik op een partner voor alle cijfers. De partner zelf ziet alleen het eigen deel en de verhuren. Bedragen zijn inclusief '+VAT+'% btw.'+(of?' Andere betalingen zijn bijvoorbeeld borg, of terminals zonder partner. Die kosten zijn voor ChargeLoop.':'')+'</p>':'<p class="pt-empty">Nog geen partners. Maak er een aan onder "Partners".</p>')+'</div>'+
 (d.truncated?'<p class="pt-warn">Er zijn heel veel betalingen in deze periode. De cijfers zijn mogelijk niet volledig. Kies een kortere periode.</p>':'')}
function stamp(){var n=$('#pt-live span');if(n&&st.stamp)n.textContent='Live · '+fmtTime(st.stamp)}

/* ---------- laden en verversen ---------- */
async function load(spin){
 if(st.loading)return;st.loading=true;
 if(spin&&st.data){root.classList.add('busy')}
 try{
  var need=!isAdmin()&&!st.setup,rs=await Promise.all([N.portal(st.range,st.partnerId),need?N.payouts(null).catch(function(){return null}):null]),d=rs[0],pp=rs[1]&&rs[1].partner;
  if(pp){st.pay=rs[1];if(!pp.settings.iban||!pp.settings.account_name){root.classList.remove('busy');setupView(pp);return}st.setup=true}
  st.data=d;st.stamp=d.generated_at||Date.now();root.classList.remove('busy');
  if(st.first&&!DEMO){st.first=false}
  if(st.tab==='uit'&&$('#pt-pay')&&!spin||isAdmin()&&d.partners&&st.tab==='beheer'&&$('#pt-manage'))stamp();else if(isAdmin()&&d.partners&&st.tab==='terminals'&&$('#pt-term')){drawTerminals();stamp()}else render();
  if(isAdmin()&&d.partners&&!st.pay&&st.tab!=='uit')payouts(true,true);
  schedule();
 }catch(e){
  root.classList.remove('busy');
  if(e.code==='geen_sessie'||e.code==='ongeldige_sessie'||e.status===401){wr(null);loginView({t:'Je sessie is verlopen. Log opnieuw in.'})}
  else if(e.code==='geen_partner'||e.code==='niet_actief'){msgView(e.code==='niet_actief'?'Account niet actief':'Nog geen toegang',esc(e.message),true)}
  else if(e.code==='stripe_niet_gekoppeld'||e.code==='stripe_geen_toegang'){
   if(isAdmin()){shell(bar('Beheerder','')+'<div class="pt-card"><h3>Stripe is nog niet gekoppeld</h3><p class="pt-sub">'+esc(e.message)+'</p><p class="pt-sub">Zie het stappenplan <b>PORTAAL-STAPPEN.md</b>. Je kunt ondertussen wel partners aanmaken.</p><div class="acts"><button class="btn btn-navy" id="pt-tomanage">Partners beheren</button></div></div>');bind();var m=$('#pt-tomanage');if(m)m.onclick=function(){st.tab='beheer';st.data={admin:true,partners:[],range:{label:''}};render()}}
   else msgView('Even geduld','De cijfers zijn nu niet beschikbaar. We werken eraan. Probeer het later opnieuw.',true)}
  else{if(st.data){toast('Verversen mislukt, ik probeer het zo opnieuw.',true);schedule()}else msgView('Er ging iets mis',esc(e.message||'Probeer het zo opnieuw.'),true)}
 }finally{st.loading=false}
}
function schedule(){stop();if(st.tab==='uit'||st.tab==='beheer')return;st.timer=setTimeout(function(){if(document.hidden){schedule();return}load(false)},30000)}
function stop(){clearTimeout(st.timer);st.timer=null}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&st.data&&!st.loading&&st.timer!==null&&Date.now()-(st.stamp||0)>20000)load(false)});

/* ---------- terminals (alleen beheerder) ---------- */
async function terminals(fetchNow){
 if(!fetchNow){drawTerminals();return}
 var host=$('#pt-term');if(host)host.innerHTML='<div class="pt-card"><p class="pt-sub">Terminals ophalen uit Stripe...</p></div>';
 try{var r=await N.readers();st.tr={readers:r.readers||[],recent:r.recent||null,err:''}}
 catch(e){st.tr={readers:[],recent:null,err:e.message||'Ophalen mislukt'}}
 drawTerminals()}
function statusPill(s){var on=s==='online';return '<span class="pt-st '+(on?'on':'off')+'"><i></i>'+(on?'Online':s==='offline'?'Offline':esc(s||'Onbekend'))+'</span>'}
function drawTerminals(){
 var host=$('#pt-term');if(!host||!st.tr)return;var t=st.tr,d=st.data,link={};
 ((d&&d.partners)||[]).forEach(function(p){(p.readers||[]).forEach(function(r){link[r.id]={partner:p.name,rentals:r.rentals,gross:r.gross_cents,last:r.last_at,label:r.label}})});
 var seen={};t.readers.forEach(function(r){seen[r.id]=1});
 var rows=t.readers.map(function(r){return {id:r.id,label:r.label||(link[r.id]&&link[r.id].label)||'',status:r.status,device:r.device_type,serial:r.serial,l:link[r.id]}});
 // terminals die wel in betalingen voorkomen maar niet in de Stripe-lijst staan
 var by=(t.recent&&t.recent.by_reader)||{};Object.keys(by).forEach(function(id){if(!seen[id])rows.push({id:id,label:'',status:'',unknown:true,l:link[id]})});
 var free=rows.filter(function(r){return !r.l}).length;
 var h='<div class="pt-card"><div class="pt-ch"><h3>Terminals</h3><button class="pt-link" id="pt-rf">Vernieuwen</button></div>';
 if(t.err)h+='<p class="pt-warn" style="margin:0 0 14px">Terminals ophalen uit Stripe lukt niet: '+esc(t.err)+'. Controleer of de Stripe-sleutel in Vercel staat en het recht <b>Terminal</b> op Lezen heeft.</p>';
 if(rows.length){
  h+='<div class="pt-t pt-t6 pt-tt"><div class="pt-th"><span>Terminal</span><span>Status</span><span>Partner</span><span>Verhuren</span><span>Omzet</span><span>Laatste verhuur</span></div>'+rows.map(function(r){
   var l=r.l;
   return '<div class="pt-tr"><span data-l="Terminal"><b>'+esc(r.label||'Zonder naam')+'</b><small>'+esc(r.id)+(r.device?' · '+esc(r.device):'')+'</small></span><span data-l="Status">'+(r.unknown?'<span class="pt-st off"><i></i>Niet in Stripe-lijst</span>':statusPill(r.status))+'</span><span data-l="Partner">'+(l?esc(l.partner):'<em class="pt-free">Niet gekoppeld</em>')+'</span><span data-l="Verhuren">'+(l?l.rentals:'-')+'</span><span data-l="Omzet">'+(l?eur(l.gross):'-')+'</span><span data-l="Laatste verhuur">'+(l&&l.last?ago(l.last):'-')+'</span></div>'}).join('')+'</div>';
  if(free)h+='<p class="pt-sub" style="margin-top:12px">'+free+' '+(free===1?'terminal is':'terminals zijn')+' nog niet aan een partner gekoppeld. Doe dat onder "Partners".</p>'}
 else if(!t.err)h+='<p class="pt-empty">Stripe geeft geen terminals terug. Staan ze in een ander Stripe-account of in testmodus?</p>';
 if(t.recent&&t.recent.total)h+='<p class="pt-sub" style="margin-top:12px">Controle: van de laatste '+t.recent.total+' betalingen in Stripe zijn er '+(t.recent.total-t.recent.without_reader)+' op een terminal gedaan en '+t.recent.without_reader+' zonder terminal (bijvoorbeeld online).</p>';
 host.innerHTML=h+'</div>';
 var rf=$('#pt-rf');if(rf)rf.onclick=function(){terminals(true)}}

/* ---------- uitbetalingen ---------- */
async function payouts(fetchNow,quiet){
 if(!fetchNow){drawPay();return}
 var host=$('#pt-pay'),pid=st.partnerId;if(host&&!st.pay)host.innerHTML='<div class="pt-card"><p class="pt-sub">Uitbetalingen laden...</p></div>';
 if(st.payBusy)return;st.payBusy=true;
 try{var r=await N.payouts(pid);if(pid===st.partnerId)st.pay=r}
 catch(e){if(!quiet||$('#pt-pay')){host=$('#pt-pay');
   if(e.code==='geen_sessie'||e.code==='ongeldige_sessie'||e.status===401){wr(null);loginView({t:'Je sessie is verlopen. Log opnieuw in.'})}
   else if(host){host.innerHTML='<div class="pt-card"><h3>Uitbetalingen zijn er nog niet</h3><p class="pt-sub">'+esc(isAdmin()||e.code!=='uitbetalingen_niet_ingesteld'?e.message||'Laden is mislukt.':'We zetten dit onderdeel binnenkort voor je klaar.')+'</p><div class="acts"><button class="btn btn-out pt-sm" id="pt-again">Opnieuw proberen</button></div></div>';$('#pt-again').onclick=function(){payouts(true)}}}return}
 finally{st.payBusy=false;if(pid!==st.partnerId&&$('#pt-pay')){st.pay=null;payouts(true)}}
 var b=$('#pt-badge');if(b&&st.pay&&st.pay.payouts){var n=openGroups(st.pay.payouts).due.length;b.textContent=n;b.hidden=!n}
 drawPay()}
function drawPay(){var h=$('#pt-pay');if(!h||!st.pay)return;st.pay.partner?drawPartnerPay(h,st.pay.partner):drawAdminPay(h,st.pay)}
function noticeBar(){var n=st.pay.notice;return n?'<p class="pt-warn">'+esc(n.message)+'</p>':''}
function calcList(x,who){function l(t,v,c){return '<div'+(c?' class="'+c+'"':'')+'><dt>'+t+'</dt><dd>'+v+'</dd></div>'}
 return '<dl class="pt-calc">'+l('Omzet uit '+x.rentals+' '+(x.rentals===1?'verhuur':'verhuren')+', incl. btw',eur(x.gross_cents))+l('Omzet excl. btw',eur(ex(x.gross_cents)),'s')+l('Transactiekosten Stripe','− '+eur(x.fee_cents))+l('Netto opbrengst',eur(x.net_cents))+l(pct(x.share_pct)+' voor '+(who||'de partner')+', incl. btw',eur(x.amount_cents),'t')+l('Excl. btw',eur(ex(x.amount_cents)),'s')+l('Btw '+VAT+'%',eur(vatOf(x.amount_cents)),'s')+'</dl>'}
function calcGroup(g){return g.rows.map(function(x){return (g.rows.length>1?'<p class="pt-per">'+esc(cap(perLabel(x.period_start,x.period_end)))+'</p>':'')+calcList(x)}).join('')}
function sum(l){return l.reduce(function(a,x){return a+(x.amount_cents||0)},0)}
function copyRow(l,show,val){return '<div class="pt-cp"><small>'+l+'</small><b>'+esc(show)+'</b><button type="button" data-copy="'+esc(val)+'" aria-label="'+l+' kopiëren">Kopieer</button></div>'}
function bindCopy(h){h.querySelectorAll('[data-copy]').forEach(function(b){b.onclick=async function(){var t=b.getAttribute('data-copy');try{await navigator.clipboard.writeText(t)}catch(e){var i=document.createElement('textarea');i.value=t;document.body.appendChild(i);i.select();try{document.execCommand('copy')}catch(x){}i.remove()}b.textContent='Gekopieerd';b.classList.add('ok');setTimeout(function(){b.textContent='Kopieer';b.classList.remove('ok')},1600)}})}

function drawAdminPay(h,d){
 var by={};d.partners.forEach(function(p){by[p.id]=p});
 var og=openGroups(d.payouts),saved=og.saved,open=og.due.sort(function(a,b){return a.period_end<b.period_end?-1:a.period_end>b.period_end?1:0}),paid=paidGroups(d.payouts).sort(function(a,b){return a.paid_at<b.paid_at?1:-1}),soon=[];
 d.partners.forEach(function(p){(p.next||[]).forEach(function(n){soon.push(Object.assign({name:p.name},n))})});soon.sort(function(a,b){return a.final_on<b.final_on?-1:a.final_on>b.final_on?1:0});
 // Per partner wat nog niet betaald hoeft te worden: vaste bedragen onder de drempel plus periodes die nog niet vaststaan.
 var wait=[],wm={};function wrow(k,n){if(!wm[k])wait.push(wm[k]={name:n,oud:0,rows:[],due:open.some(function(o){return pkey(o)===k})});return wm[k]}
 saved.forEach(function(x){wrow(pkey(x),x.partner_name).oud+=x.amount_cents});
 d.partners.forEach(function(p){(p.next||[]).forEach(function(n){var w=wrow(p.id,p.name);if(n.state==='current')w.cur=n;else{w.oud+=n.amount_cents||0;w.pend=n}})});
 wait.forEach(function(w){w.amount_cents=w.oud+(w.cur&&w.cur.amount_cents||0)});wait.sort(function(a,b){return b.amount_cents-a.amount_cents});
 var yr=String(new Date().getFullYear()),paidY=paid.filter(function(x){return String(x.paid_at).slice(0,4)===yr});
 var T=[['open','Nu betalen',open.length],['soon','Nog niet betalen',wait.length],['paid','Overgemaakt',paid.length]];
 var body='';
 if(st.payTab==='open')body=open.length?open.map(function(x){
   var p=by[x.partner_id],s=p?p.settings:{iban:'',account_name:''},lab=x.label,key=x.ids.join(','),lastPaid=paid.filter(function(q){return q.partner_id===x.partner_id})[0];
   var changed=s.iban_changed_at&&(!lastPaid||s.iban_changed_at>lastPaid.paid_at);
   return '<article class="pt-po" data-po="'+esc(key)+'"><div class="pt-poh"><div><h3>'+esc(x.partner_name)+'</h3><p class="pt-sub">'+esc(cap(lab))+'</p></div><div class="pt-tot"><strong>'+eur(x.amount_cents)+'</strong><small>incl. btw, '+eur(ex(x.amount_cents))+' excl.</small></div></div>'+stationList(x.rows)+
   (s.iban?(changed?'<p class="pt-warn">Dit rekeningnummer is gewijzigd op '+esc(day(s.iban_changed_at))+'. Check het even bij de partner voordat je overmaakt.</p>':'')+'<div class="pt-cps">'+copyRow('Bedrag',eur(x.amount_cents),(x.amount_cents/100).toFixed(2).replace('.',','))+copyRow('IBAN',ibanF(s.iban),s.iban)+copyRow('Op naam van',s.account_name||x.partner_name,s.account_name||x.partner_name)+copyRow('Omschrijving','ChargeLoop '+lab,'ChargeLoop '+lab)+'</div>'
    :'<p class="pt-warn">'+(p?'Deze partner heeft nog geen rekeningnummer ingevuld.':'Deze partner is verwijderd, dus er is geen rekeningnummer meer.')+(p?' <button type="button" class="pt-link" data-topartner="'+esc(p.id)+'">Zelf invullen</button>':'')+'</p>')+
   '<div class="pt-pof"><details><summary>Zo is dit berekend</summary>'+calcGroup(x)+'</details><button type="button" class="btn btn-or pt-sm" data-pay="'+esc(key)+'">Zet op overgemaakt</button></div></article>'}).join('')
  :'<div class="pt-card pt-klaar"><h3>Je hoeft nu niets te betalen</h3><p class="pt-sub">'+(sum(wait)?'Er staat samen '+eur(sum(wait))+' in het saldo van je partners. Dat betaal je pas als het vaststaat en een partner op '+eur(MIN_CENTS)+' of meer zit.':soon.length?'De volgende bedragen staan vast vanaf '+esc(dl(soon[0].final_on))+'.':'Zodra een periode voorbij is, staat het bedrag hier klaar.')+'</p></div>';
 else if(st.payTab==='soon')body='<div class="pt-card">'+(wait.length?'<p class="pt-sub pt-intro">Dit is het saldo per partner dat je nu nog niet hoeft te betalen. Vijf dagen na het einde van een periode staat het bedrag vast. Is het samen '+eur(MIN_CENTS)+' of meer, dan gaat het vanzelf naar Nu betalen. Is het minder, dan blijft het in het saldo staan.</p><ul class="pt-rows">'+wait.map(function(w){var c=w.cur,low=!w.due&&w.amount_cents<MIN_CENTS;return '<li><div><b>'+esc(w.name)+'</b><small>'+[w.oud||!c?'Eerdere periodes '+eur(w.oud):'',c?esc(cap(perLabel(c.start,c.end)))+' tot nu toe '+(c.amount_cents==null?'-':eur(c.amount_cents)):''].filter(Boolean).join(' · ')+'</small></div><span class="pt-chip'+(low?'':' w')+'">'+(low?'Nog '+eur(MIN_CENTS-w.amount_cents)+' tot '+eur(MIN_CENTS):w.pend&&!w.due&&w.oud>=MIN_CENTS?soonText(w.pend):c?soonText(c):'')+'</span><strong>'+eur(w.amount_cents)+'</strong></li>'}).join('')+'</ul>':'<p class="pt-empty">Nog geen partners met een terminal.</p>')+'</div>';
 else body='<div class="pt-card">'+(paid.length?'<ul class="pt-rows">'+paid.map(function(x){return '<li><div><b>'+esc(x.partner_name)+'</b><small>'+esc(cap(x.label))+(x.paid_iban?' · '+esc(ibanF(x.paid_iban)):'')+'</small>'+stationLine(x.rows)+'</div><span class="pt-chip ok">Overgemaakt op '+esc(dayT(x.paid_at))+'</span><strong>'+eur(x.amount_cents)+'</strong><button type="button" class="pt-link" data-unpay="'+esc(x.ids.join(','))+'" aria-label="Uitbetaling aan '+esc(x.partner_name)+' op niet overgemaakt zetten">Zet op niet overgemaakt</button></li>'}).join('')+'</ul>':'<p class="pt-empty">Nog niks overgemaakt.</p>')+'</div>';
 h.innerHTML=noticeBar()+'<div class="pt-kpis pt-k3"><div class="pt-k main"><small>Nu betalen, incl. btw</small><b>'+eur(sum(open))+'</b><span>'+(open.length?open.length+' '+(open.length===1?'partner':'partners'):'je hoeft nu niets over te maken')+'</span></div><div class="pt-k"><small>Nog niet betalen</small><b>'+eur(sum(wait))+'</b><span>'+(wait.length?'saldo van '+wait.length+' '+(wait.length===1?'partner':'partners'):'geen saldo')+'</span></div><div class="pt-k"><small>Overgemaakt in '+yr+'</small><b>'+eur(sum(paidY))+'</b><span>'+paidY.length+' '+(paidY.length===1?'uitbetaling':'uitbetalingen')+'</span></div></div>'+
  '<div class="tabs pt-tabs" role="group" aria-label="Uitbetalingen">'+T.map(function(t){return '<button data-pt="'+t[0]+'" class="'+(st.payTab===t[0]?'on':'')+'" aria-pressed="'+(st.payTab===t[0])+'">'+t[1]+' <small>'+t[2]+'</small></button>'}).join('')+'</div><div class="pt-pos">'+body+'</div><div class="pt-card pt-mail"><div><h3>Maandmail</h3><p class="pt-sub">Op de 6e van elke maand krijg je een mail met wat je per partner en per station moet overmaken.</p></div><button type="button" class="btn btn-out pt-sm" id="pt-mail">Stuur hem nu</button></div>';
 $('#pt-mail').onclick=async function(){var b=this;b.disabled=true;b.textContent='Versturen...';try{var q=await N.mailNow();toast(q.auto?'De mail is verstuurd.':'De mail is verstuurd. Voeg nog CRON_SECRET toe in Vercel, anders komt hij niet vanzelf.',!q.auto)}catch(e){toast('Niet verstuurd: '+(e.message||'probeer het opnieuw'),true)}b.disabled=false;b.textContent='Stuur hem nu'};
 bindCopy(h);
 h.querySelectorAll('[data-pt]').forEach(function(b){b.onclick=function(){st.payTab=b.getAttribute('data-pt');drawPay()}});
 h.querySelectorAll('[data-topartner]').forEach(function(b){b.onclick=function(){st.partnerId=b.getAttribute('data-topartner');st.pay=null;load(true)}});
 async function set(key,on,btn){var ids=key.split(','),x=d.payouts.filter(function(q){return q.id===ids[0]})[0],p=by[x.partner_id];if(btn){btn.disabled=true;btn.textContent='Bezig...'}
  try{await N.setPaid(ids,on,p&&p.settings.iban);await payouts(true);if(on)toast(x.partner_name+' staat op overgemaakt.',false,{t:'Ongedaan maken',f:function(){set(key,false)}});else toast(x.partner_name+' staat weer op niet overgemaakt.')}
  catch(e){toast('Niet gelukt: '+(e.message||'probeer het opnieuw')+'.',true);await payouts(true)}}
 h.querySelectorAll('[data-pay]').forEach(function(b){b.onclick=function(){set(b.getAttribute('data-pay'),true,b)}});
 h.querySelectorAll('[data-unpay]').forEach(function(b){b.onclick=function(){set(b.getAttribute('data-unpay'),false,b)}})}
function todayD(){return new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function soonText(x){return x.state==='pending'&&x.final_on<=todayD()?'Wordt klaargezet':'Definitief op '+esc(dl(x.final_on,true))}

function payForm(box,p,o){
  var s=p.settings;
  box.innerHTML=(o.head||'<h3>'+esc(o.title)+'</h3>')+'<form class="pt-sf" novalidate><fieldset><legend>Hoe vaak</legend><div class="pt-fq">'+FREQ.map(function(f){return '<label><input type="radio" name="freq" value="'+f[0]+'"'+(s.freq===f[0]?' checked':'')+'><span>'+f[1]+'</span></label>'}).join('')+'</div><p class="pt-sub" id="pt-fp" aria-live="polite"></p></fieldset><label>Op naam van (rekeninghouder)<input name="an" autocomplete="name" maxlength="100" value="'+esc(s.account_name)+'" placeholder="Zoals op je bankrekening"></label><label>Rekeningnummer (IBAN)<input name="ib" autocomplete="off" autocapitalize="characters" spellcheck="false" value="'+esc(ibanF(s.iban))+'" placeholder="NL00 BANK 0000 0000 00"></label><p class="pt-m" role="alert"></p><div class="acts"><button type="submit" class="btn btn-or pt-sm">'+o.btn+'</button>'+(o.cancel?'<button type="button" class="pt-link" id="pt-sc">'+(o.cancelT||'Annuleren')+'</button>':'')+'</div></form>';
  var f=$('.pt-sf',box),m=$('.pt-m',f),first=p.next[0];
  function prev(){var v=f.freq.value,t=$('#pt-fp');if(!first){t.textContent='';return}var e=perEnd(first.start,v);t.textContent='Je eerstvolgende uitbetaling gaat dan over '+perLabel(first.start,e)+' en staat vast op '+dl(addD(e,6))+'. We maken over vanaf '+eur(MIN_CENTS)+'. Heb je minder staan, dan schuift het door naar de volgende periode.'}
  f.querySelectorAll('[name=freq]').forEach(function(x){x.onchange=prev});prev();
  f.ib.onblur=function(){f.ib.value=ibanF(f.ib.value.replace(/\s/g,'').toUpperCase())};
  var c=$('#pt-sc');if(c)c.onclick=o.cancel;
  f.onsubmit=async function(e){e.preventDefault();var ib=f.ib.value.replace(/\s/g,'').toUpperCase(),an=f.an.value.trim(),b=f.querySelector('[type=submit]');m.className='pt-m';
   f.an.removeAttribute('aria-invalid');f.ib.removeAttribute('aria-invalid');
   if(!an){m.textContent='Vul in op wiens naam de rekening staat.';f.an.setAttribute('aria-invalid','true');f.an.focus();return}
   if(!ibanOk(ib)){m.textContent='Dit rekeningnummer klopt niet. Controleer de cijfers en letters.';f.ib.setAttribute('aria-invalid','true');f.ib.focus();return}
   m.textContent='';b.disabled=true;b.textContent='Opslaan...';
   try{await N.saveSettings(p.id,{freq:f.freq.value,account_name:an,iban:ib});await o.done()}
   catch(x){b.disabled=false;b.textContent=o.btn;m.textContent='Opslaan mislukt: '+(x.message||'probeer het opnieuw')+'.'}}}
/* eerste keer inloggen: eerst rekeningnummer en tenaamstelling, daarna opent het portaal */
function setupView(p){
 stop();shell('<div class="pt-login"><div class="pt-card" id="pt-first"></div></div>');
 payForm($('#pt-first'),p,{head:'<span class="label">Eerste keer inloggen</span><h2>Welkom, '+esc(p.name)+'</h2><p class="pt-sub pt-intro">Waar mogen we jouw deel naartoe overmaken? Vul dit een keer in, daarna zie je je cijfers. Je kunt het later altijd wijzigen.</p>',btn:'Opslaan en verder',cancel:logoutNow,cancelT:'Uitloggen',done:async function(){st.setup=true;st.pay=null;await load(false);toast('Opgeslagen. Welkom in je portaal.')}});
 var f=$('#pt-first .pt-sf');f.insertBefore($('fieldset',f),$('.pt-m',f));$('legend',f).textContent='Hoe vaak wil je uitbetaald worden?'}

function drawPartnerPay(h,p){
 var cur=p.next.filter(function(n){return n.state==='current'})[0],pend=p.next.filter(function(n){return n.state!=='current'}).reverse(),s=p.settings,ready=!!(s.iban&&s.account_name),adm=isAdmin();
 var hist=p.payouts.filter(function(x){return x.status!=='none'}),og=openGroups(p.payouts),saved=sum(og.saved),due=sum(og.due),oud=saved+sum(pend),bal=due+oud+(cur?cur.amount_cents||0:0);
 function br(t,v){return '<div><dt>'+t+'</dt><dd>'+v+'</dd></div>'}
 var fl=FREQ.filter(function(f){return f[0]===s.freq})[0][1];
 h.innerHTML=noticeBar()+'<div class="pt-two"><section class="pt-card pt-next"><small>Jouw saldo</small>'+(cur?'<b>'+eur(bal)+'</b><p>Incl. btw, '+eur(ex(bal))+' excl. btw</p><dl class="pt-calc" style="margin-top:18px">'+(due?br('Wordt overgemaakt',eur(due)):'')+(oud||!due?br('Uit eerdere periodes',eur(oud)):'')+br(esc(cap(perLabel(cur.start,cur.end)))+', tot nu toe',cur.amount_cents==null?'-':eur(cur.amount_cents))+'</dl>'+stationList(og.due.concat(og.saved).reduce(function(l,g){return l.concat(g.rows)},[]).concat(pend,[cur]).filter(function(x){return x.amount_cents!=null}))+(adm&&cur.amount_cents!=null?'<details><summary>Zo is '+esc(perLabel(cur.start,cur.end))+' berekend</summary>'+calcList(cur)+'</details>':'')+
 '<p class="pt-when">'+(due?eur(due)+' staat vast en '+(s.iban?'wordt overgemaakt.':'maken we over zodra je rekeningnummer is ingevuld.'):bal<MIN_CENTS?'Nog '+eur(MIN_CENTS-bal)+' tot je uitbetaling. Vanaf '+eur(MIN_CENTS)+' maken we het over, tot die tijd blijft het in je saldo staan.':'Je zit boven '+eur(MIN_CENTS)+'. Op '+esc(dl(cur.final_on))+' staat '+esc(perLabel(cur.start,cur.end))+' vast, daarna maken we het over.')+'</p>':'<p>Zodra er een station bij je staat, zie je hier wat je verdient.</p>')+'</section>'+
 '<section class="pt-card" id="pt-set"></section></div>'+
 '<section class="pt-card"><h3>Uitbetalingen</h3><p class="pt-sub">Bedragen zijn inclusief '+VAT+'% btw.</p>'+(pend.length||hist.length?'<ul class="pt-rows">'+pend.map(function(x){return '<li><div><b>'+esc(cap(perLabel(x.start,x.end)))+'</b><small>'+(x.rentals==null?'':x.rentals+' '+(x.rentals===1?'verhuur':'verhuren'))+'</small></div><span class="pt-chip w">'+soonText(x)+'</span><strong>'+(x.amount_cents==null?'-':eur(x.amount_cents))+'</strong></li>'}).join('')+hist.map(function(x){return '<li><div><b>'+esc(cap(perLabel(x.period_start,x.period_end)))+'</b><small>'+x.rentals+' '+(x.rentals===1?'verhuur':'verhuren')+(adm?' · '+eur(x.fee_cents)+' transactiekosten':'')+' · '+eur(ex(x.amount_cents))+' excl. btw</small>'+stationLine([x])+'</div><span class="pt-chip'+(x.status==='paid'?' ok':saved?' w':'')+'">'+(x.status==='paid'?'Overgemaakt op '+esc(day(x.paid_at)):saved?'In je saldo':s.iban?'Wordt overgemaakt':'Wacht op je rekeningnummer')+'</span><strong>'+eur(x.amount_cents)+'</strong></li>'}).join('')+'</ul>':'<p class="pt-empty">Nog geen uitbetalingen. Na je eerste periode staan ze hier.</p>')+'</section>';
 var box=$('#pt-set');
 function view(){box.innerHTML='<div class="pt-ch"><h3>Jouw uitbetaling</h3><button type="button" class="pt-link" id="pt-ed">Wijzigen</button></div><dl class="pt-calc"><div><dt>Hoe vaak</dt><dd>'+fl+'</dd></div><div><dt>Vanaf</dt><dd>'+eur(MIN_CENTS)+'</dd></div><div><dt>Op naam van</dt><dd>'+esc(s.account_name)+'</dd></div><div><dt>Rekeningnummer</dt><dd>'+esc(ibanF(s.iban))+'</dd></div></dl>';$('#pt-ed').onclick=form}
 function form(){payForm(box,p,{title:ready?'Uitbetaling wijzigen':'Hoe wil je uitbetaald worden?',btn:'Opslaan',cancel:ready?view:null,done:async function(){await payouts(true);toast('Opgeslagen.')}})}
 ready?view():form()}

/* ---------- beheer van partners (alleen beheerder) ---------- */
var M={list:[],readers:[],linked:{}};
async function manage(){
 var host=$('#pt-manage');if(!host)return;host.innerHTML='<div class="pt-card"><p class="pt-sub">Laden...</p></div>';
 try{
  var r=await Promise.all([N.list(),N.readers().catch(function(e){return {readers:[],linked:[],err:e.message}})]);
  M.list=r[0]||[];M.readers=r[1].readers||[];M.err=r[1].err||'';M.linked={};M.list.forEach(function(p){(p.partner_readers||[]).forEach(function(x){M.linked[x.reader_id]=p.id})});
  drawManage();
 }catch(e){host.innerHTML='<div class="pt-card"><p class="pt-sub">Laden mislukt: '+esc(e.message||'')+'. Is de SQL uit <b>supabase-partners.sql</b> al uitgevoerd in Supabase?</p></div>'}
}
function readerOpts(sel,partnerId){
 var o='<option value="">Kies een terminal</option>',seen={};
 M.readers.forEach(function(r){seen[r.id]=1;var other=M.linked[r.id]&&M.linked[r.id]!==partnerId;o+='<option value="'+esc(r.id)+'"'+(r.id===sel?' selected':'')+(other?' disabled':'')+'>'+esc((r.label?r.label+' · ':'')+r.id+(r.status?' · '+r.status:'')+(other?' (al gekoppeld)':''))+'</option>'});
 if(sel&&!seen[sel])o+='<option value="'+esc(sel)+'" selected>'+esc(sel)+'</option>';
 return o}
// Uitbetalingen tellen vanaf de 1e van de maand van partners.created_at (zie openPeriods in lib/payouts.js).
function startMonth(p){var d=p.created_at?new Date(p.created_at):new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)}
function startOpts(p){var cur=startMonth(p),d=new Date(),l=[];for(var i=0;i<24;i++){var x=new Date(d.getFullYear(),d.getMonth()-i,1);l.push(x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2))}if(l.indexOf(cur)<0)l.push(cur);
 return l.map(function(m){return '<option value="'+m+'"'+(m===cur?' selected':'')+'>'+cap(MONL[+m.slice(5)-1])+' '+m.slice(0,4)+'</option>'}).join('')}
function partnerCard(p){
 var id=p.id||'nieuw';
 return '<form class="it pt-pf" data-id="'+esc(id)+'">'+(p.id?'':'<div class="pt-pfh"><b>Nieuwe partner</b></div>')+
 '<div class="pt-row"><label>Naam<input name="name" value="'+esc(p.name||'')+'" required placeholder="Bijvoorbeeld Café De Haven"></label><label>E-mailadres (voor inloggen)<input name="email" type="email" value="'+esc(p.email||'')+'" required></label></div>'+
 '<div class="pt-row"><label>Percentage van de netto opbrengst<span class="pt-pct"><input name="share" type="number" min="0" max="100" step="0.5" value="'+esc(p.share_pct!=null?p.share_pct:20)+'" required><i>%</i></span></label><label class="pt-chk"><input name="active" type="checkbox"'+(p.active===false?'':' checked')+'> Actief (mag inloggen)</label></div>'+
 '<div class="pt-row"><label>Uitbetalen vanaf<select name="start">'+startOpts(p)+'</select></label><small class="pt-sub">Kies de maand waarin het station is geplaatst. Verhuren van daarvoor tellen niet mee bij Uitbetalingen. Je kunt later nog een eerdere maand kiezen. Wat al vaststaat, verandert niet.</small></div>'+
 '<div class="pt-rd"><b>Gekoppelde terminals</b>'+(p.id?'<small class="pt-sub">Koppel een terminal pas los als de lopende periode is afgesloten, anders tellen die verhuren niet meer mee.</small>':'')+'<div class="pt-rdl">'+((p.partner_readers||[]).map(function(r){return rdRow(r.reader_id,r.label,p.id)}).join(''))+'</div><button type="button" class="pt-link" data-add>+ Terminal toevoegen</button>'+(M.err?'<small class="pt-warnt">Terminals ophalen uit Stripe lukt nog niet ('+esc(M.err)+').</small>':'')+'</div>'+
 (p.id?'<div class="pt-acc"><b>Inloggen</b><small>De partner logt in met het e-mailadres hierboven. Stel hier een wachtwoord in (minimaal 8 tekens). De partner kan het daarna zelf wijzigen.</small><div class="pt-accr"><input type="password" name="pw" autocomplete="new-password" placeholder="Nieuw wachtwoord" aria-label="Nieuw wachtwoord voor deze partner"><button type="button" class="pt-mini" data-show>Toon</button><button type="button" class="pt-mini" data-gen>Genereer</button><button type="button" class="pt-mini main" data-setpw>Wachtwoord instellen</button></div><p class="pt-m" data-pm role="status"></p></div>':'<p class="pt-sub">Sla de partner eerst op. Daarna kun je een wachtwoord instellen, zodat de partner kan inloggen.</p>')+'<p class="pt-m" role="alert"></p><div class="acts"><button type="submit">Opslaan</button>'+(p.id?'<button type="button" class="del" data-del>Verwijderen</button>':'<button type="button" class="del" data-cancel>Annuleren</button>')+'</div></form>'}
function rdRow(rid,label,pid){return '<div class="pt-rdr"><select name="rid">'+readerOpts(rid,pid)+'</select><input name="rlabel" value="'+esc(label||'')+'" placeholder="Naam, bijv. Bar"><button type="button" class="pt-x" data-rm aria-label="Terminal loskoppelen">×</button></div>'}
function initials(t){var w=String(t||'').replace(/[^\p{L}\p{N} ]/gu,' ').trim().split(/\s+/);return ((w[0]||'?').charAt(0)+(w.length>1?w[w.length-1].charAt(0):'')).toUpperCase()}
function partnerHead(p){var l=(p.partner_readers||[]).map(function(x){return x.label||x.reader_id}),n=l.length,off=p.active===false;
 return '<summary><i class="pt-ini" aria-hidden="true">'+esc(initials(p.name))+'</i><span class="pt-pn"><b>'+esc(p.name)+'</b><small>'+esc(p.email)+'</small></span>'+
 '<span class="pt-pc"><small>Aandeel</small><b>'+pct(p.share_pct)+'</b></span><span class="pt-pc wide"><small>'+(n===1?'1 station':n+' stations')+'</small><b>'+(n?esc(l.join(', ')):'Nog niet gekoppeld')+'</b></span><span class="pt-pc"><small>Status</small><b class="'+(off?'off':'on')+'">'+(off?'Inactief':'Actief')+'</b></span></summary>'}
function drawManage(){
 var host=$('#pt-manage');if(!host)return;
 host.innerHTML='<div class="pt-card"><div class="pt-ch"><h3>Partners beheren</h3><button class="btn btn-or pt-sm" id="pt-new">+ Nieuwe partner</button></div>'+
 '<div id="pt-forms">'+(M.list.length?M.list.map(function(p){return '<details class="pt-pd" name="pt-partner"'+(M.list.length===1?' open':'')+'>'+partnerHead(p)+partnerCard(p)+'</details>'}).join(''):'<p class="pt-empty">Nog geen partners.</p>')+'</div>'+'<details class="pt-how"><summary>Hoe geef ik een partner toegang?</summary><ol><li>Maak hier de partner aan: naam, e-mailadres, percentage en de terminal(s).</li><li>Klik op Opslaan. Onder de partner verschijnt het vak <b>Inloggen</b>. Kies een wachtwoord (of klik op Genereer) en klik op <b>Wachtwoord instellen</b>. Daarmee wordt ook het inlogaccount aangemaakt.</li><li>Stuur de partner de link naar dit portaal, het e-mailadres en het wachtwoord. De partner kan het wachtwoord daarna zelf wijzigen via "Wachtwoord wijzigen".</li></ol></details>'+'</div>';
 $('#pt-new').onclick=function(){var f=$('#pt-forms');if($('.pt-pf[data-id="nieuw"]',f))return;var w=document.createElement('div');w.innerHTML=partnerCard({active:true,partner_readers:[{reader_id:'',label:''}]});f.insertBefore(w.firstChild,f.firstChild);wire(f.firstChild);f.firstChild.querySelector('input[name=name]').focus()};
 host.querySelectorAll('.pt-pf').forEach(wire)}
function genPw(){var a='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789',o='',b=new Uint32Array(14);(window.crypto||window.msCrypto).getRandomValues(b);for(var i=0;i<b.length;i++)o+=a[b[i]%a.length];return o}
function wire(f){
 var id=f.getAttribute('data-id'),m=f.querySelector('.pt-m:not([data-pm])');
 var sp=f.querySelector('[data-setpw]');
 if(sp){var pi=f.querySelector('input[name=pw]'),pm=f.querySelector('[data-pm]');
  f.querySelector('[data-show]').onclick=function(e){pi.type=pi.type==='password'?'text':'password';e.target.textContent=pi.type==='password'?'Toon':'Verberg'};
  f.querySelector('[data-gen]').onclick=function(){pi.value=genPw();pi.type='text';f.querySelector('[data-show]').textContent='Verberg';pm.className='pt-m ok';pm.textContent='Nieuw wachtwoord gemaakt. Klik op "Wachtwoord instellen" om het te bewaren.'};
  sp.onclick=async function(){var base=M.list.filter(function(x){return x.id===id})[0],mail=f.email.value.trim().toLowerCase();pm.className='pt-m';
   if(!base||base.email.toLowerCase()!==mail){pm.textContent='Sla eerst het e-mailadres op voordat je een wachtwoord instelt.';return}
   if(pi.value.length<8){pm.textContent='Het wachtwoord moet minimaal 8 tekens hebben.';return}
   pm.textContent='Bezig...';
   try{var r=await N.setPassword(mail,pi.value);pm.className='pt-m ok';pm.textContent=(r&&r.created===false?'Wachtwoord gewijzigd':'Account aangemaakt en wachtwoord ingesteld')+'. Geef het door aan de partner. Het staat nergens opgeslagen.'}
   catch(x){pm.textContent=x.code==='service_sleutel_ontbreekt'?'Dit is nog niet aangezet: voeg SUPABASE_SERVICE_ROLE_KEY toe in Vercel (zie PORTAAL-STAPPEN.md).':'Mislukt: '+(x.message||'probeer het opnieuw')}}}
 f.querySelector('[data-add]').onclick=function(){var w=document.createElement('div');w.innerHTML=rdRow('','',id==='nieuw'?null:id);f.querySelector('.pt-rdl').appendChild(w.firstChild);bindRm(f)};
 bindRm(f);
 f.querySelectorAll('select[name=rid]').forEach(function(s){s.onchange=autoLabel});
 var del=f.querySelector('[data-del]');if(del)del.onclick=async function(){if(!confirm('Deze partner verwijderen? De lopende periode die nog niet is afgesloten vervalt dan. Eerdere uitbetalingen blijven bewaard. Het inlogaccount in Supabase blijft bestaan.'))return;try{await N.deletePartner(id);toast('Partner verwijderd.');manage()}catch(e){m.textContent='Verwijderen mislukt: '+(e.message||'')}};
 var can=f.querySelector('[data-cancel]');if(can)can.onclick=function(){f.remove()};
 f.onsubmit=async function(e){e.preventDefault();m.className='pt-m';m.textContent='Bezig...';
  var base=M.list.filter(function(x){return x.id===id})[0];
  var rows=[].slice.call(f.querySelectorAll('.pt-rdr')).map(function(r){return {reader_id:r.querySelector('select').value,label:r.querySelector('input').value.trim()}}).filter(function(r){return r.reader_id});
  var ids={},dup=false;rows.forEach(function(r){if(ids[r.reader_id])dup=true;ids[r.reader_id]=1});if(dup){m.textContent='Een terminal staat dubbel in de lijst.';return}
  var p={id:id==='nieuw'?null:id,name:f.name.value.trim(),email:f.email.value.trim().toLowerCase(),share_pct:parseFloat(String(f.share.value).replace(',','.')),active:f.active.checked,start:!base||f.start.value!==startMonth(base)?f.start.value:null,readers:rows,_orig:base?(base.partner_readers||[]):[]};
  if(!(p.share_pct>=0&&p.share_pct<=100)){m.textContent='Vul een percentage tussen 0 en 100 in.';return}
  try{await N.savePartner(p);toast('Opgeslagen.');manage()}
  catch(x){var t=String(x.message||'');m.textContent=/duplicate|23505|unique/i.test(t+x.code)?'Dit e-mailadres of deze terminal is al in gebruik bij een andere partner.':'Opslaan mislukt: '+t}}}
function bindRm(f){f.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){b.parentNode.remove()}});f.querySelectorAll('select[name=rid]').forEach(function(s){s.onchange=autoLabel})}
function autoLabel(e){var s=e.target,inp=s.parentNode.querySelector('input');if(!inp.value){var r=M.readers.filter(function(x){return x.id===s.value})[0];if(r&&r.label)inp.value=r.label}}

/* ---------- start ---------- */
function hashSession(){
 var h=location.hash.replace(/^#/,'');if(h.indexOf('access_token=')<0)return null;
 var p={};h.split('&').forEach(function(kv){var i=kv.indexOf('=');p[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1))});
 try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
 if(!p.access_token)return null;
 wr({access_token:p.access_token,refresh_token:p.refresh_token||'',expires_at:Date.now()+(parseInt(p.expires_in||'3600',10))*1000-60000,email:''});
 return p.type||'';
}
async function start(){
 st.first=true;st.view='overview';st.tab='cijfers';st.partnerId=null;st.data=null;st.pay=null;st.setup=false;
 shell('<div class="pt-card"><p class="pt-sub">Even laden...</p></div>');
 // e-mailadres uit de sessie halen als dat ontbreekt (na uitnodiging of herstellink)
 var s=rd();if(s&&!s.email){try{var t=await token();var u=await (await fetch(C.url+'/auth/v1/user',{headers:{apikey:C.key,Authorization:'Bearer '+t}})).json();s=rd();s.email=u.email||'';wr(s)}catch(e){}}
 load(false)}
function demoStart(){
 st.first=true;st.tab='cijfers';st.partnerId=null;st.data=null;st.pay=null;st.setup=false;
 var b=document.getElementById('pt-demo');
 if(!b){b=document.createElement('div');b.id='pt-demo';b.className='pt-demo';root.parentNode.insertBefore(b,root)}
 b.innerHTML='<b>Voorbeeld met nepgegevens.</b> Zo ziet het portaal eruit. <span class="pt-demos"><button class="'+(st.demoNew?'on':'')+'" data-d="n">Eerste login</button><button class="'+(!st.demoAdmin&&!st.demoNew?'on':'')+'" data-d="p">Als partner</button><button class="'+(st.demoAdmin?'on':'')+'" data-d="a">Als beheerder</button></span>';
 b.querySelectorAll('[data-d]').forEach(function(x){x.onclick=function(){var w=x.getAttribute('data-d');st.demoAdmin=w==='a';st.demoNew=w==='n';N.first(st.demoNew);st.partnerId=null;st.tab='cijfers';demoStart()}});
 load(false)}
var ty=DEMO?null:hashSession();
if(DEMO)demoStart();
else if(ty==='recovery'||ty==='invite')passwordView();
else if(rd())start();
else loginView();
})();
