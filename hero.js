window.PORTFOLIO_HERO={projectId:900};
window.initPortfolioHero=({root,project,openShowreel})=>{
  const intro=document.querySelector('#about');
  root.className='showreel-banner';
  root.innerHTML=`<video id="hero-video" class="showreel-background" poster="${project.poster}" loop muted playsinline preload="none" aria-label="이나현 브랜드 영상 쇼릴, 16초 무음">
    <source media="(max-width: 760px)" src="${project.mobileSrc}" type="video/mp4">
    <source src="${project.videoSrc}" type="video/mp4">
  </video>`;
  root.append(intro);
  root.querySelector('.reel-open').addEventListener('click',openShowreel);
  const video=root.querySelector('video'), toggle=root.querySelector('.film-toggle');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  video.muted=true;video.defaultMuted=true;
  let enabled=!motion.matches && !navigator.connection?.saveData,visible=false;
  const reflect=()=>{
    const playing=!video.paused;
    toggle.setAttribute('aria-label',playing?'쇼릴 일시정지':'쇼릴 재생');
    toggle.classList.toggle('playing',playing);
  };
  function sync(){
    if(!visible||!enabled||document.hidden||document.body.classList.contains('no-scroll')){video.pause();return;}
    if(video.paused)video.play().catch(reflect);
  }
  video.addEventListener('play',reflect);
  video.addEventListener('pause',reflect);
  toggle.addEventListener('click',()=>{enabled=video.paused;sync();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(video);
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  window.addEventListener('pagehide',()=>video.pause());
  motion.addEventListener('change',()=>{enabled=!motion.matches;sync();});
  reflect();
};
