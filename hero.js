window.PORTFOLIO_HERO={projectId:900};
window.initPortfolioHero=({root,openShowreel})=>{
  const intro=document.querySelector('#about');
  root.className='showreel-banner';
  root.innerHTML='<video class="showreel-background" src="media/hero.mp4" poster="images/hero.jpg" loop muted playsinline preload="metadata" aria-label="메디힐 더마 패드 공모전 주요 장면 무음 미리보기"></video>';
  root.append(intro);
  root.querySelector('.reel-open').addEventListener('click',openShowreel);
  const video=root.querySelector('video'), toggle=root.querySelector('.film-toggle');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  video.muted=true;video.defaultMuted=true;
  let enabled=!motion.matches,visible=false;
  const reflect=()=>{
    const playing=!video.paused;
    toggle.setAttribute('aria-label',playing?'미리보기 일시정지':'미리보기 재생');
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
