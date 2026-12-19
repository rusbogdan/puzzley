"""Collect verified local files, keeping publisher keys and build tools out of the archives."""
import hashlib
import plistlib
import struct
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out"
MOBILE = OUT / "mobile"
IOS = ROOT / "ios"
STORE = ROOT / "store"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def png(path, size):
    header = path.read_bytes()[:26]
    require(header[:8] == b"\x89PNG\r\n\x1a\n" and struct.unpack(">II", header[16:24]) == size, path)
    require(header[25] == 2, f"Expected RGB without alpha: {path}")


def pack():
    media = list(MOBILE.glob("art/*/*.webp"))
    require(len(media) == 324, "Rebuild offline gallery")
    for item in media:
        require(item.read_bytes()[8:12] == b"WEBP", item)
    for name in ("Info.plist", "PrivacyInfo.xcprivacy"):
        plistlib.loads((IOS / name).read_bytes())
    scheme = IOS / "Puzzley.xcodeproj/xcshareddata/xcschemes/Puzzley.xcscheme"
    project = (IOS / "Puzzley.xcodeproj/project.pbxproj").read_text()
    for ref in ET.parse(scheme).iter("BuildableReference"):
        require(ref.get("BlueprintIdentifier") in project, "Scheme refers to missing target")
    png(IOS / "Assets.xcassets/AppIcon.appiconset/Puzzley.png", (1024, 1024))
    with ZipFile(OUT / "puzzley-play-unsigned.aab") as bundle:
        for path in MOBILE.rglob("*"):
            if path.is_file():
                name = "base/assets/web/" + path.relative_to(MOBILE).as_posix()
                require(bundle.read(name) == path.read_bytes(), name)
    ios_zip = OUT / "Puzzley-iOS.zip"
    with ZipFile(ios_zip, "w", ZIP_DEFLATED) as z:
        for root in (IOS, MOBILE):
            for path in sorted(root.rglob("*")):
                if path.is_file() and "xcuserdata" not in path.parts and not path.name.startswith("."):
                    z.write(path, path.relative_to(ROOT))
    kit = OUT / "Puzzley-store-kit.zip"
    with ZipFile(kit, "w", ZIP_DEFLATED) as z:
        for name in ("README.md", "RELEASE.md", "PLAY-GUIDE.md", "listings.json", "media/01-gallery.jpg", "media/02-playing.jpg", "media/icon-512.png", "media/feature-1024x500.png"):
            z.write(STORE / name, "store/" + name)
        z.write(IOS / "README.md", "ios/README.md")
        z.write(ROOT / "android/README.md", "android/README.md")
        z.write(STORE / "support.html", "public/support.html")
        privacy = (STORE / "privacy.html").read_text(encoding="utf-8")
        z.writestr("public/privacy.html", privacy.replace('href="index.html"', 'href="support.html"'))
        for device, size in {"iphone": (1320, 2868), "ipad": (2064, 2752), "android": (1080, 1920)}.items():
            for filename in ("01-gallery.png", "02-playing.png", "03-collections.png"):
                shot = OUT / "store" / device / filename
                png(shot, size)
                z.write(shot, f"preview/{device}/{filename}")
    for path in (kit, ios_zip):
        with ZipFile(path) as z:
            require(z.testzip() is None, path)
        print(path.name, hashlib.sha256(path.read_bytes()).hexdigest())


if __name__ == "__main__":
    pack()
