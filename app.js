(() => {
const C = CONFIG, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, SM = innerWidth < 700;
const D = RM ? 0 : 1, rnd = (a, b) => a + Math.random() * (b - a);
const bday = new Date(C.birthday + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
document.title = C.sisterName + "'s Little Universe";

/* ---------- text from config ---------- */
$('#t1').innerHTML = `${C.sisterName}'s<em>Little Universe</em>`;
$('#bd').textContent = `Made for you by ${C.brotherName.toLowerCase()}, for your birthday on ${bday}.`;
$('#pt').innerHTML = `${C.promise.title[0]}<br><em>${C.promise.title[1]}</em><br>${C.promise.title[2]}`;
$('#pp').textContent = C.promise.text; $('#pq').textContent = C.promise.question; $('#goPromise').textContent = C.promise.button;
$('#fm').textContent = C.finalMessage; $('#cr').textContent = C.credit;
$('#lg').textContent = C.letter.greeting; $('#lc').textContent = C.letter.closing; $('#ls').textContent = C.brotherName;
$('#la').textContent = C.letter.afterLine; $('#lh').src = C.photos[5].src;
$('#ll').innerHTML = C.letter.lines.map(l => `<p></p>`).join('');
$$('#ll p').forEach((p, i) => p.textContent = C.letter.lines[i]);
$$('#lg,#ll p,#lc,#ls,#lh,#la,#paperGo').forEach(e => e.dataset.l = 1);
C.photos.forEach(p => { const i = new Image(); i.src = p.src; });
$('#coll').innerHTML = C.photos.map(p => `<img src="${p.src}" alt="${p.cap}">`).join('');

/* ---------- audio (starts only after first tap) ---------- */
let ac, master, muted = false, vol = .6, mt;
const hz = n => 440 * 2 ** ((n - 69) / 12);
function tone(f, t, d, type = 'sine', g = .07) {
  const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f;
  a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .03); a.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(a); a.connect(master); o.start(t); o.stop(t + d + .05);
}
function noise(d, g, hp) {
  const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain();
  s.buffer = b; f.type = 'highpass'; f.frequency.value = hp; a.gain.value = g; s.connect(f); f.connect(a); a.connect(master); s.start();
}
function sfx(n) {
  if (!ac || muted) return; const t = ac.currentTime;
  if (n === 'pop') tone(rnd(700, 1200), t, .2, 'sine', .12);
  if (n === 'chime') [76, 80, 83, 88].forEach((m, i) => tone(hz(m), t + i * .09, .6, 'triangle', .06));
  if (n === 'paper') noise(.35, .25, 1500);
  if (n === 'boom') { noise(.5, .3, 300); tone(90, t, .4, 'sine', .15); }
  if (n === 'puff') noise(.25, .15, 800);
}
function music() {
  const ch = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; let i = 0;
  const bar = () => {
    if (!ac || muted) return; const t = ac.currentTime, c = ch[i++ % 4];
    c.forEach(n => tone(hz(n), t, 4.2, 'sine', .035));
    c.forEach((n, k) => tone(hz(n + 24), t + k * .9 + .4, 1.4, 'triangle', .02));
  };
  bar(); mt = setInterval(bar, 4000);
}
function startAudio() {
  if (ac) { ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = vol; master.connect(ac.destination); music(); } catch (e) { ac = null; }
}
$('#mute').onclick = () => { muted = !muted; if (master) master.gain.value = muted ? 0 : vol; $('#mute').classList.toggle('m', muted); };
$('#vol').oninput = e => { vol = +e.target.value; if (master && !muted) master.gain.value = vol; };

/* ---------- 3D galaxy background (Three.js, with fallback) ---------- */
let renderer, scene3, cam, stars, mx = 0, my = 0;
try {
  if (!window.THREE) throw 0;
  renderer = new THREE.WebGLRenderer({ canvas: $('#bg'), alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, SM ? 1.5 : 2));
  scene3 = new THREE.Scene(); cam = new THREE.PerspectiveCamera(60, 1, .1, 2000); cam.position.z = 400;
  const n = SM ? 900 : 2200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), pal = [[1, .9, .7], [1, .6, .8], [.8, .65, 1], [1, 1, 1]];
  for (let i = 0; i < n; i++) { pos.set([rnd(-900, 900), rnd(-900, 900), rnd(-900, 300)], i * 3); col.set(pal[i % 4], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  stars = new THREE.Points(g, new THREE.PointsMaterial({ size: SM ? 3 : 2.5, vertexColors: true, transparent: true, opacity: .9, depthWrite: false }));
  scene3.add(stars);
  [['255,120,190', -250, 120], ['170,120,255', 260, -80], ['120,90,255', 0, -300]].forEach(([c, x, y]) => {
    const k = document.createElement('canvas'); k.width = k.height = 128; const q = k.getContext('2d'), r = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, `rgba(${c},.55)`); r.addColorStop(1, `rgba(${c},0)`); q.fillStyle = r; q.fillRect(0, 0, 128, 128);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(k), blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(x, y, -200); s.scale.set(700, 700, 1); scene3.add(s);
  });
} catch (e) { document.body.classList.add('nogl'); renderer = null; }

/* ---------- 2D effects: butterflies, hearts, fireworks, confetti ---------- */
const fx = $('#fx'), x = fx.getContext('2d'); let W, H, P = [], bf = [], fh = [], bfOn = false, fwOn = false, fwT = 0, ptr = { x: 0, y: 0, t: 0 };
function rs() {
  const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; fx.width = W * d; fx.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
  if (renderer) { renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
}
addEventListener('resize', rs); rs();
function heart(s) { x.beginPath(); x.moveTo(0, s * .35); x.bezierCurveTo(-s, -s * .3, -s * .5, -s, 0, -s * .45); x.bezierCurveTo(s * .5, -s, s, -s * .3, 0, s * .35); x.fill(); }
function burst(px, py, n, cols, k = 's', sp = 5) {
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.3, 1) * sp; P.push({ k, x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, d: rnd(.012, .02), s: rnd(2, k === 'h' ? 9 : 4), c: cols[i % cols.length], g: .06, r: rnd(0, 6), vr: rnd(-.2, .2) }); }
}
const GOLD = ['#ffd98a', '#fff4c4'], PINK = ['#ff8fc7', '#ffb6d9', '#c9a7ff'], ALL = [...GOLD, ...PINK, '#8fd3ff'];
function confetti() { for (let i = 0; i < (RM ? 30 : SM ? 90 : 160); i++) P.push({ k: 'c', x: rnd(0, W), y: rnd(-H * .5, 0), vx: rnd(-1, 1), vy: rnd(1.5, 4), l: 1, d: .004, s: rnd(5, 10), c: ALL[i % ALL.length], g: 0, r: rnd(0, 6), vr: rnd(-.15, .15) }); }
function initBf() { bf = []; for (let i = 0; i < (SM ? 6 : 10); i++) bf.push({ x: rnd(0, W), y: rnd(0, H), vx: 0, vy: 0, ph: rnd(0, 6), c: ['#ff8fc7', '#c9a7ff', '#ffd98a', '#8fd3ff'][i % 4] }); }
function drawBf(b, t) {
  const f = Math.abs(Math.sin(t / 110 + b.ph)); x.save(); x.translate(b.x, b.y); x.rotate(Math.atan2(b.vy, b.vx) + 1.57); x.fillStyle = b.c; x.shadowColor = b.c; x.shadowBlur = 14; x.globalAlpha = .9;
  [-1, 1].forEach(s => { x.beginPath(); x.ellipse(s * 8 * f, -4, 9 * f + 1, 14, s * .3, 0, 7); x.fill(); x.beginPath(); x.ellipse(s * 5 * f, 9, 6 * f + 1, 8, -s * .3, 0, 7); x.fill(); }); x.restore();
}
let lastSpawn = 0;
function loop(t) {
  requestAnimationFrame(loop); if (document.hidden) return;
  if (renderer) { stars.rotation.y += .0002; stars.rotation.x += .00006; cam.position.x += (mx * 30 - cam.position.x) * .03; cam.position.y += (my * -30 - cam.position.y) * .03; renderer.render(scene3, cam); }
  x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
  if (bfOn) {
    if (t - lastSpawn > 700 && fh.length < (SM ? 7 : 12)) { lastSpawn = t; fh.push({ x: rnd(30, W - 30), y: H + 20, s: rnd(14, 24), v: rnd(.4, 1), c: PINK[fh.length % 3], p: rnd(0, 6) }); }
    fh = fh.filter(h => h.y > -30); fh.forEach(h => { h.y -= h.v; x.save(); x.translate(h.x + Math.sin(t / 700 + h.p) * 14, h.y); x.fillStyle = h.c; x.shadowColor = h.c; x.shadowBlur = 16; x.globalAlpha = .85; heart(h.s); x.restore(); });
    const near = t - ptr.t < 2500;
    bf.forEach(b => { const tx = near ? ptr.x + Math.cos(b.ph * 3 + t / 900) * 60 : b.x + Math.cos(t / 1500 + b.ph) * 80, ty = near ? ptr.y + Math.sin(b.ph * 2 + t / 700) * 60 : b.y + Math.sin(t / 1200 + b.ph) * 80; b.vx += (tx - b.x) * .0016; b.vy += (ty - b.y) * .0016; b.vx *= .96; b.vy *= .96; b.x += b.vx; b.y += b.vy; drawBf(b, t); });
    if (!RM && Math.random() < .004) P.push({ k: 'st', x: rnd(W * .3, W), y: rnd(0, H * .4), vx: -9, vy: 4, l: 1, d: .03, s: 2, c: '#fff', g: 0 });
  }
  if (fwOn && t - fwT > (RM ? 2500 : 650)) { fwT = t; const px = rnd(W * .15, W * .85), py = rnd(H * .12, H * .5), c = [ALL[(Math.random() * 6) | 0], '#fff4c4', ALL[(Math.random() * 6) | 0]]; burst(px, py, RM ? 20 : SM ? 36 : 60, c, 's', 5); sfx('boom'); if (Math.random() < .4) burst(px, py, 8, PINK, 'h', 3); }
  P = P.filter(p => p.l > 0 && p.y < H + 30);
  P.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= p.k === 'c' ? 1 : .985; p.l -= p.d; p.r += p.vr || 0; x.globalAlpha = Math.max(p.l, 0); x.fillStyle = p.c;
    if (p.k === 'c') { x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }
    else if (p.k === 'h') { x.save(); x.translate(p.x, p.y); x.scale(p.s / 6, p.s / 6); x.globalCompositeOperation = 'source-over'; heart(6); x.restore(); }
    else if (p.k === 'st') { x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 8, p.y - p.vy * 8); x.stroke(); }
    else { x.globalCompositeOperation = 'lighter'; x.beginPath(); x.arc(p.x, p.y, p.s, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; }
  });
  x.globalAlpha = 1;
}
requestAnimationFrame(loop);
addEventListener('pointermove', e => { ptr = { x: e.clientX, y: e.clientY, t: performance.now() }; mx = e.clientX / W - .5; my = e.clientY / H - .5; });
let popped = 0;
addEventListener('pointerdown', e => {
  if (!bfOn) return; ptr = { x: e.clientX, y: e.clientY, t: performance.now() };
  const i = fh.findIndex(h => Math.hypot(h.x - e.clientX, h.y - e.clientY) < h.s * 1.8);
  if (i > -1) { burst(e.clientX, e.clientY, RM ? 6 : 16, [...GOLD, ...PINK], 's', 3); fh.splice(i, 1); sfx('pop'); popped++; if (popped === 5) $('#wh').textContent = 'Every heart is for you.'; }
});

/* ---------- scene flow ---------- */
const init = {};
function go(id) {
  const cur = $('.scene.on'), n = $('#' + id); bfOn = fwOn = false;
  gsap.to(cur, { opacity: 0, duration: .6 * D, onComplete() { cur.classList.remove('on'); n.classList.add('on'); gsap.fromTo(n, { opacity: 0 }, { opacity: 1, duration: .9 * D }); init[id] && init[id](); } });
}
$('#goEnter').onclick = () => { startAudio(); sfx('chime'); burst(W / 2, H * .6, 40, GOLD, 's', 4); go('promise'); };
$('#goPromise').onclick = () => { sfx('chime'); go('world'); };
init.world = () => {
  bfOn = true; initBf(); popped = 0; const box = $('#polas'); box.innerHTML = '';
  C.photos.forEach((p, i) => {
    const b = document.createElement('button'); b.className = 'pola'; b.setAttribute('aria-label', 'Open memory: ' + p.cap);
    b.style.cssText = `left:${6 + (i % 4) * 24}%;top:${i < 4 ? 10 + (i % 2) * 8 : 62 + (i % 2) * 6}%;--r:${rnd(-6, 6)}deg;animation-delay:${-i}s`;
    b.innerHTML = `<img src="${p.src}" alt="">`; b.onclick = () => { sfx('chime'); const l = $('#lb'); l.querySelector('img').src = p.src; l.querySelector('p').textContent = p.cap; l.hidden = false; };
    box.appendChild(b);
  });
};
$('#lb').onclick = () => $('#lb').hidden = true;
$('#goEnv').onclick = () => { sfx('chime'); go('envS'); };
function showLetter() {
  const pp = $('#paper'); pp.hidden = false; const els = $$('#paper [data-l]'); gsap.set(els, { opacity: 0, y: 10 });
  gsap.fromTo(pp, { opacity: 0 }, { opacity: 1, duration: .6 * D });
  gsap.to(els, { opacity: 1, y: 0, duration: D ? .9 : 0, stagger: D ? 1.5 : 0, delay: .5 * D, ease: 'power1.out', onStart() { } });
  $('.sheet').scrollTop = 0; if (D) els.forEach((e, i) => setTimeout(() => { if (i > 0 && !pp.hidden && e.tagName !== 'IMG') $('.sheet').scrollTo({ top: e.offsetTop - 120, behavior: 'smooth' }); }, 500 + i * 1500));
}
$('#env').onclick = () => {
  if ($('#env').dataset.o) return; $('#env').dataset.o = 1; sfx('paper'); burst(W / 2, H / 2, 30, GOLD, 's', 3);
  gsap.to('.fl', { rotateX: 180, duration: .9 * D, zIndex: 1 }); gsap.to('.lt', { y: -90, duration: .9 * D, delay: .7 * D });
  setTimeout(() => { sfx('chime'); showLetter(); }, 1700 * D + 50);
};
init.envS = () => { delete $('#env').dataset.o; gsap.set('.fl', { rotateX: 0, zIndex: 3 }); gsap.set('.lt', { y: 0 }); };
$('#paperGo').onclick = () => { $('#paper').hidden = true; go('giftS'); };
/* gift + cake */
let out = 0;
init.giftS = () => { out = 0; $('#box').hidden = false; $('#cake').hidden = true; $('#micBtn').hidden = $('#goFin').hidden = true; $('#gh').textContent = 'One more thing. Tap your gift.'; gsap.set('#box', { opacity: 1, y: 0 }); gsap.set('.lid', { y: 0, rotate: 0, opacity: 1 }); };
$('#box').onclick = () => {
  if ($('#cake').hidden === false) return; sfx('chime'); burst(W / 2, H / 2, 60, ALL, 's', 5);
  gsap.to('.lid', { y: -140, rotate: -25, opacity: 0, duration: .9 * D });
  gsap.to('#box', { opacity: 0, y: 30, duration: .6 * D, delay: .5 * D, onComplete() {
    $('#box').hidden = true; const c = $('#cake'); c.hidden = false; $('.candles').innerHTML = '<button class="cd" aria-label="Blow out candle"><b></b></button>'.repeat(3);
    $$('.cd').forEach(b => b.onclick = () => snuff(b)); gsap.from(c, { y: 120, scale: .6, opacity: 0, duration: 1 * D, ease: 'back.out(1.6)' });
    $('#gh').textContent = 'Close your eyes and make a wish. Then tap the candles, or blow.'; $('#micBtn').hidden = false; sfx('chime');
  } });
};
function snuff(b) {
  if (b.classList.contains('off')) return; b.classList.add('off'); sfx('puff'); const r = b.getBoundingClientRect(); burst(r.left + 5, r.top - 10, 8, ['#ccc', '#fff'], 's', 1);
  if (++out === 3) { $('#gh').textContent = C.wishLine; $('#micBtn').hidden = true; setTimeout(() => { sfx('chime'); $('#goFin').hidden = false; }, 700); }
}
$('#micBtn').onclick = async () => {
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true }), a = new (window.AudioContext || window.webkitAudioContext)(), an = a.createAnalyser(), d = new Uint8Array(an.fftSize);
    a.createMediaStreamSource(s).connect(an); $('#micBtn').textContent = 'Listening… blow gently';
    (function chk() { an.getByteTimeDomainData(d); let m = 0; d.forEach(v => m = Math.max(m, Math.abs(v - 128))); if (m > 70) { $$('.cd').forEach(snuff); s.getTracks().forEach(t => t.stop()); a.close(); return; } if (out < 3) requestAnimationFrame(chk); })();
  } catch (e) { $('#micBtn').hidden = true; $('#gh').textContent = 'No mic access, so just tap the candles.'; }
};
$('#goFin').onclick = () => go('finale');
init.finale = () => {
  fwOn = !RM; confetti(); sfx('chime'); if (RM) burst(W / 2, H / 3, 20, PINK, 'h', 2);
  if (!RM) bfOn = false; gsap.from('#fm', { scale: .9, opacity: 0, duration: 1.4 * D });
  setInterval(() => { if ($('#finale').classList.contains('on') && !RM) { burst(rnd(0, W), H + 10, 3, PINK, 'h', 2); P.slice(-3).forEach(p => { p.vy = -rnd(2, 4); p.g = -.01; p.l = 1.5; p.d = .006; }); } }, 900);
};
$('#reread').onclick = () => { $('#paperGo').textContent = 'Back to the stars'; $('#paperGo').onclick = () => { $('#paper').hidden = true; $('#paperGo').onclick = origGo; }; showLetter(); };
const origGo = $('#paperGo').onclick;
$('#replay').onclick = () => { P = []; fwOn = false; go('enter'); };
})();
