import json,numpy as np
L=np.load("lev.npy"); d=(L[:,0]-L[:,1])      # + = host mic louder
w=json.load(open("diar.json"))
def mic(x):
    s=slice(int(x["start"]*20),max(int(x["end"]*20),int(x["start"]*20)+2)); return float(np.median(d[s]))
for x in w: x["d"]=mic(x); x["who"]="H" if x["d"]>0 else "G"
# which diarize id is the host?
h=sum(1 for x in w if (x["sp"]==1)==(x["who"]=="H"))/len(w); print("mic vs diarize agreement %.1f%%"%(100*max(h,1-h)))
json.dump(w,open("who.json","w"))
R={"r1":(1660,1800),"r2":(100,216),"r3":(718,866),"r4":(846,1022),"r5":(1336,1510)}
for k,(a,b) in R.items():
    print("\n##",k); cur=None; out=[]
    for x in w:
        if a<=x["start"]<b:
            if x["who"]!=cur: out.append([x["who"],x["start"],[]]); cur=x["who"]
            out[-1][2].append(x["text"])
    for o in out: print(f"{o[0]} {o[1]:.2f} ({len(o[2])}w) {' '.join(o[2])}")
