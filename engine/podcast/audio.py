# audio.py <reel>: host mic (L) + guest mic (R) -> isolate, studio chain, level each, automix -> <reel>/mix.wav
import sys,os,subprocess,json,re,numpy as np
k=sys.argv[1]; R={kk:(v[0],v[1]+.35) for kk,v in json.loads(re.search(r"RANGE=(\{.*?\});",open("shots.mjs").read()).group(1)).items()}
a,b=R[k]; off=a-1; d=b-a+2; os.makedirs(k,exist_ok=True)
DF=[os.path.expanduser("~/.claude/skills/smart-edit/library/vendor/dfnet/Scripts/python.exe"),"-m","df.enhance"]
CH="highpass=f=75:poles=2,agate=threshold=0.006:ratio=2:range=0.2:attack=5:release=150:knee=3,lowshelf=f=120:g=1.5,equalizer=f=320:t=o:w=1.2:g=-2.5,equalizer=f=4500:t=o:w=1.3:g=2.5,highshelf=f=10000:g=1.5,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-22dB:ratio=3:attack=6:release=90:makeup=2:knee=4,alimiter=limit=0.89:level=false"
ff=lambda *x: subprocess.run(["ffmpeg","-v","error","-y",*x],check=True)
SR=48000
def pcm(f,af="anull"):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-af",af,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).astype(float)
w=[x for x in json.load(open("who.json")) if a<=x["start"]<b]
def speech_gain(x,who):   # put each person's own speech at the same RMS before mixing
    e=np.concatenate([x[int((q["start"]-off)*SR):int((q["end"]-off)*SR)] for q in w if q["who"]==who])
    n=SR//20; r=np.sqrt((e[:len(e)//n*n].reshape(-1,n)**2).mean(1)); r=r[r>np.percentile(r,40)]
    return 10**((-19-20*np.log10(np.sqrt((r**2).mean())))/20)
tr={}
for c,n,who in ((0,"host","H"),(1,"guest","G")):
    raw=f"{k}/{n}-raw.wav"; ff("-ss",str(off),"-t",str(d),"-i","../../YoungMoney Camera 1.mov","-map","0:a:0","-af",f"pan=mono|c0=c{c}","-ar",str(SR),raw)
    subprocess.run([*DF,raw,"-o",f"{k}/df"],check=True,capture_output=True)
    st=f"{k}/{n}-studio.wav"; pre=speech_gain(pcm(f"{k}/df/{n}-raw_DeepFilterNet3.wav"),who)
    ff("-i",f"{k}/df/{n}-raw_DeepFilterNet3.wav","-af",f"volume={pre:.4f},"+CH,"-ar",str(SR),st)
    x=pcm(st); g=speech_gain(x,who); tr[who]=x*g; tr[who+"r"]=pcm(raw); print(k,n,"pre %.1f dB post %.1f dB"%(20*np.log10(pre),20*np.log10(g)))
n=min(len(v) for v in tr.values()); H,G=tr["H"][:n],tr["G"][:n]
# gate by raw-mic level difference: open the nearer mic, close the other -14 dB; both open when close
f=SR//50; m=n//f
lv=lambda x:20*np.log10(np.sqrt((x[:m*f].reshape(m,f)**2).mean(1))+1e-6)
diff=lv(tr["Hr"][:n])-lv(tr["Gr"][:n]); act=np.maximum(lv(tr["Hr"][:n]),lv(tr["Gr"][:n]))>-42
for i in range(1,m):
    if not act[i]: diff[i]=diff[i-1]                 # hold through pauses
diff=np.array([np.median(diff[max(0,i-5):i+6]) for i in range(m)])
gh=np.clip((diff+5)/4,0,1); gg=np.clip((5-diff)/4,0,1)
ker=np.hanning(9); ker/=ker.sum(); t=np.arange(n)/f
env=lambda g:10**((np.interp(t,np.arange(m)+.5,np.convolve(np.pad(g,4,mode="edge"),ker,"valid"))-1)*16/20)
mix=H*env(gh)+G*env(gg); mix*=min(1,.9/np.abs(mix).max())
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-",f"{k}/mix.wav"],input=mix.astype(np.float32).tobytes(),check=True)
def l(who):
    e=np.concatenate([mix[int((q["start"]-off)*SR):int((q["end"]-off)*SR)] for q in w if q["who"]==who]); r=np.sqrt((e[:len(e)//2400*2400].reshape(-1,2400)**2).mean(1)); r=r[r>np.percentile(r,40)]; return 20*np.log10(np.sqrt((r**2).mean()))
print(k,"mixed speech level host %.1f guest %.1f dB"%(l("H"),l("G")),"len %.1f"%(n/SR))
