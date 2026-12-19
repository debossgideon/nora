// plan.mjs: reel ranges + automatic camera plan -> shots.mjs
// Rules: show whoever talks (guest = cam 1, host = cam 2); turns under 1.3 s stay on the current shot unless
// it is a clear interjection (>= 0.5 s), which gets a 1.5 s cutaway; long answers get a ~2.2 s listener
// reaction every ~13 s at a pause; dense back-and-forth (3+ changes in 4 s) becomes split screen.
import {readFileSync,writeFileSync} from "node:fs";
const W=JSON.parse(readFileSync("who.json"));
const RANGE={
 r6:[212.7,287.6], r7:[287.9,364.95], r8:[361.85,431.95], r9:[432.0,486.5], r10:[486.45,576.35],
 r11:[637.3,714.75], r12:[1047.6,1096.2], r13:[1096.3,1166.75], r14:[1166.6,1233.3], r15:[1233.3,1324.32],
 r16:[576.45,636.95], r17:[1496.6,1557.6], r18:[1557.6,1673.1], r19:[1007.45,1039.3], r20:[0,78.1], r21:[79.1,117.0]};
const cam=w=>w==="H"?"2":"1", other=c=>c==="1"?"2":"1";
const SHOTS={};
for(const [k,[a,b]] of Object.entries(RANGE)){
 const w=W.filter(x=>x.start>=a&&x.start<b);
 // turns
 const T=[];for(const x of w){const l=T.at(-1);if(l&&l.who===x.who&&x.start-l.b<1.2)l.b=x.end;else T.push({who:x.who,a:x.start,b:x.end,n:0});T.at(-1).n++}
 // dense back-and-forth windows -> split
 const sw=T.slice(1).map(t=>t.a);const split=[];
 for(let i=0;i+2<sw.length;i++)if(sw[i+2]-sw[i]<4){const s=Math.max(a,sw[i]-.4),e=sw[i+2]+1.2;const l=split.at(-1);if(l&&s<=l[1])l[1]=Math.max(l[1],e);else split.push([s,e])}
 for(let i=split.length-1;i>=0;i--)if(split[i][0]<a+5)split.splice(i,1); // the hook needs a full frame
 const inSplit=t=>split.some(([s,e])=>t>=s&&t<e);
 let S=[];let cur=cam(T[0].who),start=a;
 const push=(s,e,c)=>{if(e-s>0.05)S.push([+s.toFixed(2),+e.toFixed(2),c])};
 for(const t of T){
  if(inSplit(t.a))continue;
  const len=t.b-t.a,c=cam(t.who);
  if(c===cur)continue;
  if(len>=1.3){push(start,t.a-.05,cur);cur=c;start=t.a-.05}
  else if(len>=0.45&&t.a-start>1.5){push(start,t.a-.05,cur);push(t.a-.05,t.a+1.9,c);start=t.a+1.9}
 }
 push(start,b,cur);
 // reactions in long single-camera stretches
 const R=[];for(const [s,e,c] of S){if(e-s<16)continue;let t=s+11;while(t<e-5){const gap=w.find(x=>x.start>t&&x.start<t+4&&w[w.indexOf(x)-1]&&x.start-w[w.indexOf(x)-1].end>0.12);const at=gap?gap.start-.05:t;R.push([+at.toFixed(2),+(at+2.6).toFixed(2),other(c)]);t=at+13}}
 // splits override, then reactions
 const out=[...S.filter(s=>s[2]!=="1"),...R,...split.map(([s,e])=>[+s.toFixed(2),+e.toFixed(2),"S"])];
 SHOTS[k]=out;
 console.log(k,(b-a).toFixed(1)+"s","turns",T.length,"splits",split.map(x=>x.map(v=>v.toFixed(1)).join("-")).join(" "),"| shots",out.length);
}
writeFileSync("shots.mjs",`// Camera plan in camera-1 source seconds. Default = guest (1). 2 = host, S = split screen. Later entries win.\nexport const RANGE=${JSON.stringify(RANGE)};\nexport const SHOTS=${JSON.stringify(SHOTS,null,0).replace(/\],"/g,'],\n"')};\n`);
