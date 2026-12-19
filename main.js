const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);

/* ---- 모바일 메뉴 ---- */
const burger = $('#burger'), drawer = $('#drawer');
burger.addEventListener('click', () => {
  const open = drawer.hidden;
  drawer.hidden = !open;
  burger.setAttribute('aria-expanded', open);
});
drawer.addEventListener('click', e => { if (e.target.tagName === 'A') { drawer.hidden = true; burger.setAttribute('aria-expanded', false); } });

/* ---- 히어로 갤러리: 휠 → 가로 이동 ---- */
const strip = $('#strip'), bar = $('#bar'), idx = $('#idx');
const cards = [...document.querySelectorAll('#track .card')];
let target = 0, raf = 0, dragged = false;
const maxX = () => strip.scrollWidth - strip.clientWidth;

function tick() {
  const diff = target - strip.scrollLeft;
  if (Math.abs(diff) < 0.5) { strip.scrollLeft = target; raf = 0; return; }
  strip.scrollLeft += diff * 0.12;          // 감쇠: 남은 거리의 12%씩 이동
  raf = requestAnimationFrame(tick);
}
function go(x) {
  target = Math.max(0, Math.min(maxX(), x));
  if (reduce) { strip.scrollLeft = target; return; }
  if (!raf) raf = requestAnimationFrame(tick);
}
strip.addEventListener('wheel', e => {
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // 가로 휠은 기본 동작
  const next = (raf ? target : strip.scrollLeft) + e.deltaY;
  const atStart = strip.scrollLeft <= 0 && e.deltaY < 0;
  const atEnd = strip.scrollLeft >= maxX() - 1 && e.deltaY > 0;
  if (atStart || atEnd) return;                           // 끝에서는 세로 스크롤 허용
  e.preventDefault();
  go(next);
}, { passive: false });

// 터치·트랙패드 기본 스와이프와 동기화, 진행 표시
strip.addEventListener('scroll', () => {
  if (!raf) target = strip.scrollLeft;
  const m = maxX(), p = m ? strip.scrollLeft / m : 0;
  bar.style.transform = `translateX(${p * 300}%)`;
  const i = Math.min(cards.length - 1, Math.round(p * (cards.length - 1)));
  idx.textContent = `${String(i + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
}, { passive: true });

// 마우스 드래그 이동
let down = false, sx = 0, sl = 0;
strip.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse') return;
  down = true; dragged = false; sx = e.clientX; sl = strip.scrollLeft;
});
addEventListener('pointermove', e => {
  if (!down) return;
  const dx = e.clientX - sx;
  if (Math.abs(dx) > 5) { dragged = true; strip.classList.add('is-drag'); }
  if (dragged) { raf && cancelAnimationFrame(raf); raf = 0; strip.scrollLeft = sl - dx; target = strip.scrollLeft; }
});
addEventListener('pointerup', () => { down = false; strip.classList.remove('is-drag'); });

/* ---- 작업 그리드 시차 (두 번째 열이 다른 속도) ---- */
const cols = [...document.querySelectorAll('.col')];
function parallax() {
  if (reduce || innerWidth <= 820) { cols.forEach(c => c.style.transform = ''); return; }
  const grid = $('#grid'), r = grid.getBoundingClientRect();
  const prog = Math.max(-1, Math.min(1, (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight));
  cols.forEach(c => { const s = +c.dataset.speed; c.style.transform = `translate3d(0,${-prog * s}px,0)`; });
}
addEventListener('scroll', () => requestAnimationFrame(parallax), { passive: true });
addEventListener('resize', parallax);
parallax();

/* ---- 카드 클릭 → 상세 페이지 ---- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-open]');
  if (t && !dragged) location.href = `project.html?p=${t.dataset.open}`;
  dragged = false;
});

/* ---- 메일 복사 ---- */
$('#copy').addEventListener('click', async e => {
  const mail = e.currentTarget.dataset.mail;
  try { await navigator.clipboard.writeText(mail); } catch { /* 복사 권한이 없으면 알림만 표시 */ }
  const t = $('#toast'); t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 1800);
});

/* ---- 과제물 갤러리: 과목 필터 + 확대 ---- */
const SHOTS = [
  ['건설공정관리', 'img/p/gojeok-intro.jpg', '개요·현장 분석'],
  ['건설공정관리', 'img/p/gojeok-wbs.jpg', 'WBS'],
  ['건설공정관리', 'img/p/gojeok-pert.jpg', 'PERT'],
  ['건설공정관리', 'img/p/gojeok-lev0.jpg', '자원 평준화 전'],
  ['건설공정관리', 'img/p/gojeok-lev1.jpg', '자원 평준화 후'],
  ['건설공정관리', 'img/p/gojeok-crash.jpg', '공기 단축'],
  ['건설공정관리', 'img/p/gojeok-risk.jpg', '리스크·비용'],
  ['건설시공및공법2', 'img/p/ddp-panel.jpg', 'DDP 알루미늄 패널'],
  ['건설시공및공법2', 'img/p/ddp-make.jpg', 'DDP 제작·부착'],
  ['건설시공및공법2', 'img/p/ddp-quality.jpg', 'DDP 품질·하자'],
  ['건설시공및공법2', 'img/p/ddp-survey.jpg', 'DDP 현장 조사'],
  ...Array.from({ length: 15 }, (_, i) => ['건설시공및공법2', `img/s/s${String(i + 1).padStart(2, '0')}.jpg`, `발표자료 ${i + 1}쪽`]),
  ['건축구조', 'img/p/lakhta-poster.jpg', 'Lakhta Center Tower'],
  ['건축물리모델링및유지관리', 'img/forcepath.png', 'FORCE PATH'],
];
const subjects = ['전체', ...new Set(SHOTS.map(s => s[0]))];
const chips = $('#chips'), mason = $('#masonry');
chips.innerHTML = subjects.map((s, i) => `<button class="chip" role="tab" aria-selected="${i === 0}" data-s="${s}">${s}</button>`).join('');
mason.innerHTML = SHOTS.map(([s, src, t]) => `<button class="shot" data-s="${s}" data-src="${src}"><img src="${src}" alt="${t}" loading="lazy"><span>${s} · ${t}</span></button>`).join('');
chips.addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  chips.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-selected', c === b));
  mason.querySelectorAll('.shot').forEach(el => el.hidden = b.dataset.s !== '전체' && el.dataset.s !== b.dataset.s);
});
const lb = $('#lb'), lbImg = $('#lbImg');
mason.addEventListener('click', e => { const s = e.target.closest('.shot'); if (s) { lbImg.src = s.dataset.src; lb.showModal(); } });
lb.addEventListener('click', () => lb.close());

/* ---- FORCE PATH: 마우스를 올리면 영상 ---- */
const FP_VIDEO = 'img/forcepath.mp4';
document.querySelectorAll('.card[data-open=forcepath] .card__frame, .wcard[data-open=forcepath] .card__frame').forEach(b => attachHoverVideo(b, FP_VIDEO));
document.querySelectorAll('.shot[data-src$="forcepath.png"]').forEach(b => attachHoverVideo(b, FP_VIDEO));
