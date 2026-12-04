(function(){
var D=window.DATA,M=D.main,A=D.alts,BUDGET=5000;
var $=function(s,r){return (r||document).querySelector(s)};
var AD='٠١٢٣٤٥٦٧٨٩';
function ad(s){return String(s).replace(/\d/g,function(d){return AD[d]})}
function n(x,d){return ad(Number(x).toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})).replace(/,/g,'٬').replace(/\./g,'٫')}
function e(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function unitAr(u){return ad(u.replace(/\|/,'·').replace(/EGP\s*([\d.]+)\/(\d+)g/,function(_,p,g){return p+' ج لكل '+g+' جم'}).replace(/(\d)\s*g\b/g,'$1 جم').replace(/(\d+)\s*(pcs?|pieces?)/i,'$1 قطعة'))}
var CATS=['بروتين جاهز','وجبات سريعة','فطار','تسالي وحلويات','مشروبات'];
var COL={'بروتين جاهز':'#1f5f4f','وجبات سريعة':'#c27c2c','فطار':'#6a8f3c','تسالي وحلويات':'#a8481f','مشروبات':'#3b6c96'};
var qty={};M.forEach(function(m){qty[m.no]=m.qty});
function tot(){return M.reduce(function(s,m){return s+m.price*qty[m.no]},0)}
function kcalTot(){return M.reduce(function(s,m){
  var per=m.kcal; // kcal per 100 g or per item as recorded
  return s+(m.grams?m.kcal*m.grams/100:m.kcal)*qty[m.no]},0)}
function stats(){
  var t=tot(),left=BUDGET-t,k=kcalTot();
  $('#stats').innerHTML=
   '<div class="stat"><b>'+n(t,2)+' ج</b><span>إجمالي السلة من ٥٬٠٠٠ ج</span></div>'+
   '<div class="stat '+(left>=0?'ok':'bad')+'"><b>'+n(left,2)+' ج</b><span>'+(left>=0?'متبقي للتوصيل وتغيّر الأسعار':'زيادة عن الميزانية')+'</span></div>'+
   '<div class="stat"><b>'+n(t/30,2)+' ج</b><span>متوسط التكلفة في اليوم</span></div>'+
   '<div class="stat"><b>'+n(M.reduce(function(s,m){return s+qty[m.no]},0))+' قطعة</b><span>في '+n(M.length)+' صنف</span></div>';
  var by={};CATS.forEach(function(c){by[c]=0});M.forEach(function(m){by[m.cat]+=m.price*qty[m.no]});
  $('#band').innerHTML=CATS.map(function(c){return '<i style="width:'+(by[c]/BUDGET*100)+'%;background:'+COL[c]+'" title="'+c+'"></i>'}).join('');
  var lg=$('#legend');if(!lg){lg=document.createElement('div');lg.id='legend';lg.className='legend';$('#band').after(lg)}
  lg.innerHTML=CATS.map(function(c){return '<span style="--c:'+COL[c]+'">'+c+': '+n(by[c],2)+' ج</span>'}).join('');
}
/* ---------- basket ---------- */
var F={q:'',cat:'الكل',sort:'no'};
function basket(){
  var h='<h2>سلة الشهر</h2><p class="sub">غيّر الكمية بالأزرار والإجمالي يتحدث لوحده. الأسعار بالجنيه المصري وبدون رسوم التوصيل.</p>';
  h+='<div class="bar"><input type="search" id="q" placeholder="ابحث باسم الصنف" aria-label="بحث"><div class="chips" id="cc"></div><div class="chips"><span class="lbl">الترتيب</span><select id="so" aria-label="الترتيب"><option value="no">رقم الصنف</option><option value="pa">السعر: الأقل</option><option value="pd">السعر: الأعلى</option><option value="r">التقييم</option><option value="t">إجمالي الصنف</option></select></div></div>';
  h+='<div class="list"><div class="head"><span></span><span></span><span>الصنف</span><span>سعر القطعة</span><span>الكمية</span><span>الإجمالي</span><span></span></div><div id="rows"></div><div class="tot"><span>إجمالي السلة</span><span id="tt"></span></div></div>';
  h+='<h3 class="grp">حسب القسم</h3><div class="list" id="cats"></div>';
  $('#basket').innerHTML=h;
  $('#cc').innerHTML=['الكل'].concat(CATS).map(function(c){return '<button class="chip'+(c===F.cat?' on':'')+'" data-c="'+c+'">'+c+'</button>'}).join('');
  $('#q').oninput=function(){F.q=this.value.trim().toLowerCase();rows()};
  $('#so').onchange=function(){F.sort=this.value;rows()};
  $('#cc').onclick=function(ev){var b=ev.target.closest('.chip');if(!b)return;F.cat=b.dataset.c;[].forEach.call($('#cc').children,function(x){x.classList.toggle('on',x===b)});rows()};
  $('#rows').onclick=function(ev){var b=ev.target.closest('[data-d]');if(!b)return;var no=+b.dataset.n;qty[no]=Math.max(0,qty[no]+(+b.dataset.d));rows();stats();cats();plan.recon()};
  rows();cats();
}
function rowH(m,i){
 var lbl=m.no>100?m.no-70:m.no,q=qty[m.no]||0;
 return '<div class="row"><span class="no">'+n(lbl)+'</span><img loading="lazy" src="'+m.img+'" alt="'+e(m.name)+'" width="72" height="72">'+
 '<div class="info"><div class="ar">'+e(m.ar||m.name)+'</div>'+(m.ar?'<div class="en">'+e(m.name)+'</div>':'')+
 (m.note?'<div class="use">'+e(m.note)+'</div>':'')+
 '<div class="meta"><span>'+e(m.cat)+'</span><span>★ '+n(m.rating,1)+' ('+n(m.count)+' تقييم)</span><span>'+unitAr(m.unit)+'</span>'+(m.kcal&&m.grams?'<span>≈ '+n(Math.round(m.kcal*m.grams/100))+' سعر للقطعة</span>':'')+'</div></div>'+
 '<div class="money"><span class="price">'+n(m.price,2)+' ج <small style="font-weight:400;color:var(--mut)">لكل قطعة</small></span>'+
 '<span class="qty"><button data-n="'+m.no+'" data-d="-1" aria-label="تقليل">−</button><b>'+n(q)+'</b><button data-n="'+m.no+'" data-d="1" aria-label="زيادة">+</button></span>'+
 '<span class="sub-t">'+n(m.price*q,2)+' ج</span><a class="go" href="'+m.url+'" target="_blank" rel="noopener">افتح في نون ↗</a></div></div>';
}
function rows(){
 var L=M.filter(function(m){return (F.cat==='الكل'||m.cat===F.cat)&&(!F.q||(m.name+' '+m.ar+' '+m.cat).toLowerCase().indexOf(F.q)>-1)});
 var s={no:function(a,b){return a.no-b.no},pa:function(a,b){return a.price-b.price},pd:function(a,b){return b.price-a.price},r:function(a,b){return b.rating-a.rating},t:function(a,b){return b.price*qty[b.no]-a.price*qty[a.no]}}[F.sort];
 L.sort(s);
 $('#rows').innerHTML=L.length?L.map(rowH).join(''):'<div class="empty">مفيش أصناف مطابقة</div>';
 $('#tt').textContent=n(tot(),2)+' ج';
}
function cats(){
 var by={},c={};CATS.forEach(function(k){by[k]=0;c[k]=0});M.forEach(function(m){by[m.cat]+=m.price*qty[m.no];c[m.cat]+=qty[m.no]});
 var t=tot();
 $('#cats').innerHTML=CATS.map(function(k){return '<div class="row" style="grid-template-columns:1fr auto;align-items:center"><div><b>'+k+'</b><div class="use">'+n(c[k])+' قطعة · '+n(t?by[k]/t*100:0,1)+'٪ من السلة</div></div><b class="price">'+n(by[k],2)+' ج</b></div>'}).join('')+
 '<div class="tot"><span>المجموع</span><span>'+n(t,2)+' ج</span></div>';
}
/* ---------- plan ---------- */
var P=D.plan,SL=['فطار','غدا','عشا','بين الوجبات'];
var PF={slot:'الكل',kind:'الكل',noboil:false,week:0,q:''};
var plan={};
function dayK(d){return d.reduce(function(s,m){return s+m.kcal},0)}
function planAll(){var s=0;P.forEach(function(d){s+=dayK(d)});return s}
function planView(){
 var avg=Math.round(planAll()/30);
 var h='<h2>خطة الأكل اليومية</h2><p class="sub">٣٠ يوم موزعين على فطار وغدا وعشا وبين الوجبات، من كميات السلة بالظبط. كل وجبة ليها بدائل. كل الأرقام تقديرية.</p>';
 h+='<div class="sum"><div class="stat"><b>'+n(avg)+'</b><span>متوسط السعرات في اليوم (تقدير)</span></div><div class="stat"><b>'+n(Math.min.apply(0,P.map(dayK)))+' – '+n(Math.max.apply(0,P.map(dayK)))+'</b><span>أقل وأعلى يوم</span></div><div class="stat"><b>٤٢ من ٦٠</b><span>وجبات غدا وعشا حقيقية</span></div><div class="stat"><b>١٨ عشا</b><span>خفيف: شيبس وبريتزل وبار</span></div></div>';
 h+='<div class="note w"><h3>إيه اللي السلة بتغطيه وإيه اللي لأ</h3><p>السلة فيها ٤٢ وجبة غدا وعشا حقيقية (فول ومكرونة ونودلز). الـ ١٨ عشا الباقيين خفاف من التسالي. مفيش عيش في السلة (نون مفيهاش عيش طازج)، فالفول بيتاكل بالطحينة في طبق. كل الخطة من أصناف السلة ومفيش صنف من برّه.</p></div>';
 h+='<div class="bar"><input type="search" id="pq" placeholder="ابحث عن صنف في الخطة، مثلا: شوفان" aria-label="بحث"><div class="chips" id="ps"></div><div class="chips" id="pk"></div><div class="chips" id="pw"></div></div>';
 h+='<div id="days" class="days"></div>';
 h+='<h3 class="grp">مطابقة الخطة مع السلة</h3><p class="sub">كل صنف: الكمية اللي في السلة، المستخدم في الخطة، والباقي.</p><div class="rwrap"><table class="recon" id="rc"></table></div>';
 $('#plan').innerHTML=h;
 var kinds=['الكل'];P.forEach(function(d){d.forEach(function(m){if(kinds.indexOf(m.kind)<0)kinds.push(m.kind)})});
 function chips(id,arr,key,fn){$(id).innerHTML=arr.map(function(a){return '<button class="chip'+(String(PF[key])===String(a[0])?' on':'')+'" data-v="'+a[0]+'">'+a[1]+'</button>'}).join('');}
 function paint(){
  chips('#ps',[['الكل','الكل']].concat(SL.map(function(s){return [s,s]})),'slot');
  chips('#pk',kinds.map(function(k){return [k,k]}),'kind');
  $('#pk').insertAdjacentHTML('afterbegin','<span class="lbl">النوع</span>');
  $('#ps').insertAdjacentHTML('afterbegin','<span class="lbl">الوجبة</span>');
  $('#pw').innerHTML='<span class="lbl">الأسبوع</span>'+[[0,'كل الشهر'],[1,'١'],[2,'٢'],[3,'٣'],[4,'٤'],[5,'٥']].map(function(a){return '<button class="chip'+(PF.week===a[0]?' on':'')+'" data-v="'+a[0]+'">'+a[1]+'</button>'}).join('')+'<button class="chip'+(PF.noboil?' on':'')+'" data-nb="1">من غير غلي</button>';
  days();
 }
 $('#ps').onclick=function(ev){var b=ev.target.closest('[data-v]');if(!b)return;PF.slot=b.dataset.v;paint()};
 $('#pk').onclick=function(ev){var b=ev.target.closest('[data-v]');if(!b)return;PF.kind=b.dataset.v;paint()};
 $('#pw').onclick=function(ev){var b=ev.target.closest('.chip');if(!b)return;if(b.dataset.nb)PF.noboil=!PF.noboil;else PF.week=+b.dataset.v;paint()};
 $('#pq').oninput=function(){PF.q=this.value.trim();days()};
 paint();plan.recon();
}
function days(){
 var out=[];
 P.forEach(function(ds,i){
  if(PF.week&&Math.floor(i/7)+1!==PF.week&&!(PF.week===5&&i>=28))return;
  if(PF.week&&PF.week<5&&Math.floor(i/7)+1!==PF.week)return;
  var L=ds.filter(function(m){
   if(PF.slot!=='الكل'&&m.slot!==PF.slot)return false;
   if(PF.kind!=='الكل'&&m.kind!==PF.kind)return false;
   if(PF.noboil&&m.boil)return false;
   if(PF.q){var t=m.title+' '+m.items.map(function(x){return x.label+' '+(M[x.no-1].ar)}).join(' ');if(t.indexOf(PF.q)<0)return false}
   return true});
  if(!L.length)return;
  out.push('<div class="day"><h3>اليوم '+n(i+1)+'<small>≈ '+n(dayK(ds))+' سعر في اليوم</small></h3>'+L.map(function(m){
   return '<div class="meal"><span class="slot">'+m.slot+'</span><h4>'+e(m.title)+'</h4><ul class="ing">'+m.items.map(function(x){return '<li>'+e(x.label)+' <span style="opacity:.6">(صنف '+n(x.no)+')</span></li>'}).join('')+'</ul><div class="mm"><span><b>'+n(m.kcal)+'</b> سعر</span><span>'+m.tag+'</span></div><details><summary>بدائل</summary><ul>'+m.alt.map(function(a){return '<li>'+e(a)+'</li>'}).join('')+'</ul></details></div>'}).join('')+'</div>');
 });
 $('#days').innerHTML=out.length?out.join(''):'<div class="empty">مفيش وجبات مطابقة</div>';
}
plan.recon=function(){
 var t=$('#rc');if(!t)return;
 var h='<tr><th>الصنف</th><th>في السلة</th><th>في الخطة</th><th>الباقي</th></tr>';
 D.rec.forEach(function(r){var st=r.stock,u=r.unit,cart=qty[r.no],m=M[r.no-1];
  var base=D.stock[r.no][0]/m.qty,stock=base*cart,left=stock-r.used;
  h+='<tr><td>'+n(r.no)+' · '+e(m.ar)+'</td><td>'+n(stock)+' '+u+'</td><td>'+n(r.used)+' '+u+'</td><td class="'+(left<0?'over':'')+'">'+n(Math.round(left*10)/10,left%1?1:0)+' '+u+(left<0?' (ناقص)':'')+'</td></tr>'});
 t.innerHTML=h;
};
/* ---------- alts ---------- */
function altsView(){
 var groups=[];A.forEach(function(a){if(groups.indexOf(a.group)<0)groups.push(a.group)});
 var h='<h2>جداول البدائل</h2><p class="sub">'+n(A.length)+' بديل بتقييم ٤٫٣ أو أكتر وأكتر من ١٥ تقييم، مقسمين على '+n(groups.length)+' مجموعات.</p><div class="bar"><input type="search" id="aq" placeholder="ابحث في البدائل" aria-label="بحث"><div class="chips" id="ag"></div></div><div id="al"></div>';
 $('#alts').innerHTML=h;
 var AF={g:'الكل',q:''};
 function paint(){
  $('#ag').innerHTML=['الكل'].concat(groups).map(function(g){return '<button class="chip'+(AF.g===g?' on':'')+'" data-g="'+g+'">'+g+'</button>'}).join('');
  $('#al').innerHTML=groups.filter(function(g){return AF.g==='الكل'||AF.g===g}).map(function(g){
   var L=A.filter(function(a){return a.group===g&&(!AF.q||a.name.toLowerCase().indexOf(AF.q)>-1)});if(!L.length)return'';
   return '<h3 class="grp">'+g+'</h3><div class="cards">'+L.map(function(a){return '<div class="card"><img loading="lazy" src="'+a.img+'" alt="'+e(a.name)+'" width="72" height="72"><div><div class="en" style="color:var(--ink);font-size:14px">'+e(a.name)+'</div><div class="meta"><span>صنف '+n(a.no-70)+'</span><span>★ '+n(a.rating,1)+' ('+n(a.count)+')</span><span>'+unitAr(a.unit)+'</span></div><div class="price" style="margin-top:4px">'+n(a.price,2)+' ج</div><a class="go" href="'+a.url+'" target="_blank" rel="noopener">افتح في نون ↗</a></div></div>'}).join('')+'</div>'}).join('');
 }
 $('#ag').onclick=function(ev){var b=ev.target.closest('.chip');if(!b)return;AF.g=b.dataset.g;paint()};
 $('#aq').oninput=function(){AF.q=this.value.trim().toLowerCase();paint()};
 paint();
}
function notes(){
 var N=[['نون مفيهاش عيش ولا جبنة ولا زبادي ولا فاكهة طازجة','السلة كلها أصناف معبأة. لو عايز عيش أو فاكهة هتشتريهم بره السلة.',1],
 ['رسوم التوصيل مش محسوبة','المتبقي من الميزانية بيغطي التوصيل وأي تغيّر في الأسعار.',1],
 ['الحلال اتراجع من أسماء المنتجات بس','مقريناش قوايم المكونات، فراجع العبوة قبل الأكل لو عندك أي شك (لحم خنزير، كحول، جيلاتين).',1],
 ['السعرات تقديرية','محسوبة من القيم المعتادة لكل ١٠٠ جم، مش من العبوة. استخدمها كتقريب.',0],
 ['الأسعار والتقييمات من نون مصر يوم ٤ ديسمبر ٢٠٢٦','ممكن تتغير في أي وقت، والصفحة مش بتتحدث لوحدها.',0],
 ['أمازون مصر مستخدمتش','المقارنة على متاجر مصرية تانية والاعتماد على نون.',0]];
 $('#notes').innerHTML='<h2>ملاحظات</h2><p class="sub">حاجات لازم تعرفها قبل ما تعتمد على التقرير.</p>'+N.map(function(x){return '<div class="note'+(x[2]?' w':'')+'"><h3>'+x[0]+'</h3><p>'+x[1]+'</p></div>'}).join('');
}
/* ---------- tabs ---------- */
function show(t){[].forEach.call(document.querySelectorAll('.pane'),function(p){p.hidden=p.id!==t});[].forEach.call(document.querySelectorAll('#tabs button'),function(b){b.classList.toggle('on',b.dataset.tab===t)});if(location.hash!=='#'+t)history.replaceState(null,'','#'+t);if(show.u)window.scrollTo(0,document.querySelector('.tabs').offsetTop);show.u=1}
$('#tabs').onclick=function(ev){var b=ev.target.closest('button');if(b)show(b.dataset.tab)};
stats();basket();planView();altsView();notes();
var h=location.hash.slice(1);if(['basket','plan','alts','notes'].indexOf(h)>-1)show(h);
})();
