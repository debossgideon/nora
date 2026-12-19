// Re-listen to doubtful lines on the right person's own mic with three different models. Key never printed.
import {readFileSync} from "node:fs";import {execFileSync as x} from "node:child_process";
const key=readFileSync(process.env.HOME+"/.config/deepgram/key","utf8").trim();
const OFF={r1:1674.1,r2:105,r3:722.6,r4:857.4,r5:1341.9};
const L=[["r1","guest",1678.5,1683],["r1","guest",1710.5,1717.8],["r1","host",1717.4,1720],["r1","guest",1731,1741.8],["r3","host",832,838.5],["r3","guest",800,806],["r4","guest",898,905],["r4","guest",965.5,972],["r4","guest",1008.5,1016],["r5","guest",1355,1363.6],["r5","host",1356,1364],["r5","host",1367,1378],["r5","guest",1367,1379],["r5","guest",1383,1388],["r5","host",1383,1388],["r5","host",1412.5,1415.5],["r5","guest",1444.5,1450],["r5","guest",1470.5,1481.5]];
const ask=async(m,b)=>{for(let i=0;i<4;i++){try{const r=await fetch(`https://api.deepgram.com/v1/listen?model=${m}&smart_format=true&language=en`,{method:"POST",headers:{Authorization:"Token "+key,"Content-Type":"audio/wav"},body:b,signal:AbortSignal.timeout(20000)});if(!r.ok)return "status "+r.status;return (await r.json()).results.channels[0].alternatives[0].transcript}catch{}}return "(no answer)"};
const out=await Promise.all(L.map(async([k,who,a,b])=>{
 const w=x("ffmpeg",["-v","error","-ss",String(a-OFF[k]),"-t",String(b-a),"-i",`${k}/${who}-studio.wav`,"-ac","1","-ar","16000","-f","wav","-"],{maxBuffer:1e8});
 const r=await Promise.all(["nova-3","nova-2","whisper-medium"].map(m=>ask(m,w)));
 return `\n${k} ${who} ${a}-${b}\n  n3: ${r[0]}\n  n2: ${r[1]}\n  wh: ${r[2]}`}));
console.log(out.join(""));
