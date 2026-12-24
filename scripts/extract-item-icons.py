#!/usr/bin/env python3
"""
게임 인벤토리 아틀라스에서 아이템 아이콘을 이름으로 뽑아 public/images/game-items/<이름>.png 로 저장한다 (#245).

패치로 새 제작법·아이템이 생겼을 때 쓴다. 아틀라스를 읽고 자르는 규칙은 extract-skin-icons.py 와 같다.
찾지 못한 이름이 하나라도 있으면 exit 1. 이미 있는 파일은 건드리지 않는다.

Usage: ~/.venvs/dstcraft/bin/python3 scripts/extract-item-icons.py <이름> [<이름> ...]
"""

import importlib.util
import sys
import zipfile
from pathlib import Path

spec = importlib.util.spec_from_file_location("skin_icons", Path(__file__).with_name("extract-skin-icons.py"))
skin_icons = importlib.util.module_from_spec(spec)
spec.loader.exec_module(skin_icons)

OUT = skin_icons.REPO_ROOT / "public/images/game-items"


def main() -> None:
    names = [n.removesuffix(".png") for n in sys.argv[1:]]
    if not names:
        sys.exit(__doc__)
    found: dict = {}
    # 스킨 판별(resolve_skin_target)은 `<id>_level3` 도 같은 id 로 본다 — 이름 그대로인 것만 쓰도록 바꿔 끼운다
    skin_icons.resolve_skin_target = lambda stem, ids: (stem, 0) if stem in ids else None
    with zipfile.ZipFile(skin_icons.IMAGES_ZIP) as zf:
        for atlas in skin_icons.ATLAS_NAMES:
            skin_icons.extract_atlas(zf, atlas, set(names), found)
    for name, (_, img) in found.items():
        path = OUT / f"{name}.png"
        if path.exists():
            print(f"  있음  {name}.png")
        else:
            img.save(path, "PNG", optimize=True)
            print(f"  저장  {name}.png {img.size}")
    missing = [n for n in names if n not in found]
    if missing:
        sys.exit(f"✗ 아틀라스에 없는 이름: {', '.join(missing)}")


if __name__ == "__main__":
    main()
