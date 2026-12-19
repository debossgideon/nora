# cut.py <reel>: voice cut on whole frames (20 ms fades) -> voice.wav ; picture pieces from both cameras -> rough-clean.mp4
import sys,json,subprocess,os,shutil,numpy as np
from concurrent.futures import ThreadPoolExecutor
k=sys.argv[1]; e=json.load(open(f"{k}/edl.json")); SR=48000; F=30; hold=round(e["holdSec"]*F)
x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"{k}/mix.wav","-f","f32le","-"],capture_output=True).stdout,np.float32)
out=[]; fd=int(.02*SR); r=np.linspace(0,1,fd)
for s in e["audio"]:
    i=round((s["a"]/F-e["off"])*SR); n=(s["b"]-s["a"])*SR//F; c=x[i:i+n].copy(); c=np.pad(c,(0,n-len(c))); c[:fd]*=r; c[-fd:]*=r[::-1]; out.append(c)
out.append(np.zeros(hold*SR//F,np.float32)); a=np.concatenate(out).astype(np.float32)
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-",f"{k}/voice.wav"],input=a.tobytes(),check=True)
if len(sys.argv)>2: sys.exit()
TM="fps=30,zscale=t=linear:npl=320,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0:peak=3,zscale=t=bt709:m=bt709:r=tv,format=yuv444p"
SKIN="split[o][b];[b]bilateral=sigmaS=4:sigmaR=0.05:planes=1[s];[o][s]blend=all_expr='A*0.45+B*0.55':c1_expr=A:c2_expr=A"
UP="scale=2160:%d:flags=lanczos,unsharp=lx=5:ly=5:la=0.35:cx=5:cy=5:ca=0,format=yuv420p,setsar=1"
c2=lambda t:t-13.770+1.08e-5*t
os.makedirs(f"{k}/p",exist_ok=True); P=e["segments"]
def one(i):
    s=P[i]; n=round((s["out"]-s["in"])*F); f=f"{k}/p/{i:03d}.mp4"; last=i==len(P)-1; N=n+(hold if last else 0); d=n/F+.5
    src=lambda cam:["-hwaccel","cuda","-ss","%.4f"%max(0,(s["in"] if cam=="1" else c2(s["in"]))-.003),"-t","%.3f"%d,"-i","../../YoungMoney Camera 1.mov" if cam=="1" else "../../YoungMoney Camera 2 (2).MOV"]
    trim=f",trim=end_frame={n},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop={hold+30}"
    if s["cam"]=="S":
        inp=src("1")+src("2")
        fc=(f"[0:v]{TM},crop=1080:960:0:90,"+SKIN+","+UP%1920+trim+"[t];"
           +f"[1:v]{TM},crop=1080:960:0:370,"+SKIN.replace("[o]","[o2]").replace("[b]","[b2]").replace("[s]","[s2]")+","+UP%1920+trim+"[u];[t][u]vstack,drawbox=y=1914:h=12:w=iw:color=white:t=fill[v]")
    else:
        inp=src(s["cam"]); crop=",crop=900:1600:90:320" if s["cam"]=="2" else ""
        fc=f"[0:v]{TM}{crop},"+SKIN+","+UP%3840+trim+"[v]"
    subprocess.run(["ffmpeg","-v","error","-y",*inp,"-filter_complex",fc,"-map","[v]","-frames:v",str(N),"-r","30","-an","-c:v","h264_nvenc","-preset","p5","-b:v","32M","-maxrate","40M","-bufsize","64M","-g","30","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-video_track_timescale","30000",f],check=True)
    return N
with ThreadPoolExecutor(4) as ex: N=sum(ex.map(one,range(len(P))))
open(f"{k}/p/l.txt","w").writelines(f"file '{i:03d}.mp4'\n" for i in range(len(P)))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",f"{k}/p/l.txt","-i",f"{k}/voice.wav","-c:v","copy","-c:a","aac","-b:a","256k","-movflags","+faststart",f"{k}/rough-clean.mp4"],check=True)
shutil.rmtree(f"{k}/p"); print(k,"frames",N,"video %.2f audio %.2f"%(N/F,len(a)/SR),flush=True)
