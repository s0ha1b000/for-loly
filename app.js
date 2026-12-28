{
const $ = id => document.getElementById(id), rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
document.querySelectorAll("[data-t]").forEach(e => e.textContent = CONTENT[e.dataset.t]);

/* flower bed on the opening screen */
for (let i = 0, n = innerWidth > 800 ? 66 : 34; i < n; i++) {
  const im = new Image(), row = i % 3, x = (i * 61.803) % 100 * 1.08 - 4, edge = Math.abs(x - 50) / 50;
  im.src = `img/flower${i % 8 + 1}.webp`; im.alt = ""; im.style.cssText = `left:${x}%;bottom:${(edge ** 2) * 9 + 7 - row * 5}%;width:clamp(96px,${27 - row * 2}vw,190px);--a:${i * 47}deg;z-index:${row}`;
  $("bed").append(im);
}

/* petals in the air, over every section but the film */
const air = $("air"), a = air.getContext("2d"), petal = new Image(); petal.src = "img/petal.webp";
let AW, AH, flock = [], filming = false;
const newPetal = o => ({ x: rand(-.1, 1) * AW, y: -30, vx: rand(.2, .9), vy: rand(.5, 1.3), s: rand(12, 26), r: rand(0, 6.3), t: rand(0, 6.3), g: 0, ...o });
function airSize() { const d = Math.min(devicePixelRatio || 1, 2); AW = innerWidth; AH = innerHeight; air.width = AW * d; air.height = AH * d; a.setTransform(d, 0, 0, d, 0, 0); }
airSize(); addEventListener("resize", airSize);
if (!calm) {
  for (let i = 0; i < 16; i++) flock.push(newPetal({ y: rand(0, AH) }));
  (function blow() {
    requestAnimationFrame(blow); a.clearRect(0, 0, AW, AH); if (filming || !petal.complete) return;
    for (const p of flock) {
      p.t += .03; p.vy += p.g; p.x += p.vx + Math.sin(p.t) * .5; p.y += p.vy; p.r += .012;
      if (p.y > AH + 40 || p.x > AW + 60) { if (p.once) { p.dead = 1; continue; } Object.assign(p, newPetal()); }
      a.save(); a.translate(p.x, p.y); a.rotate(p.r); a.scale(.35 + .65 * Math.abs(Math.sin(p.t * .7)), 1); a.drawImage(petal, -p.s / 2, -p.s / 2, p.s, p.s); a.restore();
    }
    flock = flock.filter(p => !p.dead);
  })();
}
const puff = (x, y, n) => { if (!calm) for (let i = 0; i < n; i++) { const an = rand(0, 6.3), v = rand(2, 8); flock.push(newPetal({ x, y, vx: Math.cos(an) * v * .6, vy: Math.sin(an) * v - 3, g: .07, s: rand(14, 34), once: 1 })); } };

/* the song: from the end of the second video through the letter and her answer */
const song = $("song"); let wanted = false;
const sing = () => { wanted = true; if (song.paused && !document.hidden) song.play().catch(() => {}); };
const hush = () => { wanted = false; song.pause(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) song.pause(); else if (wanted) sing(); });
for (const ev of ["pointerup", "click"]) addEventListener(ev, () => { if (wanted) sing(); });   // if the phone blocked it, her next touch starts it

/* the film */
const movie = $("movie"), amb = $("amb").getContext("2d"); let last = -1, over = false;
function watch() {
  if (!filming) return; requestAnimationFrame(watch);
  const t = movie.currentTime; try { amb.drawImage(movie, 0, 0, movie.videoWidth * .05, movie.videoHeight, 0, 0, 18, 32); } catch {}
  const i = CONTENT.captions.findIndex(c => t >= c[0] && t < c[1]);
  if (i !== last) { last = i; if (i < 0) $("cap").classList.remove("on"); else { $("cap").textContent = CONTENT.captions[i][3]; $("cap").className = CONTENT.captions[i][2] + " on"; } }
}
$("start").onclick = () => {
  over = false; $("open").classList.add("go"); $("film").hidden = false;
  movie.currentTime = 0; const p = movie.play(); movie.pause();          // unlock sound inside her tap
  Promise.resolve(p).catch(() => {});
  wanted = false; Promise.resolve(song.play()).catch(() => {}); song.pause(); song.currentTime = 0;   // same for the song
  setTimeout(() => {
    $("open").hidden = true; scrollTo(0, 0); filming = true; last = -1;
    movie.play().catch(() => { movie.controls = true; }); watch();
  }, calm ? 0 : 950);
};
function toClip() {
  if (over) return; over = true; movie.pause(); $("rest").hidden = false; document.body.classList.remove("locked");
  drawBud(); requestAnimationFrame(() => { $("turkey").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); });
  setTimeout(() => { filming = false; $("film").hidden = true; scrollTo({ top: 0, behavior: "instant" }); playClip(); }, calm ? 0 : 1100);
}
movie.onended = movie.onerror = toClip;

/* the second video, then on to the letter */
const clip = $("clip");
const playClip = () => clip.play().catch(() => {});
$("play").onclick = playClip;
clip.onplay = () => { hush(); clip.controls = true; $("play").hidden = true; };
clip.onended = () => { sing(); clip.controls = false; $("play").hidden = false; if (!open && Math.abs($("turkey").getBoundingClientRect().top) < innerHeight * .6) $("letter").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); };

/* the letter */
for (const line of CONTENT.letter) { const p = document.createElement("p"); line.split(" ").forEach((w, i) => { const s = document.createElement("i"); s.textContent = w; s.style.transitionDelay = Math.min(i * 55, 3200) + "ms"; p.append(s, " "); }); $("paper").append(p); }
$("hint").textContent = CONTENT.hold;
const bud = $("bud"), lo = $("lotus"), l = lo.getContext("2d");
let warm = 0, held = false, open = false, running = false, beat = 0, shown = 0, t0 = 0;
function drawBud() {
  const S = Math.min(lo.clientWidth || 360, 520), d = Math.min(devicePixelRatio || 1, 2); if (lo.width !== Math.round(S * d)) lo.width = lo.height = Math.round(S * d);
  l.setTransform(d, 0, 0, d, 0, 0); l.clearRect(0, 0, S, S);
  const w = shown, pulse = 1 + (held ? .018 * Math.sin(performance.now() / 110) : .008 * Math.sin(performance.now() / 700)), sz = S * (.3 + .13 * w) * pulse, y = S * .6;
  const glow = l.createRadialGradient(S / 2, y - sz * .3, 4, S / 2, y - sz * .3, S * .5);
  glow.addColorStop(0, `rgba(255,236,190,${.35 + .6 * w})`); glow.addColorStop(.5, `rgba(255,250,250,${.35 + .35 * w})`); glow.addColorStop(1, "rgba(255,250,250,0)");
  l.fillStyle = glow; l.fillRect(0, 0, S, S);
  drawLotus(l, S / 2, y + 3, sz, .1 + .9 * w, w, .5, .3, -1, .2); drawLotus(l, S / 2, y, sz, .1 + .9 * w, w, .5, .3);
  if (!open) {                                                          // ring of warmth around the bud
    l.lineCap = "round"; l.lineWidth = 5; l.strokeStyle = "rgba(255,255,255,.75)"; l.beginPath(); l.arc(S / 2, S / 2, S * .47, 0, 6.2832); l.stroke();
    if (w > .005) { l.strokeStyle = "#e2608f"; l.beginPath(); l.arc(S / 2, S / 2, S * .47, -1.5708, -1.5708 + 6.2832 * w); l.stroke(); }
  }
}
function loop(now) {
  const dt = Math.min(.05, (now - t0) / 1000); t0 = now;
  if (!open) {
    warm = clamp(warm + (held ? dt / 2.9 : -dt / 9), 0, 1);
    if (held && now - beat > 620 - warm * 260) { beat = now; try { navigator.vibrate?.([24, 70, 34]); } catch {} }
    if (warm >= 1) bloom();
  }
  shown += (warm - shown) * .14; drawBud();
  if (open ? Math.abs(shown - 1) > .002 : near) requestAnimationFrame(loop); else running = false;
}
const go = () => { if (!running) { running = true; t0 = performance.now(); requestAnimationFrame(loop); } };
let near = false; new IntersectionObserver(e => { near = e[0].isIntersecting; if (near) go(); }).observe(bud);
new IntersectionObserver(e => { if (e[0].isIntersecting && clip.paused && !$("rest").hidden) sing(); }, { threshold: .4 }).observe(bud);
function press() { if (open) return; held = true; $("hint").textContent = CONTENT.holding; go(); if (calm) bloom(); }
function release() { if (open || !held) return; held = false; warm = Math.min(1, warm + .1); if (warm < .8) $("hint").textContent = CONTENT.hold; }
bud.onpointerdown = e => { try { bud.setPointerCapture(e.pointerId); } catch {} press(); };
bud.onpointerup = bud.onpointercancel = release;
bud.oncontextmenu = e => e.preventDefault();
bud.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) press(); } }; bud.onkeyup = bud.onblur = release;
bud.onclick = e => { if (e.detail === 0 && !held) bloom(); };            // screen readers send a plain click
function bloom() {
  if (open) return; open = true; held = false; warm = 1; clip.pause(); sing();
  const b = lo.getBoundingClientRect(); puff(b.left + b.width / 2, b.top + b.height * .5, 70); try { navigator.vibrate?.(120); } catch {}
  $("letter").classList.add("opened"); $("fold").inert = false; bud.tabIndex = -1; go();
  $("letter").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  if (!calm) {
    $("paper").classList.add("ink");
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -18% 0px" });
    setTimeout(() => $("paper").querySelectorAll("p").forEach(p => io.observe(p)), 2300);
  }
  setTimeout(() => $("again").hidden = $("reply").hidden = false, calm ? 0 : 4200);
}
/* her answer: kept on her phone while she writes, sent through WhatsApp */
const answer = $("answer"), KEY = "loly-answer"; answer.placeholder = CONTENT.replyHint;
try { answer.value = localStorage.getItem(KEY) || ""; } catch {}
const grow = () => { answer.style.height = "auto"; answer.style.height = answer.scrollHeight + 4 + "px"; };
answer.oninput = () => { grow(); $("said").textContent = ""; try { localStorage.setItem(KEY, answer.value); } catch {} };
const words = () => { const t = answer.value.trim(); if (!t) { $("said").textContent = CONTENT.replyEmpty; answer.focus(); } return t; };
$("reply").onsubmit = e => {
  e.preventDefault(); const t = words(); if (!t) return;
  const link = `https://wa.me/${CONTENT.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(t)}`;
  const b = $("send").getBoundingClientRect(); puff(b.left + b.width / 2, b.top, 40);
  if (!window.open(link, "_blank")) location.href = link;
};
$("copy").onclick = async () => {
  const t = words(); if (!t) return;
  let ok = true; try { await navigator.clipboard.writeText(t); } catch { answer.select(); ok = document.execCommand("copy"); }
  $("said").textContent = ok ? CONTENT.replyCopied : CONTENT.replyCopyFail;
};
$("again").onclick = () => {
  hush(); $("reply").hidden = true;
  clip.pause(); clip.currentTime = 0; open = false; warm = shown = 0; bud.tabIndex = 0; $("letter").classList.remove("opened"); $("fold").inert = true; $("hint").textContent = CONTENT.hold;
  $("paper").classList.remove("ink"); $("paper").querySelectorAll("p").forEach(p => p.classList.remove("in"));
  $("again").hidden = true; $("rest").hidden = true; $("open").hidden = false; $("open").classList.remove("go"); document.body.classList.add("locked"); scrollTo({ top: 0, behavior: "instant" }); $("start").focus({ preventScroll: true });
};
}
