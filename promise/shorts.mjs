import {videoPath} from '../core/render/video-path.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const folder='out/promise/shorts/'
const run=(bin,...args)=>execFileSync(bin,args,{stdio:'inherit',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}})
const py='out/venv/bin/python'
const ff=(...args)=>run('ffmpeg','-v','error','-xerror','-y',...args)
if(!process.argv.includes('--prepared')){
 run(py,'promise/score.py','--shorts')
 ff('-i',folder+'music.wav','-af','loudnorm=I=-14:TP=-1.6:LRA=8','-ar','48000',folder+'mix.wav')
}
const {frames}=JSON.parse(fs.readFileSync(folder+'edit.json'))
if(frames>=5400)throw Error('Shorts must be under 3 minutes')
const name='Moi-loi-hua-Shorts'
ff('-i',videoPath('Moi-loi-hua.mp4'),'-i',folder+'mix.wav','-map','0:v:0','-map','1:a:0','-vf',fs.readFileSync(folder+'select.txt','utf8'),'-c:v','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','15','-r','30','-fps_mode','cfr','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart',folder+'film.mp4')
run(py,'promise/verify_shorts.py')
for (const [file,ext] of [['film.mp4','.mp4'],['film.srt','.srt'],['report.md','-Kiem-tra.md']])fs.copyFileSync(folder+file,videoPath(name+ext))
console.log(videoPath(name+'.mp4'))
