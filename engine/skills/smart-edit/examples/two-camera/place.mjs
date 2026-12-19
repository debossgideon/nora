// place.mjs (run in a reel folder after build-composition): per-shot placement + steady split screen.
import {readFileSync,writeFileSync} from "node:fs";
const e=JSON.parse(readFileSync("edl.json"));let t=0;const sh=e.segments.map(s=>{const a=t;t+=s.out-s.in;return{cam:s.cam,a,b:t}});
let h=readFileSync("public/index.html","utf8");const LOW=110;
const on=(c,a,b)=>sh.some(s=>s.cam===c&&Math.min(b,s.b)-Math.max(a,s.a)>.12);
const TOP={hook:810,"pill-wrap":+/\.pill-wrap\{top:(\d+)px\}/.exec(h.slice(h.lastIndexOf("chest/lap")))[1],section:800,"fx-top":810,comment:820};
let low=0,seam=0,deep=0;
// on the host: section titles go under the shirt logo, and captions drop below lowered hooks/sections
const SECT=1140,CAPLOW=1430;
const win=[...h.matchAll(/class="clip ([^"]+)" data-start="([\d.]+)" data-duration="([\d.]+)"/g)].filter(m=>/^(section|pill-wrap)/.test(m[1])).map(m=>[+m[2],+m[2]+ +m[3]]).filter(([a,b])=>on("2",a,b));
const under=(a,b)=>win.some(([p,q])=>Math.min(b,q)-Math.max(a,p)>.02);
h=h.replace(/<div id="([^"]+)" class="clip ([^"]+)" data-start="([\d.]+)" data-duration="([\d.]+)"/g,(m,id,cls,s,d)=>{
 const a=+s,b=a+ +d,c=cls.split(" ");let top=null;
 if(c.includes("cap")){if(on("S",a,b)){top=835;seam++}else if(under(a,b)){top=CAPLOW;deep++}}
 else if(c.includes("emph")){if(on("2",a,b)){top=1225;low++}}
 else{const key=Object.keys(TOP).find(x=>c.includes(x));
  if(key){if(on("S",a,b))console.log("graphic on split:",id,a);if(on("2",a,b)){top=key==="section"?SECT:TOP[key]+LOW;low++;if(key!=="comment")m=m.replace(`class="clip `,`class="clip onhost `)}}
  else if(c.includes("fx-badge")&&on("2",a,b)){low++;return m+` style="transform:translateY(${LOW}px)"`}}
 return top===null?m:m+` style="top:${top}px"`});
// no punch-in on split screens, so the divider stays still
sh.filter(s=>s.cam==="S").forEach(s=>{const q=x=>(Math.round(x*30)/30).toFixed(4);
 const re=new RegExp(`(tl\\.(?:set|to)\\("#video-wrap > video, #subject-wrap > video", \\{ scale: )[\\d.]+([^\\n]*\\}, )${q(s.a).replace(".","\\.")}\\);`,"g");
 const n=h.match(re)?.length;if(n!==2)console.log("split punch-in not matched at",q(s.a),n);h=h.replace(re,(_,x,y)=>`${x}1${y}${q(s.a)});`)});
writeFileSync("public/index.html",h);console.log("lowered",low,"| captions above the divider",seam,"| captions dropped",deep);
