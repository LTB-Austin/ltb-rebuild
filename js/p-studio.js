/* Science Carousel: the phone shows the six images in turn, on its own. Nothing to click. */
(function(){
  var slides=[].slice.call(document.querySelectorAll('.sc-slide'));if(!slides.length)return;
  var dots=[].slice.call(document.querySelectorAll('.sc .pdp-dots i')),frames=[].slice.call(document.querySelectorAll('.sc-frame')),
      n=document.querySelector('.sc-n'),stage=document.querySelector('.sc-stage'),i=0,timer,vis=false,
      still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(k){i=k;[slides,dots,frames].forEach(function(set){set.forEach(function(el,j){el.classList.toggle('on',j===k)})});if(n)n.textContent=k+1}
  function run(){clearInterval(timer);if(still||!vis)return;timer=setInterval(function(){show((i+1)%slides.length)},2800)}
  new IntersectionObserver(function(es){vis=es[0].isIntersecting;run()},{threshold:.15}).observe(stage);
})();

/* Science Studio: click a looping tile to watch the full video with sound */
(function(){
  var tiles=document.querySelectorAll('.st-tile[data-vid]');if(!tiles.length)return;
  function close(){var l=document.querySelector('.st-lb');if(l)l.remove();document.removeEventListener('keydown',esc)}
  function esc(e){if(e.key==='Escape')close()}
  tiles.forEach(function(t){t.addEventListener('click',function(){close();
    var l=document.createElement('div');l.className='st-lb';
    l.innerHTML='<button type="button" aria-label="Close">&#10005;</button><div><iframe src="https://player.vimeo.com/video/'+t.dataset.vid+'?autoplay=1&title=0&byline=0&portrait=0&dnt=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
    l.addEventListener('click',function(e){if(e.target===l||e.target.tagName==='BUTTON')close()});
    document.body.appendChild(l);document.addEventListener('keydown',esc)})});
})();

/* Science Studio: one large stage. Pick any video from the list; it moves on by itself while muted.
   Sound is turned on and off right in the panel (Vimeo player API), nothing opens separately. */
(function(){
  var list=document.getElementById('stList');if(!list)return;
  var btns=[].slice.call(list.querySelectorAll('button')),fr=document.getElementById('stFrame'),nm=document.getElementById('stName'),
      snd=document.getElementById('stSound'),stage=document.querySelector('.st-stage'),show=document.querySelector('.st-show'),
      i=0,timer,hover=false,vis=false,sound=false,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function src(b){return 'https://player.vimeo.com/video/'+b.dataset.vid+'?'+(b.dataset.h||'')+'autoplay=1&loop=1&controls=0&title=0&byline=0&portrait=0&dnt=1&muted='+(sound?0:1)}
  function post(m,v){try{fr.contentWindow.postMessage(JSON.stringify(v===undefined?{method:m}:{method:m,value:v}),'https://player.vimeo.com')}catch(e){}}
  function setSound(on){sound=on;snd.setAttribute('aria-pressed',on?'true':'false');snd.classList.toggle('is-on',on);
    if(on){post('setMuted',false);post('setVolume',1);post('play')}else{post('setMuted',true);post('setVolume',0)}plan()}
  function go(n,user){i=(n+btns.length)%btns.length;var b=btns[i];btns.forEach(function(x){x.classList.toggle('on',x===b)});
    stage.classList.add('swap');setTimeout(function(){fr.src=src(b);nm.textContent=b.textContent.replace(/^\d+/,'');setTimeout(function(){stage.classList.remove('swap')},450)},300);
    if(user&&matchMedia('(max-width:900px)').matches)b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});plan()}
  function plan(){clearTimeout(timer);if(still||hover||!vis||sound)return;timer=setTimeout(function(){go(i+1)},12000)}
  btns.forEach(function(b,k){b.addEventListener('click',function(){go(k,true)})});
  snd.addEventListener('click',function(){setSound(!sound)});
  show.addEventListener('mouseenter',function(){hover=true;clearTimeout(timer)});show.addEventListener('mouseleave',function(){hover=false;plan()});
  new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(!vis&&sound)setSound(false);plan()},{threshold:.4}).observe(show);
})();
