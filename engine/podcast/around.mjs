import {readFileSync} from "node:fs";const w=JSON.parse(readFileSync("who.json"));
for(const t of process.argv.slice(2).map(Number)){console.log("@"+t+": "+w.filter(x=>Math.abs(x.start-t)<4).map(x=>`${x.text}[${x.start.toFixed(2)}-${x.end.toFixed(2)}${x.who}]`).join(" "))}
