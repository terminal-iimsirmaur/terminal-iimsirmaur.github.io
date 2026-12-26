/* Terminal's hidden game. The page loads this file only after someone keeps clicking the logo.
   Four corners, one logo: face a bug to block it, look away from an idea to let it in. The dashes are lives. */
window.terminalGame = (() => {
  const VOLT = "#C6FF1A", PAPER = "#F7F6F0", DISC = "#10131A", CHARS = "01<>_/\\|-+=*#$%&:;.~^[]{}";
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, touch = matchMedia("(hover:none)").matches;
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* corners, in the logo's own order: bottom left, top left, top right, bottom right */
  const CX = [-1, -1, 1, 1], CY = [1, -1, -1, 1];
  const LEVELS = [[0, "/spark"], [12, "/code"], [32, "/debug"], [58, "/deploy"], [90, "/v2"], [125, "/v3"], [165, "/v4"], [210, "/v5"], [260, "/v6"]];
  const BUG = ["..#.....#..", "...#...#...", "...#####...", "#.##.#.##.#", ".#########.", "...#####...", "####.#.####", "..##.#.##..", ".###.#.###.", "#...###...#"];
  const IDEA = ["..#####..", ".#######.", "##..#####", "#..######", "#.#######", "#########", ".#######.", "..#####..", ".........", "..#####..", "...###..."];

  /* the best score and the sound choice stay in this browser */
  const mem = {}, load = k => { try { return localStorage.getItem(k) ?? mem[k]; } catch { return mem[k]; } };
  const save = (k, v) => { mem[k] = String(v); try { localStorage.setItem(k, v); } catch {} };
  const BEST = "terminal-game-best", SOUND = "terminal-game-sound";

  const css = `
.tg{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:var(--night);color:var(--paper);overflow:hidden;font:400 var(--text)/1.65 var(--mono);letter-spacing:-.02em;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overscroll-behavior:none}
.tg[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}
.tg::backdrop{background:var(--night)}
.tg:focus{outline:none}
html.gaming{overflow:hidden}
.tg-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;min-height:65px;padding:max(10px,env(safe-area-inset-top)) var(--gut) 10px;border-bottom:1px solid #1b1f28}
.tg-top span{font:800 var(--text)/1 var(--mono);letter-spacing:-.045em;color:var(--soft)}
.tg-top output{position:relative;font:800 34px/1 var(--mono);letter-spacing:-.045em;color:var(--volt);text-align:center}
.tg-top output[data-x]::after{content:attr(data-x);position:absolute;left:calc(100% + 8px);bottom:3px;font-size:var(--text);color:var(--paper)}
.tg-top output.up{animation:tgup .18s steps(4)}
@keyframes tgup{50%{transform:scale(1.22)}}
.tg-x{justify-self:end;position:relative;width:44px;height:44px;padding:0;border:2px solid var(--volt);border-radius:0;background:none;cursor:pointer}
.tg-x::before,.tg-x::after{content:"";position:absolute;left:10px;top:18.5px;width:20px;height:3px;background:var(--volt);transform:rotate(45deg)}
.tg-x::after{transform:rotate(-45deg)}
.tg-x:hover{background:var(--volt)}.tg-x:hover::before,.tg-x:hover::after{background:var(--ink)}
.tg-stage{position:relative;overflow:hidden;touch-action:none;cursor:crosshair}
.tg-stage>canvas{position:absolute;inset:0;width:100%;height:100%}
.tg-word,.tg-tip{position:absolute;left:0;right:0;text-align:center;pointer-events:none;white-space:pre}
.tg-word{font:800 clamp(20px,3vw,30px)/1.2 var(--mono);letter-spacing:-.045em;color:var(--volt)}
.tg-word i{font-style:normal;opacity:.36}
.tg-tip{bottom:calc(26px + env(safe-area-inset-bottom));padding:0 20px;white-space:normal;text-wrap:balance;font-weight:800;line-height:1.4;transition:opacity .2s}
.tg-panel{position:absolute;inset:0;display:grid;place-items:center;padding:20px;overflow:auto;background:rgb(5 6 8/.72);touch-action:auto;cursor:default}
.tg-box{width:min(100%,430px);border:2px solid var(--volt);background:var(--disc);text-align:center}
.tg-box .logbar b{margin-left:auto}
.tg-in{padding:28px 24px 14px}
.tg-in h2{font-size:clamp(25px,6.6vw,34px);line-height:1.15}
.tg-in .big{margin-top:14px;font-size:76px;line-height:1;color:var(--volt)}
.tg-in p{margin-top:12px;text-wrap:balance;color:var(--body)}
.tg-rule{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:22px}
.tg-rule div{padding:18px 4px 14px;border:2px solid #2B303B}
.tg-rule canvas{height:44px;margin:0 auto 12px}
.tg-rule b{display:block;line-height:1.35}
.tg-rule small{display:block;margin-top:4px;font:var(--fine);line-height:1.45;color:var(--body);text-wrap:balance}
.tg-in .btn{width:100%;margin-top:24px;box-shadow:0 6px 0 #5B616C}
.tg-in .btn:hover{transform:none;background:var(--paper)}
.tg-in .btn:active{transform:translateY(6px);box-shadow:none}
.tg-more{display:flex;flex-wrap:wrap;justify-content:center;gap:0 22px;margin-top:16px}
.tg-more :is(a,button){display:inline-flex;align-items:center;min-height:44px;padding:0;border:0;background:none;color:var(--soft);font:400 var(--small)/1.4 var(--mono);text-decoration:underline;text-underline-offset:4px;cursor:pointer}
.tg-more :is(a,button):hover{color:var(--volt)}
@media(max-height:560px){.tg-top{min-height:54px;padding-block:5px}.tg-panel{padding:8px}.tg-in{padding:14px 18px 4px}.tg-in h2{font-size:22px}.tg-in .big{font-size:44px}.tg-in p{margin-top:6px}.tg-rule{margin-top:10px}.tg-rule div{padding:8px}.tg-rule canvas{height:26px;margin-bottom:6px}.tg-in .btn{margin-top:12px;min-height:44px}.tg-more{margin-top:8px}.tg-tip{bottom:8px}}`;

  let dlg, S, opts, cv, g, W, H, D, R, bg, bgc, raf = 0, last = 0, audio, muted = load(SOUND) !== "on";
  const $ = s => dlg.querySelector(s);
  const sprite = rows => rows.flatMap((r, y) => [...r].flatMap((c, x) => c === "#" ? [[x - r.length / 2, y - rows.length / 2]] : []));
  const SB = sprite(BUG), SI = sprite(IDEA);
  const best = () => +load(BEST) || 0;

  /* ---- sound: off until someone turns it on ---- */
  function beep(f, len = .07, type = "square", vol = .035, after = 0) {
    if (muted || !S || S.mode !== "play") return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === "suspended") audio.resume();
      const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + after;
      o.type = type; o.frequency.value = f; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(v).connect(audio.destination); o.start(t); o.stop(t + len);
    } catch {}
  }
  const NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], note = n => 262 * 2 ** (NOTES[Math.min(n, NOTES.length - 1)] / 12);
  const buzz = ms => { if (!calm) try { navigator.vibrate?.(ms); } catch {} };

  /* ---- what comes next: single bugs at first, then runs with a rhythm to them ---- */
  const pace = n => ({ gap: .3 + .72 * Math.exp(-n / 62), fly: .86 + 1.2 * Math.exp(-n / 75) });
  function plan() {
    const n = S.sent, k = Math.random(), c = S.demo ? rnd(4) : pick([0, 1, 2, 3].filter(x => x !== S.lastC)), run = [];
    if (n < 8 || k < .42) run.push([c, 1]);
    else if (k < .58) for (let i = 0; i < 3 + rnd(2); i++) run.push([c, i ? .62 : 1]);                              // a queue in one corner
    else if (k < .78) { const d = pick([1, 3]); for (let i = 0; i < 4; i++) run.push([(c + d * i) % 4, i ? .8 : 1]); }   // round the clock
    else for (let i = 0; i < 4; i++) run.push([(c + (i % 2) * 2) % 4, i ? .85 : 1]);                                  // back and forth
    for (const [corner, gap] of run) S.queue.push({ corner, gap });
  }
  function send() {
    if (!S.queue.length) plan();
    const q = S.queue[0], p = pace(S.sent), due = S.lastDue + p.gap * q.gap;
    if (due - p.fly > S.t) return false;
    S.queue.shift(); S.lastDue = Math.max(due, S.t + p.fly * .9); S.lastC = q.corner; S.sent++;
    const n = S.sent, it = { c: q.corner, from: S.t, due: S.lastDue, kind: "bug" };
    if (n === 14 || n > 14 && S.sinceIdea > 3 && Math.random() < .2) { it.kind = "idea"; S.sinceIdea = 0; } else S.sinceIdea++;
    if (it.kind === "bug" && (n === 34 || n > 34 && Math.random() < .17)) { it.kind = "hop"; it.to = (it.c + pick([1, 3])) % 4; it.hopAt = it.due - Math.max(.62, (it.due - it.from) * .5); S.lastC = it.to; }
    S.items.push(it);
    if (S.coach) {
      if (it.kind === "idea" && !S.toldIdea) { S.toldIdea = 1; tip("That's an idea. Look away to let it in.", 3.2); }
      if (it.kind === "hop" && !S.toldHop) { S.toldHop = 1; tip("Glitchy bugs change corners.", 3); }
    }
    return true;
  }

  /* ---- a round ---- */
  const fresh = (mode, demo) => ({ mode, demo, t: 0, face: 0, lives: 4, score: 0, streak: 0, done: 0, level: 0, sent: demo ? 16 : 0, sinceIdea: 0, lastDue: .5, lastC: -1, queue: [], items: [], bits: [], rings: [], pop: [0, 0, 0, 0], shake: 0, flash: 0, best: best(), beat: false, coach: best() < 20 });
  const mult = () => Math.min(4, 1 + Math.floor(S.streak / 12));
  function word(w) { opts.decode($(".tg-word"), w); }
  let tipT; function tip(s, sec) { const e = $(".tg-tip"); e.textContent = s; e.style.opacity = 1; clearTimeout(tipT); if (sec) tipT = setTimeout(() => e.style.opacity = 0, sec * 1000); }
  function hud() {
    const o = $("output"); $(".tg-top span").textContent = S.best ? "best " + S.best : ""; if (mult() > 1 && !S.demo) o.dataset.x = "x" + mult(); else delete o.dataset.x; if (S.demo) { o.textContent = ""; return; }
    if (o.textContent !== String(S.score)) { o.textContent = S.score; o.classList.remove("up"); void o.offsetWidth; o.classList.add("up"); }
  }
  function spray(c, color, n, fast = 1) {
    if (calm) return; const [x, y] = edge(c);
    for (let i = 0; i < n; i++) { const a = Math.atan2(CY[c], CX[c]) + (Math.random() - .5) * 2.2, v = (90 + Math.random() * 240) * fast; S.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: S.t, life: .3 + Math.random() * .35, s: 3 + rnd(3), color }); }
  }
  const ring = (color, x = 0, y = 0) => { if (!calm) S.rings.push({ t: S.t, color, x, y }); };
  function add(points) {
    S.streak++; S.done++; S.score += points * mult();
    if (S.streak % 12 === 0 && S.streak <= 36 && !S.demo) { word("x" + mult()); S.wordBack = S.t + 1.1; ring(VOLT); }
    if (!S.demo && !S.beat && S.best && S.score > S.best) { S.beat = true; tip("New best!", 1.8); ring(PAPER); [0, 4, 7, 12].forEach((k, i) => beep(392 * 2 ** (k / 12), .1, "square", .035, i * .07)); }
    const next = LEVELS[S.level + 1];
    if (next && S.done >= next[0] && !S.demo) { S.level++; S.lives = Math.min(4, S.lives + 1); S.wordBack = 0; word(next[1]); ring(VOLT); [0, 7, 12].forEach((k, i) => beep(330 * 2 ** (k / 12), .09, "square", .03, i * .08)); }
  }
  function land(it) {
    const c = it.c, facing = S.face === c;
    if (it.kind === "idea") {
      if (facing) { S.streak = 0; spray(c, VOLT, 6, .6); if (!S.demo) { word("missed it"); S.wordBack = S.t + 1; } beep(150, .12, "triangle", .06); }
      else { add(3); S.glow = S.t; ring(VOLT); beep(note(5), .09); beep(note(8), .14, "square", .035, .07); }
    } else if (facing) { S.pop[c] = S.t; spray(c, PAPER, 12); beep(note(S.streak % 12)); buzz(8); add(1); }
    else hit(c);
    hud();
  }
  function hit(c) {
    if (S.demo) return;
    S.lives--; S.streak = 0; S.shake = S.flash = S.t; S.hurt = c; spray(c, VOLT, 22, 1.2); buzz(60); beep(90, .28, "sawtooth", .07);
    /* everything in the air is cleared, so one slip never turns into three */
    for (const it of S.items) if (it.due > S.t) { const [x, y] = where(it); if (!calm) for (let i = 0; i < 5; i++) S.bits.push({ x, y, vx: (Math.random() - .5) * 160, vy: (Math.random() - .5) * 160, t: S.t, life: .35, s: 3, color: "#5B616C" }); }
    S.items = []; S.queue = []; S.lastDue = S.t + .9;
    if (S.lives < 1) over();
  }

  /* ---- drawing ---- */
  const edge = c => [CX[c] * R * .84, CY[c] * R * .84];
  function where(it) {
    const at = c => { const p = clamp((S.t - it.from) / (it.due - it.from), 0, 1), [ex, ey] = edge(c), sx = CX[c] * bg.sx, sy = CY[c] * bg.sy; return [sx + (ex - sx) * p, sy + (ey - sy) * p]; };
    if (it.kind !== "hop") return at(it.c);
    const k = clamp((S.t - it.hopAt) / .14, 0, 1); if (k && !it.hopped) { it.hopped = 1; it.was = it.c; it.c = it.to; beep(720, .04, "square", .02); }
    if (!it.hopped) return at(it.c); const a = at(it.was), b = at(it.c); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }
  function size() {
    const st = $(".tg-stage"); W = st.clientWidth; H = st.clientHeight; if (!W || !H) return;
    D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D;
    R = clamp(Math.min(W * .21, H * .2), 44, 128);
    let sx = W / 2 - 26, sy = H / 2 - 26; sx = Math.min(sx, sy * 1.5); sy = Math.min(sy, sx * 1.8);
    /* the dim characters behind everything, drawn once and nudged a little each frame */
    const c = 18, C = Math.ceil(W / c), Q = Math.ceil(H / c); bgc = document.createElement("canvas"); bgc.width = C * c * D; bgc.height = Q * c * D;
    const b = bgc.getContext("2d"); b.scale(D, D); b.font = `400 15px "JetBrains Mono",monospace`; b.textAlign = "center"; b.textBaseline = "middle"; b.fillStyle = VOLT;
    bg = { sx, sy, b, c, C, Q, cell(x, y) { b.clearRect(x * c, y * c, c, c); b.globalAlpha = rnd(5) ? .09 : .17; b.fillText(pick(CHARS), (x + .5) * c, (y + .54) * c); } };
    for (let y = 0; y < Q; y++) for (let x = 0; x < C; x++) bg.cell(x, y);
    const w = $(".tg-word"); w.style.top = H / 2 + R + Math.max(16, R * .22) + "px";
  }
  function pixels(px, x, y, s, color, tear) {
    g.fillStyle = color; const X = Math.round(x), Y = Math.round(y);
    for (const [a, b] of px) { const o = tear ? (Math.floor(b + 9 + S.t * 22) % 4 === 0 ? tear * s : 0) : 0; g.fillRect(X + a * s + o, Y + b * s, s + .3, s + .3); }
  }
  function draw() {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    if (!calm) for (let i = 0; i < 7; i++) bg.cell(rnd(bg.C), rnd(bg.Q));
    g.globalAlpha = 1; g.drawImage(bgc, 0, 0, bgc.width / D, bgc.height / D);
    const sh = calm ? 0 : Math.max(0, 1 - (S.t - S.shake) / .3) * (S.shake ? 7 : 0);
    g.translate(W / 2 + (Math.random() - .5) * sh * 2, H / 2 + (Math.random() - .5) * sh * 2);
    /* the four lanes, with the one you face lit */
    for (let c = 0; c < 4; c++) { const [ex, ey] = edge(c), on = c === S.face; g.fillStyle = on ? VOLT : PAPER; g.globalAlpha = on ? .55 : .2;
      for (let k = 0; k < 9; k++) { const p = (k + .3) / 9; g.fillRect(Math.round(CX[c] * bg.sx + (ex * 1.2 - CX[c] * bg.sx) * p) - 2, Math.round(CY[c] * bg.sy + (ey * 1.2 - CY[c] * bg.sy) * p) - 2, 4, 4); } }
    g.globalAlpha = 1; g.fillStyle = DISC; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
    const gl = S.glow ? Math.max(0, 1 - (S.t - S.glow) / .4) : 0; if (gl) { g.globalAlpha = gl * .4; g.fillStyle = VOLT; g.fill(); g.globalAlpha = 1; }
    const fl = S.flash ? 1 - (S.t - S.flash) / .5 : 0; if (fl > 0) { g.globalAlpha = calm ? .25 * fl : fl * .55; g.fillStyle = PAPER; g.fill(); g.globalAlpha = 1; }
    /* the shield */
    const ang = Math.atan2(CY[S.face], CX[S.face]); g.strokeStyle = VOLT; g.lineWidth = Math.max(6, R * .085); g.beginPath(); g.arc(0, 0, R * 1.1 + 2, ang - .56, ang + .56); g.stroke();
    /* the logo: prompts show where you're facing, dashes show lives */
    const u = R / 100;
    for (let i = 0; i < 4; i++) {
      const on = i === S.face, k = S.pop[i] ? Math.max(0, 1 - (S.t - S.pop[i]) / .16) : 0, push = (on ? 3 : 0) + k * 9;
      g.save(); g.scale(u, u); g.rotate(i * Math.PI / 2); g.translate(-33 - push, 33 + push);
      g.globalAlpha = on ? 1 : .3; g.strokeStyle = VOLT; g.lineWidth = 11.44; g.lineCap = "square"; g.beginPath(); g.moveTo(-22.62, -19.76); g.lineTo(.26, 0); g.lineTo(-22.62, 19.76); g.stroke(); g.restore();
      g.save(); g.scale(u, u); g.rotate(i * Math.PI / 2); g.translate(-33, 33); const alive = i < S.lives; g.globalAlpha = alive ? 1 : .9;
      if (alive) { g.fillStyle = VOLT; g.fillRect(5.46, 16.12, 22.88, 9.36); } else { g.strokeStyle = "#3A404C"; g.lineWidth = 2; g.strokeRect(6.46, 17.12, 20.88, 7.36); } g.restore();
    }
    g.globalAlpha = 1; const s = Math.max(3, Math.round(R / 24));
    for (const it of S.items) { const [x, y] = where(it); g.globalAlpha = Math.min(1, (S.t - it.from) / .12);
      if (it.kind === "idea") pixels(SI, x, y, s, VOLT); else pixels(SB, x, y + (calm ? 0 : Math.floor(S.t * 9 + it.from * 7) % 2 * 2), s, PAPER, it.kind === "hop" ? 2 : 0); }
    S.bits = S.bits.filter(b => S.t - b.t < b.life);
    for (const b of S.bits) { const a = S.t - b.t; g.globalAlpha = 1 - a / b.life; g.fillStyle = b.color; g.fillRect(Math.round(b.x + b.vx * a), Math.round(b.y + b.vy * a), b.s, b.s); }
    S.rings = S.rings.filter(r => S.t - r.t < .8); g.font = `800 16px "JetBrains Mono",monospace`; g.textAlign = "center"; g.textBaseline = "middle";
    for (const r of S.rings) { const a = (S.t - r.t) / .8, q = R * 1.25 + a * Math.min(W, H) * .5, n = 44; g.globalAlpha = (1 - a) * .7; g.fillStyle = r.color; for (let i = 0; i < n; i++) g.fillText(CHARS[(i * 7 + Math.floor(S.t * 16)) % CHARS.length], Math.cos(i / n * 6.283) * q, Math.sin(i / n * 6.283) * q); }
    g.globalAlpha = 1;
  }
  function step(dt) {
    S.t += dt;
    if (S.demo) { const n = S.items.filter(i => i.due - S.t < .3)[0]; if (n) S.face = n.kind === "idea" ? (n.c + 2) % 4 : n.c; }
    while (send());
    for (const it of S.items) where(it);
    for (const it of S.items.filter(i => i.due <= S.t)) { if (!S.items.includes(it)) continue; S.items.splice(S.items.indexOf(it), 1); land(it); if (S.mode !== "play" && !S.demo) return; }
    if (S.wordBack && S.t > S.wordBack) { S.wordBack = 0; word(LEVELS[S.level][1]); }
  }
  function tick(now) {
    raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (document.hidden || !W) return;
    if (S.mode === "play" || S.demo && !calm) step(dt); else if (S.mode === "over") S.t += dt;
    draw();
  }

  /* ---- panels ---- */
  const icon = (px, color, w, h) => { const c = document.createElement("canvas"), k = 8; c.width = w * k; c.height = h * k; const x = c.getContext("2d"); x.fillStyle = color; for (const [a, b] of px) x.fillRect((a + w / 2) * k, (b + h / 2) * k, k, k); c.setAttribute("aria-hidden", "true"); return c; };
  function panel(name, html, button, go) {
    const p = $(".tg-panel"); p.hidden = false; $(".tg-word").hidden = true; $(".tg-tip").style.opacity = 0;
    p.innerHTML = `<div class="tg-box"><div class="logbar" aria-hidden="true"><i></i><i></i><i></i><b>${name}</b></div><div class="tg-in">${html}<button class="btn" type="button">${button}</button><div class="tg-more"><button type="button" class="tg-snd"></button>${S.mode === "over" && opts.open ? '<a href="#submit">Got a better game idea? Submit it</a>' : ""}</div></div></div>`;
    const snd = $(".tg-snd"), say = () => snd.textContent = "Sound: " + (muted ? "off" : "on"); say();
    snd.onclick = () => { muted = !muted; save(SOUND, muted ? "off" : "on"); say(); };
    const a = $(".tg-more a"); if (a) a.onclick = e => { e.preventDefault(); close(); document.querySelector("#submit").scrollIntoView(); };
    /* a short wait, so a last-second tap doesn't skip the score */
    const b = $(".tg-in .btn"), late = S.mode === "over"; b.disabled = late; setTimeout(() => { if (!b.isConnected) return; b.disabled = false; b.focus({ preventScroll: true }); }, late ? 550 : 0); b.onclick = go;
  }
  function intro() {
    S = fresh("intro", true); hud();
    panel("/play", `<h2>You found the game</h2><div class="tg-rule"><div><b>Block bugs</b><small>Face their corner.</small></div><div><b>Let ideas in</b><small>Look away from them.</small></div></div><p>${touch ? "Tap a corner to face it." : "Point at a corner, or use the arrow keys."}</p>`, "Play", play);
    const d = dlg.querySelectorAll(".tg-rule div"); d[0].prepend(icon(SB, PAPER, 11, 10)); d[1].prepend(icon(SI, VOLT, 9, 11));
  }
  function play() {
    const f = S?.face || 0; S = fresh("play"); S.face = f; $(".tg-panel").hidden = true; const w = $(".tg-word"); w.hidden = false; w.textContent = w.dataset.now = ""; word("/spark");
    $(".tg-tip").textContent = ""; if (S.coach) tip(touch ? "Tap the corner the bug comes from." : "Point at the corner the bug comes from.", 4);
    hud(); dlg.focus({ preventScroll: true });
  }
  function over() {
    const had = S.best, now = S.score, top = now > had; S.mode = "over"; if (top) { save(BEST, now); S.best = now; } hud();
    const gap = had - now + 1;
    const s = S; setTimeout(() => { if (S !== s || !dlg.open) return;
      panel(LEVELS[s.level][1], `<h2>${top ? "New best!" : "You scored"}</h2><div class="big mono">${now}</div><p>${top ? (had ? `Your old best was ${had}.` : "Now try to beat it.") : `${gap} more to beat your best of ${had}.`}</p>`, "Play again", play); }, calm ? 200 : 650);
  }
  function pause() { if (S?.mode !== "play") return; S.mode = "paused"; panel("/pause", "<h2>Paused</h2><p>Your score is safe.</p>", "Keep playing", () => { S.mode = "play"; $(".tg-panel").hidden = true; $(".tg-word").hidden = false; dlg.focus({ preventScroll: true }); }); }

  function aim(e) { const b = cv.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2 < 0 ? -1 : 1, y = e.clientY - b.top - b.height / 2 < 0 ? -1 : 1; S.face = CX.findIndex((v, i) => v === x && CY[i] === y); }
  function keys(e) {
    if (S.mode !== "play" || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); let x = CX[S.face], y = CY[S.face];
    if (k === "arrowleft") x = -1; else if (k === "arrowright") x = 1; else if (k === "arrowup") y = -1; else if (k === "arrowdown") y = 1;
    else if (k === "q") x = y = -1; else if (k === "w") { x = 1; y = -1; } else if (k === "a") { x = -1; y = 1; } else if (k === "s") x = y = 1;
    else if (k === "p" || k === " ") { e.preventDefault(); return pause(); } else return;
    e.preventDefault(); S.face = CX.findIndex((v, i) => v === x && CY[i] === y);
  }
  function build() {
    const st = document.createElement("style"); st.textContent = css; document.head.append(st);
    dlg = document.createElement("dialog"); dlg.className = "tg"; dlg.tabIndex = -1; dlg.setAttribute("aria-label", "Terminal's hidden game");
    dlg.innerHTML = `<div class="tg-top"><span></span><output aria-label="Score"></output><button class="tg-x" type="button" aria-label="Close the game"></button></div><div class="tg-stage"><canvas aria-hidden="true"></canvas><div class="tg-word" aria-hidden="true"></div><div class="tg-tip"></div><div class="tg-panel" hidden></div></div>`;
    document.body.append(dlg); cv = $("canvas"); g = cv.getContext("2d");
    $(".tg-x").onclick = close; dlg.addEventListener("close", shut); dlg.addEventListener("keydown", keys);
    const s = $(".tg-stage"); s.addEventListener("pointerdown", e => { if (S.mode === "play") { e.preventDefault(); aim(e); } });
    s.addEventListener("pointermove", e => { if (S.mode === "play" && e.pointerType === "mouse") aim(e); });
    s.addEventListener("contextmenu", e => e.preventDefault());
    new ResizeObserver(() => { if (dlg.open) size(); }).observe(s);
    document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); }); addEventListener("blur", pause);
  }
  function shut() { cancelAnimationFrame(raf); raf = 0; clearTimeout(tipT); document.documentElement.classList.remove("gaming"); if (S.mode === "play" && S.score > S.best) save(BEST, S.score); S.mode = "shut"; opts.closed?.(); }
  function close() { if (dlg.close) dlg.close(); else { dlg.removeAttribute("open"); shut(); } }
  return o => {
    opts = o; if (!dlg) build(); if (dlg.open && raf) return;
    document.documentElement.classList.add("gaming"); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    intro(); size(); last = performance.now(); raf = requestAnimationFrame(tick);
    return { get state() { return S; }, step, size };
  };
})();
