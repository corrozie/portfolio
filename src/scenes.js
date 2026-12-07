// Layered scenes use native scroll positions; scrolling and pointer hit areas stay native.
(() => {
  const root = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const small = matchMedia('(max-width: 760px)');
  const enabled = () => root.dataset.motion === 'full';
  const hero = document.querySelector('.hero');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const forms = [...document.querySelectorAll('.ray-form')];
  const collage = document.querySelector('.practice-collage');
  const emblem = document.querySelector('.contact-emblem');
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
    for(const group of forms){
      const box=group.getBoundingClientRect();if(box.bottom< -100||box.top>vh+100)continue;
      const p=clamp((vh-box.top)/(vh+box.height));
      set(group,'--form-y',decorActive?(p-.5)*90*factor+'px':'0px');
      set(group,'--form-rotate',decorActive?(p-.5)*18+'deg':'0deg');
    }
    if(collage){
      const box=collage.getBoundingClientRect();
      if(box.bottom> -100&&box.top<vh+100){
        const p=decorActive?clamp((vh*.5-(box.top+box.height*.5))/(vh+box.height)*2,-1,1):0;
        collage.querySelectorAll('.collage-piece').forEach((piece,i)=>{
          const depth=Number(piece.dataset.depth)||0;
          set(piece,'--collage-y',p*depth*factor+'px');set(piece,'--collage-x',p*depth*.25*factor+'px');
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
      const box=media.getBoundingClientRect();const amp=Math.min(3,box.width*.01);
      set(media,'--media-x',clamp((event.clientX-box.left)/box.width*2-1,-1,1)*amp+'px');
      set(media,'--media-y',clamp((event.clientY-box.top)/box.height*2-1,-1,1)*amp+'px');
    },{passive:true});
    card.addEventListener('pointerleave',()=>{set(media,'--media-x','0px');set(media,'--media-y','0px');});
  });
  const movingObjects=[...document.querySelectorAll('[data-collage-animation]')];
  const onScreen=new Set();
  movingObjects.forEach(img=>img.dataset.still=img.getAttribute('src'));
  function syncObjects(){for(const img of movingObjects){const src=!document.hidden&&!calm.matches&&onScreen.has(img)?img.dataset.collageAnimation:img.dataset.still;if(img.getAttribute('src')!==src)img.src=src;}}
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.target===emblem)emblem.classList.toggle('is-in-view',entry.isIntersecting);else if(entry.isIntersecting)onScreen.add(entry.target);else onScreen.delete(entry.target);}syncObjects();});
  if(emblem)observer.observe(emblem);
  movingObjects.forEach(img=>observer.observe(img));
  emblem?.addEventListener('pointermove',event=>{if(!fine.matches||calm.matches)return;const b=emblem.getBoundingClientRect();set(emblem,'--emblem-x',((event.clientX-b.left)/b.width-.5)*8+'px');set(emblem,'--emblem-y',((event.clientY-b.top)/b.height-.5)*8+'px');});
  emblem?.addEventListener('pointerleave',()=>{set(emblem,'--emblem-x','0px');set(emblem,'--emblem-y','0px');});
  // CSS entrance is finite and leaves the content visible even if this script fails.
  if(root.dataset.intro==='play')setTimeout(()=>{root.dataset.intro='settled';},1500);
  schedule();
})();
