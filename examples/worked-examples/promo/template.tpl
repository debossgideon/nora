<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=2160, height=3840" />
<title>The Dezny Playbook promo</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
@font-face{font-family:"Anton";src:url(assets/fonts/anton-latin-400-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+2000-206F,U+2122}
@font-face{font-family:"Anton";src:url(assets/fonts/anton-latin-ext-400-normal.woff2) format("woff2");unicode-range:U+0100-02AF,U+20A0-20C0}
@font-face{font-family:"Nunito Sans";font-weight:900;src:url(assets/fonts/nunito-sans-latin-900-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:"Nunito Sans";font-weight:900;src:url(assets/fonts/nunito-sans-latin-ext-900-normal.woff2) format("woff2");unicode-range:U+0100-02AF,U+20A0-20C0}
@font-face{font-family:"Nunito Sans";font-weight:800;src:url(assets/fonts/nunito-sans-latin-800-normal.woff2) format("woff2")}
@font-face{font-family:"Caveat";font-weight:700;src:url(assets/fonts/caveat-latin-700-normal.woff2) format("woff2")}
html,body{margin:0;background:#F1EEE7}
#root{position:relative;width:100%;height:100%;overflow:hidden;background:#F1EEE7}
#stage{position:absolute;left:0;top:0;width:1080px;height:1920px;transform:scale(2);transform-origin:0 0;overflow:hidden;
  background:#F1EEE7 url(assets/img/paper.jpg) center/cover;color:#141414;font-family:"Nunito Sans",sans-serif;font-weight:900}
.scene{position:absolute;inset:0;transform:translateY(110px)}
.full{position:absolute;inset:0}
.a{font-family:"Anton",sans-serif;font-weight:400;text-transform:uppercase;line-height:.95;letter-spacing:.5px}
.hand{font-family:"Caveat",cursive;font-weight:700;color:#FF3B30}
.blk{position:relative;display:inline-block;isolation:isolate}
.blk>.bar{position:absolute;left:-10px;right:-10px;top:38%;bottom:-2%;background:#FF3B30;z-index:-1;transform-origin:0 50%}
.sq{display:inline-block;width:.16em;height:.16em;background:#FF3B30;margin-left:.06em}
.center{position:absolute;left:0;right:0;text-align:center}
.page{position:absolute;display:block;background:#fff;border-radius:6px;box-shadow:0 18px 40px rgba(20,20,20,.22)}
/* hook grid */
#grid{position:absolute;left:115px;top:250px;width:850px;display:grid;grid-template-columns:repeat(10,1fr);gap:9px}
#grid i{display:block;height:76px;border-radius:6px;background:#141414;opacity:0}
#grid i.r{background:#FF3B30}
/* captions */
#caps{position:absolute;left:40px;right:40px;top:1360px;height:200px}
.cg{position:absolute;left:0;right:0;top:0;text-align:center;opacity:0}
.cg span{display:inline-block;margin:0 5px;padding:4px 14px 8px;border-radius:12px;font-size:66px;line-height:1.12;
  color:#141414;background:#fff;box-shadow:0 6px 0 #141414}
.dark{position:absolute;left:0;right:0;top:-120px;bottom:-120px;background:#141414}
.tag{display:inline-block;background:#FF3B30;color:#fff;padding:10px 26px 14px;border-radius:10px}
.chk{position:absolute;width:440px;font-size:44px;display:flex;align-items:center;gap:16px;opacity:0}
.chk b{width:54px;height:54px;border-radius:12px;background:#1E7F3A;color:#fff;font-size:40px;display:grid;place-items:center;flex:none}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-width="2160" data-height="3840" data-duration="41" data-fps="30">
<div id="stage">

<!-- S1 hook -->
<section id="s1" class="scene clip" data-start="0" data-duration="4.75">
  <div id="grid"></div>
  <div id="s1-100" class="center a" style="top:300px;font-size:250px;opacity:0"><span id="cnt100">0</span></div>
  <div id="s1-reels" class="center a" style="top:545px;font-size:120px;opacity:0">REELS.</div>
  <div id="s1-205" class="center a" style="top:740px;font-size:230px;opacity:0"><span class="blk"><span class="bar"></span>205M</span></div>
  <div id="s1-views" class="center a" style="top:965px;font-size:110px;opacity:0">VIEWS.</div>
</section>

<!-- S2 Lagos -->
<section id="s2" class="scene clip" data-start="4.75" data-duration="4.2">
  <div id="s2-how" class="center a" style="top:330px;font-size:100px;opacity:0">HOW DOES ONE</div>
  <div id="s2-lagos" class="center a" style="top:460px;font-size:250px;opacity:0"><span class="blk"><span class="bar" id="s2-bar"></span>LAGOS</span></div>
  <div id="s2-skit" class="center a" style="top:720px;font-size:130px;opacity:0">SKIT MAKER</div>
  <div id="s2-keep" class="center hand" style="top:900px;font-size:92px;opacity:0">keep winning every single week?</div>
  <svg id="s2-ul" style="position:absolute;left:150px;top:1010px" width="780" height="60" viewBox="0 0 780 60">
    <path id="s2-path" d="M10 40 C 200 10, 420 55, 770 22" fill="none" stroke="#FF3B30" stroke-width="10" stroke-linecap="round" stroke-dasharray="820" stroke-dashoffset="820"/>
  </svg>
</section>

<!-- S3 98 videos -->
<section id="s3" class="scene clip" data-start="8.95" data-duration="6.6">
  <div id="s3-by" class="hand" style="position:absolute;left:80px;top:250px;font-size:68px;opacity:0">Peter Smart watched</div>
  <div id="s3-98" class="a" style="position:absolute;left:70px;top:350px;font-size:330px;opacity:0"><span id="cnt98">0</span></div>
  <div id="s3-vid" class="a" style="position:absolute;left:80px;top:680px;font-size:80px;line-height:1.05;opacity:0"><div>OF HIS</div><div>VIDEOS</div></div>
  <img id="s3-p1" class="page" src="assets/img/pg4-04.jpg" style="left:620px;top:420px;width:380px;opacity:0" />
  <img id="s3-p2" class="page" src="assets/img/pg10-10.jpg" style="left:650px;top:480px;width:380px;opacity:0" />
  <img id="s3-p3" class="page" src="assets/img/pg20-20.jpg" style="left:680px;top:540px;width:380px;opacity:0" />
  <div id="s3-q" class="a" style="position:absolute;left:80px;top:900px;font-size:60px;line-height:1.1;opacity:0"><span class="tag">STUDIED. ASKED. NOTED.</span></div>
</section>

<!-- S4 7 months -->
<section id="s4" class="scene clip" data-start="15.55" data-duration="2.95">
  <img id="s4-p1" class="page" src="assets/img/pg31-31.jpg" style="left:330px;top:520px;width:420px;opacity:0" />
  <img id="s4-p2" class="page" src="assets/img/pg24-24.jpg" style="left:330px;top:520px;width:420px;opacity:0" />
  <img id="s4-p3" class="page" src="assets/img/pg10-10.jpg" style="left:330px;top:520px;width:420px;opacity:0" />
  <div id="s4-stamp" class="center a" style="top:270px;font-size:170px;opacity:0"><span class="tag" style="padding:14px 34px 20px">7 MONTHS</span></div>
  <div id="s4-one" class="center hand" style="top:1110px;font-size:80px;opacity:0">all in one place</div>
</section>

<!-- S5 title -->
<section id="s5" class="scene clip" data-start="18.5" data-duration="1.45">
  <div id="s5-the" class="a" style="position:absolute;left:80px;top:470px;font-size:230px;opacity:0">THE <span class="blk"><span class="bar" id="s5-bar"></span>DEZNY</span></div>
  <div id="s5-pb" class="a" style="position:absolute;left:80px;top:700px;font-size:230px;opacity:0">PLAYBOOK<span class="sq"></span></div>
</section>

<!-- S6 four sections -->
<section id="s6" class="scene clip" data-start="19.95" data-duration="6.41">
  <div id="w1" class="full" style="opacity:0"><div class="center a" style="top:250px;font-size:150px">HOW HE <span class="blk"><span class="bar"></span>WRITES</span></div><img class="page" src="assets/img/pg10-10.jpg" style="left:250px;top:520px;width:580px" /></div>
  <div id="w2" class="full" style="opacity:0"><div class="center a" style="top:250px;font-size:150px">HOW HE <span class="blk"><span class="bar"></span>SHOOTS</span></div><img class="page" src="assets/img/pg16-top.jpg" style="left:130px;top:540px;width:820px" /></div>
  <div id="w3" class="full" style="opacity:0"><div class="center a" style="top:250px;font-size:150px">THE <span class="blk"><span class="bar"></span>SOUND</span></div><img class="page" src="assets/img/pg20-20.jpg" style="left:250px;top:520px;width:580px" /></div>
  <div id="w4" class="full" style="opacity:0"><div class="center a" style="top:250px;font-size:150px">HOW HE <span class="blk"><span class="bar"></span>SELLS</span></div><img class="page" src="assets/img/pg24-24.jpg" style="left:250px;top:520px;width:580px" /></div>
  <div id="s6-joke" class="hand" style="position:absolute;left:440px;top:930px;font-size:66px;white-space:nowrap;background:#F1EEE7;padding:0 18px 6px;border-radius:10px;box-shadow:0 8px 20px rgba(20,20,20,.18);opacity:0">without killing the joke</div>
</section>

<!-- S7 34 pages -->
<section id="s7" class="scene clip" data-start="26.36" data-duration="6.54">
  <div id="s7-34" class="center a" style="top:230px;font-size:170px;opacity:0"><span class="blk"><span class="bar"></span>34</span> PAGES</div>
  <div id="fan" style="position:absolute;left:0;top:430px;width:1080px;height:520px">
    <img class="page fp" src="assets/img/pg4-04.jpg" style="left:420px;top:20px;width:240px;opacity:0" />
    <img class="page fp" src="assets/img/pg10-10.jpg" style="left:420px;top:20px;width:240px;opacity:0" />
    <img class="page fp" src="assets/img/pg16-top.jpg" style="left:420px;top:20px;width:300px;opacity:0" />
    <img class="page fp" src="assets/img/pg20-20.jpg" style="left:420px;top:20px;width:240px;opacity:0" />
    <img class="page fp" src="assets/img/pg24-24.jpg" style="left:420px;top:20px;width:240px;opacity:0" />
    <img class="page fp" src="assets/img/pg32-32.jpg" style="left:420px;top:20px;width:240px;opacity:0" />
    <img class="page fp" src="assets/img/pg31-31.jpg" style="left:420px;top:20px;width:240px;opacity:0" />
  </div>
  <div id="c1" class="chk" style="left:110px;top:1000px"><b>✓</b>SCRIPTS</div>
  <div id="c2" class="chk" style="left:590px;top:1000px"><b>✓</b>SHOTS</div>
  <div id="c3" class="chk" style="left:110px;top:1090px"><b>✓</b>WORKSHEETS</div>
  <div id="c4" class="chk" style="left:590px;top:1090px"><b>✓</b>7-DAY PLAN</div>
</section>

<!-- S8 copy the system -->
<section id="s8" class="scene clip" data-start="32.9" data-duration="3.04">
  <div class="dark"></div>
  <div id="s8-stop" class="center a" style="top:380px;font-size:110px;color:#F1EEE7;opacity:0"><div>STOP COPYING</div><div>THE PERSON.</div></div>
  <div id="s8-copy" class="center a" style="top:690px;font-size:160px;color:#fff;opacity:0">COPY THE</div>
  <div id="s8-sys" class="center a" style="top:860px;font-size:230px;color:#fff;opacity:0"><span class="blk"><span class="bar" style="top:12%;bottom:6%"></span>SYSTEM</span></div>
</section>

<!-- S9 end card -->
<section id="s9" class="scene clip" data-start="35.94" data-duration="5.06">
  <img id="s9-cover" class="page" src="assets/img/cover-1080.jpg" style="left:200px;top:230px;width:680px;border-radius:14px;opacity:0" />
  <div id="s9-price" class="a" style="position:absolute;left:600px;top:780px;font-size:120px;opacity:0"><span class="tag" style="padding:10px 30px 16px">₦7,500</span></div>
  <div id="s9-link" class="center a" style="top:990px;font-size:120px;opacity:0">LINK IN <span class="blk"><span class="bar"></span>BIO</span></div>
  <div id="s9-handle" class="center" style="top:1150px;font-size:46px;font-weight:800;opacity:0">@pamtechmedia</div>
</section>

<div id="caps"></div>
</div>

<audio id="vo" src="vo.mp3" data-start="0" data-volume="1"></audio>
<!--AUDIO-->
</div>

<script>
const CAPS = /*CAPTIONS*/;
const tl = gsap.timeline({ paused: true });
const E = "power3.out", BACK = "back.out(1.8)";
const pop = (sel, t, from = {}) => tl.fromTo(sel, { opacity: 0, scale: .6, ...from }, { opacity: 1, scale: 1, x: 0, y: 0, rotation: from.rot || 0, duration: .45, ease: BACK }, t);
const rise = (sel, t, d = .5) => tl.fromTo(sel, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: d, ease: E }, t);
const bar = (sel, t) => tl.fromTo(sel, { scaleX: 0 }, { scaleX: 1, duration: .35, ease: "power2.out" }, t);
const counter = (id, to, t, d) => { const o = { v: 0 }; tl.to(o, { v: to, duration: d, ease: "power2.out", onUpdate: () => { document.getElementById(id).textContent = Math.round(o.v); } }, t); };

// S1 hook: 100 tiles fill, then 205M slams
const grid = document.getElementById("grid");
for (let i = 0; i < 100; i++) { const c = document.createElement("i"); if (i % 17 === 5) c.className = "r"; grid.appendChild(c); }
tl.fromTo("#grid i", { opacity: 0, scale: .3 }, { opacity: .14, scale: 1, duration: .3, stagger: .008, ease: E }, .2);
rise("#s1-100", .24); counter("cnt100", 100, .24, .8);
rise("#s1-reels", 1.1);
pop("#s1-205", 2.08, { scale: 1.6 }); bar("#s1-205 .bar", 2.12);
rise("#s1-views", 3.0);

// S2 Lagos
rise("#s2-how", 4.8);
pop("#s2-lagos", 5.6, { scale: 1.5 }); bar("#s2-bar", 5.65);
rise("#s2-skit", 5.95);
rise("#s2-keep", 6.6);
tl.to("#s2-path", { strokeDashoffset: 0, duration: .6, ease: "power2.inOut" }, 7.6);

// S3 98 videos
rise("#s3-by", 8.98);
rise("#s3-98", 10.1); counter("cnt98", 98, 10.2, .7);
rise("#s3-vid", 11.1);
pop("#s3-p1", 12.4, { y: 120, rot: -6 }); pop("#s3-p2", 13.28, { y: 120, rot: 3 }); pop("#s3-p3", 14.16, { y: 120, rot: 8 });
tl.set("#s3-p1", { rotation: -6 }, 12.86); tl.set("#s3-p2", { rotation: 3 }, 13.74); tl.set("#s3-p3", { rotation: 8 }, 14.62);
rise("#s3-q", 14.4);

// S4 7 months: pages collapse into one stack
tl.fromTo("#s4-p1", { opacity: 1, x: -300, rotation: -14 }, { opacity: 1, x: 0, rotation: -4, duration: .7, ease: E }, 15.56);
tl.fromTo("#s4-p2", { opacity: 1, x: 300, rotation: 14 }, { opacity: 1, x: 0, rotation: 3, duration: .7, ease: E }, 15.62);
tl.fromTo("#s4-p3", { opacity: 1, y: 300, rotation: 0 }, { opacity: 1, y: 0, rotation: 0, duration: .7, ease: E }, 15.68);
pop("#s4-stamp", 15.56, { scale: 2.2, rot: -4 });
rise("#s4-one", 16.9);

// S5 title
pop("#s5-the", 18.52, { scale: 1.4 }); bar("#s5-bar", 18.6);
pop("#s5-pb", 18.7, { scale: 1.4 });

// S6 four sections, each replaces the last
const beats = [["#w1", 19.96], ["#w2", 20.93], ["#w3", 21.96], ["#w4", 23.48]];
beats.forEach(([id, t], i) => {
  tl.fromTo(id, { opacity: 0, x: 120 }, { opacity: 1, x: 0, duration: .35, ease: E }, t);
  bar(id + " .bar", t + .1);
  tl.fromTo(id + " img", { y: 80, rotation: i % 2 ? 3 : -3 }, { y: 0, rotation: i % 2 ? 1.5 : -1.5, duration: .5, ease: E }, t);
  if (i < 3) tl.to(id, { opacity: 0, x: -120, duration: .25, ease: "power2.in" }, beats[i + 1][1] - .2);
});
tl.fromTo("#s6-joke", { opacity: 0, rotation: -6, scale: .7 }, { opacity: 1, rotation: -6, scale: 1, duration: .4, ease: BACK }, 24.84);

// S7 34 pages fan + checklist
pop("#s7-34", 26.36, { scale: 1.4 }); bar("#s7-34 .bar", 26.45);
document.querySelectorAll(".fp").forEach((p, i) => {
  const k = i - 3;
  tl.fromTo(p, { opacity: 0, x: 0, y: 80, rotation: 0 }, { opacity: 1, x: k * 120, y: Math.abs(k) * 26, rotation: k * 7, duration: .6, ease: E }, 26.45 + i * .06);
});
[["#c1", 27.78], ["#c2", 28.42], ["#c3", 29.06], ["#c4", 30.02]].forEach(([id, t]) => pop(id, t, { x: -30 }));

// S8 copy the system
rise("#s8-stop", 32.92);
rise("#s8-copy", 34.6);
pop("#s8-sys", 34.74, { scale: 1.6 }); bar("#s8-sys .bar", 34.8);

// S9 end card
tl.fromTo("#s9-cover", { opacity: 0, y: 80, rotation: -2 }, { opacity: 1, y: 0, rotation: -2, duration: .6, ease: E }, 35.96);
pop("#s9-price", 37.86, { scale: 2.2, rot: 6 });
pop("#s9-link", 39.78, { scale: 1.4 }); bar("#s9-link .bar", 39.85);
rise("#s9-handle", 40.0, .4);

// Captions: one group at a time, active word in red
const capsEl = document.getElementById("caps");
CAPS.forEach((g, gi) => {
  const d = document.createElement("div"); d.className = "cg";
  g.forEach(w => { const s = document.createElement("span"); s.textContent = w.t; d.appendChild(s); });
  capsEl.appendChild(d);
  const start = g[0].s, end = gi + 1 < CAPS.length ? CAPS[gi + 1][0].s : 40.9;
  tl.fromTo(d, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .12, ease: E }, start);
  tl.set(d, { opacity: 0 }, end);
  g.forEach((w, wi) => {
    const s = d.children[wi];
    tl.set(s, { backgroundColor: "#FF3B30", color: "#ffffff" }, w.s);
    if (wi + 1 < g.length) tl.set(s, { backgroundColor: "#ffffff", color: "#141414" }, g[wi + 1].s);
  });
});

window.__timelines["main"] = tl;
</script>
</body>
</html>
