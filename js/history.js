// A Dutch story: one pinned stage, scrubbed by a smoothed scroll position.
//   fleet      slow push in, then the camera dives into the flagship's flag
//   ribbon     a waving Dutch tricolour sweeps across and leaves the portrait behind it
//   portrait   zooms out from Coen's eyes to the framed painting; "Dutch." writes itself in
//   dissolve   the portrait melts into blur and the king comes out of it
//   king       the camera pans down the full-length portrait; credits on a glass panel
//   dive       into the red robe, out onto open blue
//   voyage     fourteen countries light up and join into a constellation
// Without motion (or without this script) the scenes are plain stacked sections.

const story = document.querySelector('.story');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (story && !reduce) {
  const $ = (s) => story.querySelector(s);
  const stage = $('.story__stage');
  const s1 = $('.s1'), s2 = $('.s2'), s3 = $('.s3'), s4 = $('.s4');
  const fleet = $('.s1__art img'), title1 = $('.s1__title'), line1 = $('.s1__line'), hint = $('.scroll-hint');
  const frame2 = $('.s2__frame'), king = $('.s3__art img'), kingArt = $('.s3__art'), frame4 = $('.s4__frame');
  const ribbon = $('.ribbon'), bands = [...ribbon.children];
  const stars = $('.stars');
  story.classList.add('is-live');

  // ---------- helpers ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const out = (t) => 1 - Math.pow(1 - t, 3);
  const inout = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  // scrubbed reveal: rises out of a blur while p moves from a to b, and leaves again between c and d
  const show = (el, p, a, b, c = 2, d = 3) => {
    const t = out(span(p, a, b)) * (1 - span(p, c, d));
    el.style.opacity = t.toFixed(3);
    el.style.transform = `translateY(${((1 - t) * 34).toFixed(1)}px)`;
    el.style.filter = t > .99 ? 'none' : `blur(${((1 - t) * 10).toFixed(1)}px)`;
  };
  // where a point of a cover-fitted image lands on screen, as % of its box (for zoom origins)
  const focal = (img, fx, fy) => {
    const bw = img.clientWidth, bh = img.clientHeight, iw = img.naturalWidth || 1, ih = img.naturalHeight || 1;
    const k = Math.max(bw / iw, bh / ih), cs = getComputedStyle(img).objectPosition.split(' ').map(parseFloat);
    const ox = (bw - iw * k) * (cs[0] / 100), oy = (bh - ih * k) * ((cs[1] ?? 50) / 100);
    return `${((ox + fx * iw * k) / bw * 100).toFixed(2)}% ${((oy + fy * ih * k) / bh * 100).toFixed(2)}%`;
  };

  // split headings so single letters can write themselves in
  const letters = (el) => {
    const out = [];
    el.querySelectorAll('em').forEach((em) => {
      const text = em.textContent; em.textContent = '';
      for (const ch of text) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; em.append(s); out.push(s); }
      em.setAttribute('aria-label', text);
    });
    return out;
  };
  const dutch = letters($('.s2__title')), inGame = letters($('.s3__title')), counting = letters($('.s4__title'));
  const writeIn = (chars, p, a, b) => chars.forEach((c, i) => {
    const t = out(span(p, a + (b - a) * (i / chars.length) * .7, a + (b - a) * ((i + 3) / chars.length)));
    c.style.opacity = t.toFixed(3); c.style.filter = t > .99 ? 'none' : `blur(${((1 - t) * 8).toFixed(1)}px)`;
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
  const dots = COUNTRIES.map(([name, x, y], i) => {
    const g = mk('g', { class: 'star', transform: `translate(${x} ${y})` }, stars);
    mk('circle', { r: 22, class: 'star__glow' }, g); mk('circle', { r: 4.2, class: 'star__dot' }, g);
    const t = mk('text', { x: 16, y: -14, class: 'star__label' }, g); t.textContent = name;
    // how far along the route this country sits
    let len = 0; for (let k = 1; k <= i; k++) len += Math.hypot(COUNTRIES[k][1] - COUNTRIES[k - 1][1], COUNTRIES[k][2] - COUNTRIES[k - 1][2]);
    return { g, at: len / routeLen };
  });

  // ---------- the ribbon: three waving bands crossing the screen on a diagonal ----------
  const A = -32 * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A);
  // a point at distance s along the sweep and u along the band edge
  const pt = (s, u) => [s * ca - u * sa, s * sa + u * ca];
  const edge = (s, W, H, t, flip) => {
    const n = 24, reach = Math.hypot(W, H) * 1.2, pts = [];
    for (let k = 0; k <= n; k++) {
      const u = -reach + (2 * reach * k) / n;
      const wave = Math.sin(u / 170 + t * 2.4) * 26 + Math.sin(u / 61 - t * 3.1) * 7;
      pts.push(pt(s + wave, u));
    }
    return flip ? pts.reverse() : pts;
  };
  const poly = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';

  // ---------- the loop: smoothed scroll drives everything ----------
  let p = 0, visible = true, last = performance.now();
  const target = () => { const r = story.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  p = target();
  const frame = (now) => {
    const dt = Math.min(64, now - last) / 1000; last = now;
    const goal = target();
    p += (goal - p) * (1 - Math.exp(-dt * 7));
    if (Math.abs(goal - p) < 1e-5) p = goal;
    const W = stage.clientWidth, H = stage.clientHeight, t = now / 1000;

    // fleet · push in, then dive into the flag
    const push = out(span(p, 0, .14)), dive = inout(span(p, .13, .22));
    fleet.style.transformOrigin = focal(fleet, .535, .14);
    fleet.style.transform = `scale(${(1 + .18 * push) * (1 + 5 * dive)})`;
    fleet.style.filter = dive > .01 ? `blur(${(dive * 14).toFixed(1)}px) saturate(${1 + dive})` : 'none';
    show(title1, p, -1, 0, .05, .12); show(line1, p, -1, 0, .04, .1);
    hint.style.opacity = 1 - span(p, 0, .03);
    s1.style.visibility = p > .33 ? 'hidden' : '';

    // ribbon · the tricolour sweeps across; the portrait is behind its tail
    const sw = inout(span(p, .18, .33));
    const diag = W * Math.abs(ca) + H * Math.abs(sa), bw = Math.max(W, H) * .2;
    const s0 = Math.min(0, H * sa) - 3 * bw - 80;                     // start: off screen
    const head = lerp(s0, s0 + diag + 3 * bw + 200, sw) + 3 * bw;
    ribbon.setAttribute('viewBox', `0 0 ${W} ${H}`);
    ribbon.style.visibility = sw > 0 && sw < 1 ? 'visible' : 'hidden';
    bands.forEach((b, i) => b.setAttribute('d', poly([...edge(head - i * bw, W, H, t), ...edge(head - (i + 1) * bw, W, H, t, true)])));
    const tail = head - 3 * bw;
    const far = Math.hypot(W, H) * 3;
    s2.style.clipPath = sw >= 1 ? 'none' : `path('${poly([...edge(tail, W, H, t), pt(tail - far, Math.hypot(W, H) * 1.2), pt(tail - far, -Math.hypot(W, H) * 1.2)])}')`;

    // portrait · zoom out from his eyes; "Dutch." writes in
    const zo = out(span(p, .24, .4));
    frame2.style.transformOrigin = '55% 34%';
    frame2.style.transform = `scale(${lerp(3.4, 1, zo)}) rotate(${lerp(-4, 0, zo)}deg)`;
    s2.querySelectorAll('.s2__title, .lede, .meta').forEach((el, i) => show(el, p, .33 + i * .02, .39 + i * .02));
    writeIn(dutch, p, .35, .42);

    // dissolve · portrait melts, king comes out of the blur
    const dz = inout(span(p, .46, .56));
    s2.style.opacity = 1 - dz;
    s2.style.filter = dz > .01 ? `blur(${(dz * 24).toFixed(1)}px)` : 'none';
    s2.style.transform = `scale(${1 + .12 * dz})`;
    s3.style.opacity = dz;
    s3.style.filter = dz < .99 ? `blur(${((1 - dz) * 24).toFixed(1)}px)` : 'none';
    s3.style.transform = `scale(${1.14 - .14 * dz})`;
    s3.style.visibility = p < .45 ? 'hidden' : '';

    // king · pan from face to boots; credits on glass
    const pan = inout(span(p, .5, .76));
    const extra = Math.max(0, king.clientHeight - kingArt.clientHeight);
    king.style.transform = `translateY(${(-extra * pan).toFixed(1)}px) scale(${lerp(1.12, 1, pan)})`;
    show($('.s3__title'), p, .54, .6); writeIn(inGame, p, .56, .63);
    s3.querySelectorAll('.credits li').forEach((li, i) => show(li, p, .58 + i * .018, .63 + i * .018));
    show($('.s3__copy'), p, .52, .57);

    // dive into the red robe, out onto open blue
    const rd = inout(span(p, .76, .84));
    kingArt.style.transformOrigin = '62% 58%';
    kingArt.style.transform = `scale(${1 + 4 * rd})`;
    kingArt.style.filter = rd > .01 ? `blur(${(rd * 18).toFixed(1)}px)` : 'none';
    $('.s3__copy').style.opacity = Math.min(+$('.s3__copy').style.opacity || 1, 1 - span(p, .76, .8));
    s4.style.opacity = span(p, .8, .87);
    s4.style.filter = p < .87 ? `blur(${((1 - span(p, .8, .87)) * 20).toFixed(1)}px)` : 'none';
    s4.style.visibility = p < .79 ? 'hidden' : '';

    // voyage · the frame settles, the route draws, each country lights up as it is reached
    const v = span(p, .85, .99);
    frame4.style.transform = `translateY(${((1 - out(span(p, .83, .92))) * 70).toFixed(1)}px) rotate(${((1 - out(span(p, .83, .92))) * 5).toFixed(2)}deg)`;
    route.style.strokeDashoffset = (routeLen * (1 - v)).toFixed(1);
    dots.forEach((d, i) => {
      const on = out(span(v, d.at - .02, d.at + .06));
      d.g.style.opacity = on.toFixed(3);
      d.g.querySelector('.star__glow').setAttribute('r', (22 + Math.sin(t * 2 + i) * 4).toFixed(1));
    });
    show($('.s4__title'), p, .86, .91); writeIn(counting, p, .88, .95);
    show($('.s4 .lede'), p, .9, .95);

    if (visible) requestAnimationFrame(frame);
  };
  new IntersectionObserver(([en]) => {
    const was = visible; visible = en.isIntersecting;
    if (visible && !was) { last = performance.now(); requestAnimationFrame(frame); }
  }).observe(story);
  requestAnimationFrame(frame);
}
