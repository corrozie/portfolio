// Layered scenes use native scroll positions; scrolling and pointer hit areas stay native.
(() => {
  const root = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const small = matchMedia('(max-width: 760px)');
  const enabled = () => root.dataset.motion === 'full';
  const hero = document.querySelector('.hero');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const collage = document.querySelector('.practice-collage');
  const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
  const set = (el,key,value) => el?.style.setProperty(key,value);
  const targets = {x:0,y:0};
  const current = {x:0,y:0};
  let frame=0, previous=0, dirty=true;
  function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(update);}
  function update(time){
    const k=1-Math.exp(-Math.min(50,time-(previous||time-16))/85);previous=time;
    current.x+=(targets.x-current.x)*k;current.y+=(targets.y-current.y)*k;
    const active=enabled(), mobile=small.matches, factor=mobile?.35:1, vh=innerHeight;
    if(hero){
      const box=hero.getBoundingClientRect();
      const visible=box.bottom>0&&box.top<vh;hero.classList.toggle('is-in-view',visible);
      if(visible||dirty){
        const progress=active?clamp(-box.top/(box.height*.85)):0;
        const x=active&&!mobile?current.x:0,y=active&&!mobile?current.y:0;
        set(hero,'--bg-x',x*30+'px');set(hero,'--bg-y',progress*78*factor+y*20+'px');
        set(hero,'--word-x',x*-20+'px');set(hero,'--word-y',progress*-48*factor+y*-12+'px');
        set(hero,'--ring-x',x*12+'px');set(hero,'--ring-y',progress*32*factor+y*8+'px');
        set(hero,'--photo-x',x*-8+'px');set(hero,'--photo-y',progress*10*factor+y*-5+'px');
        set(hero,'--scene-scroll',String(progress));
      }
    }
    const decorActive=active&&!calm.matches;
    if(collage){
      const box=collage.getBoundingClientRect();
      if(box.bottom> -100&&box.top<vh+100){
        const p=decorActive?clamp((vh*.5-(box.top+box.height*.5))/(vh+box.height)*2,-1,1):0;
        collage.querySelectorAll('.collage-piece').forEach((piece,i)=>{
          const depth=Number(piece.dataset.depth)||0;
          const pixel = 1/(devicePixelRatio || 1);
          const offset = p*depth*factor;
          set(piece,'--collage-y',Math.round(offset/pixel)*pixel+'px');
          set(piece,'--collage-x',Math.round(offset*.25/pixel)*pixel+'px');
        });
      }
    }
    dirty=false;frame=0;
    if(Math.abs(targets.x-current.x)+Math.abs(targets.y-current.y)>.002)schedule();
  }
  hero?.addEventListener('pointermove',event=>{
    if(!enabled()||!fine.matches)return;
    const box=hero.getBoundingClientRect();targets.x=clamp((event.clientX-box.left)/box.width*2-1,-1,1);targets.y=clamp((event.clientY-box.top)/box.height*2-1,-1,1);schedule();
  });
  hero?.addEventListener('pointerleave',()=>{targets.x=targets.y=0;schedule();});
  addEventListener('scroll',()=>{dirty=true;schedule();},{passive:true});
  addEventListener('resize',()=>{dirty=true;schedule();},{passive:true});
  addEventListener('pageshow',event=>{if(event.persisted){root.dataset.intro='settled';dirty=true;schedule();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else{dirty=true;schedule();}syncObjects();});
  calm.addEventListener('change',()=>{dirty=true;schedule();syncObjects();});
  // Focus corners decorate a stationary link; only its image moves.
  document.querySelectorAll('.project-card').forEach(card=>{
    const media=card.querySelector('.project-media');
    card.addEventListener('pointermove',event=>{
      if(!fine.matches||calm.matches)return;
      const box=media.getBoundingClientRect();const amp=Math.min(2,box.width*.006);
      set(media,'--media-x',clamp((event.clientX-box.left)/box.width*2-1,-1,1)*amp+'px');
      set(media,'--media-y',clamp((event.clientY-box.top)/box.height*2-1,-1,1)*amp+'px');
    },{passive:true});
    card.addEventListener('pointerleave',()=>{set(media,'--media-x','0px');set(media,'--media-y','0px');});
  });
  const movingObjects=[...document.querySelectorAll('[data-collage-animation]')];
  const onScreen=new Set();
  const animatedAssets=new WeakMap();
  movingObjects.forEach(img=>img.dataset.still=img.getAttribute('src'));
  function syncObjects() {
    if (!collage || collage.dataset.layerReveal !== 'settled') return;
    for (const img of movingObjects) {
      const active = !document.hidden && !calm.matches && onScreen.has(img);
      let animation = animatedAssets.get(img);
      if (active && !animation) {
        const preload = new Image();
        animation = {ready:false,preload};
        animatedAssets.set(img,animation);
        preload.src = img.dataset.collageAnimation;
        preload.decode().then(() => {
          animation.ready = true;
          syncObjects();
        }).catch(() => { /* Keep the original still when the animation fails to load. */ });
      }
      const src = active && animation?.ready ? img.dataset.collageAnimation : img.dataset.still;
      if (img.getAttribute('src') !== src) img.src = src;
    }
  }
  if (collage && 'IntersectionObserver' in window) {
    const layers = [...collage.querySelectorAll('.collage-piece img')];
    let prepared = false;
    let inView = false;
    let loading = false;
    collage.dataset.layerReveal = 'waiting';

    const reveal = () => {
      if (!prepared || !inView || collage.dataset.layerReveal !== 'waiting') return;
      collage.dataset.layerReveal = 'entering';
      entrance.disconnect();
    };
    const prepare = async () => {
      if (loading) return;
      loading = true;
      nearby.disconnect();
      for (const img of layers) img.loading = 'eager';
      // Decode all the stills before the first layer starts fading in.
      await Promise.allSettled(layers.map(img => img.decode()));
      prepared = true;
      reveal();
    };
    const nearby = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) prepare();
    }, {rootMargin:'1600px 0px'});
    const entrance = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .18;
      if (inView) prepare();
      reveal();
    }, {threshold:.18});
    const settle = () => {
      collage.dataset.layerReveal = 'settled';
      entrance.disconnect();
      syncObjects();
    };
    collage.addEventListener('focusin',settle,{once:true});
    collage.querySelector('.collage-piece--paper').addEventListener('animationend',settle,{once:true});
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      syncObjects();
    });
    movingObjects.forEach(img => observer.observe(img));
    nearby.observe(collage);
    entrance.observe(collage);
  }
  // CSS entrance is finite and leaves the content visible even if this script fails.
  if(root.dataset.intro==='play')setTimeout(()=>{root.dataset.intro='settled';},1500);
  schedule();
})();
