import subprocess,numpy as np
SR=8000
def load(f,a,d):
    r=subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-t",str(d),"-i",f,"-ac","1","-ar",str(SR),"-af","highpass=f=200,lowpass=f=3500","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(r,np.float32)
def xc(a,b):
    n=1<<int(np.ceil(np.log2(len(a)+len(b))))
    X=np.fft.rfft(a,n)*np.conj(np.fft.rfft(b,n)); X/=np.abs(X)+1e-9
    c=np.fft.irfft(X,n); i=int(np.argmax(c)); p=c[i]/np.std(c)
    return (i if i<n//2 else i-n)/SR,p
full=load("audio/cam2.mp3",0,1800)
for t in (100,300,500,720,900,1100,1350,1500,1680,1760):
    s=load("audio/audio.mp3",t,20); lag,p=xc(full,s)
    print(f"cam1 {t:5d}s -> cam2 {lag:9.3f}s  offset {lag-t:8.3f}  peak {p:.0f} sd")
