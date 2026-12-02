// A Dutch story: one pinned stage, scrubbed by a smoothed scroll position.
//   fleet      slow push in, then the camera dives into the flagship's flag
//   ribbon     a waving Dutch tricolour sweeps across and leaves Coen's portrait behind it
//   portrait   zooms out from his eyes to the framed painting
//   dissolve   melts into the winter landscape; the camera travels across the ice
//   iris       opens onto The Night Watch; the camera closes in on the captain
//   to black   the militia sinks into darkness and the milkmaid steps out of it
//   rise       the king's green room slides up; the camera pans down his portrait
//   dive       into the red robe, out onto open blue: fourteen countries join up
// Without motion (or without this script) the scenes are plain stacked sections.

const story = document.querySelector('.story');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (story && !reduce) {
  const $ = (s, r = story) => r.querySelector(s);
  const $$ = (s, r = story) => [...r.querySelectorAll(s)];
  const stage = $('.story__stage');
  const [s1, s2, s3, s4, s5, s6, s7] = [1, 2, 3, 4, 5, 6, 7].map((n) => $('.s' + n));
  const fleet = $('.s1 .cover img');
  const frame2 = $('.s2__frame');
  const ice = $('.s3 .cover img');
  const watch = $('.s4 .cover img');
  const milk = $('.s5__art img');
  const kingArt = $('.s6__art'), king = $('.s6__art img');
  const frame7 = $('.s7__frame');
  const ribbon = $('.ribbon'), bands = [...ribbon.children];
  const stars = $('.stars');

  // ---------- helpers ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const out = (t) => 1 - Math.pow(1 - t, 3);
  const inout = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const blur = (px) => (px > .05 ? `blur(${px.toFixed(1)}px)` : 'none');
  // scrubbed reveal: rises out of a blur while p moves from a to b, and leaves again between c and d
  const show = (el, p, a, b, c = 2, d = 3) => {
    if (!el) return;
    const t = out(span(p, a, b)) * (1 - span(p, c, d));
    el.style.opacity = t.toFixed(3);
    el.style.transform = `translateY(${((1 - t) * 34).toFixed(1)}px)`;
    el.style.filter = blur((1 - t) * 10);
  };
  const vis = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };
  // where a point of a cover-fitted image lands, as a transform-origin within its box
  const focal = (img, fx, fy) => {
    const bw = img.clientWidth, bh = img.clientHeight, iw = img.naturalWidth || 1, ih = img.naturalHeight || 1;
    const k = Math.max(bw / iw, bh / ih), cs = getComputedStyle(img).objectPosition.split(' ').map(parseFloat);
    const ox = (bw - iw * k) * ((cs[0] ?? 50) / 100), oy = (bh - ih * k) * ((cs[1] ?? 50) / 100);
    return `${((ox + fx * iw * k) / bw * 100).toFixed(2)}% ${((oy + fy * ih * k) / bh * 100).toFixed(2)}%`;
  };

  // italic words write themselves in, letter by letter
  const letters = {};
  $$('.title').forEach((h) => {
    const chars = [];
    h.querySelectorAll('em').forEach((em) => {
      const text = em.textContent; em.textContent = ''; em.setAttribute('aria-label', text);
      for (const ch of text) { const s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = ch; em.append(s); chars.push(s); }
    });
    letters[h.id] = chars;
  });
  const writeIn = (id, p, a, b) => (letters[id] || []).forEach((c, i, all) => {
    const t = out(span(p, a + (b - a) * (i / all.length) * .7, a + (b - a) * ((i + 3) / all.length)));
    c.style.opacity = t.toFixed(3); c.style.filter = blur((1 - t) * 8);
  });

  // ---------- the constellation: fourteen countries ----------
  const COUNTRIES = [['United States', 120, 300], ['Portugal', 300, 400], ['United Kingdom', 360, 210], ['France', 420, 330], ['Netherlands', 470, 230],
    ['Luxembourg', 500, 300], ['Germany', 560, 250], ['Switzerland', 520, 370], ['Italy', 600, 430], ['Austria', 640, 340],
    ['Denmark', 590, 160], ['Norway', 640, 70], ['Sweden', 720, 110], ['Finland', 820, 80]];
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.append(n); return n; };
  const route = mk('path', { class: 'stars__route', d: 'M' + COUNTRIES.map(([, x, y]) => `${x} ${y}`).join(' L') }, stars);
  const routeLen = route.getTotalLength();
  route.style.strokeDasharray = routeLen;
  let walked = 0;
  const dots = COUNTRIES.map(([name, x, y], i) => {
    if (i) walked += Math.hypot(x - COUNTRIES[i - 1][1], y - COUNTRIES[i - 1][2]);
    const g = mk('g', { class: 'star', transform: `translate(${x} ${y})` }, stars);
    const glow = mk('circle', { r: 22, class: 'star__glow' }, g); mk('circle', { r: 6, class: 'star__dot' }, g);
    mk('text', { x: 16, y: -14, class: 'star__label' }, g).textContent = name;
    return { g, glow, at: walked / routeLen };
  });

  // ---------- the ribbon: three waving bands crossing the screen on a diagonal ----------
  const A = -32 * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A);
  const pt = (s, u) => [s * ca - u * sa, s * sa + u * ca];
  const edge = (s, W, H, t, flip) => {
    const n = 24, reach = Math.hypot(W, H) * 1.2, pts = [];
    for (let k = 0; k <= n; k++) {
      const u = -reach + (2 * reach * k) / n;
      pts.push(pt(s + Math.sin(u / 170 + t * 2.4) * 26 + Math.sin(u / 61 - t * 3.1) * 7, u));
    }
    return flip ? pts.reverse() : pts;
  };
  const poly = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';

  // the winter landscape is sized so the camera has room to travel across it
  const sizeIce = () => {
    const W = stage.clientWidth, H = stage.clientHeight, r = (ice.naturalWidth || 2400) / (ice.naturalHeight || 1391);
    const h = Math.max(H, (W * 1.45) / r);
    ice.style.height = h + 'px'; ice.style.width = h * r + 'px'; ice.dataset.travel = Math.max(0, h * r - W); ice.dataset.drop = Math.max(0, h - H);
  };
  if (ice.complete) sizeIce(); else ice.addEventListener('load', sizeIce);
  addEventListener('resize', sizeIce);

  // ---------- the loop: a smoothed scroll position drives everything ----------
  let p = 0, visible = true, last = performance.now();
  const target = () => { const r = story.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  p = target();
  const frame = (now) => {
    const dt = Math.min(64, now - last) / 1000; last = now;
    const goal = target();
    p += (goal - p) * (1 - Math.exp(-dt * 7));
    if (Math.abs(goal - p) < 1e-5) p = goal;
    const W = stage.clientWidth, H = stage.clientHeight, t = now / 1000;

    // 1 · fleet: push in, then dive into the flag
    vis(s1, p < .16);
    const push = out(span(p, 0, .06)), dive = inout(span(p, .055, .1));
    fleet.style.transformOrigin = focal(fleet, .535, .14);
    fleet.style.transform = `scale(${(1 + .18 * push) * (1 + 5 * dive)})`;
    fleet.style.filter = dive > .01 ? `blur(${(dive * 14).toFixed(1)}px) saturate(${1 + dive})` : 'none';
    show($('.s1__title'), p, -1, 0, .02, .05); show($('.s1__line'), p, -1, 0, .015, .04);
    $('.scroll-hint').style.opacity = 1 - span(p, 0, .012);

    // ribbon: the tricolour sweeps across; the portrait lies behind its tail
    const sw = inout(span(p, .085, .15));
    const diag = W * Math.abs(ca) + H * Math.abs(sa), bw = Math.max(W, H) * .2;
    const s0 = Math.min(0, H * sa) - 3 * bw - 80;
    const head = lerp(s0, s0 + diag + 3 * bw + 200, sw) + 3 * bw;
    ribbon.setAttribute('viewBox', `0 0 ${W} ${H}`);
    vis(ribbon, sw > 0 && sw < 1);
    if (sw > 0 && sw < 1) bands.forEach((b, i) => b.setAttribute('d', poly([...edge(head - i * bw, W, H, t), ...edge(head - (i + 1) * bw, W, H, t, true)])));
    const tail = head - 3 * bw, far = Math.hypot(W, H) * 3, reach = Math.hypot(W, H) * 1.2;
    s2.style.clipPath = sw >= 1 ? 'none' : `path('${poly([...edge(tail, W, H, t), pt(tail - far, reach), pt(tail - far, -reach)])}')`;

    // 2 · portrait: zoom out from his eyes, then melt away into blur
    vis(s2, p > .08 && p < .3);
    const zo = out(span(p, .11, .19));
    frame2.style.transformOrigin = '55% 34%';
    frame2.style.transform = `scale(${lerp(3.4, 1, zo)}) rotate(${lerp(-4, 0, zo)}deg)`;
    $$('.s2__copy > *').forEach((el, i) => show(el, p, .155 + i * .01, .185 + i * .01));
    writeIn('s2-title', p, .165, .2);
    const d1 = inout(span(p, .23, .28));
    s2.style.opacity = 1 - d1; s2.style.filter = blur(d1 * 24); s2.style.transform = `scale(${1 + .12 * d1})`;

    // 3 · ice: out of the blur, the camera travels across the frozen river
    vis(s3, p > .22 && p < .47);
    s3.style.opacity = d1; s3.style.filter = blur((1 - d1) * 24);
    const travel = inout(span(p, .25, .42));
    ice.style.transformOrigin = '0 0';
    ice.style.transform = `translate3d(${(-(+ice.dataset.travel || 0) * travel).toFixed(1)}px, ${(-(+ice.dataset.drop || 0) * (.2 + .6 * travel)).toFixed(1)}px, 0) scale(${lerp(1.08, 1, travel)})`;
    show($('.s3__copy'), p, .29, .33);
    $$('.s3 .rows li').forEach((li, i) => show(li, p, .31 + i * .01, .34 + i * .01));
    writeIn('s3-title', p, .3, .34);

    // iris onto The Night Watch; close in on the captain; sink into the dark
    vis(s4, p > .39 && p < .62);
    const iris = inout(span(p, .4, .46));
    s4.style.clipPath = iris >= 1 ? 'none' : `circle(${(iris * 120).toFixed(2)}% at 50% 55%)`;
    const close = inout(span(p, .43, .58));
    watch.style.transformOrigin = focal(watch, .5, .58);
    watch.style.transform = `scale(${lerp(1.25, 1.75, close)})`;
    show($('.s4__copy'), p, .46, .5, .53, .56);
    $$('.s4 .rows li, .s4 .panel__link').forEach((el, i) => show(el, p, .47 + i * .01, .5 + i * .01));
    writeIn('s4-title', p, .47, .51);
    const dark = span(p, .54, .59);
    watch.style.filter = dark > .001 ? `brightness(${(1 - dark).toFixed(3)})` : 'none';

    // 5 · the milkmaid steps out of the dark; the camera leans in towards the pouring milk
    vis(s5, p > .56 && p < .78);
    const light = out(span(p, .58, .63));
    s5.style.opacity = light; s5.style.filter = light < 1 ? `brightness(${light.toFixed(3)})` : 'none';
    const lean = inout(span(p, .59, .74));
    milk.style.transformOrigin = '42% 52%';
    milk.style.transform = `scale(${lerp(1, 1.22, lean)})`;
    $$('.s5__copy > *').forEach((el, i) => show(el, p, .62 + i * .01, .66 + i * .01));
    writeIn('s5-title', p, .63, .67);

    // 6 · the king's green room rises; the camera pans down his portrait
    vis(s6, p > .7 && p < .92);
    const rise = inout(span(p, .71, .76));
    s6.style.transform = `translateY(${((1 - rise) * 100).toFixed(2)}%)`;
    s5.style.transform = `scale(${1 - .08 * rise})`;
    const pan = inout(span(p, .74, .86)), extra = Math.max(0, king.clientHeight - kingArt.clientHeight);
    king.style.transform = `translateY(${(-extra * pan).toFixed(1)}px) scale(${lerp(1.12, 1, pan)})`;
    show($('.s6__copy'), p, .76, .8, .86, .88);
    $$('.s6 .works li').forEach((li, i) => show(li, p, .78 + i * .012, .81 + i * .012));
    writeIn('s6-title', p, .77, .81);
    const robe = inout(span(p, .86, .9));
    kingArt.style.transformOrigin = '62% 58%';
    kingArt.style.transform = `scale(${1 + 4 * robe})`;
    kingArt.style.filter = blur(robe * 18);

    // 7 · open blue: the frame settles, the route draws, each country lights up
    vis(s7, p > .88);
    const blue = span(p, .89, .93);
    s7.style.opacity = blue; s7.style.filter = blur((1 - blue) * 20);
    const settle = out(span(p, .9, .95));
    frame7.style.transform = `translateY(${((1 - settle) * 70).toFixed(1)}px) rotate(${((1 - settle) * 5).toFixed(2)}deg)`;
    const v = span(p, .92, .995);
    route.style.strokeDashoffset = (routeLen * (1 - v)).toFixed(1);
    dots.forEach((d, i) => { d.g.style.opacity = out(span(v, d.at - .02, d.at + .06)).toFixed(3); d.glow.setAttribute('r', (22 + Math.sin(t * 2 + i) * 4).toFixed(1)); });
    show($('.s7__copy .title'), p, .91, .95); writeIn('s7-title', p, .93, .97);
    show($('.s7 .lede'), p, .94, .97);

    if (visible) requestAnimationFrame(frame);
  };
  new IntersectionObserver(([en]) => {
    const was = visible; visible = en.isIntersecting;
    if (visible && !was) { last = performance.now(); requestAnimationFrame(frame); }
  }).observe(story);
  requestAnimationFrame(frame);
}
