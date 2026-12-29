(function(){
'use strict';
var DEF={
 contact:{kvk:'76119890',btw:'NL003047446B03',tel:'+31 6 21135776',email:'info@chargeloop.nl',adres:'Piet Heinstraat 24-101, 4461 GL Goes, Nederland',facebook:'',instagram:'',linkedin:''},
 faq:[
 {id:"u1",cat:"Huren & betalen",order:1,home:true,slug:"prijs",q:"Wat kost het huren van een powerbank?",a:"Je betaalt €3,00 per uur, met een maximum van €7,50 per dag. Daarnaast wordt €20 borg gereserveerd. Bij het terugbrengen worden de huurkosten hiermee verrekend en krijg je de rest terug.",q_en:"What does it cost to rent a power bank?",a_en:"You pay €3.00 per hour, with a maximum of €7.50 per day. In addition, a €20 deposit is reserved. When you return it, the rental costs are settled against it and you get the rest back."},
 {id:"u2",cat:"Huren & betalen",order:2,home:true,q:"Hoe huur ik een powerbank?",a:"Houd je telefoon of betaalpas tegen de betaalterminal. De powerbank komt automatisch vrij en je kunt direct beginnen met opladen.",q_en:"How do I rent a power bank?",a_en:"Hold your phone or bank card against the payment terminal. The power bank is released automatically and you can start charging right away."},
 {id:"u3",cat:"Huren & betalen",order:3,home:true,q:"Heb ik een app nodig?",a:"Nee! Je hebt geen app, account of registratie nodig. Contactloos betalen, powerbank pakken en klaar.",q_en:"Do I need an app?",a_en:"No! You do not need an app, account or registration. Pay contactless, take a power bank and you are done."},
 {id:"u4",cat:"Huren & betalen",order:4,home:true,q:"Past de powerbank op mijn telefoon?",a:"Ja! Onze powerbanks hebben drie ingebouwde kabels: USB-C, Lightning en Micro-USB. Zo kun je vrijwel iedere smartphone opladen.",q_en:"Will the power bank fit my phone?",a_en:"Yes! Our power banks have three built-in cables: USB-C, Lightning and Micro-USB, so you can charge almost any smartphone."},
 {id:"u5",cat:"Huren & betalen",order:5,q:"Hoe snel laadt de powerbank mijn telefoon op?",a:"Onze powerbanks ondersteunen snelladen. Afhankelijk van je toestel en batterijpercentage kan je telefoon in ongeveer 60 minuten weer volledig opgeladen zijn.",q_en:"How fast does the power bank charge my phone?",a_en:"Our power banks support fast charging. Depending on your device and battery level, your phone can be fully charged again in about 60 minutes."},
 {id:"u6",cat:"Terugbrengen & hulp",order:6,home:true,slug:"inleveren",q:"Waar kan ik de powerbank terugbrengen?",a:"Bij ieder ChargeLoop-station! Je hoeft hem dus niet terug te brengen naar de plek waar je hem hebt gehuurd. Al onze locaties vind je op de stationskaart.",q_en:"Where can I return the power bank?",a_en:"At any ChargeLoop station! You do not have to return it to the place where you rented it. You can find all our locations on the station map."},
 {id:"u7",cat:"Terugbrengen & hulp",order:7,home:true,q:"Hoe lang mag ik de powerbank houden?",a:"Dat bepaal je zelf. Je betaalt per uur, met een maximum van €7,50 per dag. Heb je hem na 3 dagen nog, dan houden we de volledige borg van €20 in en is de powerbank van jou.",q_en:"How long can I keep the power bank?",a_en:"That is up to you. You pay per hour, up to €7.50 per day. If you still have it after 3 days, we keep the full €20 deposit and the power bank is yours."},
 {id:"u8",cat:"Terugbrengen & hulp",order:8,slug:"borg",q:"Wanneer krijg ik mijn borg terug?",a:"Bij het inleveren worden de huurkosten verrekend met je borg van €20. Het resterende bedrag wordt via je oorspronkelijke betaalmethode vrijgegeven.",q_en:"When do I get my deposit back?",a_en:"When you return it, the rental costs are settled against your €20 deposit. The remaining amount is released via your original payment method."},
 {id:"u9",cat:"Terugbrengen & hulp",order:9,slug:"storing",q:"Mijn powerbank of het station werkt niet. Wat nu?",a:"Meld het probleem via ons contactformulier en vermeld om welk station het gaat. We proberen het zo snel mogelijk op te lossen.",q_en:"My power bank or the station does not work. What now?",a_en:"Report the problem via our contact form and mention which station it is. We will try to solve it as quickly as possible."},
 {id:"b1",cat:"Voor bedrijven & locaties",order:10,q:"Wat kost een ChargeLoop-station voor mijn bedrijf?",a:"Helemaal niets! De plaatsing is altijd gratis. Je betaalt geen aanschafkosten, huurkosten of vaste maandelijkse kosten. Bovendien ontvang je tot 20% van de netto opbrengst via jouw locatie, dus na transactiekosten.",q_en:"What does a ChargeLoop station cost my business?",a_en:"Nothing at all! Placement is always free. You pay no purchase costs, rental costs or fixed monthly costs. On top of that, you receive up to 20% of the net proceeds at your location, so after transaction costs."},
 {id:"b2",cat:"Voor bedrijven & locaties",order:11,q:"Hoeveel ruimte neemt een station in beslag?",a:"We hebben stations met 6, 12, 24 en 48 powerbanks. Zo is er voor vrijwel iedere locatie een passend formaat. Samen kijken we welke het beste bij jouw bedrijf past.",q_en:"How much space does a station take up?",a_en:"We have stations with 6, 12, 24 and 48 power banks, so there is a suitable size for almost every location. Together we look at which one suits your business best."},
 {id:"b3",cat:"Voor bedrijven & locaties",order:12,q:"Hoeveel werk heb ik eraan?",a:"Vrijwel niets! Wij regelen de techniek, het onderhoud en de service. Jij stelt alleen een geschikte plek beschikbaar en profiteert van de extra service én de commissie.",q_en:"How much work is it for me?",a_en:"Almost none! We take care of the technology, maintenance and service. You only provide a suitable spot and benefit from the extra service and the commission."},
 {id:"b4",cat:"Voor bedrijven & locaties",order:13,q:"Voor welke bedrijven is ChargeLoop geschikt?",a:"Van cafés en restaurants tot hotels, sportscholen, winkels en uitgaansgelegenheden. Eigenlijk overal waar bezoekers hun telefoon gebruiken en wat langer verblijven.",q_en:"Which businesses is ChargeLoop suitable for?",a_en:"From cafés and restaurants to hotels, gyms, shops and nightlife venues. Basically anywhere visitors use their phone and stay a little longer."},
 {id:"b5",cat:"Voor bedrijven & locaties",order:14,q:"Hoe kan ik ChargeLoop op mijn locatie krijgen?",a:"Vul het aanvraagformulier op onze website in. We nemen contact met je op om de mogelijkheden te bespreken. De plaatsing is altijd gratis!",q_en:"How can I get ChargeLoop at my location?",a_en:"Fill in the request form on our website. We will contact you to discuss the options. Placement is always free!"},
 {id:"e1",cat:"Evenementen & festivals",order:15,q:"Kan ChargeLoop ook op mijn evenement staan?",a:"Zeker! ChargeLoop is ideaal voor festivals, beurzen en evenementen. Bezoekers kunnen eenvoudig een powerbank huren en blijven bereikbaar tijdens jouw evenement.",q_en:"Can ChargeLoop also be at my event?",a_en:"Definitely! ChargeLoop is ideal for festivals, trade fairs and events. Visitors can easily rent a power bank and stay reachable during your event."},
 {id:"e2",cat:"Evenementen & festivals",order:16,q:"Wie verzorgt de opbouw van de stations?",a:"Dat doen wij! In overleg met de organisatie verzorgen we de plaatsing en opbouw. We stemmen samen de beste locaties af. Jij hebt er verder geen omkijken naar.",q_en:"Who takes care of setting up the stations?",a_en:"We do! In consultation with the organisation we take care of placement and setup. Together we agree on the best spots. You do not have to worry about anything else."},
 {id:"e3",cat:"Evenementen & festivals",order:17,q:"Hoeveel stations hebben we nodig?",a:"Dat hangt af van het aantal bezoekers en de grootte van het terrein. We denken graag mee over de juiste hoeveelheid en het passende formaat.",q_en:"How many stations do we need?",a_en:"That depends on the number of visitors and the size of the site. We are happy to think along about the right number and the right size."}
 ],
 stations:[
 {id:'s1',naam:'Voorbeeldlocatie 1',adres:'Wordt aangepast in beheer',plaats:'Goes',lat:51.5041,lng:3.8886,status:'soon',slots:6,uren:'Ma t/m vr 9:00 - 17:00\nZa 10:00 - 16:00',demo:true},
 {id:'s2',naam:'Voorbeeldlocatie 2',adres:'Wordt aangepast in beheer',plaats:'Middelburg',lat:51.4988,lng:3.6136,status:'soon',slots:6,uren:'Ma t/m vr 9:00 - 17:00\nZa 10:00 - 16:00',demo:true}
 ]};
var C={};
function el(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(e){}
if(!location.hash)window.scrollTo(0,0);window.addEventListener('pageshow',function(e){if(e.persisted&&!location.hash)window.scrollTo(0,0)});
var dbp=null;
function getDb(){return Promise.resolve(window.SBDB||null)}
var FAQOLDCATS=['Huren en betalen','Inleveren','Storing en hulp','Voor bedrijven','Evenementen'];function faqOld(r){return r.some(function(x){return FAQOLDCATS.indexOf(x.cat)>=0})}
async function col(name){
 var db=await getDb();
 if(db){try{var s=await db.collection(name).get();if(name==='stations'&&!s.docs.length){var o2=false;try{var d2=await db.doc('settings/demo_off').get();o2=!!(d2&&d2.exists&&d2.data().off)}catch(e){}if(o2)return []}if(s.docs.length){var r=s.docs.map(function(d){var o=Object.assign({},d.data());o.id=d.id;return o});if(name==='faq')r.forEach(function(x){if(/maximaal 72 uur/.test(x.a||'')){var n=DEF.faq.filter(function(y){return y.id==='u7'})[0];x.a=n.a;x.a_en=n.a_en}});if(name==='faq'&&faqOld(r))return DEF.faq.map(function(x){return Object.assign({},x)});if(name==='stations'){var off=false;try{var od=await db.doc('settings/demo_off').get();off=!!(od&&od.exists&&od.data().off)}catch(e){}if(!off){var have={};r.forEach(function(x){have[x.id]=1});DEF.stations.forEach(function(x){if(!have[x.id])r.unshift(Object.assign({},x))})}}return r}}catch(e){}}
 return DEF[name].map(function(x){return Object.assign({},x)})}
async function contact(){
 var db=await getDb();
 if(db){try{var d=await db.doc('settings/contact').get();if(d.exists)return Object.assign({},DEF.contact,d.data())}catch(e){}}
 return Object.assign({},DEF.contact)}
window.CL={DEF:DEF,col:col,contact:contact,getDb:getDb,esc:esc,el:el};
/* ---------- taal ---------- */
var page=document.body.dataset.page||'';
var LANG='nl';
try{LANG=localStorage.getItem('cl_lang')||''}catch(e){}
if(!LANG){var wm=/^cl:(nl|en)$/.exec(window.name||'');LANG=wm?wm[1]:'nl'}
var lq=/[?&]lang=(nl|en)/.exec(location.search);if(lq)LANG=lq[1];
if(page==='beheer')LANG='nl';
function saveLang(l){try{localStorage.setItem('cl_lang',l)}catch(e){}window.name='cl:'+l}
var EN=Object.assign({},window.CL_EN||{});
function fnv(s){var b=unescape(encodeURIComponent(s)),h=0x811c9dc5;for(var i=0;i<b.length;i++){h^=b.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(16)}
function t(s){if(LANG!=='en'||!s)return s;var v=EN[fnv(String(s).replace(/\s+/g,' ').trim())];return v?v:s}
function N(s){return s}
var SKIPN={script:1,style:1,svg:1,textarea:1};
function trText(n){var p=n.parentNode;if(!p||SKIPN[p.nodeName.toLowerCase()])return;var src=n._nl!==undefined?n._nl:n.nodeValue;if(!/[A-Za-zÀ-ſ]/.test(src))return;
 var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(src),core=m[2].replace(/\s+/g,' '),out=t(core);
 if(out===core&&n._nl===undefined)return;if(n._nl===undefined)n._nl=src;n.nodeValue=m[1]+out+m[3]}
var ATT=['placeholder','aria-label','alt','title'];
function trEl(e){if(!e.getAttribute)return;ATT.forEach(function(a){var v=e.getAttribute(a);if(!v&&e['_o_'+a]===undefined)return;var k='_o_'+a,src=e[k]!==undefined?e[k]:v,o=t(src.replace(/\s+/g,' ').trim());if(o!==src||e[k]!==undefined){e[k]=src;e.setAttribute(a,o)}})}
function trTree(root){if(LANG!=='en'||!root)return;if(root.nodeType===3){trText(root);return}if(root.nodeType!==1)return;trEl(root);var w=document.createTreeWalker(root,5),n;while((n=w.nextNode())){if(n.nodeType===3)trText(n);else trEl(n)}}
window.trTree=trTree;
document.documentElement.lang=LANG;
var imgp=null;
function imgs(){if(!imgp)imgp=(async function(){var db=await getDb(),m={};if(!db)return m;try{var s=await db.collection('settings').get();s.docs.forEach(function(d){var x=d.data();if(d.id.indexOf('img_')===0&&x.src)m[d.id.slice(4)]=x.src;if(d.id==='i18n'&&x.m)m.__i18n=x.m;if(d.id==='seo')m.__seo=x})}catch(e){}return m})();return imgp}
async function applyImgs(){var m=await imgs();
 document.querySelectorAll('[data-img]').forEach(function(e){var k=e.dataset.img;if(!m[k])return;if(e.tagName==='IMG'){e.src=m[k]}else{e.innerHTML='<img src="'+m[k]+'" alt="" style="display:block;width:100%;height:100%;object-fit:cover;border-radius:inherit">';e.classList.add('hasimg')}});
 var fl=document.querySelector('#ftr .lg');if(fl&&m.logo){fl.innerHTML='<img src="'+m.logo+'" alt="ChargeLoop">';fl.classList.add('plain');trTree(fl)}}
/* ---------- SEO ---------- */
var SEO={"home":{"p":"/","n":"Home","t":"Powerbank huren zonder app - ChargeLoop","d":"Geen lege telefoons meer in jouw zaak. Vraag gratis een ChargeLoop-station aan, laat gasten eenvoudig een powerbank huren en verdien tot 20% mee."},"faq":{"p":"/faq","n":"FAQ","t":"Veelgestelde vragen over powerbank huren - ChargeLoop","d":"Wat kost een powerbank huren, hoe werkt de betaling en waar lever je hem in? Lees ook alles over gratis powerbankstations voor bedrijven."},"contact":{"p":"/contact","n":"Contact","t":"Contact opnemen - ChargeLoop","d":"Heb je een vraag over een powerbank of een ChargeLoop-station? Neem contact op via WhatsApp, e-mail of het formulier. We reageren binnen één werkdag."},"bedrijven":{"p":"/voor-bedrijven","n":"Voor bedrijven","t":"Gratis powerbankstation voor bedrijven - ChargeLoop","d":"Een gratis ChargeLoop-station in jouw horecazaak, winkel of sportschool. Wij plaatsen en onderhouden het. Jij biedt extra gemak en verdient tot 20% mee."},"festivals":{"p":"/evenementen-en-festivals","n":"Evenementen en festivals","t":"Powerbankstations voor evenementen - ChargeLoop","d":"Voorkom lege telefoons op jouw festival of evenement. Met ChargeLoop blijven bezoekers opgeladen. Wij regelen de plaatsing, opbouw en het beheer."},"vind":{"p":"/vind-een-station","n":"Vind een station","t":"Vind een powerbankstation - ChargeLoop","d":"Op zoek naar een powerbank? Vind een ChargeLoop-station in de buurt, betaal met je pinpas of telefoon en neem binnen 10 seconden een powerbank mee."}};
window.CL.SEO=SEO;
function setMeta(key,name,val){var m=document.head.querySelector('meta['+key+'="'+name+'"]');if(!m){m=document.createElement('meta');m.setAttribute(key,name);document.head.appendChild(m)}m.setAttribute('content',val)}
function ld(id,o){var s=document.getElementById('ld-'+id);if(!s){s=document.createElement('script');s.type='application/ld+json';s.id='ld-'+id;document.head.appendChild(s)}s.textContent=JSON.stringify(o).replace(/</g,'\\u003c')}
window.CL.ld=ld;
(async function(){var def=SEO[page];if(!def)return;
 var pn=location.pathname.replace(/index\.html$/,'').replace(/\.html$/,'').replace(/(.)\/$/,'$1')||'/',site='https://chargeloop.nl';
 if(pn===def.p){var l=document.head.querySelector('link[rel="canonical"]');if(!l){l=document.createElement('link');l.rel='canonical';document.head.appendChild(l)}l.href=site+def.p;setMeta('property','og:url',site+def.p)}
 /* titel en beschrijving staan vast in de HTML, houd ze gelijk aan SEO hierboven */
 if(page==='home'){var c=await contact(),same=[c.facebook,c.instagram,c.linkedin].filter(function(x){return /^https?:/.test(x||'')});
  var org={'@type':'Organization','@id':site+'/#org',name:'ChargeLoop',url:site+'/',logo:site+'/icon-512.png',slogan:'Tap, Charge & Return.',description:document.querySelector('meta[name="description"]').getAttribute('content')};
  org.areaServed={'@type':'Country',name:'Nederland'};if(c.email)org.email=c.email;if(c.tel)org.telephone=c.tel;if(c.email||c.tel)org.contactPoint={'@type':'ContactPoint',contactType:'customer service',email:c.email||undefined,telephone:c.tel||undefined,availableLanguage:['nl','en']};if(same.length)org.sameAs=same;
  ld('org',{'@context':'https://schema.org','@graph':[org,{'@type':'WebSite','@id':site+'/#site',name:'ChargeLoop',url:site+'/',inLanguage:'nl-NL',publisher:{'@id':site+'/#org'}}]})}
})();
/* ---------- header / footer ---------- */
var FLAG={nl:'<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="6.67" fill="#AE1C28"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#21468B"/></svg>',
 en:'<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.6"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#C8102E" stroke-width="3.4"/></svg>'};
var CHEV='<svg class="chev" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var PINI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>';

var REQI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'; var hdr=document.getElementById('hdr');
var bpages={bedrijven:1,festivals:1,verwijs:1};
var MODELS=[[6,'Ideaal voor kleine horeca, kappers en balies'],[12,'Ideaal voor drukkere horeca, winkels en lobby’s'],[24,'Ideaal voor hotels, winkels en sportscholen'],[48,'Ideaal voor evenementen, beurzen en centra']];
var ARR='<svg class="mg-arr" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h13M9 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function stSvg(n,hl){var g={6:[52,62,2,3],12:[50,78,2,6],24:[32,90,2,12],48:[54,90,4,12]}[n],w=g[0],h=g[1],c=g[2],r=g[3],x=(100-w)/2,y=(100-h)/2,sy=y+h*.27,sh=h*.67,cw=w*.76/c,ch=sh/r,col=hl?'#FE6615':'#022943';
 var s='<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="#fff"/><rect x="'+(x+w*.14)+'" y="'+(y+h*.07)+'" width="'+(w*.72)+'" height="'+(h*.14)+'" rx="2" fill="#022943"/>';
 for(var i=0;i<r;i++)for(var j=0;j<c;j++)s+='<rect x="'+(x+w*.12+j*cw+.7)+'" y="'+(sy+i*ch+.7)+'" width="'+(cw-1.4)+'" height="'+(ch-1.4)+'" rx="1.2" fill="'+col+'"/>';
 return s+'</svg>'}
var MI={shop:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18l3-10h30l3 10M6 18v22h36V18M6 18c0 3 2.5 5 6 5s6-2 6-5c0 3 2.500 5 6 5s6-2 6-5c0 3 2.500 5 6 5s6-2 6-5M20 40V30h8v10"/></svg>',
 ticket:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 16h38v6a3 3 0 000 6v6H5v-6a3 3 0 000-6zM30 16v18" stroke-dasharray="3 3"/></svg>',
 phone:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6h6l3 9-4 3a22 22 0 0011 11l3-4 9 3v6a4 4 0 01-4 4A32 32 0 0110 10a4 4 0 014-4z"/></svg>'};
var MEGA_M='<div class="dd mega"><button class="ddb" type="button" aria-expanded="false" aria-haspopup="true">Onze modellen'+CHEV+'</button><div class="ddm"><div class="megai"><div class="mg-wrap"><div class="mg-intro"><span class="mg-pill">Modellen</span><strong class="mg-h3">Een station voor elke plek</strong><p>Van een compact station op de bar tot een vrijstaande zuil. Wij adviseren je gratis over het beste formaat.</p><div class="mg-act"><a class="mg-lnk" href="voor-bedrijven#stations">Alle modellen vergelijken'+ARR+'</a></div></div><div class="mg-cards mg-c4">'+
 MODELS.map(function(m,i){var hl=i===0;return '<a class="mg-card'+(hl?' hl':'')+'" href="voor-bedrijven#stations"><span class="mg-tile">'+(hl?'<em class="mg-tag">Ideaal voor horeca</em>':'')+'<img class="mg-st s'+m[0]+'" src="model-st'+m[0]+'s.webp?v=1794663857" alt="">'+'</span><span class="mg-row"><b>ChargeLoop '+m[0]+'</b>'+ARR+'</span><small>'+m[1]+'</small></a>'}).join('')+
 '</div></div></div></div></div>';
var MEGA_B='<div class="dd mega'+(bpages[page]?' on':'')+'"><button class="ddb" type="button" aria-expanded="false" aria-haspopup="true">Voor bedrijven'+CHEV+'</button><div class="ddm"><div class="megai"><div class="mg-wrap"><div class="mg-intro"><span class="mg-pill">Voor bedrijven</span><strong class="mg-h3">Meer gasten, nul investering</strong><p>Wij leveren, plaatsen en beheren het station. Jij verdient mee.</p><div class="mg-act"><a class="mg-go" href="voor-bedrijven#aanvragen">Station aanvragen'+ARR+'</a></div></div><div class="mg-cards mg-c3">'+
 '<a class="mg-card hl" href="voor-bedrijven"><span class="mg-tile mg-ic"><span class="mg-pic" data-img="mega_partner">'+MI.shop+'</span></span><span class="mg-row"><b>Partner worden</b>'+ARR+'</span><small>Wat het oplevert en hoe het werkt</small></a>'+
 '<a class="mg-card" href="evenementen-en-festivals"><span class="mg-tile mg-ic"><span class="mg-pic" data-img="mega_events">'+MI.ticket+'</span></span><span class="mg-row"><b>Evenementen &amp; festivals</b>'+ARR+'</span><small>Stations voor grote drukte</small></a>'+
 '<a class="mg-card" href="#terugbel" data-callback><span class="mg-tile mg-ic"><span class="mg-pic" data-img="mega_terugbel">'+MI.phone+'</span></span><span class="mg-row"><b>Laat ons terugbellen</b>'+ARR+'</span><small>Laat je nummer achter</small></a>'+
 '</div></div></div></div></div>';
var SIMPLE_B='<div class="dd'+(bpages[page]?' on':'')+'"><button class="ddb" type="button" aria-expanded="false" aria-haspopup="true">Voor bedrijven'+CHEV+'</button><div class="ddm"><div class="ddi"><a href="voor-bedrijven"'+(page==='bedrijven'?' class="on"':'')+'>Partner worden</a><a href="evenementen-en-festivals"'+(page==='festivals'?' class="on"':'')+'>Evenementen &amp; festivals</a></div></div></div>';
if(hdr){hdr.innerHTML='<div class="pill"><a class="lg" href="/" aria-label="ChargeLoop, naar de homepage"><img data-img="logo" src="logo.png" alt="ChargeLoop"></a>'+
 '<button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>'+
 '<nav class="main" id="nav"><a href="/#hoe-het-werkt">Hoe het werkt</a>'+MEGA_M+''+
 SIMPLE_B+
 '<a href="faq"'+(page==='faq'?' class="on"':'')+'>FAQ</a><a href="contact"'+(page==='contact'?' class="on"':'')+'>Contact</a>'+
 '<div class="lang"><button class="lb" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Taal"><span class="fl">'+FLAG[LANG]+'</span><span class="lc">'+LANG.toUpperCase()+'</span>'+CHEV+'</button><div class="lm"><div class="ddi"><button type="button" data-l="nl"><span class="fl">'+FLAG.nl+'</span>Nederlands</button><button type="button" data-l="en"><span class="fl">'+FLAG.en+'</span>English</button></div></div></div>'+
 '<a class="btn btn-or find" href="'+((page==='bedrijven'||page==='festivals')?'#aanvragen':'voor-bedrijven#aanvragen')+'">'+REQI+'Station aanvragen</a></nav></div>';
 var bg=hdr.querySelector('.burger'),nv=document.getElementById('nav');
 function closeAll(){hdr.querySelectorAll('.dd,.lang').forEach(function(x){x.classList.remove('open');var b=x.querySelector('button');if(b)b.setAttribute('aria-expanded','false')})}
 bg.addEventListener('click',function(){var o=nv.classList.toggle('open');bg.setAttribute('aria-expanded',o)});
 hdr.querySelectorAll('.ddb,.lb').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();var p=b.parentNode,o=!p.classList.contains('open');closeAll();p.classList.toggle('open',o);b.setAttribute('aria-expanded',o)})});
 document.addEventListener('click',closeAll);document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll()});
 hdr.querySelectorAll('[data-l]').forEach(function(b){b.addEventListener('click',function(){saveLang(b.dataset.l);var u=location.href.replace(/([?&])lang=(nl|en)&?/,'$1').replace(/[?&]$/,'');location.href=u})});
 nv.addEventListener('click',function(e){if(e.target.closest('a'))nv.classList.remove('open')});
 document.addEventListener('click',function(e){if(!e.target.closest('#hdr')){nv.classList.remove('open');bg.setAttribute('aria-expanded','false');closeAll()}});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'){nv.classList.remove('open');closeAll()}})}
var WAVE='<svg viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1440V118C1250 150 1070 66 830 96C610 124 430 156 230 124C130 108 55 98 0 108Z" fill="#022943" fill-opacity=".2"/><path d="M0 0H1440V92C1270 62 1100 124 870 100C650 78 480 34 270 76C160 98 70 96 0 82Z" fill="#022943" fill-opacity=".45"/><path d="M0 0H1440V58C1300 86 1150 34 960 50C760 68 600 104 400 76C250 54 110 44 0 68Z" fill="#08375D"/></svg>';
document.querySelectorAll('[data-wave]').forEach(function(n){n.classList.add('wavebox');n.innerHTML=WAVE});
var PIN='<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 33C17 33 4 20 4 12.5a13 13 0 0126 0C30 20 17 33 17 33z" fill="COL"/><circle cx="17" cy="12.5" r="5" fill="#fff"/></svg>';
var IC={pin:'<svg viewBox="0 0 24 24" fill="none" stroke="#FE6615" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
 wa:'<svg class="wa-i" viewBox="0 0 24 24" fill="#6B7785" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
 pinm:'<svg viewBox="0 0 24 24" fill="none" stroke="#8FA7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>',
 mailm:'<svg viewBox="0 0 24 24" fill="none" stroke="#8FA7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 8l9 6 9-6"/></svg>',
 pinm:'<svg viewBox="0 0 24 24" fill="none" stroke="#8FA7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.200 7-12a7 7 0 10-14 0c0 5.800 7 12 7 12z"/><circle cx="12" cy="10" r="2.500"/></svg>',
 tel:'<svg viewBox="0 0 24 24" fill="none" stroke="#FE6615" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg>',
 mail:'<svg viewBox="0 0 24 24" fill="none" stroke="#FE6615" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 8l9 6 9-6"/></svg>'};
function telhref(t){return 'tel:'+t.replace(/[^+\d]/g,'')}
var SOC={facebook:'<svg viewBox="0 0 24 24"><path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8S15.6 3.5 14.3 3.5c-2.700 0-4.400 1.600-4.400 4.500v2.500H7.100v3.300h2.800V22z"/></svg>',instagram:'<svg viewBox="0 0 24 24"><path d="M7.500 2h9A5.500 5.500 0 0122 7.500v9a5.500 5.500 0 01-5.500 5.500h-9A5.500 5.500 0 012 16.500v-9A5.500 5.500 0 017.500 2zm0 2A3.500 3.500 0 004 7.500v9A3.500 3.500 0 007.500 20h9a3.500 3.500 0 003.500-3.500v-9A3.500 3.500 0 0016.500 4zM12 7a5 5 0 110 10 5 5 0 010-10zm0 2a3 3 0 100 6 3 3 0 000-6zm5.300-3.100a1.200 1.200 0 110 2.400 1.200 1.200 0 010-2.400z"/></svg>',linkedin:'<svg viewBox="0 0 24 24"><path d="M4.500 3A1.800 1.800 0 106.300 4.800 1.800 1.800 0 004.500 3zM3 8.500h3V21H3zm5.500 0h2.900v1.700c.5-.9 1.700-2 3.600-2 3.400 0 4 2.200 4 5.100V21h-3v-6.700c0-1.600 0-3.200-2-3.200s-2.400 1.500-2.400 3.100V21h-3z"/></svg>'};
var SOCN={facebook:'Facebook',instagram:'Instagram',linkedin:'LinkedIn'};
function cinfo(c){return ''+
 '<div class="ci">'+IC.pin+'<div><b>Adres</b><span>'+esc(c.adres).split(',').map(function(x){return x.trim()}).join('<br>')+'</span></div></div>'+
 '<div class="ci">'+IC.mail+'<div><b>E-mail</b><a href="mailto:'+esc(c.email)+'">'+esc(c.email)+'</a></div></div>'}
function soc(c){return ['facebook','instagram','linkedin'].map(function(k){return '<a href="'+esc(c[k]||'#')+'" target="_blank" rel="noopener" aria-label="'+SOCN[k]+'">'+SOC[k]+'</a>'}).join('')}
async function footer(){
 var f=document.getElementById('ftr');var c=await contact();C=c;
 var wa='https://wa.me/'+c.tel.replace(/[^\d]/g,'');
 document.querySelectorAll('[data-wa]').forEach(function(a){a.href=wa});document.querySelectorAll('[data-tel]').forEach(function(a){a.href=telhref(c.tel);a.textContent=c.tel});
 document.querySelectorAll('[data-soc]').forEach(function(n){n.innerHTML=soc(c)});
 if(f)f.innerHTML='<div class="wrap"><div class="fcols"><div><a class="lg plain" href="/"><img src="logo.png" alt="ChargeLoop"></a><p class="fp">Tap, Charge &amp; Return. Pak een powerbank, laad op en ga weer door.</p><div class="soc">'+soc(c)+'</div></div>'+
 '<div><h4>Voor jou</h4><a href="/#hoe-het-werkt">Hoe het werkt</a><a href="vind-een-station">Vind een station</a><a href="faq">FAQ</a><a href="contact">Contact</a></div>'+
 '<div><h4>Voor bedrijven</h4><a href="voor-bedrijven">Partner worden</a><a href="voor-bedrijven#stations">Onze modellen</a><a href="evenementen-en-festivals">Evenementen &amp; festivals</a><a href="portaal">Partner inloggen</a></div>'+
 '<div><h4>Contact</h4><div class="cl">'+IC.pinm+'<span>'+esc(c.adres||DEF.contact.adres).split(',').map(function(x){return x.trim()}).join('<br>')+'</span></div><a class="cl" href="mailto:'+esc(c.email)+'">'+IC.mailm+'<span>'+esc(c.email)+'</span></a><a class="cl" href="'+wa+'" target="_blank" rel="noopener">'+IC.wa+'<span>WhatsApp</span></a></div></div>'+
 '<div class="copy"><span>© 2026 ChargeLoop<a class="adm-l" href="beheer" hidden>Beheer</a></span></div></div>';
 document.querySelectorAll('[data-contact]').forEach(function(n){n.innerHTML=cinfo(c)});document.querySelectorAll('[data-c=adres]').forEach(function(n){n.innerHTML=esc(c.adres||DEF.contact.adres).split(',').map(function(x){return x.trim()}).join('<br>')});document.querySelectorAll('[data-c=email]').forEach(function(n){n.textContent=c.email});document.querySelectorAll('[data-mail]').forEach(function(a){a.href='mailto:'+c.email});
 try{if(window.SBAUTH&&SBAUTH.session()){var al=document.querySelector('.adm-l');if(al)al.hidden=false}}catch(e){}
 trTree(document.body);applyImgs()}
footer();
/* ---------- FAQ ---------- */
function faqItem(f){var q=LANG==='en'&&f.q_en?f.q_en:f.q,a=LANG==='en'&&f.a_en?f.a_en:f.a;return '<details'+(f.slug?' id="'+esc(f.slug)+'"':'')+'><summary>'+esc(q)+'</summary><div class="a">'+esc(a).replace(/\n/g,'<br>')+'</div></details>'}
N('Overig');N('Voor gebruikers');var FAQT=function(x){return t(x)};var FAQCATI={},FAQUSER=[];N('Geen vragen gevonden. Probeer een ander woord.');
(async function(){
 var hs=document.querySelectorAll('[data-faq-home]'),cs=document.querySelectorAll('[data-faq-cat]'),a=document.querySelector('[data-faq-all]');
 if(!hs.length&&!a&&!cs.length)return;var all=(await col('faq')).sort(function(x,y){return (x.order||0)-(y.order||0)});
 var fl=page==='faq'?all:cs.length?all.filter(function(f){return [].some.call(cs,function(h){return h.dataset.faqCat.split('|').indexOf(f.cat)>=0})}):[];
 if(fl.length)ld('faq',{'@context':'https://schema.org','@type':'FAQPage',mainEntity:fl.map(function(f){return {'@type':'Question',name:LANG==='en'&&f.q_en?f.q_en:f.q,acceptedAnswer:{'@type':'Answer',text:LANG==='en'&&f.a_en?f.a_en:f.a}}})});
 cs.forEach(function(h){var c=h.dataset.faqCat.split('|');h.innerHTML=all.filter(function(f){return c.indexOf(f.cat)>=0}).map(faqItem).join('')});
 hs.forEach(function(h){var s=all.filter(function(f){return f.home});if(!s.length)s=all.slice(0,5);h.innerHTML=s.map(faqItem).join('')});
 if(a){var cats=[];all.forEach(function(f){var c=f.cat||'Overig';if(cats.indexOf(c)<0)cats.push(c)});
  function draw(q){q=(q||'').toLowerCase();var out='';cats.forEach(function(c){var it=all.filter(function(f){var qq=(LANG==='en'&&f.q_en?f.q_en:f.q)+' '+(LANG==='en'&&f.a_en?f.a_en:f.a);return (f.cat||'Overig')===c&&(!q||qq.toLowerCase().indexOf(q)>=0)});if(it.length){if(!q&&FAQUSER.indexOf(c)===0)out+='<h2 class="fq-grp">'+esc(FAQT('Voor gebruikers'))+'</h2>';if(!q&&FAQCATI[c]){out+='<h2 class="fq-grp">'+esc(FAQT(c))+'</h2><div class="fq-intro"><b>'+esc(FAQT(FAQCATI[c].t))+'</b>'+FAQCATI[c].p.map(function(x){return '<p>'+esc(FAQT(x))+'</p>'}).join('')+'</div>'}else out+='<h2 class="faq-cat">'+esc(FAQT(c))+'</h2>';out+=it.map(faqItem).join('')}});a.innerHTML=out||'<p class="nores">Geen vragen gevonden. Probeer een ander woord.</p>';
   if(!q&&location.hash){var t=document.getElementById(location.hash.slice(1));if(t&&t.tagName==='DETAILS'){t.open=true;t.scrollIntoView()}}}
  draw('');var inp=document.getElementById('fsearch');if(inp)inp.addEventListener('input',function(){draw(inp.value)})}
})();
/* ---------- init taal ---------- */
var FAQEN={};
DEF.faq.forEach(function(f){var e=FAQEN[f.id];if(e){f.q_en=e[0];f.a_en=e[1]}});
if(LANG==='en'){
 try{document.title=t(document.title)}catch(e){}
 trTree(document.body);
 new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){trTree(n)})})}).observe(document.body,{childList:true,subtree:true});
 imgs().then(function(m){if(m.__i18n){Object.assign(EN,m.__i18n);trTree(document.body)}})}

/* ---------- forms ---------- */
var FORMS={
 contact:{title:'Stuur ons een bericht',btn:'Verstuur bericht',ok:N('Bedankt! We reageren zo snel mogelijk.'),f:[['naam','Naam','text',1],['email','E-mailadres','email',1],['telefoon','Telefoonnummer','tel',0],['onderwerp','Onderwerp','select',0,['Vraag over huren','Storing','Voor bedrijven','Overig']],['bericht','Bericht','textarea',1,0,1]]},
 bedrijf:{title:'Station aanvragen',btn:'Informatie aanvragen',ok:N('Bedankt! We nemen binnen een werkdag contact met je op.'),st:3,s1:'Over je zaak',s2:'Jouw gegevens',f:[['bedrijf','Bedrijfsnaam','text',1,0,1],['soort','Wat voor zaak is het?','select',0,['Horeca','Hotel','Winkel of centrum','Sport en leisure','Evenement','Anders']],['plaats','Plaats','text',0],['naam','Naam','text',1,0,1],['email','E-mailadres','email',1],['telefoon','Telefoonnummer','tel',1]]},
 festival:{title:'',btn:'Verstuur aanvraag',ok:N('Bedankt! We reageren binnen een werkdag met een voorstel.'),st:4,s1:'Over het evenement',s2:'Jouw gegevens',f:[['evenement','Naam van het evenement','text',1],['datum','Datum of periode','text',0],['bezoekers','Verwachte bezoekers','text',0],['plaats','Plaats of locatie','text',0],['naam','Naam','text',1],['bedrijf','Organisatie','text',1],['email','E-mailadres','email',1],['telefoon','Telefoonnummer','tel',1],['opmerking','Opmerking (optioneel)','textarea',0,0,1]]},
 terugbel:{title:'',btn:'Bel mij terug',ok:N('Bedankt! We bellen je zo snel mogelijk terug.'),f:[['naam','Naam','text',1],['telefoon','Telefoonnummer','tel',1],['moment','Wanneer kunnen we je het beste bellen?','select',0,['Ochtend','Middag','Avond','Maakt niet uit']],['bedrijf','Bedrijf of evenement (optioneel)','text',0],['opmerking','Waar gaat het over? (optioneel)','text',0,0,1]]},
 locatie:{title:'',btn:'Locatie aandragen',ok:N('Bedankt voor je tip! Draait er over een maand een station, dan krijg je €50.'),f:[['naam','Jouw naam','text',1],['email','Jouw e-mailadres','email',1],['bedrijf','Naam van de locatie','text',1],['plaats','Plaats','text',1],['opmerking','Contactpersoon of opmerking (optioneel)','text',0,0,1]]}};
function buildForm(host){
 var ft=host.dataset.form,d=FORMS[ft];if(!d)return;
 var h='<form class="fm" novalidate>';
 var ms=d.st?1:0;
 if(ms)h+='<div class="stp full"><span class="on" data-s="1"><b>1</b> '+d.s1+'</span><i></i><span data-s="2"><b>2</b> '+d.s2+'</span></div>';
 d.f.forEach(function(f,ix){if(ms&&ix===0)h+='<div class="sg full" data-g="1">';if(ms&&ix===d.st)h+='<div class="nx full"><button class="btn btn-or" type="button" data-next style="width:100%">Volgende stap</button></div></div><div class="sg full" data-g="2" hidden>';var n=f[0],full=(f[2]==='textarea'||f[5])?' class="full"':'';
  var inp=f[2]==='select'?'<select name="'+n+'"><option value="">Kies</option>'+f[4].map(function(o){return '<option value="'+esc(o)+'">'+o+'</option>'}).join('')+'</select>':f[2]==='textarea'?'<textarea name="'+n+'"'+(f[3]?' required':'')+'></textarea>':'<input name="'+n+'" type="'+f[2]+'"'+(f[3]?' required':'')+' autocomplete="'+(n==='naam'?'name':n==='email'?'email':n==='telefoon'?'tel':'off')+'">';
  h+='<label'+full+'>'+f[1]+inp+'</label>'});
 if(ms)h+='<a href="#" class="bk" data-back>← Vorige stap</a>';
 if(ms)h+='</div>';
 h+='<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="full sub"'+(ms?' hidden':'')+'><button class="btn btn-or" type="submit" style="width:100%">'+d.btn+'</button></div><p class="msg full" role="status"></p><small class="full fsec"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/></svg><span>Je gegevens worden vertrouwelijk verwerkt.</span></small></form>';
 host.innerHTML=h;var f=host.querySelector('form'),m=host.querySelector('.msg');
 function showOk(txt){if(!window.clOpen){m.className='msg full on';m.textContent=txt;return}var o=window.clOpen('<div class="okp"><svg class="okc" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><path d="M24 41l11 11 21-23"/></svg><h3>Gelukt!</h3><p>'+txt+'</p><button class="btn btn-or" type="button" data-ok>Sluiten</button></div>','ok');o.querySelector('[data-ok]').onclick=function(){o.querySelector('.mx').click()};window.trTree&&window.trTree(o)}
 function go(n){f.querySelectorAll('.sg').forEach(function(g){g.hidden=g.dataset.g!=n});f.querySelector('.sub').hidden=n!=2;f.querySelectorAll('.stp span').forEach(function(x){x.classList.toggle('on',x.dataset.s==n);x.classList.toggle('done',x.dataset.s<n)});m.className='msg full';var fi=f.querySelector('.sg[data-g="'+n+'"] input,.sg[data-g="'+n+'"] select');if(fi&&n==2)fi.focus()}
 if(ms){f.querySelector('[data-next]').addEventListener('click',function(){var bad=[].filter.call(f.querySelectorAll('.sg[data-g="1"] [required]'),function(i){return !i.value.trim()});if(bad.length){m.className='msg full on err';m.textContent=N('Vul de verplichte velden in.');bad[0].focus();return}go(2)});
  f.querySelector('[data-back]').addEventListener('click',function(e){e.preventDefault();go(1)})}
 f.addEventListener('submit',async function(e){e.preventDefault();
  var fd=new FormData(f);if(fd.get('website'))return;
  var bad=[].filter.call(f.querySelectorAll('[required]'),function(i){return !i.value.trim()});
  if(bad.length){m.className='msg full on err';m.textContent=N('Vul de verplichte velden in.');bad[0].focus();return}
  var data={type:ft,createdAt:Date.now(),status:'nieuw'};fd.forEach(function(v,k){if(k!=='website')data[k]=String(v).trim().slice(0,1500)});
  var b=f.querySelector('button');b.disabled=true;m.className='msg full on';m.style.color='';m.textContent=N('Even geduld...');
  try{var db=await getDb();if(!db)throw 0;await db.collection('leads').add(data);try{fetch('/api/notify',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({type:ft,naam:data.naam||'',email:data.email||'',page:location.href,fields:d.f.map(function(x){return [x[1],data[x[0]]||'']}).filter(function(x){return x[1]})})}).catch(function(){})}catch(_){}f.reset();if(ms)go(1);m.className='msg full';m.textContent='';showOk(d.ok)}
  catch(x){m.className='msg full on err';m.textContent=t(N('Versturen lukt nu niet. Mail ons via'))+' '+(C.email||DEF.contact.email)+'.'}
  b.disabled=false})}
(function(){var wt=document.querySelector('.wt');if(!wt)return;var hs=wt.querySelectorAll('.hs'),wi=wt.querySelectorAll('.wi'),cur=0,timer=null;
 function set(i){cur=i;hs.forEach(function(h,k){h.classList.toggle('on',k===i)});wi.forEach(function(w,k){w.classList.toggle('on',k===i)})}
 function stop(){if(timer){clearInterval(timer);timer=null}}
 hs.forEach(function(h){h.addEventListener('click',function(){stop();set(+h.dataset.i)})});wi.forEach(function(w){w.addEventListener('click',function(){stop();set(+w.dataset.i)})});
 timer=setInterval(function(){set((cur+1)%wi.length)},4500);})();
window.buildForm=buildForm;document.querySelectorAll('[data-form]').forEach(buildForm);
/* ---------- map ---------- */
function ChMapOSM(box,opts){
 var T=256,z=opts.z||9,lat=opts.lat,lng=opts.lng,marks=[],tiles={},layer=document.createElement('div'),mlayer=document.createElement('div');
 layer.className='mlay';mlayer.className='mlay';mlayer.style.zIndex=2;box.appendChild(layer);box.appendChild(mlayer);
 var zc=el('<div class="zoom"><button aria-label="Inzoomen">+</button><button aria-label="Uitzoomen">–</button></div>');box.appendChild(zc);
 box.appendChild(el('<div class="attr"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" style="color:inherit">© OpenStreetMap-bijdragers</a></div>'));
 function px(la,ln,zz){var s=T*Math.pow(2,zz),r=la*Math.PI/180;return {x:(ln+180)/360*s,y:(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*s}}
 function ll(x,y,zz){var s=T*Math.pow(2,zz),n=Math.PI-2*Math.PI*y/s;return {lat:180/Math.PI*Math.atan(.5*(Math.exp(n)-Math.exp(-n))),lng:x/s*360-180}}
 function draw(){var w=box.clientWidth,h=box.clientHeight,c=px(lat,lng,z),x0=c.x-w/2,y0=c.y-h/2,n=Math.pow(2,z),need={};
  for(var tx=Math.floor(x0/T);tx<=Math.floor((x0+w)/T);tx++)for(var ty=Math.floor(y0/T);ty<=Math.floor((y0+h)/T);ty++){if(ty<0||ty>=n)continue;var k=z+'/'+(((tx%n)+n)%n)+'/'+ty+'/'+tx;need[k]=1;
   var im=tiles[k];if(!im){im=new Image();im.className='t';im.alt='';im.draggable=false;im.src='https://tile.openstreetmap.org/'+z+'/'+(((tx%n)+n)%n)+'/'+ty+'.png';im.onload=function(){okTiles++;fb.classList.remove('on')};im.onerror=function(){this.style.display='none'};layer.appendChild(im);tiles[k]=im}
   im.style.left=Math.round(tx*T-x0)+'px';im.style.top=Math.round(ty*T-y0)+'px'}
  for(var k2 in tiles)if(!need[k2]){tiles[k2].remove();delete tiles[k2]}
  marks.forEach(function(m){var p=px(m.lat,m.lng,z);m.el.style.left=Math.round(p.x-x0)+'px';m.el.style.top=Math.round(p.y-y0)+'px'})}
 var drag=null,moved=false,okTiles=0;var fb=el('<div class="mfb"><div>De kaart kan hier niet worden geladen.<br>Gebruik de lijst of <a href="https://www.openstreetmap.org/#map=9/'+lat+'/'+lng+'" target="_blank" rel="noopener">open OpenStreetMap</a>.</div></div>');box.insertBefore(fb,mlayer);setTimeout(function(){if(!okTiles)fb.classList.add('on')},5000);
 box.addEventListener('pointerdown',function(e){if(e.target.closest('.zoom,.pop,.mk'))return;drag={x:e.clientX,y:e.clientY,c:px(lat,lng,z)};moved=false;box.setPointerCapture(e.pointerId)});
 box.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;var p=ll(drag.c.x-dx,drag.c.y-dy,z);lat=Math.max(-80,Math.min(80,p.lat));lng=p.lng;draw()});
 box.addEventListener('pointerup',function(e){if(drag&&!moved&&opts.onclick){var r=box.getBoundingClientRect(),c=px(lat,lng,z),p=ll(c.x-box.clientWidth/2+e.clientX-r.left,c.y-box.clientHeight/2+e.clientY-r.top,z);opts.onclick(p.lat,p.lng)}drag=null});
 function setZ(n){z=Math.max(3,Math.min(18,n));draw()}
 zc.children[0].onclick=function(){setZ(z+1)};zc.children[1].onclick=function(){setZ(z-1)};
 box.addEventListener('wheel',function(e){if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();setZ(z+(e.deltaY<0?1:-1))},{passive:false});
 window.addEventListener('resize',draw);if(window.ResizeObserver)new ResizeObserver(function(){draw()}).observe(box);
 return {draw:draw,setView:function(a,b,zz){lat=a;lng=b;if(zz)z=zz;draw()},
  set:function(list){marks.forEach(function(m){m.el.remove()});marks=list.map(function(s){var b=document.createElement('button');b.className='mk';b.type='button';b.setAttribute('aria-label',s.naam);b.innerHTML=PIN.replace('COL',s.status!=='soon'?'#FE6615':'#022943');b.addEventListener('click',function(ev){ev.stopPropagation();opts.onpick&&opts.onpick(s)});mlayer.appendChild(b);return {lat:+s.lat,lng:+s.lng,el:b,s:s}});draw()},
  fit:function(){if(!marks.length)return;var la=marks.map(function(m){return m.lat}),lo=marks.map(function(m){return m.lng});var minA=Math.min.apply(0,la),maxA=Math.max.apply(0,la),minO=Math.min.apply(0,lo),maxO=Math.max.apply(0,lo);lat=(minA+maxA)/2;lng=(minO+maxO)/2;var zz=13;while(zz>5){var a=px(maxA,minO,zz),b=px(minA,maxO,zz);if(Math.abs(b.x-a.x)<box.clientWidth*.7&&Math.abs(b.y-a.y)<box.clientHeight*.7)break;zz--}z=zz;draw()},
  select:function(id){marks.forEach(function(m){m.el.classList.toggle('sel',m.s.id===id)})}}}

/* ---------- Google Maps (alleen als er een sleutel is ingesteld; anders de OpenStreetMap-kaart hierboven) ---------- */
var _gp=null;
function loadGmaps(){if(_gp)return _gp;_gp=new Promise(function(res,rej){if(window.google&&google.maps){res();return}
 var done=false,to=setTimeout(function(){if(!done){done=true;rej(new Error('timeout'))}},9000);
 window.__clgm=function(){if(done)return;done=true;clearTimeout(to);res()};
 var s=document.createElement('script');s.async=true;s.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(window.CL_GMAPS_KEY)+'&callback=__clgm&language='+(LANG==='en'?'en':'nl')+'&region=NL';
 s.onerror=function(){if(!done){done=true;clearTimeout(to);rej(new Error('load'))}};document.head.appendChild(s)});_gp.catch(function(){_gp=null});return _gp}
function ChMapG(box,opts){
 var g=document.createElement('div');g.style.cssText='position:absolute;left:0;top:0;right:0;bottom:0';box.insertBefore(g,box.firstChild);
 var m=new google.maps.Map(g,{center:{lat:opts.lat,lng:opts.lng},zoom:opts.z||9,disableDefaultUI:true,zoomControl:true,mapTypeControl:true,mapTypeControlOptions:{mapTypeIds:['roadmap','satellite']},clickableIcons:false,gestureHandling:'greedy'}),marks=[],selId=null;
 function icon(s,sel){var u='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(PIN.replace('COL',s.status!=='soon'?'#FE6615':'#022943').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" '));var k=sel?42:34;return {url:u,scaledSize:new google.maps.Size(k,k),anchor:new google.maps.Point(k/2,k)}}
 if(opts.onclick)m.addListener('click',function(e){opts.onclick(e.latLng.lat(),e.latLng.lng())});
 return {draw:function(){google.maps.event.trigger(m,'resize')},
  setView:function(a,b,zz){m.setCenter({lat:+a,lng:+b});if(zz)m.setZoom(zz)},
  set:function(list){marks.forEach(function(x){x.mk.setMap(null)});marks=list.map(function(s){var mk=new google.maps.Marker({position:{lat:+s.lat,lng:+s.lng},map:m,title:s.naam,icon:icon(s,s.id===selId),zIndex:s.id===selId?5:3});mk.addListener('click',function(){opts.onpick&&opts.onpick(s)});return {mk:mk,s:s}})},
  fit:function(){if(!marks.length)return;var b=new google.maps.LatLngBounds();marks.forEach(function(x){b.extend(x.mk.getPosition())});m.fitBounds(b,40);google.maps.event.addListenerOnce(m,'idle',function(){if(m.getZoom()>13)m.setZoom(13)})},
  select:function(id){selId=id;marks.forEach(function(x){var on=x.s.id===id;x.mk.setIcon(icon(x.s,on));x.mk.setZIndex(on?5:3)})},
  destroy:function(){g.remove()}}}
function ChMap(box,opts){
 if(!window.CL_GMAPS_KEY)return ChMapOSM(box,opts);
 var impl=null,q=[],last={set:null,sel:undefined,view:null},api={};
 function flush(){q.splice(0).forEach(function(c){impl[c[0]].apply(impl,c[1])})}
 ['draw','setView','set','fit','select'].forEach(function(n){api[n]=function(){var a=arguments;if(n==='set')last.set=a;if(n==='select')last.sel=a;if(n==='setView')last.view=a;if(impl)return impl[n].apply(impl,a);q.push([n,a])}});
 function osm(){if(impl&&impl.destroy)impl.destroy();[].slice.call(box.children).forEach(function(c){if(!c.classList.contains('pop'))c.remove()});impl=ChMapOSM(box,opts);if(last.set)impl.set.apply(impl,last.set);if(last.view)impl.setView.apply(impl,last.view);if(last.sel)impl.select.apply(impl,last.sel);flush()}
 window.gm_authFailure=function(){osm()};
 loadGmaps().then(function(){try{impl=ChMapG(box,opts);flush()}catch(e){osm()}},function(){osm()});
 return api}
window.CL.ChMap=ChMap;window.CL.loadGmaps=loadGmaps;window.CL.PIN=PIN;
var mb=document.getElementById('kaartbox');
if(mb){(async function(){
 var st=(await col('stations')).filter(function(s){return s.lat&&s.lng});
 var lst=page==='vind'?st.filter(function(s){return !s.demo&&s.status!=='soon'&&s.naam}):[];
 if(lst.length)ld('stations',{'@context':'https://schema.org','@type':'ItemList',name:'ChargeLoop-stations',itemListElement:lst.map(function(s,i){var a={'@type':'PostalAddress',addressCountry:'NL'};if(s.adres)a.streetAddress=s.adres;if(s.plaats)a.addressLocality=s.plaats;return {'@type':'ListItem',position:i+1,item:{'@type':'Place',name:s.naam,address:a,geo:{'@type':'GeoCoordinates',latitude:+s.lat,longitude:+s.lng}}}})});
 var cm=mb.querySelector('.cmap'),rows=mb.querySelector('.rows'),q=mb.querySelector('input'),sel=null,pop=null;
 var map=ChMap(cm,{lat:51.5,lng:3.8,z:9,onpick:pick});
 var OHD={ma:1,maandag:1,di:2,dinsdag:2,wo:3,woensdag:3,do:4,donderdag:4,vr:5,vrijdag:5,za:6,zaterdag:6,zo:7,zondag:7},OHN=['Maandag','Dinsdag','Woensdag','Donderdag','Vrijdag','Zaterdag','Zondag'];function ohFull(l){return l.replace(/[A-Za-z]+/g,function(w){var k=OHD[w.toLowerCase()];if(k)return t(OHN[k-1]);if(/^(tm|tot)$/i.test(w))return w;return w}).replace(/t\/m/gi,t('t/m')).replace(/(t\/m|\bto\b|[,&])\s+([A-Z])/g,function(m,x,y){return x+' '+y.toLowerCase()}).replace(/^./,function(c){return c.toUpperCase()})}function ohDn(i){var n=t(OHN[i-1]);return LANG==='en'?n:n.toLowerCase()}
 function ohDays(p){p=p.toLowerCase().replace(/\./g,'').trim();var all=[1,2,3,4,5,6,7];if(/dagelijks|elke dag|alle dagen/.test(p))return all;
  var m=p.match(/^([a-z]+)\s*(?:t\/m|tm|tot|-|–)\s*([a-z]+)$/);if(m&&OHD[m[1]]&&OHD[m[2]]){var a=OHD[m[1]],b=OHD[m[2]],r=[],i=a;for(var k=0;k<8;k++){r.push(i);if(i===b)break;i=i%7+1}return r}
  var r2=[];p.split(/[,&\/\s]+|\ben\b/).forEach(function(x){if(OHD[x])r2.push(OHD[x])});return r2}
 function ohParse(txt){var out=[];String(txt||'').split(/\n+/).forEach(function(l){l=l.trim();if(!l)return;
  var m=l.match(/^(.*?)[\s:]+(?:(\d{1,2})(?:[:.](\d{2}))?\s*[-–—]\s*(\d{1,2})(?:[:.](\d{2}))?|gesloten)$/i);if(!m)return;
  var d=ohDays(m[1]);if(!d.length)return;out.push({d:d,l:l,s:m[2]!==undefined?(+m[2])*60+(+m[3]||0):null,e:m[4]!==undefined?(+m[4])*60+(+m[5]||0):null,label:m[1].trim()})});return out}
 function ohNow(){try{var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});
  var wd={Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6,Sun:7}[p.weekday];return {d:wd,m:(+p.hour%24)*60+(+p.minute)}}catch(e){return null}}
 function hm(x){x=x%1440;var h=Math.floor(x/60),m=x%60;return (h<10?'0':'')+h+':'+(m<10?'0':'')+m}
 function ohInfo(txt){var rows=ohParse(txt);if(!rows.length)return null;var n=ohNow();if(!n)return {rows:rows};
  function rng(r,day){return r.d.indexOf(day)>=0&&r.s!==null}
  var open=null;rows.forEach(function(r){if(r.s===null)return;var e=r.e<=r.s?r.e+1440:r.e;
   if(rng(r,n.d)&&n.m>=r.s&&n.m<e)open={until:r.e};
   var py=(n.d+5)%7+1;if(r.e<=r.s&&rng(r,py)&&n.m<r.e)open={until:r.e}});
  if(open)return {rows:rows,open:true,txt:t('Nu open')+' · '+t('tot')+' '+hm(open.until)};
  var best=null;for(var k=0;k<8&&!best;k++){var day=(n.d-1+k)%7+1,c=[];rows.forEach(function(r){if(rng(r,day)&&(k>0||r.s>n.m))c.push(r.s)});if(c.length){c.sort(function(a,b){return a-b});best={k:k,day:day,s:c[0]}}}
  return {rows:rows,open:false,txt:t('Gesloten')+(best?' · '+t('Opent')+' '+(best.k===0?t('vandaag'):ohDn(best.day))+' '+hm(best.s):'')}}
 function ohChip(s){var i=s.uren?ohInfo(s.uren):null;if(!i||i.open===undefined)return '';return '<span class="ohs '+(i.open?'on':'off')+'"><i class="dot"></i>'+esc(i.txt)+'</span>'}
 function ohAll(rows){var cov={};rows.forEach(function(r){r.d.forEach(function(d){cov[d]=1})});var out=rows.slice();for(var d=1;d<=7;d++)if(!cov[d])out.push({d:[d],s:null,e:null,label:OHN[d-1]});return out}
 function ohBlock(s){if(!s.uren)return '';var i=ohInfo(s.uren);if(!i)return '<div class="ohb"><span class="oht">'+N('Openingstijden')+'</span>'+esc(s.uren).replace(/\n+/g,'<br>')+'</div>';
  return '<div class="ohb">'+(i.txt?'<span class="ohs '+(i.open?'on':'off')+'"><i class="dot"></i>'+esc(i.txt)+'</span>':'')+'<ul>'+ohAll(i.rows).map(function(r){var tm=r.s===null?t('Gesloten'):hm(r.s)+' – '+hm(r.e);return '<li><span>'+esc(ohFull(r.label))+'</span><b>'+tm+'</b></li>'}).join('')+'</ul></div>'}
 function stat(s){return s.status==='soon'?'<span class="pillst soon">'+N('Binnenkort')+'</span>':''}
 function pick(s){sel=s.id;map.select(s.id);rows.querySelectorAll('.row').forEach(function(r){r.classList.toggle('sel',r.dataset.id===s.id)});
  if(pop)pop.remove();pop=el('<div class="pop"><b>'+esc(s.naam)+'</b><br>'+esc(s.adres||'')+(s.adres?', ':'')+esc(s.plaats||'')+'<br>'+stat(s)+ohBlock(s)+'</div>');cm.appendChild(pop);map.setView(+s.lat,+s.lng,Math.max(12,14))}
 function list(){var v=(q.value||'').toLowerCase(),f=st.filter(function(s){return !v||(s.naam+' '+s.plaats+' '+(s.adres||'')).toLowerCase().indexOf(v)>=0});
  rows.innerHTML=f.length?f.map(function(s){return '<button class="row'+(s.id===sel?' sel':'')+'" data-id="'+esc(s.id)+'"><b>'+esc(s.naam)+'</b><small>'+esc(s.adres||'')+(s.adres?', ':'')+esc(s.plaats||'')+'</small>'+(s.uren?ohChip(s)||'<small class="oh">'+esc(s.uren).replace(/\n+/g,' · ')+'</small>':'')+stat(s)+'</button>'}).join(''):'<p style="color:var(--muted);padding:8px">'+N('Geen station gevonden. We breiden snel uit!')+'</p>';
  map.set(f);map.select(sel)}
 rows.addEventListener('click',function(e){var r=e.target.closest('.row');if(!r)return;pick(st.find(function(s){return s.id===r.dataset.id}))});
 var lp=mb.querySelector('.lst');if(lp&&!st.some(function(s){return s.status!=='soon'})){if(!st.length){var sk=document.createElement('div');sk.className='skel';sk.setAttribute('aria-hidden','true');sk.innerHTML=[0,1,2,3,4].map(function(i){return '<div class="sk"><i class="sk-p"></i><span><u></u><u></u></span><em></em></div>'}).join('');lp.insertBefore(sk,lp.firstChild)}var nt=document.createElement('div');nt.className='mapnote';nt.innerHTML='<b>'+N('Binnenkort vind je hier onze eerste stations')+'</b><p>'+N('Met adres en openingstijden, zodra een station actief is.')+'</p><div class="mn-a"><a class="btn btn-or" href="voor-bedrijven#aanvragen">'+N('Station voor jouw zaak')+'</a></div>';var bt=lp.querySelector('.lstbtn');if(bt)bt.style.display='none';lp.appendChild(nt);if(!st.length){q.hidden=true;rows.hidden=true}}
 q.addEventListener('input',list);list();map.fit();if(st.length===1)map.setView(+st[0].lat,+st[0].lng,12);
 if(st.some(function(s){return s.demo})){var n=mb.querySelector('.demo');if(n)n.hidden=false}
})()}
(async function(){var n=document.querySelector('[data-stcount]');if(!n)return;var st=await col('stations');n.textContent=st.length;var l=document.querySelector('[data-stlabel]');if(l)l.textContent=st.length===1?'station':'stations'})();
})();

;(function(){var b=document.createElement('button');b.id='totop';b.type='button';b.setAttribute('aria-label','Terug naar boven');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';document.body.appendChild(b);
b.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
function u(){b.classList.toggle('on',window.scrollY>500)}window.addEventListener('scroll',u,{passive:true});u()})();
/* ---------- levendigheid ---------- */
(function(){try{
 var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;if(RM||!('IntersectionObserver' in window))return;
 var sel='main .head,main .card,main .usp,main .nums>div,main .crow,main .evc,main .br,main .gx>*,main .gsteps>*,main .what>*,main .fcard,main .cta,main .lineup>*,main .flat3>*,main .faq>*,main .tagwrap,main .priceline,main .bat,main .tl3';
 var els=[].slice.call(document.querySelectorAll(sel)).filter(function(e){return !e.closest('.rv-skip')});
 var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);var b=en.target.matches('.nums>div')?en.target.querySelector('b:not([data-stcount])'):null;if(b)count(b)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 els.forEach(function(e){var sib=e.parentElement?[].indexOf.call(e.parentElement.children,e):0;e.style.setProperty('--d',Math.min(sib,5)*90+'ms');e.classList.add('rv');io.observe(e)});
 function count(b){var t=b.textContent.trim();if(!/^\d+$/.test(t))return;var n=+t,s=performance.now(),d=900;if(n<1)return;b.textContent='0';(function f(now){var p=Math.min(1,(now-s)/d);b.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f);else b.textContent=t})(s)}
}catch(e){}})();

/* stationscarrousel */
(function(){var l=document.querySelector('.car-l'),b=document.querySelectorAll('.car-n button');if(!l||!b.length)return;function u(){b[0].disabled=l.scrollLeft<8;b[1].disabled=l.scrollLeft>l.scrollWidth-l.clientWidth-8;b[0].parentNode.hidden=l.scrollWidth<=l.clientWidth+8}function g(d){l.scrollBy({left:d*(l.children[1].offsetLeft-l.children[0].offsetLeft),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}b[0].onclick=function(){g(-1)};b[1].onclick=function(){g(1)};l.addEventListener('scroll',u,{passive:true});addEventListener('resize',u);u()})();
(function(){var mc=document.querySelector('.mc');if(!mc)return;var pv=document.querySelector('.mprev'),nx=document.querySelector('.mnext');
 function upd(){pv.disabled=mc.scrollLeft<8;nx.disabled=mc.scrollLeft+mc.clientWidth>=mc.scrollWidth-8}
 function step(d){var c=mc.querySelector('.mdl');mc.scrollBy({left:d*(c.offsetWidth+24),behavior:'smooth'})}
 pv.addEventListener('click',function(){step(-1)});nx.addEventListener('click',function(){step(1)});mc.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);upd()})();

/* ---------- popup + terugbel + modelspecs ---------- */
(function(){var ov=null,last=null;
 function close(){if(!ov)return;ov.classList.remove('on');var o=ov;ov=null;setTimeout(function(){o.remove()},250);document.body.classList.remove('mlock');if(last&&last.focus)last.focus()}
 function open(html,cls){close();last=document.activeElement;ov=document.createElement('div');ov.className='mov '+(cls||'');ov.innerHTML='<div class="mbox" role="dialog" aria-modal="true"><button class="mx" type="button" aria-label="Sluiten">&times;</button>'+html+'</div>';document.body.appendChild(ov);document.body.classList.add('mlock');
  ov.addEventListener('click',function(e){if(e.target===ov||e.target.closest('.mx'))close()});requestAnimationFrame(function(){ov.classList.add('on')});var f=ov.querySelector('input,select,button.btn');if(f&&window.innerWidth>700)f.focus();return ov}
 window.clOpen=open;document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 function spec(card){var img=card.querySelector('.lvx').cloneNode(true);var nm=card.dataset.name;
  var o=open('<div class="mdp"><div class="mdi'+(card.classList.contains('feat')?' feat':'')+'">'+img.outerHTML+(card.querySelector('.mslots')?card.querySelector('.mslots').outerHTML:'')+'</div><div class="mdt"><span class="label">Specificaties</span><h3>'+nm+'</h3>'+card.querySelector('.mdet').innerHTML+'<div class="btnrow l"><a class="btn btn-or" href="#aanvragen" data-go>Station aanvragen</a></div></div></div>','spec');
  o.querySelector('[data-go]').addEventListener('click',function(e){e.preventDefault();close();var t=document.getElementById('aanvragen');if(t)t.scrollIntoView({behavior:'smooth'})});window.trTree&&window.trTree(o)}
 document.querySelectorAll('.mdl').forEach(function(c){c.addEventListener('click',function(){spec(c)});c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();spec(c)}})});
 document.addEventListener('click',function(e){var a=e.target.closest('[data-callback]');if(!a)return;e.preventDefault();var o=open('<div class="mcb"><span class="label">Terugbelverzoek</span><h3>Laat ons terugbellen</h3><p>Laat je nummer achter en we bellen je terug. Je hoeft zelf niet te bellen.</p><div data-form="terugbel"></div></div>','cb');window.buildForm(o.querySelector('[data-form]'));window.trTree&&window.trTree(o)});
})();
/* ---------- vaste CTA-balk (mobiel) ---------- */
(function(){var pg=document.body.dataset.page;if(pg==='beheer'||pg==='verwijs'||pg==='portaal')return;var form=document.getElementById('aanvragen');
 var lbl=pg==='festivals'?'Evenement aanmelden':'Gratis station aanvragen';
 var bar=document.createElement('div');bar.id='sbar';
 bar.innerHTML='<div class="sb-t"><b>'+(pg==='festivals'?'ChargeLoop op jouw evenement':'ChargeLoop in jouw zaak')+'</b></div><a class="sb-b" href="'+(form?'#aanvragen':'voor-bedrijven#aanvragen')+'">'+(pg==='festivals'?'Evenement aanmelden':'Gratis station aanvragen')+'</a><button type="button" class="sb-x" aria-label="Sluiten">&times;</button>';
 document.body.appendChild(bar);window.trTree&&window.trTree(bar);
 if(form)bar.querySelector('.sb-b').addEventListener('click',function(e){e.preventDefault();var go=function(b){window.scrollTo({top:form.getBoundingClientRect().top+window.scrollY+48,behavior:b})};go('smooth');setTimeout(function(){go('auto')},900)});
 bar.querySelector('.sb-x').addEventListener('click',function(){gone=1;upd()});
 var gone=0,tick=0;
 function upd(){tick=0;var vh=window.innerHeight,hero=document.querySelector('.top'),ftr=document.getElementById('ftr'),past=hero?hero.getBoundingClientRect().bottom<0:window.scrollY>300,hid=0;
  if(form){var r=form.getBoundingClientRect();if(r.top<vh*.75&&r.bottom>0)hid=1}
  if(ftr&&ftr.getBoundingClientRect().top<vh)hid=1;
  if(window.scrollY+vh>document.documentElement.scrollHeight-40)hid=1;
  var on=past&&!hid&&!gone;bar.classList.toggle('on',on);document.body.classList.toggle('hassbar',on)}
 function req(){if(!tick){tick=1;requestAnimationFrame(upd)}}
 window.addEventListener('scroll',req,{passive:true});window.addEventListener('resize',req);setTimeout(upd,400);
})();
