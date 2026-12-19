// edl.mjs: tighten pauses on the mixed voice, then lay the camera plan over it, all on whole frames (30 fps).
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";import {execFileSync as x} from "node:child_process";
import {RANGE,SHOTS} from "./shots.mjs";
const S=process.env.HOME+"/.claude/skills/smart-edit/scripts/",F=30,all=JSON.parse(readFileSync("who.json"));
for(const [k,[a,b]] of Object.entries(RANGE)){
 if(process.env.ONLY&&!process.env.ONLY.split(",").includes(k))continue;
 mkdirSync(k+"/check",{recursive:true});const off=a-1;
 const w=all.filter(z=>z.start>=a&&z.start<b);
 writeFileSync(k+"/transcript.json",JSON.stringify(w.map((z,i)=>({id:"w"+i,text:z.text,start:z.start-off,end:Math.min(z.end,b)-off})),null,1));
 x("node",[S+"tighten.mjs",k+"/mix.wav",k+"/transcript.json",k+"/tight.json","0.25","-35","0.08","denoise"]);
 const seg=JSON.parse(readFileSync(k+"/tight.json")).segments.map(q=>({a:Math.floor((q.in+off)*F),b:Math.ceil((q.out+off)*F)})).reduce((r,s)=>{const l=r.at(-1);return l&&s.a<=l.b+1?[...r.slice(0,-1),{a:l.a,b:s.b}]:[...r,s]},[]);
 const starts=w.map(z=>z.start-.05);
 const snap=t=>{const c=starts.reduce((m,s)=>Math.abs(s-t)<Math.abs(m-t)?s:m,starts[0]);return Math.round((Math.abs(c-t)<.7?c:t)*F)};
 const shots=SHOTS[k].map(([p,q,c])=>[snap(p),q>=b-.3?1e9:snap(q),c]);
 const camAt=f=>shots.reduce((c,[p,q,v])=>f>=p&&f<q?v:c,"1");
 // frame list -> pieces (a piece ends at a pause cut or a camera change)
 const pieces=[];seg.forEach((s,si)=>{for(let f=s.a;f<s.b;f++){const c=camAt(f),l=pieces.at(-1);if(l&&l.si===si&&l.cam===c)l.b=f+1;else pieces.push({si,cam:c,a:f,b:f+1})}});
 // a sliver under 8 frames takes its neighbour's camera
 for(let i=0;i<pieces.length;i++){const p=pieces[i];if(p.b-p.a<8){const n=[pieces[i-1],pieces[i+1]].filter(q=>q&&q.si===p.si)[0];if(n)p.cam=n.cam}}
 const P=pieces.reduce((r,p)=>{const l=r.at(-1);return l&&l.si===p.si&&l.cam===p.cam?[...r.slice(0,-1),{...l,b:p.b}]:[...r,p]},[]);
 // an on-screen run under 1.2 s (not a split) takes the previous run's camera
 {let i=0;while(i<P.length){let j=i,n=0;while(j<P.length&&P[j].cam===P[i].cam){n+=P[j].b-P[j].a;j++}
  if(n<36&&P[i].cam!=="S"&&i>0){const c=P[i-1].cam;for(let q=i;q<j;q++)P[q].cam=c}i=j}}
 for(let i=P.length-1;i>0;i--)if(P[i].si===P[i-1].si&&P[i].cam===P[i-1].cam){P[i-1].b=P[i].b;P.splice(i,1)}
 // report continuous on-screen shot lengths
 const runs=P.reduce((r,p)=>{const l=r.at(-1);return l&&l.cam===p.cam?[...r.slice(0,-1),{cam:l.cam,n:l.n+p.b-p.a}]:[...r,{cam:p.cam,n:p.b-p.a}]},[]);
 const tot=P.reduce((s,p)=>s+p.b-p.a,0)/F;
 writeFileSync(k+"/edl.json",JSON.stringify({off,fps:F,audio:seg,holdSec:2.6,segments:P.map(p=>({cam:p.cam,in:p.a/F,out:p.b/F}))},null,1));
 console.log(k,tot.toFixed(1)+"s",P.length,"pieces |",runs.map(r=>r.cam+":"+(r.n/F).toFixed(1)).join(" "));
}
