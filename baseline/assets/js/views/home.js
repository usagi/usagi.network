// assets/js/views/home.js
import { SOURCES } from '../api/config.js';

let __heroRuntime = null;

export async function mount()
{
 console.log('Home page mounted');
 const grid = document.getElementById('latest-grid');
 // Try to render subtle live embed if streaming now
 setupHeroLive().catch(() => { });
 // Prefer the WebGPU hero. Canvas 2D remains a fallback for unsupported browsers.
 if (!document.querySelector('[data-design-hero]')) startHeroVisual().catch(() => { });
 if (!grid) return;
 try
 {
  const { fetchLatestActivity } = await import('../api/aggregate-latest.js?v=20260901-music');
  const items = await fetchLatestActivity();
  if (items.length === 0)
  {
   if (grid.children.length === 0) appendNotice(grid);
   return;
  }
  grid.innerHTML = '';
  items.forEach((it) => grid.appendChild(renderLatestCard(it)));
 } catch (e)
 {
  console.warn('Latest load failed', e);
  if (grid.children.length === 0) appendNotice(grid);
 }
}
async function startHeroVisual()
{
 try
 {
  const { startHeroWebGPU } = await import('../hero-webgpu.js?v=20260702-hero2');
  const runtime = await startHeroWebGPU();
  if (runtime)
  {
   __heroRuntime = runtime;
   return;
  }
 } catch (err)
 {
  console.warn('WebGPU hero unavailable, using canvas fallback', err);
 }
 startHeroAmbient().catch(() => { });
 startHeroLife().catch(() => { });
}

function renderLatestCard(it)
{
 const isPlayable = isPlayableItem(it);
 const isLinkedItem = Boolean(it.url) && !isPlayable;
 const a = document.createElement(isLinkedItem ? 'a' : 'article');
 const cutClass = it.kind === 'clip' ? 'card--clip' : it.kind === 'vod' ? 'card--vod' : it.kind === 'music' ? 'card--track' : it.kind === 'release' ? 'card--release' : 'card--map';
 a.className = `card ${cutClass}`;
 if (isLinkedItem)
 {
  a.href = it.url;
  if (/^https?:\/\//i.test(it.url))
  {
   a.target = '_blank';
   a.rel = 'noopener';
  }
 }
 const tag = it.kind === 'clip' ? 'Clip' : it.kind === 'vod' ? 'VOD' : it.kind === 'music' ? 'Music' : it.kind === 'release' ? 'Release' : (it.provider === 'youtube' ? 'YouTube' : 'Archive');
 const thumb = resolveItemThumb(it);
 a.innerHTML = `
		<div class="card__cut"></div>
		${thumb ? `<img class="card__thumb" src="${thumb}" alt="">` : ''}
		<div class="card__body">
			<span class="card__tag">${tag}</span>
			<h3 class="card__title">${escapeHtml(it.title)}</h3>
			<div class="card__date">${formatActivityDate(it.date)}</div>
		</div>
	`;
 if (isPlayable && !isLinkedItem)
 {
  a.style.cursor = 'pointer';
  a.addEventListener('click', () => openDetailEmbed(it));
 }
 const img = a.querySelector('.card__thumb');
 if (img)
 {
  let tried = 0;
  img.addEventListener('error', () =>
  {
   if (tried === 0)
   {
    tried += 1;
    const alt = buildAltThumb(thumb);
    if (alt && alt !== img.src)
    {
     img.src = alt;
     return;
    }
   }
   img.remove();
  }, { once: false });
 }
 return a;
}

function isPlayableItem(it)
{
 if (!it || !it.id) return false;
 return (it.provider === 'twitch' && (it.kind === 'clip' || it.kind === 'vod'))
  || (it.provider === 'youtube');
}

function resolveItemThumb(it)
{
 let u = it.thumbnail || it.thumbnail_url || it.preview_image_url || '';
 if (!u) return '';
 // Twitch VOD thumbnails may include template tokens.
 if (u.includes('%{width}x%{height}') || u.includes('{width}x{height}'))
 {
  const size = '640x360';
  u = u.replace('%{width}x%{height}', size).replace('{width}x{height}', size);
 }
 return u;
}

function buildAltThumb(url)
{
 const u = String(url || '');
 if (!u) return '';
 // Try a smaller Twitch size as fallback for rare CDN variant misses.
 if (u.includes('640x360')) return u.replace('640x360', '320x180');
 if (u.includes('480x272')) return u.replace('480x272', '260x147');
 return '';
}

function formatActivityDate(value)
{
 const date = new Date(value || '');
 if (Number.isNaN(date.getTime())) return String(value || '');
 return date.toISOString().slice(0, 10);
}

function openDetailEmbed(item)
{
 if (item.provider === 'github' && item.url)
 {
  window.open(item.url, '_blank', 'noopener');
  return;
 }
 const panel = document.getElementById('detail');
 const body = document.getElementById('detail-body');
 if (!panel || !body || !item?.id) return;
 import('../utils/bgm.js').then(mod => mod.pauseIfPlaying?.()).catch(() => { });
 const closeBtn = panel.querySelector('.detail__close');
 body.innerHTML = '';
 const wrap = document.createElement('div');
 wrap.className = 'embed';

 if (item.provider === 'twitch')
 {
  if (item.kind === 'clip')
  {
   wrap.innerHTML = `<iframe src="https://clips.twitch.tv/embed?clip=${encodeURIComponent(item.id)}&parent=${location.hostname}&autoplay=true" height="360" width="640" allowfullscreen></iframe>`;
  } else
  {
   wrap.innerHTML = `<iframe src="https://player.twitch.tv/?video=${encodeURIComponent(item.id)}&parent=${location.hostname}&autoplay=true" height="360" width="640" allowfullscreen></iframe>`;
  }
 } else if (item.provider === 'youtube')
 {
  wrap.innerHTML = `<iframe width="640" height="360" src="https://www.youtube.com/embed/${encodeURIComponent(item.id)}" title="YouTube video" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
 }

 body.appendChild(wrap);
 panel.hidden = false;
 closeBtn?.addEventListener('click', () => { panel.hidden = true; body.innerHTML = ''; }, { once: true });
}

function appendNotice(grid)
{
 const card = document.createElement('article');
 card.className = 'card card--map';
 card.innerHTML = `
		<div class="card__cut"></div>
		<div class="card__body">
			<span class="card__tag">お知らせ</span>
			<h3 class="card__title">USAGI.NETWORK 公式ウェブサイトの再建が進行中です。自動更新コンテンツは準備中。</h3>
			<div class="card__date">${new Date().toISOString().slice(0, 10)}</div>
		</div>
	`;
 grid.appendChild(card);
}

function escapeHtml(str)
{
 return String(str)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');
}
export function unmount()
{
 // 必要ならイベント解除・DOM掃除
 try { __heroRuntime?.stop?.(); __heroRuntime = null; } catch { }
 try { __lifeStop?.(); __lifeStop = null; } catch { }
 try { __ambientStop?.(); __ambientStop = null; } catch { }
}
export default { mount, unmount };

// --- Hero live widget (Twitch Embed JS API, event-driven ONLINE/OFFLINE) ---
async function setupHeroLive()
{
 const el = document.getElementById('hero-live');
 if (!el) return;
 const channel = SOURCES.twitch?.channel || 'usaginetwork';
 // Load Twitch embed JS if needed
 if (!(window.Twitch && window.Twitch.Player))
 {
  await new Promise((resolve, reject) =>
  {
   const s = document.createElement('script');
   s.src = 'https://player.twitch.tv/js/embed/v1.js';
   s.onload = resolve; s.onerror = reject; document.head.appendChild(s);
  }).catch(() => { });
 }
 if (!(window.Twitch && window.Twitch.Player)) return;
 // Ensure container is empty and hidden initially
 el.classList.remove('is-active');
 el.setAttribute('aria-hidden', 'true');
 el.innerHTML = '';
 const host = location.hostname || 'localhost';
 const parents = [host];
 if (host !== 'localhost') parents.push('localhost');
 if (host !== '127.0.0.1') parents.push('127.0.0.1');
 // Instantiate player into the existing container element by id
 const player = new window.Twitch.Player('hero-live', {
  channel,
  width: '100%',
  height: '100%',
  parent: parents,
  autoplay: true,
  muted: true,
  theme: 'dark',
 });
 // When stream goes online: show panel and pause site BGM
 player.addEventListener(window.Twitch.Player.ONLINE, () =>
 {
  el.classList.add('is-active');
  el.removeAttribute('aria-hidden');
  import('../utils/bgm.js').then(m => m.pauseIfPlaying?.()).catch(() => { });
 });
 // When stream goes offline: hide panel
 player.addEventListener(window.Twitch.Player.OFFLINE, () =>
 {
  el.classList.remove('is-active');
  el.setAttribute('aria-hidden', 'true');
 });
}

// --- Hero Ambient (flow-field particle background) ---
let __ambientStop = null;
async function waitForHeroBox(hero)
{
 for (let i = 0; i < 30; i++)
 {
  const r = hero.getBoundingClientRect();
  if (r.width > 0 && r.height > 0) return r;
  await new Promise(resolve => requestAnimationFrame(resolve));
 }
 return hero.getBoundingClientRect();
}

async function startHeroAmbient()
{
 try
 {
  try { __ambientStop?.(); __ambientStop = null; } catch { }
  const cvs = document.getElementById('hero-ambient');
  if (!cvs) return;
  const hero = cvs.closest('.hero');
  const ctx = cvs.getContext('2d', { alpha: true });
  if (!ctx || !hero) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const prefersReduce = matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
  await waitForHeroBox(hero);
  function resize()
  {
   const r = hero.getBoundingClientRect();
   if (r.width <= 0 || r.height <= 0) return false;
   cvs.width = Math.floor(r.width * dpr);
   cvs.height = Math.floor(r.height * dpr);
   cvs.style.width = r.width + 'px';
   cvs.style.height = r.height + 'px';
   return true;
  }
  if (!resize()) return;
  let rafId = 0;
  // Flow-field based on simple sine noise; many particles leave soft trails
  const count = prefersReduce ? 600 : 1400;
  const speed = prefersReduce ? 0.35 * dpr : 0.55 * dpr;
  const fade = prefersReduce ? 0.08 : 0.05; // trail persistence
  const hueBase = 190; // cyan→teal range fits site theme
  const particles = new Array(count).fill(0).map(() => ({
   x: Math.random() * cvs.width,
   y: Math.random() * cvs.height,
   vx: 0,
   vy: 0,
   life: Math.random() * 200 + 200,
   hue: hueBase + Math.random() * 30,
  }));
  function field(x, y, t)
  {
   const nx = x / cvs.width * 3.0;
   const ny = y / cvs.height * 3.0;
   // angle varies smoothly across space/time
   const a = Math.sin(nx * 2.1 + t * 0.0005) + Math.sin(ny * 1.7 - t * 0.0008) + Math.sin((nx + ny) * 1.3 + t * 0.0003);
   return a * 0.9; // radians-ish
  }
  function step(ts)
  {
   for (const p of particles)
   {
    if (--p.life < 0)
    {
     p.x = Math.random() * cvs.width; p.y = Math.random() * cvs.height; p.vx = 0; p.vy = 0; p.life = Math.random() * 200 + 200; p.hue = hueBase + Math.random() * 30;
    }
    const a = field(p.x, p.y, ts);
    p.vx += Math.cos(a) * 0.06; // small acceleration along field
    p.vy += Math.sin(a) * 0.06;
    // speed cap
    const vmax = speed;
    const v = Math.hypot(p.vx, p.vy) || 1e-6;
    p.vx = p.vx / v * vmax;
    p.vy = p.vy / v * vmax;
    const x0 = p.x, y0 = p.y;
    p.x += p.vx; p.y += p.vy;
    // wrap
    if (p.x < 0) p.x += cvs.width; else if (p.x >= cvs.width) p.x -= cvs.width;
    if (p.y < 0) p.y += cvs.height; else if (p.y >= cvs.height) p.y -= cvs.height;
    // draw segment
    ctx.strokeStyle = `hsla(${p.hue}, 90%, 56%, ${prefersReduce ? 0.05 : 0.035})`;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(p.x, p.y); ctx.stroke();
   }
  }
  function draw(ts)
  {
   // fade previous frame for trails
   ctx.globalCompositeOperation = 'source-over';
   ctx.fillStyle = `rgba(0,0,0,${fade})`;
   ctx.fillRect(0, 0, cvs.width, cvs.height);
   // draw lines using screen to glow a bit
   ctx.globalCompositeOperation = 'screen';
   ctx.lineWidth = dpr < 2 ? 0.8 : 0.7; // thin lines; retina slightly thinner
   step(ts);
   ctx.globalCompositeOperation = 'source-over';
  }
  function tick(ts) { draw(ts); rafId = requestAnimationFrame(tick); }
  rafId = requestAnimationFrame(tick);
  const onResize = () => { cancelAnimationFrame(rafId); resize(); ctx.clearRect(0, 0, cvs.width, cvs.height); rafId = requestAnimationFrame(tick); };
  window.addEventListener('resize', onResize);
  __ambientStop = () => { cancelAnimationFrame(rafId); window.removeEventListener('resize', onResize); ctx.clearRect(0, 0, cvs.width, cvs.height); };
 } catch { }
}

// --- Hero Game of Life (subtle, glowing) ---
let __lifeStop = null;
async function startHeroLife()
{
 try
 {
  try { __lifeStop?.(); __lifeStop = null; } catch { }
  const cvs = document.getElementById('hero-life');
  if (!cvs) return;
  const hero = cvs.closest('.hero');
  const ctx = cvs.getContext('2d', { alpha: true });
  if (!ctx || !hero) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const prefersReduce = matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
  await waitForHeroBox(hero);
  function resize()
  {
   const r = hero.getBoundingClientRect();
   if (r.width <= 0 || r.height <= 0) return false;
   cvs.width = Math.floor(r.width * dpr);
   cvs.height = Math.floor(r.height * dpr);
   cvs.style.width = r.width + 'px';
   cvs.style.height = r.height + 'px';
   return true;
  }
  if (!resize()) return;
  let rafId = 0;
  const cellSize = prefersReduce ? 10 : 8; // px at CSS pixel
  const w = () => Math.floor(cvs.width / (cellSize * dpr));
  const h = () => Math.floor(cvs.height / (cellSize * dpr));
  let grid = new Uint8Array(w() * h());
  function seed()
  {
   for (let i = 0; i < grid.length; i++) grid[i] = Math.random() < 0.24 ? 1 : 0;
  }
  function idx(x, y) { return y * w() + x; }
  function step()
  {
   const nw = w(), nh = h();
   const next = new Uint8Array(nw * nh);
   for (let y = 0; y < nh; y++)
   {
    for (let x = 0; x < nw; x++)
    {
     let n = 0;
     for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy)
     {
      const xx = (x + dx + nw) % nw, yy = (y + dy + nh) % nh; n += grid[idx(xx, yy)];
     }
     const alive = grid[idx(x, y)] === 1;
     next[idx(x, y)] = (alive && (n === 2 || n === 3)) || (!alive && n === 3) ? 1 : 0;
    }
   }
   grid = next;
  }
  // Offscreen accumulation for trails
  const accum = document.createElement('canvas');
  const actx = accum.getContext('2d', { alpha: true });
  function sizeAccum() { accum.width = cvs.width; accum.height = cvs.height; }
  sizeAccum();

  // Simple pseudo-noise (sum of sines)
  function snoise(x, y, t)
  {
   return (
    Math.sin(x * 0.9 + t * 0.0008) +
    Math.sin(y * 1.1 + t * 0.0011) +
    Math.sin((x + y) * 0.5 + t * 0.0006)
   ) / 3; // -1..1
  }
  // Gradient mapper (cyan→amber range)
  function colorAt(u)
  { // u: 0..1
   const hue = 198 + 24 * u + 12 * Math.sin(u * 6.283);
   const sat = 96;
   const light = 38 + 24 * u;
   return `hsla(${hue}, ${sat}%, ${light}%, 0.96)`;
  }
  // Tiny bokeh particles
  const particles = []; const pCount = prefersReduce ? 0 : 24;
  for (let i = 0; i < pCount; i++)
  {
   particles.push({
    x: Math.random() * cvs.width,
    y: Math.random() * cvs.height,
    r: (Math.random() * 8 + 6) * dpr,
    vx: (Math.random() * 0.4 - 0.2) * dpr,
    vy: (Math.random() * 0.3 - 0.15) * dpr,
    a: Math.random() * 0.15 + 0.06,
   });
  }

  function draw(t)
  {
   const nw = w(), nh = h();
   const cs = cellSize * dpr;
   const wave = (Math.sin(t / 1800) + 1) / 2; // 0..1
   // fade the accumulation slightly
   actx.globalCompositeOperation = 'source-over';
   actx.fillStyle = prefersReduce ? 'rgba(0,0,0,0.11)' : 'rgba(0,0,0,0.065)';
   actx.fillRect(0, 0, accum.width, accum.height);
   // draw alive cells to accumulation with gradient + noise modulation
   for (let y = 0; y < nh; y++)
   {
    for (let x = 0; x < nw; x++)
    {
     if (grid[idx(x, y)])
     {
      const nx = x / nw * 12, ny = y / nh * 12;
      const n = (snoise(nx, ny, t) + 1) / 2; // 0..1
      const u = Math.min(1, Math.max(0, 0.2 + 0.6 * wave + 0.4 * n));
      actx.fillStyle = colorAt(u);
      actx.fillRect(Math.floor(x * cs), Math.floor(y * cs), Math.ceil(cs - 1), Math.ceil(cs - 1));
     }
    }
   }
   // Blit accumulation with slight blur to main canvas
   ctx.clearRect(0, 0, cvs.width, cvs.height);
   if (!prefersReduce) { ctx.filter = 'blur(1.2px)'; }
   ctx.drawImage(accum, 0, 0);
   ctx.filter = 'none';
   // Caustic diagonal sweeps
   if (!prefersReduce)
   {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(cvs.width * 0.3, cvs.height * 0.2);
    ctx.rotate(-Math.PI / 9);
    const grad = ctx.createLinearGradient(0, -80, 0, 80);
    grad.addColorStop(0, 'rgba(247,211,84,0)');
    grad.addColorStop(0.5, 'rgba(247,211,84,0.06)');
    grad.addColorStop(1, 'rgba(247,211,84,0)');
    ctx.fillStyle = grad; ctx.fillRect(-cvs.width, -2, cvs.width * 2, 4);
    ctx.restore();
   }
   // Bokeh particles
   if (particles.length)
   {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const p of particles)
    {
     p.x += p.vx; p.y += p.vy;
     if (p.x < -20) p.x = cvs.width + 20; if (p.x > cvs.width + 20) p.x = -20;
     if (p.y < -20) p.y = cvs.height + 20; if (p.y > cvs.height + 20) p.y = -20;
     const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
     rg.addColorStop(0, `rgba(0,229,255,${p.a})`);
     rg.addColorStop(1, 'rgba(0,229,255,0)');
     ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
   }
   // Vignette
   ctx.save();
   const vg = ctx.createRadialGradient(cvs.width * 0.5, cvs.height * 0.55, Math.min(cvs.width, cvs.height) * 0.2, cvs.width * 0.5, cvs.height * 0.55, Math.hypot(cvs.width, cvs.height) * 0.6);
   vg.addColorStop(0, 'rgba(0,0,0,0)');
   vg.addColorStop(0.72, 'rgba(0,0,0,0.10)');
   vg.addColorStop(1, 'rgba(0,0,0,0.34)');
   ctx.fillStyle = vg; ctx.fillRect(0, 0, cvs.width, cvs.height);
   ctx.restore();
  }
  let last = 0, acc = 0;
  function tick(ts)
  {
   if (!last) last = ts; const dt = ts - last; last = ts; acc += dt;
   if (acc > (prefersReduce ? 180 : 100)) { step(); acc = 0; }
   draw(ts);
   rafId = requestAnimationFrame(tick);
  }
  seed();
  rafId = requestAnimationFrame(tick);
  const onResize = () => { cancelAnimationFrame(rafId); resize(); sizeAccum(); grid = new Uint8Array(w() * h()); seed(); rafId = requestAnimationFrame(tick); };
  window.addEventListener('resize', onResize);
  __lifeStop = () => { cancelAnimationFrame(rafId); window.removeEventListener('resize', onResize); ctx.clearRect(0, 0, cvs.width, cvs.height); };
 } catch { }
}
