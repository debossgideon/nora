import {readFileSync,writeFileSync} from "node:fs";
const w=JSON.parse(readFileSync("who-raw.json")).map(x=>({...x,who:x.d>0?"H":"G"}));
writeFileSync("who.json",JSON.stringify(w));
const [a,b]=process.argv.slice(2).map(Number);let cur=null,line="";
for(const x of w){if(x.start<a||x.start>b)continue;if(x.who!==cur){if(line)console.log(line);cur=x.who;line=`${x.who} ${x.start.toFixed(2)}:`}line+=" "+x.text}console.log(line);
