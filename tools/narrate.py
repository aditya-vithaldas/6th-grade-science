"""Build the prerecorded English tours using a local Kokoro-82M snapshot."""
import hashlib
import subprocess
from collections import OrderedDict
import json
from pathlib import Path
import numpy as np
import torch
torch.set_num_threads(4)
from kokoro import KPipeline, KModel
import soundfile as sf
repo='hexgrad/Kokoro-82M'
root=next((Path.home()/'.cache/huggingface/hub/models--hexgrad--Kokoro-82M/snapshots').glob('*/kokoro-v1_0.pth')).parent
model=KModel(repo_id=repo,config=str(root/'config.json'),model=str(root/'kokoro-v1_0.pth')).eval()
pipe=KPipeline(lang_code='a',model=model,repo_id=repo)
voice=str(root/'voices/af_heart.pt')

# All timings are in seconds. One file per tour keeps response clips ready for playback.
rate=24000
base=Path(__file__).resolve().parents[1]
output=base/'docs/cell-structure/audio'
cache=base/'generated/narration'
for folder in [output,cache]:
    folder.mkdir(exist_ok=True,parents=True)

def speak(text):
    speech=text.replace("DNA","D N A").replace("ATP","A T P").replace("rough ER","rough E R")
    key=hashlib.sha256((speech+'af_heart-0.98').encode()).hexdigest()
    wav=cache/(key+'.wav')
    if not wav.exists():
        segments=[]
        for _,phonemes,samples in pipe(speech,voice=voice,speed=.98):
            print(phonemes,flush=True)
            segments.append(samples.numpy())
        a=np.concatenate(segments)
        assert np.isfinite(a).all() and len(a)>rate*.45 and np.max(np.abs(a))>.03
        # Keep a breath on both sides, then match the average loudness across phrases.
        active=np.flatnonzero(np.abs(a)>.006)
        a=a[max(0,active[0]-2000):active[-1]+2600]
        a*=min(.85/np.max(np.abs(a)),.105/np.sqrt(np.mean(a*a)))
        sf.write(wav,a,rate)
    return sf.read(wav,dtype='float32')[0]

scripts=OrderedDict()
for line in Path(__file__).with_name('tours.txt').read_text().splitlines():
    if not line.strip() or line.startswith('#'):continue
    if line.startswith('['):
        group=line[1:-1]
        assert group not in scripts
        scripts[group]={}
    else:
        key,script=line.split(' ',1)
        assert key not in scripts[group]
        scripts[group][key]=script

common=scripts.pop('feedback')
index={}
for name,lines in scripts.items():
    samples=[]
    marks=index[name]={}
    start=0
    for cue,text in {**lines,**common}.items():
        print(name,cue,flush=True)
        a=speak(text)
        pad=np.zeros(int(rate*.14),np.float32)
        chunk=np.concatenate([pad,a,pad])
        marks[cue]=[round(start/rate,5),round(len(chunk)/rate,5),text]
        start+=len(chunk)
        samples.append(chunk)
    audio=np.concatenate(samples)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','-',
        '-map_metadata','-1','-c:a','libmp3lame','-b:a','64k',str(output/(name+'.mp3'))],
        input=audio.tobytes(),check=True)
    print('Rendered',name,round(start/rate,1),flush=True)

# Keep the transcript and timing information next to the player.
(output.parent/'narration.js').write_text('// Generated from tools/tours.txt by tools/narrate.py\nconst narration='+json.dumps(index,ensure_ascii=False,indent=1)+'\n')
