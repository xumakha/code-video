"""Cache reusable high-resolution effect sources and their licenses."""

import concurrent.futures as cf
import json
from pathlib import Path
from urllib.parse import quote

from fetch import get, read, root

packs = [
    (
        "RPicster/Godot-particle-and-vfx-textures",
        "9bb6fe7cc50534e171d2093630f3288773c8c865",
        "CC0 1.0",
        [
            "textures/1024/alpha/" + k + ".png"
            for k in [
                "effect_1",
                "effect_2",
                "effect_3",
                "effect_4",
                "spotlight_1",
                "spotlight_4",
                "spotlight_6",
            ]
        ],
    ),
    (
        "shorepine/kenney",
        "3694c6879e487c108f55677be7dd2ca75b07cc3b",
        "CC0 1.0",
        [
            "2d/Particle Pack/PNG (Transparent)/" + k + ".png"
            for k in [
                "flame_01",
                "flame_02",
                "flame_03",
                "flame_04",
                "fire_01",
                "fire_02",
                "magic_01",
                "magic_02",
                "magic_04",
                "spark_02",
                "spark_05",
                "spark_06",
                "light_01",
                "light_03",
                "star_04",
                "star_08",
                "twirl_01",
                "twirl_02",
                "twirl_03",
                "smoke_04",
                "smoke_07",
                "slash_02",
                "circle_03",
                "muzzle_01",
            ]
        ],
    ),
]
linty = "GreatFriend129/LintyTextures"
sha = "169d3fce65ec43d3160cbe55683a4ff2b6478c62"
files = json.loads(
    read("https://api.github.com/repos/" + linty + "/git/trees/" + sha + "?recursive=1")
)["tree"]
packs.append(
    (
        linty,
        sha,
        "Free use • see upstream README",
        [
            e["path"]
            for e in files
            if Path(e["path"]).stem
            in [
                "ElecOrb",
                "ElecOrbOuter",
                "ElecRing",
                "ThunderRing4",
                "ThunderTrail",
                "ElectricPopB",
                "ElectricPopD",
                "DiamondGlow",
                "RealLightningBloom",
                "CrispStar",
                "SoftGlow",
                "FadeRingA",
                "FireEdge",
                "WispSmoke2",
            ]
        ],
    )
)


def download(args):
    repo, sha, license, path = args
    key = Path(path).stem
    name = "fx/" + key + ".png"
    url = "https://raw.githubusercontent.com/" + repo + "/" + sha + "/" + quote(path)
    get(name, {"url": url})
    assert (root / name).read_bytes().startswith(b"\x89PNG")
    return key, {
        "file": name,
        "license": license,
        "source": "https://github.com/" + repo + "/tree/" + sha,
        "download": url,
    }


with cf.ThreadPoolExecutor(6) as pool:
    data = dict(
        pool.map(
            download,
            [
                (repo, sha, license, k)
                for repo, sha, license, paths in packs
                for k in paths
            ],
        )
    )
    (root / "effects.json").write_text(json.dumps(data, indent=1, ensure_ascii=False))
    print("Effects", len(data))
