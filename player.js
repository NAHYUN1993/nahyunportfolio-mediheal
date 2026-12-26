// Keep the seek track independent of the browser's overlay on inline video.
(() => {
  const paths = {
    play:'<path d="M6 4v16l14-8Z" fill="currentColor" stroke="none"/>',
    pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4z" fill="currentColor" stroke="none"/>',
    replay:'<path d="M3 11a9 9 0 1 1 2.6 7M3 4v7h7"/>',
    sound:'<path d="M3 9v6h4l5 4V5L7 9ZM16 8q4 4 0 8m3-11q6 7 0 14"/>',
    mute:'<path d="M3 9v6h4l5 4V5L7 9Zm13 0 6 6m0-6-6 6"/>',
    expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
    shrink:'<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
    pip:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M11 11h8v6h-8z" fill="currentColor" stroke="none"/>'
  };
  const icon = (button, name, label) => {
    button.setAttribute('aria-label', label);
    button.title = label;
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+paths[name]+'</svg>';
  };
  const time = n => [Math.floor(n/60), Math.floor(n%60)].map(t=>String(t).padStart(2,'0')).join(':');
  const silent = /\/(?:showreel(?:-mobile)?|bubble-mix|pure-solution|compare|detail|dooh|social|formats)\.mp4(?:\?|$)/;
  function mount(v) {
    const host = v.parentElement;
    const player = document.createElement('div');
    player.className = 'film-player';
    const bar = document.createElement('div');
    bar.className = 'film-controls';
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label','영상 재생 조작');
    bar.innerHTML = '<button type="button" class="fp-play"></button>'+
      '<span class="fp-clock">00:00 / --:--</span>'+
      '<input class="fp-track" type="range" min="0" max="1" step="any" value="0" aria-label="재생 위치" disabled>'+
      '<button type="button" class="fp-mute"></button>'+
      '<input class="fp-volume" type="range" min="0" max="1" step="0.01" value="1" aria-label="음량">'+
      '<button type="button" class="fp-pip"></button><button type="button" class="fp-full"></button>';
    const get = key => bar.querySelector('.fp-'+key);
    const play=get('play'), clock=get('clock'), track=get('track'), mute=get('mute'),
      volume=get('volume'), pip=get('pip'), full=get('full');
    const duration = () => Number.isFinite(v.duration) ? v.duration : 0;
    function updateTime() {
      const end=duration(), now=v.currentTime || 0;
      track.disabled=!end;
      track.max=end || 1;
      track.value=now;
      track.style.setProperty('--fill',(end ? Math.min(100,100*now/end) : 0)+'%');
      const text=time(now)+' / '+(end ? time(end) : '--:--');
      clock.textContent=text;
      track.setAttribute('aria-valuetext',text);
    }
    function updatePlay() {
      if (v.ended) icon(play,'replay','다시 재생');
      else if (v.paused) icon(play,'play','재생');
      else icon(play,'pause','일시정지');
    }
    function updateVolume() {
      const off=v.muted || v.volume===0;
      // Safari can report an empty audioTracks list while loading an audible MP4.
      volume.hidden=mute.hidden=silent.test(v.src);
      volume.value=off ? 0 : v.volume;
      volume.style.setProperty('--fill',Number(volume.value)*100+'%');
      icon(mute,off?'mute':'sound',off?'소리 켜기':'음소거');
    }
    function toggle() {
      if (v.paused) v.play().catch(updatePlay);
      else v.pause();
    }
    function seek(to) {
      if (!duration()) return;
      v.currentTime=Math.max(0,Math.min(duration(),to));
      updateTime();
    }
    play.onclick=toggle;
    v.onclick=toggle;
    track.onpointerdown=()=>track.focus({preventScroll:true});
    track.oninput=()=>seek(Number(track.value));
    track.onkeydown=e=>{
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key];
      if (delta) { e.preventDefault(); seek(v.currentTime+delta*(e.shiftKey?5:1)); }
    };
    mute.onclick=()=>{
      if (v.volume===0) { v.volume=1; v.muted=false; }
      else v.muted=!v.muted;
    };
    volume.oninput=()=>{v.volume=Number(volume.value);v.muted=v.volume===0;};
    const fs=()=>document.fullscreenElement || document.webkitFullscreenElement;
    function syncFull(){
      const active=fs()===player || player.hasAttribute('popover');
      icon(full, active?'shrink':'expand', active?'전체 화면 닫기':'전체 화면');
    }
    function exitExpandedView() {
      player.hidePopover();
      player.removeAttribute('popover');
      syncFull();
      full.focus({preventScroll:true});
    }
    function expandInPage() {
      if (!player.showPopover || !player.isConnected || fs()) return;
      player.setAttribute('popover','manual');
      player.showPopover();
      syncFull();
      full.focus({preventScroll:true});
    }
    full.hidden=!(player.requestFullscreen || player.webkitRequestFullscreen || v.webkitEnterFullscreen || player.showPopover);
    full.onclick=async()=>{
      try {
        if (player.hasAttribute('popover')) exitExpandedView();
        else if (fs()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else if (player.requestFullscreen && document.fullscreenEnabled) await player.requestFullscreen();
        else if (player.webkitRequestFullscreen && document.webkitFullscreenEnabled) player.webkitRequestFullscreen();
        else if (v.webkitSupportsFullscreen) v.webkitEnterFullscreen();
        else expandInPage();
      } catch { expandInPage(); }
    };
    ['fullscreenchange','webkitfullscreenchange'].forEach(e=>player.addEventListener(e,syncFull));
    pip.hidden=!(document.pictureInPictureEnabled && v.requestPictureInPicture);
    const syncPip=()=>icon(pip,'pip',document.pictureInPictureElement===v ? '화면 속 화면 닫기' : '화면 속 화면');
    pip.onclick=async()=>{
      try {
        if (document.pictureInPictureElement===v) await document.exitPictureInPicture();
        else await v.requestPictureInPicture();
      } catch { syncPip(); }
    };
    ['enterpictureinpicture','leavepictureinpicture'].forEach(e=>v.addEventListener(e,syncPip));
    ['timeupdate','durationchange','seeking','seeked','emptied'].forEach(e=>v.addEventListener(e,updateTime));
    ['play','pause','ended'].forEach(e=>v.addEventListener(e,updatePlay));
    ['loadedmetadata','volumechange'].forEach(e=>v.addEventListener(e,updateVolume));
    v.addEventListener('loadedmetadata',updateTime);
    if (v.preload==='none') v.preload='metadata';
    host.classList.add('has-player');
    v.before(player);
    player.append(v,bar);
    v.controls=false;
    updatePlay(); updateTime(); updateVolume(); syncFull(); syncPip();
  }
  document.addEventListener('keydown',e=>{
    const expanded=document.querySelector('.film-player[popover]');
    if (!expanded || e.key!=='Escape') return;
    e.preventDefault();
    e.stopPropagation();
    expanded.querySelector('.fp-full').click();
  },true);
  window.initFilmPlayers = root => root.querySelectorAll('video[controls]').forEach(mount);
})();
