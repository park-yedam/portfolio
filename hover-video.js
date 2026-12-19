// FORCE PATH 이미지 위에 마우스를 올리면 영상 재생 (터치 기기는 상세 페이지에서 직접 재생)
function attachHoverVideo(box, src) {
  const img = box.querySelector('img');
  if (!img || !matchMedia('(hover:hover)').matches) return;
  box.classList.add('hv');
  let v = null;
  const fit = () => Object.assign(v.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: img.offsetWidth + 'px', height: img.offsetHeight + 'px' });
  box.addEventListener('pointerenter', () => {
    if (!v) {                                   // 처음 올릴 때만 영상 불러오기 (큰 파일)
      v = document.createElement('video');
      v.className = 'hv__video'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = src;
      box.appendChild(v);
    }
    fit(); v.currentTime = 0;
    v.play().then(() => v.classList.add('on')).catch(() => {});
  });
  box.addEventListener('pointerleave', () => { if (v) { v.classList.remove('on'); v.pause(); } });
}
