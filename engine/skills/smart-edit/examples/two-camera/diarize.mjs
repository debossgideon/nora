// Speaker label per word (Deepgram diarize). Key is read from its file, never printed.
import {readFileSync,writeFileSync} from "node:fs";
const key=readFileSync(process.env.HOME+"/.config/deepgram/key","utf8").trim();
const q=new URLSearchParams({model:"nova-3",smart_format:"true",punctuate:"true",language:"en",diarize:"true"});
for(let i=0;i<4;i++){try{
 const r=await fetch("https://api.deepgram.com/v1/listen?"+q,{method:"POST",headers:{Authorization:"Token "+key,"Content-Type":"audio/mpeg"},body:readFileSync("audio/audio.mp3")});
 if(!r.ok)throw new Error("status "+r.status);
 const w=(await r.json()).results.channels[0].alternatives[0].words;
 writeFileSync("diar.json",JSON.stringify(w.map(x=>({text:x.punctuated_word??x.word,start:x.start,end:x.end,sp:x.speaker,c:x.speaker_confidence}))));
 console.log(w.length,"words; per speaker",JSON.stringify(w.reduce((a,x)=>(a[x.speaker]=(a[x.speaker]??0)+1,a),{})));break;
}catch(e){console.log("retry",e.message)}}
