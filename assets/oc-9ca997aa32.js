
(function(){
 var L=JSON.parse(document.getElementById('L').textContent), KEY='oc_fav_'+L.country;
 var st={tab:'',min:0,shop:'',cats:[],q:''}, favs={};
 try{favs=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){favs={};}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(favs));}catch(e){}}
 var cards=[].slice.call(document.querySelectorAll('.deal')), grid=document.getElementById('grid');
 function bind(c){var b=c.querySelector('.fav'); if(!b)return; var k=c.dataset.key;
  function paint(){var on=!!favs[k]; b.setAttribute('aria-pressed',on); b.setAttribute('aria-label',on?L.fav_del:L.fav_add);}
  paint(); b.addEventListener('click',function(){ if(favs[k])delete favs[k]; else favs[k]=1; save(); paint(); if(st.tab==='favs')apply(); });}
 cards.forEach(bind);
 // sito leggero (23/11/2026): le altre offerte arrivano a blocchi; ricerca e filtri usano l'indice di tutte
 var LZ=document.getElementById('lazy'), PID=LZ?LZ.dataset.pid:'', NCH=LZ?+LZ.dataset.ch:0, REST=LZ?+LZ.dataset.n:0;
 var loaded={}, idx=null, busy=false, nloaded=0;
 function getIdx(){return idx?Promise.resolve(idx):fetch('/parti/'+PID+'.json').then(function(r){return r.json();}).then(function(j){idx=j;return j;});}
 function load(i){if(loaded[i])return Promise.resolve();loaded[i]=1;
  return fetch('/parti/'+PID+'-'+i+'.html').then(function(r){return r.text();}).then(function(h){
   var tp=document.createElement('template');tp.innerHTML=h;var nn=[].slice.call(tp.content.querySelectorAll('.deal'));
   nn.forEach(function(c){c.classList.add('hidden');grid.appendChild(c);bind(c);cards.push(c);});nloaded+=nn.length;
   if(window.ocCharts)ocCharts(grid);});}
 function filtering(){return !!(st.q.trim()||st.shop||st.cats.length||st.min||st.tab);}
 function match(e,q){var ok=(e[3]>=st.min)&&(!st.shop||e[6]===st.shop)&&(!st.cats.length||st.cats.indexOf(e[2])>=0)&&(!q||e[1].indexOf(q)>=0);
  if(st.tab==='errors')ok=ok&&e[4]===1; if(st.tab==='favs')ok=ok&&!!favs[e[0]]; return ok;}
 function ensure(){if(!NCH||!filtering())return;var q=st.q.trim().toLowerCase(),my=JSON.stringify(st);
  getIdx().then(function(j){if(JSON.stringify(st)!==my)return;var need={};j.forEach(function(e){if(!loaded[e[7]]&&match(e,q))need[e[7]]=1;});
   var l=Object.keys(need);if(!l.length)return;Promise.all(l.map(function(i){return load(+i);})).then(function(){apply(true);});}).catch(function(){});}
 function more(){if(busy||filtering())return;for(var i=0;i<NCH;i++){if(!loaded[i]){busy=true;load(i).then(function(){busy=false;apply(true);}).catch(function(){busy=false;});return;}}}
 if(LZ&&'IntersectionObserver' in window)new IntersectionObserver(function(en){if(en[0].isIntersecting)more();},{rootMargin:'1500px'}).observe(LZ);
 function apply(noLoad){
  if(!grid)return;   // pagina Errori di prezzo: ordine fisso, niente filtri
  var q=st.q.trim().toLowerCase(), n=0, list=cards.slice();
  if(st.tab==='errors'||st.min) list.sort(function(a,b){return b.dataset.pct-a.dataset.pct;});
  else list.sort(function(a,b){return b.dataset.ts-a.dataset.ts;});
  list.forEach(function(c){ grid.appendChild(c);
   var ok=(+c.dataset.pct>=st.min)&&(!st.shop||c.dataset.shop===st.shop)&&(!st.cats.length||st.cats.indexOf(c.dataset.cat)>=0)&&(!q||c.dataset.q.indexOf(q)>=0);
   if(st.tab==='errors') ok=ok&&c.dataset.err==='1';
   if(st.tab==='favs') ok=ok&&!!favs[c.dataset.key];
   c.classList.toggle('hidden',!ok); if(ok)n++; });
  if(!filtering())n+=Math.max(0,REST-nloaded);
  document.getElementById('count').textContent=n+' '+(n===1?L.one:L.many);
  if(!noLoad)ensure();
  var e=document.getElementById('empty'); e.classList.toggle('hidden',n>0);
  document.getElementById('emptytxt').textContent=(st.tab==='favs'&&!q)?L.nofav:L.none;
  if(window.ocOvq) ocOvq(st.q,n,st.ovq);
 }
 function group(sel,key,toggle){ [].forEach.call(document.querySelectorAll(sel),function(b){ b.addEventListener('click',function(){
   var v=b.dataset.v; if(key==='min')v=+v; st[key]=(toggle&&st[key]===v)?(key==='min'?0:''):v;
   if(key==='tab'&&st.tab==='favs'&&!Object.keys(favs).length){}
   [].forEach.call(document.querySelectorAll(sel),function(x){var xv=key==='min'?+x.dataset.v:x.dataset.v; x.setAttribute('aria-pressed',xv===st[key]);});
   apply(); var g=document.getElementById('grid'); var f=document.querySelector('.stick')||document.querySelector('.filters');
   if(g&&g.getBoundingClientRect().top<(f?f.offsetHeight:0)) window.scrollTo({top:g.getBoundingClientRect().top+window.scrollY-(f?f.offsetHeight:0)-12}); }); }); }
 group('[data-k=min]','min',true); group('[data-k=tab]','tab',true);
 window.ocCats=function(l){st.cats=l;apply();};
 var q=document.getElementById('q'); if(q)q.addEventListener('input',function(){st.q=q.value;st.ovq=false;apply();});
 try{var up=new URLSearchParams(location.search),qp=up.get('q'); if(q&&qp){q.value=qp; st.q=qp; st.ovq=up.get('ovunque')==='1';}}catch(e){}
 var s=document.getElementById('shop'); if(s)s.addEventListener('change',function(){st.shop=s.value;apply();});
 var r=document.getElementById('reset'); if(r)r.addEventListener('click',function(){st={tab:'',min:0,shop:'',cats:[],q:''}; if(q)q.value=''; if(s)s.value=''; [].forEach.call(document.querySelectorAll('.catform input'),function(x){x.checked=false;});
  [].forEach.call(document.querySelectorAll('[aria-pressed]'),function(x){ if(!x.classList.contains('fav')) x.setAttribute('aria-pressed','false');}); apply();});
 var top=document.getElementById('totop'); window.addEventListener('scroll',function(){top.classList.toggle('on',window.scrollY>700);},{passive:true});
 top.addEventListener('click',function(){window.scrollTo({top:0});});
 if(cards.length)apply();
})();

(function(){
 var f=document.querySelector('.catform'); if(!f)return;
 var d=f.closest('details'); if(d&&window.innerWidth>860)d.open=true;
 var fb=document.querySelector('.stick')||document.querySelector('.filters');
 function fh(){document.documentElement.style.setProperty('--fh',(fb?fb.offsetHeight:0)+'px');}
 fh(); window.addEventListener('resize',fh);
 function shut(){if(d&&window.innerWidth<=860)d.open=false;}
 var boxes=[].slice.call(f.querySelectorAll('input[name=c]')), home=f.dataset.home, isCat=f.dataset.page==='cat';
 function sel(){return boxes.filter(function(b){return b.checked;});}
 boxes.forEach(function(b){b.addEventListener('change',function(){ if(!b.checked)return;
  boxes.forEach(function(x){ if(x!==b&&(b.dataset.solo||x.dataset.solo))x.checked=false; }); });});
 var m=location.hash.match(/cat=([a-z0-9_,-]+)/);
 if(isCat){var cur=boxes.filter(function(b){return b.checked;}).map(function(b){return b.value;});
  var sf=document.querySelector('form.search'); if(sf&&cur.length)sf.addEventListener('submit',function(e){e.preventDefault();
   var qi=sf.querySelector('input[name=q]'); location.href=home+'?q='+encodeURIComponent(qi?qi.value:'')+'#cat='+cur.join(',');});}
 if(m&&!isCat){var l=m[1].split(','); boxes.forEach(function(b){b.checked=l.indexOf(b.value)>=0;}); if(window.ocCats)window.ocCats(l);}
 f.addEventListener('submit',function(e){e.preventDefault(); var s=sel();
  if(s.length===1&&s[0].dataset.url&&!window.ocCats){location.href=s[0].dataset.url;return;}
  var l=s.map(function(b){return b.value;});
  if(isCat){location.href=home+(l.length?'#cat='+l.join(','):'');return;}
  if(window.ocCats)window.ocCats(l); shut();
  history.replaceState(null,'',l.length?'#cat='+l.join(','):location.pathname);
  var g=document.getElementById('grid'); if(g)var sk=document.querySelector('.stick'); window.scrollTo({top:g.getBoundingClientRect().top+window.scrollY-(sk?sk.offsetHeight:90)-10});});
 var c=f.querySelector('.clr'); if(c)c.addEventListener('click',function(){boxes.forEach(function(b){b.checked=false;});
  if(isCat){location.href=home;return;} if(window.ocCats)window.ocCats([]); shut(); history.replaceState(null,'',location.pathname);});
})();

function ocCharts(R){(R||document).querySelectorAll('.pchart').forEach(function(f){
 var svg=f.querySelector('svg'),hit=f.querySelector('.chit'),tip=f.querySelector('.ctip');
 var pts=JSON.parse(svg.dataset.pts),hx=f.querySelector('.chx'),hd=f.querySelector('.chd');
 var poly=svg.querySelector('.cl').getAttribute('points').split(' ').map(function(p){return p.split(',').map(Number)});
 function show(ev){var r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;
  var e=ev.touches?ev.touches[0]:ev,sx=(e.clientX-r.left)*vb.width/r.width;
  var i=0;for(var k=0;k<poly.length;k++){if(poly[k][0]<=sx+0.5)i=k}
  var p=poly[i];hx.setAttribute('x1',sx);hx.setAttribute('x2',sx);hd.setAttribute('cx',sx);hd.setAttribute('cy',p[1]);
  hx.setAttribute('visibility','visible');hd.setAttribute('visibility','visible');
  tip.hidden=false;tip.textContent=pts[i][2];
  var lx=sx*r.width/vb.width;tip.style.left=Math.min(Math.max(lx,40),r.width-40)+'px'}
 function hide(){tip.hidden=true;hx.setAttribute('visibility','hidden');hd.setAttribute('visibility','hidden')}
 hit.addEventListener('mousemove',show);hit.addEventListener('touchstart',show,{passive:true});
 hit.addEventListener('touchmove',show,{passive:true});hit.addEventListener('mouseleave',hide);
});}
ocCharts();
(function(){var best=null;[].forEach.call(document.querySelectorAll('.deal'),function(c){if(!best||+c.dataset.pct>+best.dataset.pct)best=c;});
 var t=document.getElementById('topdeal'); if(!t)return; if(!best){t.style.display='none';return;}
 var a=best.querySelector('h3 a')||best.querySelector('a.go'), im=best.querySelector('.ph img'), pr=best.querySelector('.pr b'), o=best.querySelector('.pr s');
 t.href=a?a.href:'#'; if(a&&a.target)t.target=a.target;
 if(im)t.querySelector('img').src=im.src;
 t.querySelector('.tdn').textContent=(best.querySelector('h3')||{}).textContent||'';
 t.querySelector('.tdpct').textContent='-'+best.dataset.pct+'%';
 t.querySelector('.tdpr').textContent=pr?pr.textContent:''; t.querySelector('.tdold').textContent=o?o.textContent:'';})();
