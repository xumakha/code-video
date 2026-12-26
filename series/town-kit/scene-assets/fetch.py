"""Local CC0 art library for Three.js. Fetch only public data files."""

import concurrent.futures as cf
import hashlib
import json
import subprocess
import sys
from pathlib import Path

root = Path.home() / ".code-video" / "assets" / "scenes"
root.mkdir(exist_ok=True, parents=True)


def read(url):
    return subprocess.check_output(
        [
            "curl",
            "-fsSL",
            "--retry",
            "2",
            "--max-time",
            "100",
            "-A",
            "VillageStudio/1.0 ThreeJS local rendering",
            url,
        ]
    )


def get(name, info):
    dest = root / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.is_file():
        buf = dest.read_bytes()
        if (
            ("md5" in info and hashlib.md5(buf).hexdigest() == info["md5"])
            or (
                "size" not in info
                and buf[:4] == b"glTF"
                and int.from_bytes(buf[8:12], "little") == len(buf)
            )
            or (str(name).endswith(".png") and buf.startswith(b"\x89PNG\r\n\x1a\n"))
        ):
            return
    b = read(info["url"])
    if "size" in info:
        assert len(b) == info["size"]
    if "md5" in info:
        assert hashlib.md5(b).hexdigest() == info["md5"]
    if str(name).endswith("glb"):
        assert b[:4] == b"glTF" and int.from_bytes(b[8:12], "little") == len(b)
    if str(name).endswith(".png"):
        assert b.startswith(b"\x89PNG\r\n\x1a\n")
    if str(name).endswith(".jpg"):
        assert b[:2] == b"\xff\xd8"
    temp = dest.with_suffix(dest.suffix + ".part")
    temp.write_bytes(b)
    temp.replace(dest)


def load(id):
    try:
        if id in poly:
            url = "https://poly.pizza/m/" + poly[id]
            html = read(url).decode()
            m = json.JSONDecoder().raw_decode(
                html.split("window.__SERVER_APP_STATE__ =")[1].strip()
            )[0]["initialData"]["model"]
            assert m["PublicID"] == poly[id] and m["Licence"] == "CC0 1.0", m.get(
                "Licence"
            )
            path = id + ".glb"
            get(path, {"url": "https://static.poly.pizza/" + m["ResourceID"] + ".glb"})
            data = {
                "author": m["Creator"]["Username"],
                "title": m["Title"],
                "source": url,
                "file": path,
            }
        else:
            info = json.loads(read("https://api.polyhaven.com/files/" + id))
            data = {
                "source": "https://polyhaven.com/a/" + id,
                "title": id.replace("_", " "),
                "author": "Poly Haven",
            }
            if id in skies:
                file = id + ".hdr"
                get(file, info["hdri"]["2k"]["hdr"])
                data["sky"] = file
            elif id in textures:
                for k in ["Diffuse", "nor_gl"]:
                    file = id + "-" + k + ".jpg"
                    get(file, info[k]["1k"]["jpg"])
                    data[k] = file
            else:
                f = info["gltf"]["1k"]["gltf"]
                path = id + "/" + id + ".gltf"
                get(path, f)
                for k, v in f["include"].items():
                    assert ".." not in k and not k.startswith("/")
                    get(id + "/" + k, v)
                data["file"] = path
        print(id, "OK", flush=True)
        return id, dict(data, license="CC0 1.0")
    except (
        subprocess.SubprocessError,
        OSError,
        AssertionError,
        ValueError,
        LookupError,
        TypeError,
    ) as e:
        print("Error", id, e, flush=True)
        return id, None


poly = {
    "vault_terminal": "U0xmt6tUlL",
    "vault_crate": "bPeXlVjwCH",
    "vault_cell": "GzgXYpEvEM",
    "vault_engine": "xkgtgFIHIJ",
    "vault_factory": "EL3ePInr1N",
    "vault_deer": "T6Cs7tmMHJ",
    "vault_stag": "tQdzbZ1Cmw",
    "vault_book": "JjaLifEZON",
    "vault_card": "EDvCEBvs8k",
    "vault_desk": "6PbVkqPzEU",
    "vault_stairs": "HXfmM6RYeJ",
    "vault_trap": "PALqVBff9b",
    "vault_monitor": "PvSjEbz11k",

    "maple": "iGFtQd0PJO",
    "autumn": "2lRubrT6Na",
    "pines": "w8ZaiYjK8C",
    "town": "dtVrmnnCZn",
    "inn": "Sl3ZTrWRwn",
    "cottage": "054zKsr7q4",
    "woodhouse": "2kytqGs4rH",
    "house": "YlADpCJU8U",
    "lamp": "Bq1Qj4DAre",
    "lights": "CFySpidlxR",
    "window": "EY1zrFcme9",
    "largewindow": "EipzkrS9nG",
    "bed": "rXo5Rkl5LC",
    "double": "BuRay4fVFr",
    "flower": "DG7oCt9QYv",
}
poly.update(
    bookshelf="tACDGJ4CGW",
    couch="ZOPP3KzNIk",
    sofa="X9msj0gtb5",
    post="ZSQ65S4lEu",
    lantern="CtHBJ1ufeW",
    lanternWall="74FEuNrLJ5",
    clinic="PeM20xAT0V",
    tree="7PDBpElkQr",
    treeB="edSPJNECM7",
    shop="EL3ePInr1N",
)
poly.update(
    alpine="7HYR2s9JVi",
    ridge="a52gSEEq8X",
    mount="XY4ej3Zg3I",
    mill="WUbU1Nct2W",
    wind="52yaPyaAAG",
    tower="xm5cViUjra",
    bridge="orI7eNSB38",
)
textures = [
    "aerial_grass_rock",
    "grass_ground",
    "rock_face_03",
    "quatrefoil_jacquard_fabric",
    "terry_cloth",
    "marble_01",
    "wooden_panels",
    "bark_brown_01",
    "brick_pavement",
    "herringbone_pavement_02",
    "red_brick_pavers",
    "brick_wall_005",
    "brick_wall_08",
    "sandstone_brick_wall_01",
    "clay_roof_tiles_02",
    "blue_plaster_wall",
    "wood_floor",
    "herringbone_parquet",
    "patterned_plaster_wall",
    "white_plaster_02",
    "yellow_plaster_02",
    "roof_planks",
    "red_bricks_04",
    "cobblestone_floor_08",
]
skies = [
    "kloofendal_48d_partly_cloudy_puresky",
    "qwantani_dusk_2_puresky",
    "kloofendal_overcast_puresky",
]
models = [
    "shrub_02",
    "street_lamp_01",
    "flower_gazania",
    "planter_pot_clay",
    "vintage_oil_lamp",
    "throw_pillows_01",
]
poly.update(
    {
        "quest_slime": "LyjSUKHKnh",
        "quest_staff": "PnGRvO4Lwd",
        "quest_shield": "srN1KGAO7f",
        "quest_sword": "9lLmH8Et4K",
        "quest_medal": "fLy8KmmD1t",
        "quest_cannon": "J15vlPVvKK",
        "quest_wizard": "bdxawstqtq",
        "quest_bread": "4BiXgXnxTY",
        "quest_tower": "iuMDwgTRMU",
        "quest_castle": "2pA966ztJJX",
        "quest_slipper": "XV1WqNYen3",
    }
)
if __name__ == "__main__":
    file = root / "catalog.json"
    cat = json.loads(file.read_text()) if file.exists() else {}
    names = list(dict.fromkeys(sys.argv[1:] or [*poly, *textures, *models, *skies]))
    unknown = set(names).difference(poly, textures, models, skies)
    if unknown:
        sys.exit("Unknown asset: " + ", ".join(sorted(unknown)))
    errors = []
    with cf.ThreadPoolExecutor(6) as pool:
        for k, v in pool.map(load, names):
            if v:
                cat[k] = v
            else:
                errors.append(k)
    file.write_text(json.dumps(cat, indent=1, ensure_ascii=False))

    if errors:
        sys.exit("Failed to load: " + ", ".join(errors))
