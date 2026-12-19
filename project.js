const key = new URLSearchParams(location.search).get('p');
const w = WORKS[key] || WORKS.gojeok;
const k = WORKS[key] ? key : 'gojeok';
const i = ORDER.indexOf(k);
const next = ORDER[(i + 1) % ORDER.length];
const src = f => P + f;

document.title = `${w.title} · 박예담`;
document.getElementById('page').innerHTML = `
<section class="pj-head wrap">
  <a class="micro back" href="index.html#work">← 전체 작업</a>
  <p class="micro" style="margin-top:28px">${w.tag}</p>
  <h1 class="display">${w.title}</h1>
  <p class="lead">${w.sum}</p>
  <p class="badge">${w.award}</p>
</section>

<section class="pj-info wrap">
  <dl class="info">${w.meta.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  <div class="roles">
    <p class="micro">내가 한 일</p>
    <ul>${w.roles.map(r => `<li>${r}</li>`).join('')}</ul>
  </div>
</section>

<section class="pj-num">
  <div class="wrap nums">${w.metrics.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</div>
</section>

<section class="pj-steps wrap">
  ${w.steps.map(s => `
  <article class="step">
    <div class="step__txt">
      <span class="micro">${s.n}</span>
      <h2>${s.title}</h2>
      <p>${s.text}</p>
    </div>
    <div class="step__img tint-${w.tint}${s.second ? ' two' : ''}">
      <img src="${src(s.img)}" alt="${s.title}" loading="lazy" data-zoom>
      ${s.second ? `<img src="${src(s.second)}" alt="${s.title} (조정 후)" loading="lazy" data-zoom>` : ''}
    </div>
  </article>`).join('')}
</section>

<section class="pj-end wrap">
  ${w.link ? `<a class="cta link-u" href="${w.link}" target="_blank" rel="noopener">사이트 직접 열어보기 →</a>` : ''}
  ${w.poster ? `<a class="cta link-u" href="${src(w.poster)}" target="_blank" rel="noopener">원본 포스터 크게 보기 →</a>` : ''}
</section>

<section class="pj-next">
  <a class="wrap" href="project.html?p=${next}">
    <span class="micro">다음 작업</span>
    <b class="display">${WORKS[next].title} →</b>
  </a>
</section>`;

// 이미지 확대
const lb = document.getElementById('lb'), lbImg = document.getElementById('lbImg');
document.addEventListener('click', e => {
  const img = e.target.closest('[data-zoom]');
  if (img) { lbImg.src = img.src; lb.showModal(); }
  else if (e.target === lb || e.target === lbImg) lb.close();
});

// FORCE PATH 상세: 이미지 위에 마우스를 올리면 영상 재생
WORKS[k].steps.forEach((s, n) => {
  if (s.video) attachHoverVideo(document.querySelectorAll('.step__img')[n], s.video);
});
