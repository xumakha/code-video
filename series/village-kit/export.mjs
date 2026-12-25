import {videoPath} from '../../core/render/video-path.mjs'
import {execFileSync as run} from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
const file=videoPath(process.argv[2]||'canh-lang.mp4')
run('ffmpeg',['-v','error','-y','-i','out/village-kit/take.mp4','-i',path.join(os.homedir(),'.code-video','nubmers.mp3'),'-t','8','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-af','volume=0.16,afade=t=out:st=7.5:d=.5'.replace('d=.5','d=0.5'),'-movflags','+faststart',file])
run('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-'])
run('ffprobe',['-v','error','-show_entries','stream=width,height,duration,nb_frames','-of','compact',file],{stdio:'inherit'})
