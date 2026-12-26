"""Lời kể có nhịp thở: thu giọng, tìm mốc từng chữ, nghỉ thật ở dấu câu, xuất timeline cho film.js.

  PYTHONPATH=. out/venv/bin/python series/film-kit/narration.py record episodes/<slug> [mã...] [--seed N]
  uvx --from mlx-whisper python series/film-kit/words.py episodes/<slug> [mã...]
  PYTHONPATH=. out/venv/bin/python series/film-kit/narration.py time episodes/<slug>

episodes/<slug>/lines.txt, mỗi dòng: mã vai nghỉ lời, ví dụ:  minus V .75 Tôi cạy nó ra.|Bên dưới|là một nút bấm.|[Tầng âm một].
  | tách phụ đề, [..] tô vàng, nghỉ = giây lặng sau câu.
episodes/<slug>/pace.json (tùy chọn): {"rate": {"mã": 1.1}, "slow": ["mã đoạn khám phá"], "say": {"mã": "lời riêng cho bộ đọc"}, "voices": {"M": ["mau.wav", "mau.txt"]}}
Kết quả ở out/<slug>/: raw/, words/, timeline.json, voice.wav (24 kHz mono), film.srt.
"""
import difflib, json, re, subprocess as sp, sys, unicodedata
from pathlib import Path
import numpy as np
from scipy.io import wavfile

S, FPS, RATE, SLOW_RATE = 24000, 30, 1.2, 1.12
plain = lambda s: unicodedata.normalize('NFD', s.lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()
norm = lambda s: ''.join(c for c in plain(s) if c.isalnum())


def load(home):
    rows = [l.split(maxsplit=3) for l in (home / 'lines.txt').read_text(encoding='utf-8').splitlines() if l.strip()]
    p = home / 'pace.json'
    return rows, json.loads(p.read_text(encoding='utf-8')) if p.exists() else {}


def cues_of(text):
    out, inside = [], False
    for piece in text.split('|'):
        s = ('[' if inside else '') + piece.strip()
        inside = s.count('[') > s.count(']')
        out.append(s + (']' if inside else ''))
    return out


def read(path, *filters):
    raw = sp.check_output(['ffmpeg', '-loglevel', 'error', '-i', str(path), *(['-af', ','.join(filters)] if filters else []), '-ar', str(S), '-ac', '1', '-f', 'f32le', '-'])
    return np.frombuffer(raw, '<f4').copy()


def word_times(path, words):
    heard = [(norm(w['word']), w['start']) for s in json.loads(path.read_text(encoding='utf-8'))['segments'] for w in s.get('words', []) if norm(w['word'])]
    t = [None] * len(words)
    for a, b, n in difflib.SequenceMatcher(None, [norm(w) for w in words], [h[0] for h in heard], autojunk=False).get_matching_blocks():
        for i in range(n): t[a + i] = heard[b + i][1]
    known = [i for i, v in enumerate(t) if v is not None]
    if len(known) < 2: raise SystemExit(f'{path.stem}: giọng đọc không khớp lời, nghe lại và thu lại')
    return np.interp(range(len(t)), known, [t[i] for i in known])


def breathe(x, times, subs, sentence, comma):
    """Nới chỗ lặng ở dấu câu cho đủ dài. Chỉ nới nơi thật sự lặng, không cắt vào chữ. Trả về tiếng, mốc mới, chỗ không nới được."""
    energy = np.sqrt((np.pad(x, (0, -len(x) % 240)).reshape(-1, 240) ** 2).mean(1))
    missed, parts, prev, shift, new = [], [], 0, 0.0, [0.0]
    for j in range(1, len(times)):
        end = subs[j - 1].rstrip(']')[-1]
        want = sentence if end in '.?!' else comma if end in ',:;' else 0
        best = None
        for level in (.012, .02, .032) if want else ():
            lo, hi = max(1, round(times[j] * 100) - 28, prev // 240 + 1), min(len(energy) - 2, round(times[j] * 100) + 28)
            runs, a = [], None
            for i in range(lo, hi + 1):
                if energy[i] < level and a is None: a = i
                if a is not None and (energy[i] >= level or i == hi): runs.append((i - a, a, i)); a = None
            if runs and max(runs)[0] >= 3:
                _, a, b = max(runs)
                while a > 1 and energy[a - 1] < level: a -= 1
                while b < len(energy) - 1 and energy[b] < level: b += 1
                best = a, b; break
        if best:
            a, b = best; pos, add = (a + b) // 2 * 240, max(0, round((want - (b - a) / 100) * S))
            parts += [x[prev:pos], np.zeros(add)]; prev = pos; shift += add / S; t = b / 100 + shift - .04
        else:
            if want: missed.append(j)
            t = times[j] + shift
        new.append(max(t, new[-1] + .38))  # mảnh chữ nào cũng đủ lâu để đọc
    return np.concatenate([*parts, x[prev:]]), new, missed


def record(home, out, args):
    from town.mac_audio import narrate
    seed = 119
    if '--seed' in args: i = args.index('--seed'); seed = int(args[i + 1]); del args[i:i + 2]
    rows, cfg = load(home); (out / 'raw').mkdir(parents=True, exist_ok=True)
    for name, role, _, text in rows:
        dest = out / 'raw' / f'{name}.wav'
        if (args and name not in args) or dest.exists(): continue
        ref = cfg.get('voices', {}).get(role)
        narrate(cfg.get('say', {}).get(name) or ' '.join(re.sub(r'[\[\]]', '', text).replace('|', ' ').split()), dest, steps=16, seed=seed, speed=1.0, reference=tuple(Path(p).expanduser() for p in ref) if ref else None)
        print('đã thu', name, flush=True)


def time(home, out):
    rows, cfg = load(home); shots, parts, at, missed = [], [], 0.0, []
    for name, role, gap, text in rows:
        subs = cues_of(text); words = [[w for w in s.strip('[]').split() if norm(w)] for s in subs]
        slow = name in cfg.get('slow', []); rate = cfg.get('rate', {}).get(name, SLOW_RATE if slow else RATE)
        raw = out / 'raw' / f'{name}.wav'; head = max(np.where(np.abs(read(raw)) > .012)[0][0] - 700, 0) / S
        x = read(raw, 'highpass=f=80', f'atempo={rate}')[round(head / rate * S):]
        x = x[:np.where(np.abs(x) > .01)[0][-1] + 1300]
        x = np.tanh(x * .118 / max(.01, np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)) * .82) * 1.15) / 1.15
        x[:90] *= np.linspace(0, 1, 90); x[-260:] *= np.linspace(1, 0, 260)
        starts = (word_times(out / 'words' / f'{name}.json', [w for ws in words for w in ws]) - head) / rate
        times = [0.0, *[float(starts[i]) for i in np.cumsum([len(w) for w in words])[:-1]]]
        x, times, miss = breathe(x, times, subs, .4 if slow else .27, .2 if slow else .11); missed += [f'{name}:{j}' for j in miss]
        end = at + len(x) / S; nxt = round((end + float(gap)) * FPS) / FPS
        amp = np.minimum(1, np.sqrt((np.pad(x, (0, -len(x) % 800)).reshape(-1, 800) ** 2).mean(1)) * 6.5)
        shots.append(dict(id=name, role=role, start=round(at, 5), end=round(end, 5), next=round(nxt, 5), amp=[round(float(a), 2) for a in amp], cues=[[round(t, 3), s] for t, s in zip(times, subs)]))
        parts += [x, np.zeros(round(nxt * S) - round(at * S) - len(x))]; at = nxt
    (out / 'timeline.json').write_text(json.dumps(shots, ensure_ascii=False), encoding='utf-8')
    wavfile.write(out / 'voice.wav', S, np.float32(np.concatenate(parts)))
    stamp = lambda t: f'00:{round(t * 1000) // 60000:02}:{round(t * 1000) // 1000 % 60:02},{round(t * 1000) % 1000:03}'
    subs = [[s['start'] + t, re.sub(r'[\[\]]', '', c)] for s in shots for t, c in s['cues']]
    (out / 'film.srt').write_text('\n'.join(f'{i + 1}\n{stamp(a)} --> {stamp(b)}\n{c}\n' for i, ((a, c), (b, _)) in enumerate(zip(subs, subs[1:] + [[at, '']]))), encoding='utf-8')
    pace = sorted(((sum(len(c[1].split()) for c in s['cues']) / (s['end'] - s['start']), s['id']) for s in shots), reverse=True)
    print(f'{at:.2f} giây, {len(shots)} câu. Nhanh nhất:', [(n, round(v, 1)) for v, n in pace[:6]], '(trên 5,7 chữ/giây là gấp)')
    print('Dấu câu bị đọc liền, nên thu lại bằng --seed khác:', missed)
    if at >= 179: raise SystemExit('quá dài cho Shorts')


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('record', 'time'): raise SystemExit(__doc__)
    home = Path(sys.argv[2]); out = Path('out') / home.name
    record(home, out, sys.argv[3:]) if sys.argv[1] == 'record' else time(home, out)
