(function(){
  var nav=document.getElementById('nav'),last=0;
  var nt=document.getElementById('navt');if(nt)nt.onclick=function(){document.body.classList.toggle('menu')};
  addEventListener('scroll',function(){var y=scrollY;nav.classList.toggle('stuck',y>40);
    if(document.body.classList.contains('menu')){last=y;return}
    if(y>last+6&&y>400)nav.classList.add('away');else if(y<last-6||y<400)nav.classList.remove('away');last=y},{passive:true});
  var m=document.getElementById('marq'),h='',L=[1,2,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23];
  L.concat(L).forEach(function(n){h+='<img src="assets/clients/client-'+(n<10?'0'+n:n)+'.png" alt="" width="156" height="52">'});
  if(m)m.innerHTML=h;
  document.querySelectorAll('[data-stagger]').forEach(function(g){[].forEach.call(g.children,function(c,i){c.style.setProperty('--i',i)})});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
  /* ---------- MITOSIS CELLS + EDITOR ---------- */
  /* sec = which section on the page (0 = hero). x, y = centre in % of that section. w = width in % of the section's width. r = rotation. */
  var DEFAULT=document.body.classList.contains('home')?[{sec:0,x:98.8,y:36.7,w:47,r:124,t:'divide'},{sec:0,x:-2.6,y:35.2,w:26,r:61,t:'single'}]:[];
  var KEY='ltb-cells-v3',LAYOUT;
  LAYOUT=DEFAULT;
  var secs=[].slice.call(document.querySelectorAll('section')),uid=0,sel=-1,B=document.body;
  var STOPS='<stop offset="0" stop-color="#94CAB4"/><stop offset=".18" stop-color="#7FB6CC"/><stop offset=".38" stop-color="#7C82A1"/><stop offset=".52" stop-color="#8C6C8F"/><stop offset=".7" stop-color="#D84B40"/><stop offset=".86" stop-color="#E66E52"/><stop offset="1" stop-color="#EC986F"/>';
  var HL='#FF6A45',BC=document.body.classList;
  function ramp(c){return c.map(function(x,k){return '<stop offset="'+(k/(c.length-1)).toFixed(2)+'" stop-color="'+x+'"/>'}).join('')}
  if(BC.contains('p-intel')){STOPS=ramp(['#93C9B4','#85BCC4','#7EB5CB','#7C92AE']);HL='#D7F0E8'}
  else if(BC.contains('p-story')){STOPS=ramp(['#7C82A1','#837798','#8B6C8F','#C9514F']);HL='#E07A8A'}
  else if(BC.contains('p-studio')){STOPS=ramp(['#C55252','#DA5143','#E66E52','#EB966E']);HL='#FFB08A'}
  var SHAPES={
    divide:{vb:'0 0 1000 620',x1:150,x2:850,c:'<circle class="a" cx="340" cy="310" r="196"/><circle class="b" cx="660" cy="310" r="196"/>'},
    single:{vb:'0 0 620 620',x1:90,x2:530,c:'<circle class="p" cx="310" cy="310" r="220"/>'},
    trio:{vb:'0 0 1000 900',x1:150,x2:850,c:'<circle class="a" cx="330" cy="300" r="180"/><circle class="b" cx="670" cy="300" r="180"/><circle class="p" cx="500" cy="610" r="170"/>'}
  };
  function svg(t){var S=SHAPES[t]||SHAPES.divide,n=++uid,d=S.vb.split(' ');
    return '<svg viewBox="'+S.vb+'"><defs><linearGradient id="g'+n+'" gradientUnits="userSpaceOnUse" x1="'+S.x1+'" y1="0" x2="'+S.x2+'" y2="0">'+STOPS+'</linearGradient>'+
    '<radialGradient id="h'+n+'" cx=".72" cy=".42" r=".42"><stop offset="0" stop-color="'+HL+'" stop-opacity=".55"/><stop offset="1" stop-color="'+HL+'" stop-opacity="0"/></radialGradient>'+
    '<filter id="f'+n+'" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation="26"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -13"/></filter>'+
    '<mask id="m'+n+'" maskUnits="userSpaceOnUse" x="0" y="0" width="'+d[2]+'" height="'+d[3]+'"><g filter="url(#f'+n+')" fill="#fff">'+S.c+'</g></mask></defs>'+
    '<g mask="url(#m'+n+')"><rect width="'+d[2]+'" height="'+d[3]+'" fill="url(#g'+n+')"/><rect width="'+d[2]+'" height="'+d[3]+'" fill="url(#h'+n+')"/></g></svg>'}
  function place(el,c){el.style.left=c.x+'%';el.style.top=c.y+'%';el.style.width=c.w+'%';el.style.setProperty('--r',c.r+'deg')}
  function render(){document.querySelectorAll('.cell:not(.fixed)').forEach(function(e){e.remove()});
    LAYOUT.forEach(function(c,i){var s=secs[c.sec];if(!s)return;s.classList.add('has-cells');
      var el=document.createElement('div');el.className='cell'+(i===sel?' sel':'');el.setAttribute('aria-hidden','true');el.dataset.i=i;el.innerHTML=svg(c.t);place(el,c);s.insertBefore(el,s.firstChild)});
  }
  /* Inner pages: a few cells in the page's own colours, always behind the text and mostly off the edge */
  if(!BC.contains('home')){
    var L=[],hero=secs[0];
    if(hero&&!hero.classList.contains('grad')&&!hero.classList.contains('dark')&&!hero.classList.contains('cs-hero')&&!hero.classList.contains('c-bio')) L.push({sec:0,x:103,y:22,w:22,r:124,t:'divide'});
    for(var k=1;k<secs.length;k++){var sc=secs[k];if(sc.classList.contains('dark')||sc.classList.contains('end')||sc.classList.contains('quote')||sc.classList.contains('pull')||sc.offsetHeight<360)continue;
      L.push({sec:k,x:-4,y:40,w:20,r:61,t:'single'});break}
    for(var m=secs.length-1;m>0;m--){if(secs[m].classList.contains('end')){L.push({sec:m,x:97,y:92,w:20,r:28,t:'divide'});break}}
    if(innerWidth>900)secs.forEach(function(sc,k){if(sc.querySelector('.faq'))L.push({sec:k,x:85,y:54,w:30,r:124,t:'divide'})});
    LAYOUT=L;
  }
  render();
  /* ---------- FULL-QUALITY CASE STUDY VIDEO (Vimeo, muted background loop) ---------- */
  var hds=[].slice.call(document.querySelectorAll('iframe.hd'));
  var vio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!e.target.src){e.target.src='https://player.vimeo.com/video/'+e.target.dataset.vimeo+'?background=1&autoplay=1&loop=1&muted=1&autopause=0&dnt=1&quality=1080p';vio.unobserve(e.target)}})},{rootMargin:'600px 0px'});
  hds.forEach(function(f){vio.observe(f)});
  addEventListener('message',function(e){if(!/^https:\/\/player\.vimeo\.com$/.test(e.origin))return;var d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch(x){return}
    var f=hds.filter(function(x){return x.contentWindow===e.source})[0];if(!f||!d)return;
    if(d.event==='ready'){['play','playProgress'].forEach(function(ev){f.contentWindow.postMessage(JSON.stringify({method:'addEventListener',value:ev}),'https://player.vimeo.com')})}
    if(d.event==='play'||d.event==='playProgress'){f.classList.add('on')}});
  /* ---------- QUOTES: rotate on their own ---------- */
  var qs=[].slice.call(document.querySelectorAll('.q')),qb=document.querySelector('.qbar i'),qsec=document.querySelector('.quote'),qi=0,QT=7000,qtimer,qvis=false,qhover=false,
      still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Runs on its own timer the whole time the page is open; nothing pauses it. The bar is only a visual. */
  if(qsec&&qb&&qs.length>1){
    function qbar(){qb.classList.remove('run');void qb.offsetWidth;qb.style.setProperty('--qt',QT+'ms');if(!still)qb.classList.add('run')}
    function qnext(){qs[qi].classList.remove('on');qi=(qi+1)%qs.length;qs[qi].classList.add('on');qbar()}
    qbar();setInterval(qnext,QT);
  }

  /* ---------- Keep one-line headings inside the page: shrink any that would run off the edge ---------- */
  function fitHeads(){document.querySelectorAll('h1,h2').forEach(function(h){h.style.fontSize='';var cs=getComputedStyle(h);if(cs.whiteSpace!=='nowrap')return;
    var box=h.parentElement,avail=box.clientWidth-parseFloat(getComputedStyle(box).paddingLeft)-parseFloat(getComputedStyle(box).paddingRight);
    var sibs=0;if(getComputedStyle(box).display==='flex'&&getComputedStyle(box).flexWrap==='nowrap'){[].forEach.call(box.children,function(c){if(c!==h)sibs+=c.getBoundingClientRect().width+30})}
    avail-=sibs;var w=h.scrollWidth;if(w>avail&&avail>50){h.style.fontSize=(parseFloat(cs.fontSize)*avail/w*0.985)+'px'}})}
  fitHeads();addEventListener('resize',fitHeads);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitHeads);
})();

/* Phone menu: Science Marketing Engine and About open as dropdowns instead of showing every link at once */
(function(){
  var mq=window.matchMedia('(max-width:900px)');
  [].forEach.call(document.querySelectorAll('.nav li.has-dd'),function(li){
    var a=li.querySelector(':scope > a'), dd=li.querySelector('.dd'); if(!a||!dd) return;
    // keep the parent page reachable from inside the dropdown
    var first=document.createElement('a'); first.href=a.getAttribute('href'); first.className='dd-top';
    first.textContent=/engine/.test(first.href)?'Overview':'About us';
    var host=dd.querySelector(':scope > div')||dd; host.insertBefore(first,host.firstChild);
    a.setAttribute('aria-expanded','false');
    a.addEventListener('click',function(e){
      if(!mq.matches) return;
      e.preventDefault();
      var open=!li.classList.contains('open');
      [].forEach.call(document.querySelectorAll('.nav li.has-dd.open'),function(o){o.classList.remove('open');o.querySelector(':scope > a').setAttribute('aria-expanded','false')});
      if(open){li.classList.add('open');a.setAttribute('aria-expanded','true')}
    });
  });
})();
