// Writes overlays.json + style.css for each two-camera reel. Times are on the cut (check/transcript.json).
import {readFileSync,writeFileSync} from "node:fs";
const H=process.env.HOME+"/.claude/skills/smart-edit/styles/";
const base=readFileSync(H+"warm-serif/style.css","utf8")+readFileSync(H+"brand-fonts.css","utf8");
const css=(pill,tight)=>base+`
/* graphics on the chest/lap; place.mjs lowers the ones that share the screen with the host */
.hook{top:810px}.pill-wrap{top:${pill}px}
.section{top:800px}.section .label{display:block}
.fx-top{top:810px}.comment{top:820px}
.cap{top:1300px}.emph{top:1180px}
.fx-badge>.in{display:flex;justify-content:center;align-items:flex-start}
.fx-pill{position:relative;left:0!important;font-size:46px;padding:16px 34px;background:rgba(14,11,9,.78)}
.fx-card{background:rgba(14,11,9,.78)}
.section.onhost .star{visibility:hidden}
.hook.onhost>.in{background:radial-gradient(closest-side,rgba(38,2,12,.88),rgba(38,2,12,.72) 62%,rgba(38,2,12,0))}
.hook .title{white-space:normal}${tight?'.hook .title{font-size:104px}':''}
`;
const E=(from,to,lead,big)=>({from,to,lead,big}),S=(at,until,label,title)=>({at,dur:+(until-at).toFixed(2),label,title});
let n=0;const B=(at,until,text)=>({type:"badge",id:"b"+n++,at,until,text,y:900,x:0});
const hook=(end,plain,accent,caps,pill)=>({start:0.05,end,plain,accent,caps,pill});
const C=(at,until,text)=>({at,dur:+(until-at).toFixed(2),text});
const K=(id,at,until,title,lines,check)=>({type:"card",id,at,until,title,lines:lines.map(([at,text])=>({at,text,...(check?{check:true}:{})}))});
const R={
r1:{p:1080,tag:"Respect goes both ways",c:{"like@4.88":"right,","not@32.53":"nagging","getting@32.69":"","He@33.09":"You","Were@34.05":"","coming@34.21":"welcoming","out?@38.21":"out.","Way@51.24":"Where","out.@51.56":"else?","may@56.14":"meal,"},
 k:"marriage welcoming nagging attention home boundaries meetings",h:hook(5.4,"3 things men","need","IN A MARRIAGE","YOUNG MONEY SAYS"),
 s:[S(6.4,9.9,"Number one","Respect"),S(19.95,22.85,"Number two","Peace of mind"),S(54.14,56.75,"Number three","Food"),S(63.74,67.3,"And the men should","Be principled"),S(78,81.4,"Don't keep things","To yourself")],
 e:[E(12.08,13.65,"For me, respect is","nonnegotiable"),E(49.24,51.2,"Where I'll be treated like","a king"),E(82.76,84.2,"They should express","themselves"),E(85,86.15,"Communicate with","your wife")],
 f:[B(28.2,31.9,"Respect, but no peace at home"),B(36.5,38.6,"So he will not go out"),B(41.56,44.3,"Someone wants his attention"),B(67.98,69.6,"Have boundaries"),B(73.2,77.3,"Talk to her first")],m:C(51.3,54.0,"RESPECT")},
r2:{p:1160,tag:"Would you build together?",c:{"starting...@64.89":"starting.","They@89.25":"An"},
 k:"bachelors married searching commitment career marry successful female",h:hook(5.1,"Young, rich &","unmarried","WHY SO MANY?","BACHELORS IN NIGERIA"),
 s:[S(51.11,54.6,"One reason:","The ladies"),S(75.72,80.4,"Their parents:","Built together")],
 e:[E(55.69,59.4,"Marriage as a means to","escape poverty"),E(70.83,72.7,"For me, I will","blame them"),E(83.89,86.1,"Nobody wants someone they'll","build with")],
 f:[B(22.2,24.5,"So many bachelors. Why?"),B(29.24,31.4,"3 girlfriends"),B(34.45,36.3,"Running from commitment?"),B(38.77,40.0,"Or just need time?"),B(63.37,66.1,"“Just starting”? Not interested"),B(66.33,67.4,"Already up there")],m:C(86.4,91.9,"BUILD")},
r3:{p:1080,tag:"Choose who leads you",c:{"make@74.86":"made"},
 k:"woman marriage leadership capacity judgment election background courtship dating",h:hook(4.3,"What “I do”","really means","BEFORE YOU SAY IT","YOU CHOSE HIM"),
 s:[S(25.75,29,"She already judged","His leadership"),S(49.9,54.1,"It's like electing","A president"),S(102.36,106.4,"Find out while you're","Still dating")],
 e:[E(20.77,22.15,"I am willing to","submit"),E(32.96,34.1,"It's no longer","a mystery"),E(72.86,74.05,"But you chose","the president"),E(108.12,110.6,"Does this person have","the capacity?")],
 f:[B(4.8,7.9,"He chooses"),B(8.16,10.85,"She accepts or declines"),B(75.2,77.5,"Check before you choose"),B(99.48,101.1,"Before you say “I do”"),
  K("ido",86.6,94.95,"“I do” means I'm willing to…",[[87.56,"Be under you"],[89.4,"Obey"],[91.2,"Work with you"],[93.1,"Have you lead me"]],true)],m:C(80.38,86.2,"I DO")},
r4:{p:1080,tag:"Lead together",c:{"on@43.88":"the only","mass@50.52":"man's","a...@92.45":"","Three@95.01":"","or@95.09":"","four.@95.25":"","our@133.56":"","rights,@133.81":"aright,"},
 k:"leadership privilege authority leader partner hierarchy consult opinion",h:hook(4.2,"Who leads the","home?","HUSBAND OR WIFE","THE REAL ANSWER"),
 s:[S(20.18,22.7,"So where is","Her part?"),S(34.28,38.5,"The head has","The final word"),S(46.35,49.6,"The wife is","Also a leader"),S(65.07,68.95,"Nobody is taking","Your place"),S(112.39,116.6,"Leadership is not","Imposing authority")],
 e:[E(28.02,29.95,"Leadership is a collective","effort"),E(77.7,79.2,"The man is","my head")],
 f:[B(9.28,11.35,"Can she make suggestions?"),B(51.8,54.2,"Holds the home together"),B(69.07,71.3,"Partner together"),B(83.7,87,"CEO › HR › Staff"),
  K("rank",88.9,99.65,"Who can cancel an order?",[[90.05,"Department head gives it"],[92.93,"Managing director can cancel it"],[96.29,"CEO can cancel that too"]]),
  B(107.85,109.65,"Consult him"),B(127.05,129.2,"Get their opinion"),B(130.37,131.8,"Bring people together")],m:C(132,137.3,"PARTNERS")},
r5:{p:1080,tag:"Call your dad",c:{"demand...@15.13":"man...","The@15.61":"","demand@16.00":"man...","What's@23.29":"Was","he@29.12":"the...","true.@38.00":"not true.","just@62.43":"his","a@62.67":"","possibility.@63.07":"responsibility.","credits@74.17":"credit","saying@79.53":"seeing","they@101.87":"their","are@102.11":"men","men,@102.34":"","There@113.76":"They","there@119.12":"They","there@119.84":"they","torn@122.00":"turned","keys@123.04":"kids"},
 k:"mother father society pregnant emotional responsibility credit hustle intentional present",h:hook(4.3,"A father's","love","VS A MOTHER'S LOVE","WHO LOVES MORE?"),
 s:[S(41.12,45.2,"Women express love","By how they feel"),S(50.52,54.4,"Men show it","Differently"),S(108.83,112.6,"Great women tell them","Dad is the best"),S(128.25,131.9,"Men need to be","Intentional fathers")],
 e:[E(5.28,8.2,"The love of a father is","stronger"),E(46.91,48.65,"Men actually","love more"),E(77.38,79.45,"Children grow up hating","their fathers"),E(90.65,93.85,"Your mother","never told you"),E(138.72,140,"You need to","show up")],
 f:[B(10.16,11.45,"Both are strong"),B(18.24,19.8,"9 months pregnant?"),B(20.48,22.7,"In the delivery room?"),B(60.27,62.2,"He provides"),B(73.77,76.3,"She gets the credit"),
  K("why",82.1,87.9,"Why he's out there",[[83.38,"So you can feed"],[84.49,"A better life"],[85.77,"School"]],true),B(97.21,98.85,"“That's for bad women”"),B(135.04,136.95,"Be present")],m:C(87.95,90.6,"DAD")},
};
for(const [k,r] of Object.entries(R)){
 const w=JSON.parse(readFileSync(k+"/check/transcript.json")),keys=new Set(w.map(x=>`${x.text}@${x.start.toFixed(2)}`));
 for(const q of Object.keys(r.c))if(!keys.has(q))console.log(k,"UNMATCHED",q);
 const sum=JSON.parse(readFileSync(k+"/edl.json")).segments.reduce((s,x)=>s+x.out-x.in,0);
 // graphics must not overlap each other (they share one band), nor sit on a split screen
 const g=[[r.h.start,r.h.end,"hook"],...r.s.map(x=>[x.at,x.at+x.dur,x.title]),...r.f.map(x=>[x.at,x.until,x.text??x.title]),[r.m.at,r.m.at+r.m.dur,"comment"]].sort((a,b)=>a[0]-b[0]);
 g.slice(1).forEach((x,i)=>{if(x[0]<g[i][1]-.001)console.log(k,"OVERLAP",g[i],x)});
 writeFileSync(k+"/overlays.json",JSON.stringify({transcript:"check/transcript.json",corrections:r.c,keywords:r.k.split(" "),hookTitle:r.h,sections:r.s,emphasis:r.e,commentCard:{...r.m,who:"@degxifi"},fx:r.f,outro:{at:+(sum+.1).toFixed(2),handle:"@degxifi",tagline:r.tag}},null,1));
 writeFileSync(k+"/style.css",css(r.p,k==="r3"));console.log(k,"speech ends",w.at(-1).end.toFixed(2),"cut",sum.toFixed(2));
}
