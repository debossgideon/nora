import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {execFileSync as x} from "node:child_process";
const S=process.env.HOME+"/.claude/skills/smart-edit/scripts/";
const R={r1:[1675.1,1741.85],r2:[129.8,212.6],r3:[723.6,830.0],r4:[884.4,1016.4],r5:[1342.9,1447.92]};
const all=JSON.parse(readFileSync("transcript.json"));
for(const [k,[a,b]] of Object.entries(R)){if(process.argv[2]&&!process.argv[2].includes(k))continue;
  mkdirSync(k+"/check",{recursive:true});mkdirSync(k+"/audio",{recursive:true});
  const off=a-1,w=all.filter(z=>z.start>=a&&z.start<b).map((z,i)=>({id:"w"+i,text:z.text,start:z.start-off,end:Math.min(z.end,b)-off}));
  writeFileSync(k+"/transcript.json",JSON.stringify(w,null,1));
  x("ffmpeg",["-v","error","-y","-ss",String(off),"-t",String(b-a+2),"-i","audio/audio.mp3",k+"/audio/range.wav"]);
  process.stdout.write(k+" "+x("node",[S+"tighten.mjs",k+"/audio/range.wav",k+"/transcript.json",k+"/edl.json","0.25","-35","0.08","denoise"]));
  const e=JSON.parse(readFileSync(k+"/edl.json"));
  const s=e.segments.map(q=>({...q,in:+(q.in+off).toFixed(3),out:+(q.out+off).toFixed(3)}));
  console.log("  ",w.length,"words",w[0].text,"..",w.at(-1).text);
  writeFileSync(k+"/edl.json",JSON.stringify({...e,source:"../source.mov",segments:s,holdSec:2.6},null,1));
}
