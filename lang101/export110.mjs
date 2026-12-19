import {videoPath} from '../core/render/video-path.mjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
process.env.CODE_VIDEO_DIR ||= 'D:/Downloads/video 30/lang-101';
const base='out/lang101/',dir=base+'110-'+createHash('sha256').update(fs.readFileSync('lang101/index.html')).update(fs.readFileSync(base+'cues.json')).digest('hex').slice(0,10)+'/';
const dest=videoPath('Nguoi-thu-101-110.mp4'),clean=videoPath('Nguoi-thu-101-110-khong-nhac.mp4');
if (fs.readdirSync(dir).filter(x=>x.endsWith('.jpg')).length!==3355) throw Error('Incomplete frame sequence');
function encode(args){execFileSync('ffmpeg',['-n','-v','error',...args],{stdio:'inherit'})}
const audio=['-c:a','aac','-b:a','192k','-movflags','+faststart'];
encode(['-framerate','30','-i',dir+'%04d.jpg','-i',base+'110.wav','-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',...audio,dest]);
encode(['-i',dest,'-i',base+'110-clean.wav','-map','0:v','-map','1:a','-c:v','copy',...audio,clean]);
console.log(dest,clean);
