/* Folio design system site. Real prototype components (F.UI, F.Stickers, F.LEVELS) plus a little interaction. */
(function(){
var F=window.Folio,U=F.UI;
var $=function(s,r){return (r||document).querySelector(s)};
var S=function(x){return x&&x.s!==undefined?x.s:String(x==null?'':x)};
var esc=U.esc;
var ic=function(n,s){return S(U.ic(n,s))};
var star=function(s){return S(U.star(s))};
var wm=function(cream,cls){return S(U.wordmark((cls||'')+(cream?' force-cream':' force-ink'),cream))};
var toast=(function(){var t=$('#toast'),k;return function(m){t.textContent=m;t.classList.add('on');clearTimeout(k);k=setTimeout(function(){t.classList.remove('on')},1600)}})();

/* ---------- header bits ---------- */
$('#nav-wm').innerHTML=S(U.wordmark('',false));
$('#hero-wm').innerHTML=wm(true);
$('#ft-wm').innerHTML=wm(true);

/* ---------- theme, text size ---------- */
var root=document.documentElement;
function markSrc(){var dark=root.dataset.theme==='dark';document.querySelectorAll('img[data-mark]').forEach(function(i){i.src='img/levels_'+(dark?'light':'dark')+'.svg'})}
$('#t-theme').addEventListener('click',function(){var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);this.textContent=on?'Light':'Dark';root.dataset.theme=on?'dark':'light';markSrc()});
$('#t-text').addEventListener('click',function(){var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);this.textContent=on?'Default text':'Large text';root.dataset.text=on?'xl':'md'});
document.querySelectorAll('.sizes img,.hero-art img').forEach(function(i){if(/levels_/.test(i.getAttribute('src'))&&!i.closest('.hero-art')){i.dataset.mark=1}});
document.querySelector('.hero-art img').src='img/levels_dark.svg';

/* ---------- logo ---------- */
var BG=[['Beige','#F0E3CE',false,'#395B50'],['Light','#F7F0E2',false,'#395B50'],['Green','#395B50',true,'#E9DCC3'],['Deep green','#1F2F16',true,'#E9DCC3']];
function setStage(i){var b=BG[i];$('#stage').style.background=b[1];$('#stage-wm').innerHTML=wm(b[2]);$('#stage-tag').style.color=b[3];
  document.querySelectorAll('.bgpick button').forEach(function(x,j){x.setAttribute('aria-pressed',j===i)})}
BG.forEach(function(b,i){var x=document.createElement('button');x.type='button';x.style.background=b[1];x.setAttribute('aria-label',b[0]);x.title=b[0];x.addEventListener('click',function(){setStage(i)});$('.bgpick').appendChild(x)});
setStage(0);
$('#clear-wm').innerHTML=wm(false);
$('#stars').innerHTML='<div style="text-align:center">'+star(88)+'<div class="cap">Red star</div></div><div style="text-align:center">'+S(U.mascot(88))+'<div class="cap">Mascot</div></div><div style="text-align:center">'+star(32)+'<div class="cap">UI size</div></div>';
var DONT=[['Recolour it','filter:hue-rotate(150deg) saturate(2.4)'],['Stretch it','transform:scaleX(1.7)'],['Add shadows or outlines','filter:drop-shadow(3px 3px 0 #CE3B3B)'],['Put it on a photo','']];
$('#donts').innerHTML=DONT.map(function(d,i){var bg=i===3?'background:linear-gradient(115deg,#5A7684,#CE3B3B 40%,#F6D978 70%,#395B50)':'';return '<div><div class="dont" style="'+bg+'"><span style="display:inline-block;'+d[1]+'">'+wm(false)+'</span></div><div class="dcap">'+d[0]+'</div></div>'}).join('');

/* ---------- colour ---------- */
var C={
 core:[['Green 900','#1F2F16','Text, wordmark'],['Green 500','#395B50','Headings'],['Blue 500','#5A7684','Icons, lines'],['Blue 300','#92AFD7','Shapes, charts'],['Blue 100','#C5D1EB','Patient voice'],['Red 500','#CE3B3B','Star and mascot only'],['Beige 300','#E9DCC3','Dividers'],['Beige 200','#F0E3CE','Care team, sunken'],['Beige 100','#F7F0E2','Page']],
 app:[['Green 800','#23392F','Dark panels'],['Blue 700','#3F5966','Muted text'],['Beige 50','#FCF8F1','Cards'],['Lime','#D4E875','Main action'],['Lime 100','#EFF6C6','Selected row'],['Butter','#F6D978','Stickers'],['Plant tile','#AFE1DF','Plant backing'],['Focus','#3F64A8','Focus ring']],
 dark:[['Page','#16241D','Page background'],['Surface','#1F3128','Cards'],['Sunken','#29402F','Inset areas'],['Foreground','#F3EDE0','Text'],['Muted','#B9C7BD','Secondary text'],['Action','#D4E875','Lime is the primary action']],
 status:[['Success bg','#DDEBD3','Success tint'],['Success fg','#2F5D3A','Success text'],['Info bg','#DCE5F5','Info tint'],['Info fg','#2F5585','Info text'],['Warning bg','#FBEFC4','Warning tint'],['Warning fg','#6E5200','Warning text'],['Error bg','#F7DCD8','Error tint'],['Error fg','#A8302F','Error text']]
};
var TABS=[['core','Brand package'],['app','Added in the app'],['status','Status tints'],['dark','Dark mode']];
function lum(h){var c=[1,3,5].map(function(i){var v=parseInt(h.substr(i,2),16)/255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function ratio(a,b){var x=lum(a),y=lum(b),hi=Math.max(x,y),lo=Math.min(x,y);return (hi+.05)/(lo+.05)}
function ink(h){return ratio(h,'#1F2F16')>=ratio(h,'#FCF8F1')?'#1F2F16':'#FCF8F1'}
function showTab(k){
  document.querySelectorAll('#ctabs button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.k===k)});
  $('#sws').innerHTML=C[k].map(function(c){return '<button class="swatch" data-hex="'+c[1]+'" aria-label="'+c[0]+' '+c[1]+', copy hex"><span class="chip-c" style="background:'+c[1]+';color:'+ink(c[1])+'"><span class="cp">Copy</span></span><span class="meta"><b>'+c[0]+'</b><code>'+c[1]+'</code><small>'+c[2]+'</small></span></button>'}).join('');
}
$('#ctabs').innerHTML=TABS.map(function(t){return '<button role="tab" type="button" data-k="'+t[0]+'">'+t[1]+'</button>'}).join('');
$('#ctabs').addEventListener('click',function(e){var b=e.target.closest('button');if(b)showTab(b.dataset.k)});
$('#sws').addEventListener('click',function(e){var b=e.target.closest('.swatch');if(!b)return;var h=b.dataset.hex;
  (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(h):Promise.reject()).then(function(){toast('Copied '+h)},function(){toast(h)})});
showTab('core');
var ALL=[].concat(C.core,C.app,C.status,C.dark.filter(function(c){return c[0]!=='Action'}));
['fg','bg'].forEach(function(id){$('#'+id).innerHTML=ALL.map(function(c){return '<option value="'+c[1]+'">'+c[0]+' '+c[1]+'</option>'}).join('')});
function setPair(f,b){$('#fg').value=f;$('#bg').value=b;calc()}
function calc(){var f=$('#fg').value,b=$('#bg').value,r=ratio(f,b);
  $('#prev').style.background=b;$('#prev').style.color=f;$('#ratio').textContent=r.toFixed(1)+':1';
  function bd(l,ok){return '<span class="badge '+(ok?'ok':'no')+'">'+(ok?'Pass':'Fail')+' · '+l+'</span>'}
  $('#badges').innerHTML=bd('AA text',r>=4.5)+bd('AAA text',r>=7)+bd('AA large',r>=3)}
$('#fg').addEventListener('change',calc);$('#bg').addEventListener('change',calc);
var PAIRS=[['Green 900 on Beige 100','#1F2F16','#F7F0E2'],['Beige 50 on Green 900','#FCF8F1','#1F2F16'],['Green 900 on Lime','#1F2F16','#D4E875'],['Green 500 on Blue 100','#395B50','#C5D1EB'],['Blue 700 on Blue 100','#3F5966','#C5D1EB'],['Red 500 on Beige 100','#CE3B3B','#F7F0E2'],['Blue 500 on Beige 100','#5A7684','#F7F0E2']];
$('#pairs').innerHTML=PAIRS.map(function(p,i){return '<button class="chip" type="button" data-i="'+i+'">'+p[0]+'</button>'}).join('');
$('#pairs').addEventListener('click',function(e){var b=e.target.closest('button');if(b){var p=PAIRS[b.dataset.i];setPair(p[1],p[2])}});
setPair('#1F2F16','#F7F0E2');
$('#status').innerHTML=[S(U.pill('On my own','own')),S(U.pill('With help','help')),S(U.pill('Learning','learning')),S(U.pill('Ready to advance','ready')),S(U.pill('On track','track')),
 '<span class="pill" style="background:var(--voice-patient);color:var(--on-tint)">PATIENT VOICE · BLUE 100</span>','<span class="pill" style="background:var(--voice-care-team);color:var(--on-tint)">CARE TEAM · BEIGE 200</span>'].map(function(x){return '<div>'+x+'</div>'}).join('');

/* ---------- type ---------- */
var ts=$('#ts'),tw=$('#tw'),tt=$('#tt'),sm=$('#sample'),disp=true;
function typ(){sm.textContent=tt.value||' ';sm.style.fontSize=ts.value+'px';sm.style.fontWeight=tw.value;sm.style.fontFamily=disp?'var(--font-display)':'var(--font-ui)';
  $('#tso').textContent=ts.value+' px';$('#two').textContent=tw.value;$('#f-d').setAttribute('aria-pressed',disp);$('#f-u').setAttribute('aria-pressed',!disp)}
[ts,tw,tt].forEach(function(e){e.addEventListener('input',typ)});
$('#f-d').onclick=function(){disp=true;typ()};$('#f-u').onclick=function(){disp=false;typ()};typ();
var SC=[['Display','Fraunces 600 · 48/52','font:600 48px/52px var(--font-display);letter-spacing:-.01em','Meet <i style="font-weight:400">Folio</i>'],
 ['Heading 1','Fraunces 600 · 32/38','font:600 32px/38px var(--font-display)','Your story, carried forward'],
 ['Heading 2','Fraunces 600 · 24/29','font:600 24px/29px var(--font-display)','Visit with <i style="font-weight:400">Maya</i>'],
 ['Subhead','Figtree 700 · 18/26','font:700 18px/26px var(--font-ui)','Your folio, your rules'],
 ['Body','Figtree 500 · 16/24 min','font:500 16px/24px var(--font-ui)','Each level unlocks a bit more independence.'],
 ['Small','Figtree 500 · 14/20','font:500 14px/20px var(--font-ui)','Scan your Folio ID at any adult clinic.'],
 ['Eyebrow','Figtree 700 · 12, +8%','font:700 12px/16px var(--font-ui);letter-spacing:.08em;text-transform:uppercase','Level 4 · Contributor']];
$('#scale').innerHTML=SC.map(function(r){return '<div class="r"><div class="k"><b>'+r[0]+'</b><span>'+r[1]+'</span></div><div style="'+r[2]+'">'+r[3]+'</div></div>'}).join('');

/* ---------- elements ---------- */
var TEX=[['tex_beige.jpg','Beige paper'],['tex_green.jpg','Green paper'],['tex_blue.png','Crumpled blue'],['torn_beige.png','Torn beige'],['torn_green.png','Torn green'],['torn_blue.png','Torn blue']];
$('#tex').innerHTML=TEX.map(function(t,i){return '<figure><div style="background-color:var(--beige-200);background-image:url(img/'+t[0]+');'+(i>2?'background-size:contain;background-repeat:no-repeat;':'')+'"></div><figcaption>'+t[1]+'</figcaption></figure>'}).join('');
var PI=[['cal','Appointments',0],['folder','Documents',0],['person','Me',1],['people','My people',0],['hospital','Clinics',0],['idcard','Folio ID',1],['chat','Speak up',1],['care','Care',0],['binder','Records',1],['building','Adult clinic',0]];
$('#pi').innerHTML=PI.map(function(p,i){return '<button type="button" data-n="'+p[1]+'" aria-pressed="false" style="background:'+(p[2]?'var(--green-500)':'var(--beige-200)')+'" aria-label="'+p[1]+'"><img src="img/t_'+p[0]+'.png" alt=""></button>'}).join('');
$('#pi').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;document.querySelectorAll('#pi button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('#pi-name').textContent=b.dataset.n});
var UI='home users visit plus card levels log chart book team settings search phone message copy link check ext nfc qr clock edit trash lock shield bell eye refresh info sprout hand alert send drop heart chat food moon pill map key calendar bolt thermo bag'.split(' ');
$('#uiicons').innerHTML=UI.map(function(n){return '<div>'+ic(n,24)+n+'</div>'}).join('');
var CAST=[['maya_stand','Maya'],['maya_sit','Maya, seated'],['parent','Parent'],['doc','Paediatrician'],['recep','Receptionist']];
$('#cast').innerHTML=CAST.map(function(c){return '<figure><div class="pl"><img src="img/cast_'+c[0]+'.png" alt="'+c[1]+', paper-cut figure"></div><figcaption class="cap">'+c[1]+'</figcaption></figure>'}).join('');

/* ---------- components ---------- */
$('#chips').innerHTML='<button class="chip" aria-pressed="true">Selected</button><button class="chip" aria-pressed="false">Filter</button><button class="chip" aria-pressed="false">Filter</button>';
$('#chips').addEventListener('click',function(e){var b=e.target.closest('.chip');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')});
$('#seg').innerHTML='<button aria-pressed="true">Plant</button><button aria-pressed="false">Stickers</button><button aria-pressed="false">Level</button>';
$('#seg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;this.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})});
var PL=[['On my own','own'],['With help','help'],['Learning','learning'],['Ready to advance','ready'],['On track','track']];
$('#pills').innerHTML=PL.map(function(p){return S(U.pill(p[0],p[1]))}).join('');
$('#acc-pills').innerHTML=S(U.pill('On my own','own'))+S(U.pill('With help','help'));
$('#vis').innerHTML=S(U.visChip('me'))+S(U.visChip('team'))+S(U.visChip('future'));
$('#stamp').innerHTML=S(U.stamp('Level 4 · Contributor','Dr. A. Okafor, Sep 14'));
$('#allergy').innerHTML='<div class="h">'+ic('alert',16)+'Allergies</div><b>Penicillin (rash)</b><small>Confirmed by Dr. A. Okafor, Oct 12</small>';
document.querySelectorAll('.switch input').forEach(function(i){i.addEventListener('change',function(){})});

/* ---------- card ---------- */
var p1=F.Store.sel.patient('p1');
var NAT={star:304,heart:304,cloud:304,tag:216,rounded:300};
var shape='star',side='front';
function cardDraw(){var p=Object.assign({},p1,{card:Object.assign({},p1.card,{shape:shape,status:'active'})});
  $('#cardhost').style.width=NAT[shape]+'px';$('#cardhost').innerHTML=S(U.cardFace(p,side));
  $('#shape-name').textContent=F.CARD_SHAPES[shape];
  document.querySelectorAll('#shapes button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.k===shape)});
  document.querySelectorAll('#sides button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.k===side)})}
$('#shapes').innerHTML=Object.keys(F.CARD_SHAPES).map(function(k){return '<button class="chip" type="button" data-k="'+k+'">'+F.CARD_SHAPES[k]+'</button>'}).join('');
$('#sides').innerHTML='<button type="button" data-k="front">Front</button><button type="button" data-k="back">Back: QR</button>';
$('#shapes').addEventListener('click',function(e){var b=e.target.closest('button');if(b){shape=b.dataset.k;if(shape!=='rounded'&&side==='back'){}cardDraw()}});
$('#sides').addEventListener('click',function(e){var b=e.target.closest('button');if(b){side=b.dataset.k;cardDraw()}});
$('#shape-note').textContent='shape. The Folio ID and the QR on the back stay the same on every shape.';
cardDraw();

/* ---------- levels ---------- */
var PH=[['Aware','#C5D1EB','#1F2F16'],['Involved','#92AFD7','#1F2F16'],['Shared','#5A7684','#FCF8F1'],['Leading','#395B50','#FCF8F1'],['Independent','#1F2F16','#FCF8F1']];
var LV=F.LEVELS,cur=3;
$('#lvl').innerHTML=LV.map(function(l,i){var ph=PH[Math.floor(i/2)];return '<button type="button" data-i="'+i+'" aria-pressed="false" aria-label="Level '+l.n+', '+l.name+'" style="height:'+(34+i*7.2)+'%;background:'+ph[1]+';color:'+ph[2]+'">'+l.n+'</button>'}).join('');
$('#phases').innerHTML=PH.map(function(p){return '<div>'+p[0]+'</div>'}).join('');
function lvl(i){cur=i;var l=LV[i],pl=l.plant||{};
  document.querySelectorAll('#lvl button').forEach(function(b,j){b.setAttribute('aria-pressed',j===i);var s=b.querySelector('.star');if(s)s.remove();if(j===i)b.insertAdjacentHTML('beforeend',star(26))});
  var img=pl.image?String(pl.image).padStart(2,'0'):String(l.n).padStart(2,'0');
  $('#lvl-detail').innerHTML='<div><div class="plant"><img src="../shared/img/plants/'+img+'.jpg" alt="'+esc(pl.name||'Plant')+'"></div><p class="cap" style="text-align:center">'+esc(pl.name||'')+(pl.nick?', '+esc(pl.nick):'')+'</p></div>'+
   '<div><p class="eyebrow" style="margin-bottom:6px">Level '+l.n+' · '+esc(l.phase)+'</p><h3>'+esc(l.name)+'</h3><p style="margin:0 0 4px;font-weight:600">'+esc(l.goal||'')+'</p><p class="note" style="margin:0">'+esc(l.intro||'')+'</p>'+
   '<div class="kv"><div><b>You</b>'+esc(l.you||'')+'</div>'+(l.unlocks?'<div><b>Unlocks</b>'+esc(l.unlocks)+'</div>':'')+(pl.trait?'<div><b>Plant</b>'+esc(pl.trait)+'</div>':'')+'</div>'+
   '<div class="skills">'+(l.skills||[]).map(function(s){var art='';try{art=F.Stickers.art(s.sticker,{px:56,locked:false})}catch(e){}return '<div class="skill"><div>'+art+'</div><div><b>'+esc(s.name)+'</b><small>'+esc(s.can)+'</small></div></div>'}).join('')+'</div></div>'}
$('#lvl').addEventListener('click',function(e){var b=e.target.closest('button');if(b)lvl(+b.dataset.i)});
lvl(3);
var TONE={blue:['#C5D1EB','#1F2F16'],green:['#395B50','#FCF8F1'],butter:['#F6D978','#1F2F16'],teal:['#AFE1DF','#1F2F16'],beige:['#E9DCC3','#1F2F16']};
$('#areas').innerHTML=F.AREAS.map(function(a){var t=TONE[a.tone]||TONE.beige;return '<div class="area" style="background:'+t[0]+';color:'+t[1]+'">'+ic(a.icon,26)+'<b>'+esc(a.name)+'</b><small>'+esc(a.sub||'')+'</small></div>'}).join('');

/* ---------- tokens ---------- */
var R=[['Status','6px',6],['Clinical card','14px',14],['Input','16px',16],['Row','20px',20],['Card','28px',28],['Sheet','40px',40],['Pill','999px',999]];
$('#radii').innerHTML=R.map(function(r){return '<div style="border-radius:'+r[2]+'px">'+r[0]+'<small>'+r[1]+'</small></div>'}).join('');
$('#space').innerHTML=[4,8,12,16,20,24,32,40,48,64].map(function(n){return '<div><span>'+n+' px</span><i style="width:'+n*3+'px"></i></div>'}).join('');
var M=[['Fast','120 ms · ease','var(--dur-fast)','var(--ease)'],['Standard','220 ms · ease out','var(--dur)','var(--ease)'],['Slow, leaving','320 ms · ease in','var(--dur-slow)','var(--ease-exit)'],['Celebrate','420 ms · overshoot','var(--dur-celebrate)','var(--ease-celebrate)']];
$('#motion').innerHTML=M.map(function(m,i){return '<button type="button" class="mrow" style="all:unset;cursor:pointer;display:grid" data-i="'+i+'" aria-label="Play '+m[0]+'"><div class="mrow"><div><b>'+m[0]+'</b><small>'+m[1]+'</small></div><div class="track-m"><div class="dotm" style="transition-duration:'+m[2]+';transition-timing-function:'+m[3]+'"></div></div></div></button>'}).join('');
$('#motion').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var t=b.querySelector('.track-m');t.classList.toggle('go')});


/* ---------- rules (Figma: Usage rules) ---------- */
var RULES=[['Beige, not white','Backgrounds are Beige 100 or Beige 200. Pure white and pure black are not in the palette.'],
 ['One star','Exactly one red star per view, used for the thing that matters most.'],
 ['Fraunces speaks, Figtree works','Headlines in Fraunces, everything else in Figtree. Sentence case.'],
 ['Paper under content','Text sits on a torn beige sheet or a flat panel, never directly on photos or ribbons.'],
 ['Right logo, right size','Wordmark first. Levels mark from 32 px. The f icon for small, square or avatar uses.'],
 ['Calm motion','Soft, short transitions. Elements slide in like paper being laid down. No spin.'],
 ['Plain language','Write like a helpful older friend: short, specific, no medical jargon, no exclamation marks.']];
$('#rules7').innerHTML=RULES.map(function(r,i){return '<article class="rule"><span class="n">0'+(i+1)+'</span><div><h3>'+esc(r[0])+'</h3><p>'+esc(r[1])+'</p></div></article>'}).join('');

/* ---------- contrast cards (Figma: Colour) ---------- */
var CG=[['Body text','#1F2F16','#F7F0E2','Green 900 on Beige 100'],['Headings, UI text','#395B50','#F7F0E2','Green 500 on Beige 100'],['Text on green','#F7F0E2','#395B50','Beige 100 on Green 500'],
 ['Large secondary text','#5A7684','#F7F0E2','Blue 500 on Beige 100'],['Star and accent only','#CE3B3B','#F7F0E2','Red 500 on Beige 100'],['Decor only, never text','#C5D1EB','#F7F0E2','Blue 100 on Beige 100'],['Shapes, never body text','#92AFD7','#F7F0E2','Blue 300 on Beige 100']];
$('#cgrid').innerHTML=CG.map(function(c){var r=ratio(c[1],c[2]),v=r>=7?['AAA','ok']:r>=4.5?['AA','ok']:r>=3?['AA large only','mid']:['Fail','no'];
 return '<div class="cc" style="background:'+c[2]+';color:'+c[1]+'"><div class="aa">Aa Folio</div><b>'+c[0]+'</b><small>'+c[3]+'</small><span class="badge '+v[1]+'">'+r.toFixed(1)+':1 · '+v[0]+'</span></div>'}).join('');

/* ---------- layering ---------- */
$('#layers').innerHTML='<div class="lay-stage" id="lay"><div class="lg l1"></div><div class="lg l2"></div><div class="lg l3"></div><div class="lg l4"><b>Your story,</b> <i>carried forward.</i></div><div class="lg l5"></div><div class="lg l6">'+star(54)+'</div></div>'+
 '<div class="lay-side"><ol><li>Textured background</li><li>Ribbon scrap</li><li>Coloured shape</li><li>Torn sheet carrying the content</li><li>Tape</li><li>Star</li></ol><button class="btn btn-sm" id="pull" type="button" aria-pressed="false">Pull the layers apart</button></div>';
$('#pull').addEventListener('click',function(){var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);this.textContent=on?'Put them back':'Pull the layers apart';$('#lay').classList.toggle('apart',on)});

/* ---------- cut shapes ---------- */
var CUTS=[['circle blue','Circle, blue'],['circle green','Circle, green'],['circle cream','Circle, cream'],['burst','Burst'],['rib blue','Ribbon, blue'],['rib green','Ribbon, green'],['rib slate','Ribbon, slate'],['rib cream','Ribbon, cream'],['ttape short','Tape, short'],['ttape long','Tape, long']];
$('#cuts').innerHTML=CUTS.map(function(c){return '<figure><div class="cut '+c[0]+'"></div><figcaption>'+c[1]+'</figcaption></figure>'}).join('')+'<p class="note" style="grid-column:1/-1;margin:6px 0 0">Tape holds a sheet down at one corner or the top edge. Ribbons are scraps that run behind or across a sheet, never a border.</p>';

/* ---------- the star, two forms ---------- */
$('#stars2').innerHTML='<div class="s2-row"><figure>'+star(96)+'<figcaption>Flat vector, 96</figcaption></figure><figure>'+star(64)+'<figcaption>64</figcaption></figure><figure>'+star(40)+'<figcaption>40</figcaption></figure><figure>'+star(24)+'<figcaption>24</figcaption></figure><figure><img src="img/star.png" width="104" alt="" style="display:block"><figcaption>Felt paper, large decoration</figcaption></figure></div>'+
 '<p class="note" style="margin:16px 0 0">The flat vector star is for the logo, UI and small sizes. The felt paper star is for large decoration, one per layout. Never tint it. One star per view marks the one thing that matters: the next level, the scan, the current step.</p>';

/* ---------- chips, tags and bubbles ---------- */
$('#chipsx').innerHTML='<div class="cx-row"><span class="cx a">Level 4 · Contributor</span><span class="cx b">17 years old. Type 1 diabetes.</span><span class="cx c">Signed off · Level 4</span><span class="cx d">Her family isn\'t with her.</span><span class="cx e">Reception</span><span class="cx f">Care team</span><span class="cx g">Know my diabetes</span></div>'+
 '<div class="bub-row"><div class="bub cream">Each level unlocks a bit more independence.</div><div class="bub blue">Please explain what you are doing.</div><div class="bub cloud">Your story, carried forward.</div></div>'+
 '<p class="note" style="margin:14px 0 0">Chips are labels and tags. Bubbles carry a voice: patient is always Blue 100, the care team is always Beige 200. Sample wording only.</p>';

/* ---------- shadows ---------- */
$('#shadows').innerHTML=[['Paper rest','Sheet lying on the page','0 1px 2px rgba(31,47,22,.14),0 4px 10px rgba(31,47,22,.08)'],['Paper lifted','Card the user can act on','0 10px 24px rgba(31,47,22,.2)'],['Paper hard offset','Sticker or stamped label','5px 5px 0 var(--green-900)']].map(function(s){return '<div class="sh" style="box-shadow:'+s[2]+'"><b>'+s[0]+'</b><span>'+s[1]+'</span></div>'}).join('');

/* ---------- data pieces ---------- */
var RAMP=LV_NAMES();
function LV_NAMES(){return F.LEVELS.map(function(l){return l.n})}
var PHC=[['#C5D1EB','#1F2F16'],['#92AFD7','#1F2F16'],['#5A7684','#FCF8F1'],['#395B50','#FCF8F1'],['#1F2F16','#FCF8F1']];
$('#datap').innerHTML=
 '<div class="card dp-ramp"><p class="lbl">Levels ramp</p><div class="ramp">'+RAMP.map(function(n,i){var c=PHC[Math.floor(i/2)];return '<i style="height:'+(26+i*8)+'%;background:'+c[0]+';color:'+c[1]+'">'+n+'</i>'}).join('')+'</div><span class="chip-lv">Level 4 · Contributor</span></div>'+
 '<div class="dp-col"><div class="card statchip"><div class="big">47%</div><div><p>of youth with diabetes went more than a year without diabetes care during the move to adult care.</p><small>Shulman and colleagues, Diabetic Medicine, 2018. Ontario cohort.</small></div></div>'+
 '<div class="card prof"><div class="pf-top"><span class="av">M</span><div><h3>Maya</h3><small>Type 1 diabetes</small></div></div><hr><div class="pf-cols"><div><p class="lbl">About me</p><p class="note" style="margin:0">I get anxious in new clinics. Please explain what you are doing.</p></div><div><p class="lbl">My care trail</p><div class="trail"><span>Home</span><i>→</i><span>Paediatric hospital</span><i>→</i><span>Adult clinic</span></div></div></div></div></div>';

/* ---------- imagery ---------- */
$('#treat').innerHTML='<figure><div class="tr tA"><div class="tp"></div><div class="print"><img src="img/cast_maya_stand.png" alt=""></div></div><figcaption><b>A · Torn print</b>Photo printed on a torn beige sheet, taped to a green panel. The default for slides and the website.</figcaption></figure>'+
 '<figure><div class="tr tB"><img src="img/cast_maya_stand.png" alt=""></div><figcaption><b>B · Green duotone</b>Full-bleed photo with a green multiply layer. For headers and hero banners, with text kept off the image.</figcaption></figure>'+
 '<figure><div class="tr tC"><div class="circ"><img src="img/cast_maya_stand.png" alt=""></div><span class="st">'+star(34)+'</span></div><figcaption><b>C · Cut-out circle</b>A tight crop inside a paper circle with one star. For avatars, feature cards and social.</figcaption></figure>';
$('#treat').insertAdjacentHTML('afterend','<p class="note" style="margin-top:10px">Stand-in artwork shown. The hero image in the brand package is the pair of hands with hospital wristbands.</p>');
$('#show').innerHTML=[['Hands and handoffs','Reach, pass, hold. Hands with hospital wristbands are the hero image.'],['Objects and paper','Binders, ID cards, folders, tape. Photographed flat or drawn as paper icons.'],['Quiet colour','Desaturated, warm, low contrast. Sits inside the palette, never fights it.'],['Honest people','No stock smiles. Where people appear, they are real participants with consent, not models.']].map(function(r,i){return '<li><span class="dot">'+(i+1)+'</span><div><b>'+esc(r[0])+'.</b> '+esc(r[1])+'</div></li>'}).join('');
$('#avoid').innerHTML=['Generic stock photos of hospitals, stethoscopes or smiling doctors.','Photos of sick children or visible medical procedures. Chronic illness is the context, not the picture.','Full-colour, high-saturation or glossy images, and anything with a drop shadow on the photo itself.','Real team or patient photos in brand assets without written consent.','AI-generated people. If AI imagery is used at all, it is disclosed under the course AI-use rules.'].map(function(t){return '<li><span class="dot no">×</span><div>'+esc(t)+'</div></li>'}).join('');

/* ---------- decisions ---------- */
var FL=[['Body font','Prompt','Figtree','Version 4 of the design system replaced Prompt. Figtree reads better at small sizes and in dark mode. Fraunces is unchanged.'],
 ['Surfaces','Paper textures, torn edges, Paper shadows','Flat colour in the portal and app','Readability first. Tables and clinical text stay flat. Paper lives in brand pieces, the card and this page.'],
 ['Motion','Calm, no bounce','Calm, with one overshoot for a level-up','The celebration is the only place it appears. Reduce motion drops every transition to near zero.'],
 ['UI icons','12 icons, 2.5 px stroke','About 50 stand-in icons at 2 px','Stand-ins until the paper-cut icon set arrives. Both keep round caps and a 24 px grid.'],
 ['Red','The star, one call to action','The star, alerts and the sign-off stamp','Alerts and the stamp need to be unmissable. Red is never a background and never on a UI icon.'],
 ['Levels','A 7-step ramp in the chart','10 levels, 5 phases, 40 skills','The prototype settled on ten. The count is still open for review with a clinician.'],
 ['Plant','Not specified','Private to the teen','The plant never appears in the portal or adult view and is never tied to glucose or A1C.'],
 ['Added colours','Core palette and two derived beiges','Plus lime, butter, plant tile, focus, status tints and dark mode','The app needed an action colour, status pairs and a night palette. All are checked for contrast.']];
$('#flagl').innerHTML=FL.map(function(f){return '<article class="fl"><h3>'+esc(f[0])+'</h3><div class="cmp"><div><small>Brand package</small><p>'+esc(f[1])+'</p></div><div class="to">→</div><div><small>Prototype</small><p>'+esc(f[2])+'</p></div></div><p class="why">'+esc(f[3])+'</p></article>'}).join('');
$('#limits').innerHTML=['Wordmark: the original design used Fraunces with its Soft and Wonk axes. Figma cannot set those axes, so the file uses Fraunces SemiBold. The final wordmark should be exported from the design source as SVG.','f icon: below 48 px the star touches the hook of the f. A simplified small-size version, with a larger star and no gap, is still to be drawn.','Levels mark: the palest sheet is Blue 300 on Beige 200, which is low contrast. Fine as a logo, not for anything that must be read.','Beige 100 and Beige 300 are derived neutrals. They need team confirmation before they count as official.','Name check: Folio is a common word and sounds like Folia Health. Trademark, domain and app-store searches are still to do.'].map(function(t){return '<li>'+esc(t)+'</li>'}).join('');

/* ---------- scroll: progress bar and scrollspy ---------- */
var links=[].slice.call(document.querySelectorAll('#navlinks a'));
var secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))});
function onScroll(){var h=document.documentElement,p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);$('#bar').style.width=(p*100)+'%';
  var y=window.scrollY+120,on=-1;secs.forEach(function(s,i){if(s.offsetTop<=y)on=i});links.forEach(function(a,i){a.classList.toggle('on',i===on)});
  if(on>-1&&window.innerWidth>820){var nl=$('#navlinks'),a=links[on];nl.scrollLeft=a.offsetLeft-(nl.clientWidth-a.offsetWidth)/2}}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
})();
