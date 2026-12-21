// 연도 자동
document.querySelectorAll('.year').forEach(el => el.textContent = new Date().getFullYear());

// ── 진짜 그림 넣기 (works/works.js 목록 → 자리표시와 교체) ──
const W = window.WORKS || {};
function picture(item, alt) {
  const img = new Image(item.w, item.h);
  img.loading = 'lazy';
  img.src = item.src;
  img.dataset.full = item.full;
  img.alt = item.caption || alt || '';
  return img;
}
// 스케치북: 폴더에 있는 만큼 카드를 새로 만듦
for (const key of ['paper', 'digital', 'team']) {
  if (!W[key]?.length) continue;
  document.querySelector(`[data-panel="${key}"], [data-list="${key}"]`).replaceChildren(...W[key].map(item => {
    const card = document.createElement('figure');
    card.className = 'card';
    if (item.wide) {
      card.classList.add('wide');
      item.src = item.full;   // 크게 깔리니까 큰 파일로
    }
    card.append(picture(item, 'Sketch'));
    const cap = document.createElement('figcaption');
    cap.append(item.caption);
    if (item.year) {
      const yr = document.createElement('span');
      yr.className = 'yr';
      yr.textContent = item.year;
      cap.append(' ', yr);
    }
    if (cap.textContent.trim()) card.append(cap); else card.classList.add('no-cap');
    return card;
  }));
}
// 자리가 정해진 곳: 순서대로 자리표시와 교체
document.querySelectorAll('[data-slot]').forEach(box => {
  const holes = box.querySelectorAll('.ph, .shot-body');
  (W[box.dataset.slot] || []).forEach((item, i) => holes[i]?.replaceWith(picture(item, box.dataset.alt)));
  // 그림이 칸보다 적으면 남는 자리표시는 지움
  if (W[box.dataset.slot]?.length) box.querySelectorAll('.card:has(> .ph)').forEach(c => c.remove());
});

// ── 영상: index.html의 data-youtube에 주소나 ID를 넣으면 재생기로 바뀜 ──
document.querySelectorAll('.screen[data-youtube]').forEach(box => {
  const id = box.dataset.youtube.match(/(?:^|v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})(?:$|[?&#])/)?.[1];
  // 파일로 직접 열면(file://) 유튜브가 재생을 막아서 원본 mp4를 그대로 씀
  if (!id || location.protocol === 'file:') return;
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
  frame.title = box.dataset.title;
  frame.allow = 'fullscreen; encrypted-media; picture-in-picture';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allowFullscreen = true;
  box.replaceChildren(frame);
});

// ── 자리표시 스케치 그리기 (진짜 그림 넣으면 이 부분은 신경 안 써도 됨) ──
function rand(seed) {
  let s = seed % 2147483647 || 1;
  return () => (s = s * 16807 % 2147483647) / 2147483647;
}
function scribble(el) {
  const [rw, rh] = (el.dataset.ratio || '4/5').split('/').map(Number);
  const W = 400, H = Math.round(400 * rh / rw);
  const r = rand(+el.dataset.seed * 7919 + 13);
  const f = n => n.toFixed(1);
  let out = '';

  // 제스처 선 몇 개
  const cx = W * (.35 + r() * .3), cy = H * (.35 + r() * .3);
  for (let i = 0; i < 6; i++) {
    let x = cx + (r() - .5) * W * .5, y = cy + (r() - .5) * H * .5;
    let d = `M${f(x)} ${f(y)}`;
    for (let k = 0; k < 3; k++) {
      const nx = cx + (r() - .5) * W * .7, ny = cy + (r() - .5) * H * .75;
      d += ` Q${f((x + nx) / 2 + (r() - .5) * 120)} ${f((y + ny) / 2 + (r() - .5) * 120)} ${f(nx)} ${f(ny)}`;
      x = nx; y = ny;
    }
    out += `<path d="${d}" stroke-width="${(.8 + r() * 1.6).toFixed(2)}" opacity="${(.35 + r() * .5).toFixed(2)}"/>`;
  }
  // 동그라미 하나 (머리/형태 잡기 느낌)
  out += `<ellipse cx="${f(cx + (r() - .5) * 60)}" cy="${f(cy - H * .18)}" rx="${f(28 + r() * 22)}" ry="${f(30 + r() * 22)}" stroke-width="1.3" opacity=".7"/>`;
  // 해칭
  const hx = W * (.15 + r() * .4), hy = H * (.6 + r() * .25);
  for (let j = 0; j < 9; j++) {
    out += `<line x1="${f(hx + j * 8)}" y1="${f(hy)}" x2="${f(hx + j * 8 + 22)}" y2="${f(hy - 34)}" stroke-width=".9" opacity=".45"/>`;
  }
  el.style.aspectRatio = `${rw} / ${rh}`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" fill="none" stroke="#1d1b1f" stroke-linecap="round">${out}</svg>`;
}
document.querySelectorAll('.ph').forEach(scribble);

// ── 손그림 / 디지털 탭 ──
const tabs = document.querySelectorAll('.tab');
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(t => {
    const on = t === tab;
    t.classList.toggle('on', on);
    t.setAttribute('aria-selected', on);
  });
  document.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== tab.dataset.t);
}));

// ── 비교 슬라이더 ──
document.querySelectorAll('.compare').forEach(box => {
  const input = box.querySelector('input');
  const set = () => {
    box.style.setProperty('--pos', input.value + '%');
    box.style.setProperty('--pos-n', input.value / 100);
  };
  input.addEventListener('input', set);
  set();
});

// ── 크게 보기 ──
const lb = document.querySelector('.lightbox');
const lbBody = lb.querySelector('.lb-body');
const lbCap = lb.querySelector('.lb-cap');
document.querySelectorAll('.card').forEach(card => card.addEventListener('click', () => {
  const art = card.querySelector('img, .ph');
  lbBody.innerHTML = '';
  const big = art.cloneNode(true);
  if (big.dataset.full) {          // 크게 볼 땐 1600px짜리로
    big.removeAttribute('width');
    big.removeAttribute('height');
    big.loading = 'eager';
    big.src = big.dataset.full;
  }
  lbBody.appendChild(big);
  lbCap.textContent = card.querySelector('figcaption')?.textContent || '';
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
}));
function closeLb() { lb.hidden = true; document.body.style.overflow = ''; }
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-close')) closeLb(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
