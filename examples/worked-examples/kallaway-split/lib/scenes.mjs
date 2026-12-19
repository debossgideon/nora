import { title, person, tick, doc, row } from "./kit.mjs";
const RED = "#d00006", YEL = "#f0f074", PUR = "#c23bd0", CY = "#54e6d8";
const pcard = (id, label, her, st = "") => `<div class="pc" id="${id}" style="${st}">${person(her)}<span>${label}</span></div>`;

export const SCENES = [
  { id: "s1", from: 0, to: 2.45, light: true, build: (S) => {
    S.rise("#s1-him", 0.1, "popup");
    [0, 1, 2].forEach((i) => S.rise(`#s1-h${i}`, 0.35 + i * 0.12, "tick"));
    S.draw("#s1-l path", 1.0, 0.36);
    S.fromTo("#s1-ring", { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.25, ease: "power3.out" }, 1.36); S.cue(1.36, "pop", -3);
    S.to("#s1-h0, #s1-h2", { opacity: 0.28, duration: 0.3 }, 1.4);
    return `${title(S, "s1t", 0.02, "What “I Do”", "Really Means", { bar: true })}
    <div class="gz">${pcard("s1-him", "Him", false, "left:430px;top:10px")}
    <svg class="wires" id="s1-l" viewBox="0 0 1080 800"><path pathLength="1" d="M540 310 L540 440"/></svg>
    ${pcard("s1-h0", "Her", true, "left:150px;top:450px")}${pcard("s1-h1", "Her", true, "left:430px;top:450px")}${pcard("s1-h2", "Her", true, "left:710px;top:450px")}
    <div class="ring" id="s1-ring" style="left:418px;top:438px;width:244px;height:314px"></div></div>`; } },

  { id: "s2", from: 2.45, to: 11.12, build: (S) => {
    S.rise("#s2-yes", 9.44, "check"); S.rise("#s2-no", 10.24, "tick");
    return `${title(S, "s2t", 2.5, "Two People,", "Two *Choices*")}
    <div class="gz rows">${row(S, "s2-r1", 1, "He chooses a woman", 2.75, 6.32)}${row(S, "s2-r2", 2, "She has a choice too", 2.9, 8.0)}
    <div class="btns"><div class="btn ok" id="s2-yes">${tick} Accept</div><div class="btn no" id="s2-no">Decline</div></div></div>`; } },

  { id: "s3", from: 14.25, to: 22.62, build: (S) => `${title(S, "s3t", 14.3, "What *Accepting*", "Him Really Says")}
    <div class="gz">${doc(S, "s3d", 14.4, "Her Answer", [
      { at: 14.64, color: RED, head: "She accepted" },
      { at: 19.36, color: YEL, head: "To submit", text: "I am willing to submit.", from: 19.4, until: 20.75 },
      { at: 20.89, color: PUR, head: "To be led", text: "I am willing to be led by you.", from: 20.95, until: 22.4 }], { rowH: 180 })}</div>` },

  { id: "s4", from: 22.62, to: 27.12, build: (S) => {
    S.rise("#s4-c", 22.75, "popup");
    S.fromTo("#s4-f", { scaleX: 0 }, { scaleX: 1, duration: 2.2, ease: "power2.inOut" }, 23.36); S.cue(23.36, "sweep", -4);
    S.rise("#s4-a", 25.12, "tick"); S.rise("#s4-ok", 26.64, "check");
    return `${title(S, "s4t", 22.66, "She Already", "*Judged* Him")}
    <div class="gz"><div class="panel" id="s4-c" style="top:30px;height:620px"><div class="ph">${person(false)}<div><b>Him</b><span class="se">leadership capacity</span></div></div>
    <div class="meter"><div id="s4-f"></div></div><div class="ends"><span>Can't lead</span><span>Can lead</span></div>
    <div class="believe" id="s4-a">“I believe you have all what it takes”</div></div>
    <div class="btn ok wide" id="s4-ok" style="top:690px">${tick} Can lead me</div></div>`; } },

  { id: "s5", from: 29.62, to: 34.5, build: (S) => {
    S.rise("#s5-c", 29.75, "popup");
    S.fromTo("#s5-b", { filter: "blur(30px)", opacity: 0.6 }, { filter: "blur(0px)", opacity: 1, duration: 0.5, ease: "power2.out" }, 32.02); S.cue(32.02, "shimmer", -4);
    S.fromTo("#s5-q", { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.3, duration: 0.35, ease: "power2.in" }, 31.75);
    S.rise("#s5-1", 32.74, "check"); S.rise("#s5-2", 33.78, "check");
    return `${title(S, "s5t", 29.66, "No Longer", "*A Mystery*")}
    <div class="gz"><div class="panel" id="s5-c" style="top:30px;height:560px"><div id="s5-b" class="reveal">${person(false)}<b>His leadership capacity</b></div><div id="s5-q" class="q"><span>?</span></div></div>
    <div class="btns" style="position:absolute;left:130px;width:820px;top:640px"><div class="btn ok" id="s5-1">${tick} Accepted</div><div class="btn ok" id="s5-2">${tick} Foreseen</div></div></div>`; } },

  { id: "s6", from: 38.26, to: 47.44, build: (S) => `${title(S, "s6t", 38.3, "Marrying Him", "Is *Saying…*")}
    <div class="gz">${doc(S, "s6d", 38.4, "Her Answer", [
      { at: 38.82, color: RED, head: "“This man will marry me”" },
      { at: 42.02, color: YEL, head: "His judgment", text: "I accept his leadership judgment.", from: 42.05, until: 43.7 },
      { at: 43.91, color: PUR, head: "To obey", text: "I'm willing to obey.", from: 43.95, until: 45.4 },
      { at: 46.16, color: CY, head: "To be led", text: "Allow him to lead me.", from: 46.2, until: 47.2 }], { rowH: 164, height: 780 })}</div>` },

  { id: "s7", from: 47.44, to: 55.41, build: (S) => {
    S.rise("#s7-p", 47.75, "popup");
    S.draw("#s7-x path", 48.55, 0.3); S.cue(48.55, "tick", -3);
    S.to("#s7-p", { y: 540, duration: 0.65, ease: "power2.in" }, 49.59); S.cue(50.1, "thud", -3);
    S.rise("#s7-box", 49.0, null);
    S.rise("#s7-pres", 51.35, "popup"); S.rise("#s7-st", 54.23, "pop");
    return `${title(S, "s7t", 47.5, "It's Like Electing", "*A President*")}
    <div class="gz"><div class="slot"><div class="ballot" id="s7-p"><b>BALLOT</b><div class="cand"><span>${person(false)}</span><u></u><i class="cb"><svg viewBox="0 0 40 40" id="s7-x"><path pathLength="1" d="M7 21l9 10L34 8"/></svg></i></div><div class="cand dim"><span>${person(false)}</span><u></u><i class="cb"></i></div></div></div>
    <div class="box" id="s7-box"><div class="lip"></div><span>We chose</span></div>
    <div class="pres" id="s7-pres">${person(false)}<b>The president</b></div>
    <div class="tag" id="s7-st">We chose him</div></div>`; } },

  { id: "s8", from: 57.17, to: 69.59, light: true, build: (S) => {
    [0, 1, 2].forEach((i) => S.rise(`#s8-v${i}`, 59.01 + i * 0.14, "tick"));
    S.rise("#s8-c", 59.65, "popup"); S.rise("#s8-n", 60.37, "thud");
    S.draw("#s8-w path", 61.9, 0.5); [0, 1, 2].forEach((i) => S.rise(`#s8-m${i}`, 62.29 + i * 0.12, i ? null : "pop"));
    S.rise("#s8-e", 66.21, "pop");
    S.fromTo("#s8-red", { opacity: 0 }, { opacity: 0.62, duration: 0.5 }, 68.0); S.to("#s8-c b", { opacity: 0, duration: 0.2 }, 68.25); S.rise("#s8-x", 68.47, "impact");
    return `${title(S, "s8t", 57.25, "When Voters Choose", "For Money", { bar: true })}
    <div class="gz">${pcard("s8-v0", "Voter", false, "left:150px;top:0")}${pcard("s8-v1", "Voter", true, "left:430px;top:0")}${pcard("s8-v2", "Voter", false, "left:710px;top:0")}
    <svg class="wires red" id="s8-w" viewBox="0 0 1080 800"><path pathLength="1" d="M540 470 C540 380 260 400 260 296"/><path pathLength="1" d="M540 470 L540 296"/><path pathLength="1" d="M540 470 C540 380 820 400 820 296"/></svg>
    ${[225, 505, 785].map((x, i) => `<div class="coin" id="s8-m${i}" style="left:${x}px;top:350px"><svg viewBox="0 0 40 40"><path d="M11 33V7l18 26V7M6 17h28M6 23h28"/></svg></div>`).join("")}
    <div class="lead" id="s8-c">${person(false)}<b>The one they chose</b><div id="s8-red"></div></div>
    <div class="tag" id="s8-n" style="left:100px;top:540px">Not capable</div><div class="tag blk" id="s8-e" style="left:745px;top:540px">Elected</div>
    <div class="tag big" id="s8-x" style="left:310px;top:745px">Something else</div></div>`; } },

  { id: "s9", from: 70.95, to: 74.08, build: (S) => {
    S.rise("#s9-c", 71.05, "popup");
    S.fromTo("#s9-g", { x: 0, y: 0, opacity: 0 }, { x: 400, y: 190, opacity: 1, duration: 1.5, ease: "power1.inOut" }, 71.6); S.to("#s9-g", { opacity: 0, duration: 0.25 }, 73.2); S.cue(71.67, "sweep", -5);
    [0, 1, 2].forEach((i) => { S.fromTo(`#s9-k${i}`, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "power3.out" }, 72.0 + i * 0.5); S.cue(72.0 + i * 0.5, "tick"); });
    return `${title(S, "s9t", 71.0, "Check *Before*", "You Choose")}
    <div class="gz"><div class="panel" id="s9-c" style="top:30px;height:660px"><div class="ph">${person(false)}<div><b>Him</b><span class="se">background findings</span></div></div>
    ${[0, 1, 2].map((i) => `<div class="chk"><u style="width:${[480, 400, 520][i]}px"></u><span id="s9-k${i}">${tick}</span></div>`).join("")}
    <svg class="glass" id="s9-g" viewBox="0 0 100 100"><circle cx="42" cy="42" r="28"/><path d="M63 63l26 26"/></svg></div></div>`; } },

  { id: "s10", from: 77.83, to: 90.66, build: (S) => `${title(S, "s10t", 78.31, "What “I Do”", "Is *Really Saying*")}
    <div class="gz">${doc(S, "s10d", 78.0, "Her Vow", [
      { at: 78.56, color: "#54f000", head: "“I do”", text: "Accepting the man's offer.", from: 79.67, until: 81.9 },
      { at: 83.12, color: RED, head: "Under you", text: "I am willing to be under you.", from: 83.2, until: 84.9 },
      { at: 85.04, color: YEL, head: "Obey", text: "I'm willing to obey.", from: 85.1, until: 86.0 },
      { at: 86.16, color: PUR, head: "Work with you", text: "I'm willing to work with you.", from: 86.3, until: 87.9 },
      { at: 88.08, color: CY, head: "Be led by you", text: "Lead me throughout life.", from: 88.9, until: 90.5 }], { rowH: 135, height: 806 })}</div>` },

  { id: "s11", from: 90.66, to: 93.5, build: (S) => {
    S.rise("#s11-c", 90.8, "message"); S.fromTo("#s11-h", { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 91.9); S.cue(91.9, "pop"); S.rise("#s11-p", 92.1, "chime");
    const t = ["I", "&nbsp;", "D", "O"].map((c) => `<i>${c}</i>`).join("");
    S.tl.push(`tl.fromTo("#s11-t i", {opacity:0}, {opacity:1, duration:0.01, stagger:0.12}, 91.2);`);
    return `${title(S, "s11t", 90.7, "Comment *“I Do”*", "If You Agree")}
    <div class="gz"><div class="panel cm" id="s11-c" style="top:110px;height:300px"><div class="ph">${person(true)}<div><b>Comments</b><strong id="s11-t">${t}</strong></div><svg id="s11-h" viewBox="0 0 24 24"><path d="M12 21S3 15 3 8.500A4.800 4.800 0 0 1 12 6a4.800 4.800 0 0 1 9 2.500C21 15 12 21 12 21z" fill="#ff2d46"/></svg></div></div>
    <div class="handle" id="s11-p">@pamtechmedia</div></div>`; } },
];
