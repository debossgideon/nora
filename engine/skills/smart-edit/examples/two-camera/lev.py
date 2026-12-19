# independent evidence: level of each camera/channel in 50 ms frames, camera 2 shifted onto camera 1 time
import subprocess,numpy as np
SR=16000
def load(f):
    r=subprocess.run(["ffmpeg","-v","error","-i",f,"-map","0:a:0","-ar",str(SR),"-af","highpass=f=150","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2)
def rms(x):
    n=SR//20; m=len(x)//n; return 20*np.log10(np.sqrt((x[:m*n].reshape(m,n,-1)**2).mean(1))+1e-6)
a=rms(load("source.mov")); b=rms(load("cam2.mov"))
t=np.arange(len(a))*.05; j=np.round((t-13.770+1.08e-5*t)/.05).astype(int)
ok=(j>=0)&(j<len(b)); B=np.full((len(a),2),-99.); B[ok]=b[j[ok]]
np.save("lev.npy",np.hstack([a,B]))
for n,x,y in [("host",106.5,116),("guest",190,212),("host",858,882),("guest",890,960),("host",1745,1775),("guest",1690,1715)]:
    s=slice(int(x*20),int(y*20)); print(n,x,y,"cam1 L/R",np.round(np.percentile(a[s],80,axis=0),1),"cam2 L/R",np.round(np.percentile(B[s],80,axis=0),1))
