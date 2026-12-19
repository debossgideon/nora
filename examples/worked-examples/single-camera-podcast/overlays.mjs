// Writes overlays.json + style.css for each reel.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
const H=process.env.HOME+"/.claude/skills/smart-edit/styles/";
const base=readFileSync(H+"warm-serif/style.css","utf8")+readFileSync(H+"brand-fonts.css","utf8");
const css=(pill,tight)=>base+`
/* Young Money: face sits high, so every graphic goes on the chest/lap */
.hook{top:810px}.pill-wrap{top:${pill}px}
.section{top:800px}.section .label{display:block}
.fx-top{top:810px}.comment{top:820px}
.cap{top:1300px}.emph{top:1180px}
.fx-badge>.in{display:flex;justify-content:center;align-items:flex-start}
.fx-pill{position:relative;left:0!important;font-size:46px;padding:16px 34px;background:rgba(14,11,9,.78)}
.fx-card{background:rgba(14,11,9,.78)}
.hook .title{white-space:normal}${tight?'.hook .title{font-size:104px}':''}
`;
const E=(from,to,lead,big)=>({from,to,lead,big}),S=(at,dur,label,title)=>({at,dur,label,title});
let n=0;const B=(at,until,text)=>({type:"badge",id:"b"+n++,at,until,text,y:900,x:0});
const hook=(end,plain,accent,caps,pill)=>({start:0.05,end,plain,accent,caps,pill});
const C=(at,until,text)=>({at,dur:until-at,text});
const R={
r1:{p:1080,c:{"K.@21.39":"Okay.","Where@31.14":"We're","man?@31.78":"man.","out?@34.98":"out.","May@52.07":"meal,"},
 k:"marriage welcoming nagging attention home",h:hook(5.3,"3 things men","need","IN A MARRIAGE","YOUNG MONEY SAYS"),
 s:[S(5.76,3.4,"Number one","Respect"),S(17.71,3.5,"Number two","Peace of mind"),S(50.31,2.3,"Number three","Food")],
 e:[E(10.8,12.5,"For me, respect is","nonnegotiable"),E(45.43,47.35,"Where I'll be treated like","a king")],
 f:[B(25.3,29.1,"Respect, but no peace at home"),B(33.4,35.3,"So he will not go out"),B(38.3,40.8,"Someone wants his attention")],m:C(47.45,50.2,"RESPECT")},
r2:{p:1160,c:{"acting.@40.37":"starting."},
 k:"bachelors commitment career marry married successful females",h:hook(5.1,"Young, rich &","unmarried","WHY SO MANY?","BACHELORS IN NIGERIA"),
 s:[S(28.0,3.6,"One reason:","The ladies"),S(49.1,4.6,"Their parents:","Built together")],
 e:[E(32.16,35.7,"Marriage as a means to","escape poverty"),E(45.2,47.0,"For me, I will","blame them"),E(57.82,59.9,"Nobody wants someone they'll","build with")],
 f:[B(8.56,10.5,"3 girlfriends"),B(12.72,14.6,"Running from commitment?"),B(15.95,17.75,"Or just need time?"),B(37.3,40.1,"“Just starting”? Not interested"),B(41.5,42.7,"Already up there")],m:C(60.3,65.6,"BUILD")},
r3:{p:1080,c:{"major@76.95":"measure","major@79.19":"measure","mass@80.47":"man's","make@71.44":"made","broke@63.81":"brought"},
 k:"woman marriage leadership capacity judgment election background",h:hook(4.3,"What “I do”","really means","BEFORE YOU SAY IT","YOU CHOSE HIM"),
 s:[S(22.7,3.9,"She already judged","His leadership"),S(47.44,4.2,"It's like electing","A president")],
 e:[E(18.96,20.85,"I am willing to","submit"),E(31.38,32.55,"It's no longer","a mystery"),E(69.83,71.05,"But you chose","the president")],
 f:[B(4.48,7.3,"He chooses"),B(7.84,11.2,"She accepts or declines"),B(71.5,74.1,"Check before you choose"),
  {type:"card",id:"ido",at:82.9,until:90.6,title:"“I do” means I'm willing to…",lines:[[83.5,"Be under you"],[85.2,"Obey"],[87.1,"Work with you"],[88.9,"Have you lead me"]].map(([at,text])=>({at,text,check:true}))}],m:C(77.6,82.6,"I DO")},
r4:{p:1080,c:{"mass@25.39":"man's","outright,@104.09":"aright,","Three@67.72":"","or@67.80":"","four.@67.95":""},
 k:"leadership authority leader partner union hierarchy consult opinion",h:hook(4.0,"Who leads the","home?","HUSBAND OR WIFE","THE REAL ANSWER"),
 s:[S(9.12,4.2,"The head has","The final word"),S(20.27,3.6,"The wife is","Also a leader"),S(37.34,4.2,"Nobody is taking","Your place"),S(83.0,4.0,"Leadership is not","Imposing authority")],
 e:[E(4.24,6.5,"Leadership is a collective","effort"),E(51.26,52.9,"The man is","my head")],
 f:[B(25.1,28.3,"Holds the home together"),B(43.1,45.2,"Partner together"),B(57.1,60.3,"CEO › HR › Staff"),
  {type:"card",id:"rank",at:62.2,until:71.95,title:"Who can cancel an order?",lines:[[62.9,"Department head gives it"],[65.5,"Managing director can cancel it"],[68.8,"CEO can cancel that too"]].map(([at,text])=>({at,text}))},
  B(79.9,81.5,"Consult him"),B(96.2,99.0,"Get their opinion"),B(101.2,102.6,"Bring people together")],m:C(102.8,107.6,"PARTNERS")},
r5:{p:1080,c:{},
 k:"mother father society pregnant emotional responsibility credit hustle",h:hook(4.3,"A father's","love","VS A MOTHER'S LOVE","WHO LOVES MORE?"),
 s:[S(39.26,3.9,"Women express love","By how they feel"),S(48.5,3.6,"Men show it","Differently")],
 e:[E(5.2,7.95,"The love of a father is","stronger"),E(44.98,46.85,"Men actually","love more"),E(74.5,76.55,"Children grow up hating","their fathers"),E(87.01,90.3,"Your mother","never told you")],
 f:[B(9.2,11.0,"Host: both are strong"),B(17.4,19.0,"9 months pregnant?"),B(19.6,21.9,"In the delivery room?"),B(34.7,38.35,"Host: “I don't believe it”"),B(57.76,59.8,"He provides"),B(70.9,73.5,"She gets the credit"),
  {type:"card",id:"why",at:78.5,until:84.4,title:"Why he's out there",lines:[[80.2,"So you can feed"],[81.2,"A better life"],[82.2,"School"]].map(([at,text])=>({at,text,check:true}))}],m:C(84.5,86.95,"DAD")},
};
for(const [k,r] of Object.entries(R)){
 const w=JSON.parse(readFileSync(k+"/check/transcript.json")),end=w.at(-1).end;
 const extra=existsSync(k+"/fixes.json")?JSON.parse(readFileSync(k+"/fixes.json")):{};
 const corrections={...r.c,...extra};const keys=new Set(w.map(x=>`${x.text}@${x.start.toFixed(2)}`));
 for(const q of Object.keys(corrections))if(!keys.has(q))console.log(k,"UNMATCHED",q);
 const sum=JSON.parse(readFileSync(k+"/edl.json")).segments.reduce((s,x)=>s+x.out-x.in,0);
 writeFileSync(k+"/overlays.json",JSON.stringify({transcript:"check/transcript.json",corrections,keywords:r.k.split(" "),hookTitle:r.h,sections:r.s,emphasis:r.e,commentCard:{...r.m,who:"@pamtechmedia"},fx:r.f,outro:{at:+(sum+.1).toFixed(2),handle:"@pamtechmedia",tagline:{r1:"Respect goes both ways",r2:"Would you build together?",r3:"Choose who leads you",r4:"Lead together",r5:"Call your dad"}[k]}},null,1));
 writeFileSync(k+"/style.css",css(r.p,k==='r3'));console.log(k,"end",end,"cut",sum.toFixed(2));
}
