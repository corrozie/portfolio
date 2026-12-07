// Layered scenes use native scroll positions; scrolling and pointer hit areas stay native.
(() => {
  const root = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const small = matchMedia('(max-width: 760px)');
  const enabled = () => root.dataset.motion === 'full';
  const copy = JSON.parse(document.querySelector('#client-i18n')?.textContent || '{}');
  const hero = document.querySelector('.hero');
  const groups = [...document.querySelectorAll('.work-group')];
  const collage = document.querySelector('.practice-collage');
  const finale = document.querySelector('.contact-finale');
  const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
  const set = (el,key,value) => el?.style.setProperty(key,value);
  const targets = {x:0,y:0};
  const current = {x:0,y:0};
  let frame=0, previous=0, dirty=true;
  const cursor=document.createElement('div');
  cursor.className='scene-cursor';cursor.setAttribute('aria-hidden','true');
  cursor.innerHTML='<span></span>';document.body.append(cursor);
  const mouse={x:0,y:0,cx:0,cy:0,visible:false};
  function cursorState(target) {
    const play=target?.closest?.('[data-preview-play]');
    const project=target?.closest?.('.project-media');
    const selecting=!!getSelection()?.toString();
    cursor.classList.toggle('is-project',!!project&&!play);
    cursor.classList.toggle('is-play',!!play);
    cursor.classList.toggle('is-visible',mouse.visible&&fine.matches&&enabled()&&!selecting&&!target?.closest?.('input,textarea,[contenteditable=true]'));
    cursor.querySelector('span').textContent=play?(play.getAttribute('aria-pressed')==='true'?copy.cursorPause:copy.cursorPlay):project?copy.cursorProject:'';
  }
  function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(update);}
  function update(time){
    const k=1-Math.exp(-Math.min(50,time-(previous||time-16))/85);previous=time;
    current.x+=(targets.x-current.x)*k;current.y+=(targets.y-current.y)*k;
    mouse.cx+=(mouse.x-mouse.cx)*k;mouse.cy+=(mouse.y-mouse.cy)*k;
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
    for(const group of groups){
      const box=group.getBoundingClientRect();if(box.bottom< -100||box.top>vh+100)continue;
      const p=clamp((vh-box.top)/(vh+box.height));
      set(group,'--trail-progress',active?String(p):'1');
      set(group,'--trail-y',active?(p-.5)*68*factor+'px':'0px');
    }
    if(collage){
      const box=collage.getBoundingClientRect();
      if(box.bottom> -100&&box.top<vh+100){
        const p=active?clamp((vh*.5-(box.top+box.height*.5))/(vh+box.height)*2,-1,1):0;
        collage.querySelectorAll('.collage-piece').forEach((piece,i)=>{
          const depth=[20,-34,30,-18][i];
          set(piece,'--collage-y',p*depth*factor+'px');set(piece,'--collage-x',p*depth*.25*factor+'px');
        });
      }
    }
    if(finale){
      const box=finale.getBoundingClientRect();
      const p=active?clamp((vh*.95-box.top)/(vh*.6)):1;
      set(finale,'--finale-progress',String(p));
      finale.querySelectorAll('.finale-star path').forEach((ray,i)=>{
        const a=i*Math.PI/4;
        set(ray,'--ray-x',(1-p)*Math.cos(a)*90+'px');set(ray,'--ray-y',(1-p)*Math.sin(a)*65+'px');
        set(ray,'--ray-rotate',(1-p)*30+'deg');
      });
    }
    if(fine.matches&&active)cursor.style.transform=`translate3d(${mouse.cx}px,${mouse.cy}px,0) translate(-50%,-50%)`;
    dirty=false;frame=0;
    if(Math.abs(targets.x-current.x)+Math.abs(targets.y-current.y)>.002||mouse.visible&&(Math.abs(mouse.x-mouse.cx)+Math.abs(mouse.y-mouse.cy)> .2))schedule();
  }
  hero?.addEventListener('pointermove',event=>{
    if(!enabled()||!fine.matches)return;
    const box=hero.getBoundingClientRect();targets.x=clamp((event.clientX-box.left)/box.width*2-1,-1,1);targets.y=clamp((event.clientY-box.top)/box.height*2-1,-1,1);schedule();
  });
  hero?.addEventListener('pointerleave',()=>{targets.x=targets.y=0;schedule();});
  document.addEventListener('pointermove',event=>{
    if(!fine.matches||!enabled())return;
    if(!mouse.visible){mouse.cx=event.clientX;mouse.cy=event.clientY;}
    mouse.x=event.clientX;mouse.y=event.clientY;mouse.visible=true;cursorState(event.target);schedule();
  },{passive:true});
  document.addEventListener('pointerout',event=>{if(!event.relatedTarget){mouse.visible=false;cursor.classList.remove('is-visible');targets.x=targets.y=0;schedule();}});
  document.addEventListener('selectionchange',()=>cursorState(document.elementFromPoint(mouse.x,mouse.y)));
  document.querySelectorAll('video[data-preview]').forEach(video=>{
    for(const event of ['playing','pause'])video.addEventListener(event,()=>cursorState(document.elementFromPoint(mouse.x,mouse.y)));
  });
  addEventListener('scroll',()=>{dirty=true;cursorState(document.elementFromPoint(mouse.x,mouse.y));schedule();},{passive:true});
  addEventListener('resize',()=>{dirty=true;schedule();},{passive:true});
  addEventListener('portfolio:motionchange',()=>{targets.x=targets.y=0;current.x=current.y=0;dirty=true;cursorState(null);schedule();});
  addEventListener('pageshow',event=>{if(event.persisted){root.dataset.intro='settled';dirty=true;schedule();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;cursor.classList.remove('is-visible');}else{dirty=true;schedule();}});
  document.querySelectorAll('a.button').forEach(button=>{
    const dots=document.createElement('span');dots.className='button-points';dots.setAttribute('aria-hidden','true');dots.innerHTML='<i></i><i></i><i></i><i></i>';button.append(dots);
    button.addEventListener('pointermove',event=>{
      if(!enabled()||!fine.matches)return;const box=button.getBoundingClientRect();
      set(button,'--button-x',((event.clientX-box.left)/box.width-.5)*6+'px');set(button,'--button-y',((event.clientY-box.top)/box.height-.5)*6+'px');
    });
    button.addEventListener('pointerleave',()=>{set(button,'--button-x','0px');set(button,'--button-y','0px');});
    button.addEventListener('pointerdown',()=>{if(enabled()){button.classList.remove('is-pulsing');requestAnimationFrame(()=>button.classList.add('is-pulsing'));}});
    button.addEventListener('animationend',()=>button.classList.remove('is-pulsing'));
  });
  // CSS entrance is finite and leaves the content visible even if this script fails.
  if(root.dataset.intro==='play')setTimeout(()=>{root.dataset.intro='settled';},1500);
  schedule();
})();
