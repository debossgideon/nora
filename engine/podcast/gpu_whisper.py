# gpu_whisper.py: load faster-whisper on the RTX GPU when its CUDA libraries are installed, else on the CPU.
# Usage: from gpu_whisper import load; model = load("medium.en")
import os, sys, glob
def _add_cuda_dlls():
    for d in glob.glob(os.path.join(sys.prefix, "Lib", "site-packages", "nvidia", "*", "bin")):
        os.add_dll_directory(d); os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
def load(name):
    from faster_whisper import WhisperModel
    try:
        _add_cuda_dlls()
        import ctranslate2
        if ctranslate2.get_cuda_device_count() > 0:
            return WhisperModel(name, device="cuda", compute_type="float16")
    except Exception as e:
        print("GPU Whisper unavailable, using CPU:", e, file=sys.stderr)
    return WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=20)
