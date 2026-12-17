#!/usr/bin/env python3
"""Refuse images that carry GPS location metadata (EXIF GPS latitude/longitude, or XMP GPS tags).

Usage:
  python3 scripts/check_image_gps.py            # scan static/ and content/ (used by CI)
  python3 scripts/check_image_gps.py --staged   # check the staged versions of images (pre-commit hook)
  python3 scripts/check_image_gps.py FILE...    # check specific files

Prints file names only, never coordinates. Exits 1 if any location data is found.
Standard library only, so it runs on the GitHub Actions runner as is.

Remove the metadata but keep colour profile and orientation:
  exiftool -all= -tagsfromfile @ -icc_profile -orientation -overwrite_original FILE
"""
import struct
import subprocess
import sys
from pathlib import Path

IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".heic", ".heif", ".avif", ".gif"}
SCAN_ROOTS = ("static", "content")
XMP_GPS = (b"GPSLatitude", b"GPSLongitude")
FIX = "exiftool -all= -tagsfromfile @ -icc_profile -orientation -overwrite_original <file>"


def tiff_has_gps(b: bytes) -> bool:
    """b starts at a TIFF header. True if IFD0 points to a GPS IFD with latitude or longitude."""
    if len(b) < 8 or b[:2] not in (b"II", b"MM"):
        return False
    e = "<" if b[:2] == b"II" else ">"
    try:
        u16 = lambda o: struct.unpack_from(e + "H", b, o)[0]
        u32 = lambda o: struct.unpack_from(e + "I", b, o)[0]
        if u16(2) != 42:
            return False
        ifd0 = u32(4)
        for i in range(u16(ifd0)):
            entry = ifd0 + 2 + 12 * i
            if u16(entry) == 0x8825:  # GPSInfo IFD pointer
                gps = u32(entry + 8)
                tags = {u16(gps + 2 + 12 * k) for k in range(u16(gps))}
                return bool(tags & {2, 4})  # GPSLatitude, GPSLongitude
    except struct.error:
        return False
    return False


def jpeg_has_gps(d: bytes) -> bool:
    i = 2
    while i + 4 <= len(d) and d[i] == 0xFF:
        marker = d[i + 1]
        if marker == 0xFF:  # fill byte
            i += 1
            continue
        if marker in (0xD8, 0x01) or 0xD0 <= marker <= 0xD7:
            i += 2
            continue
        if marker in (0xDA, 0xD9):  # start of scan / end: metadata comes before this
            break
        length = struct.unpack_from(">H", d, i + 2)[0]
        seg = d[i + 4:i + 2 + length]
        if marker == 0xE1:
            if seg.startswith(b"Exif\0\0") and tiff_has_gps(seg[6:]):
                return True
            if seg.startswith(b"http://ns.adobe.com/xap/1.0/") and any(t in seg for t in XMP_GPS):
                return True
        i += 2 + length
    return False


def png_has_gps(d: bytes) -> bool:
    i = 8
    while i + 8 <= len(d):
        length, kind = struct.unpack_from(">I4s", d, i)
        body = d[i + 8:i + 8 + length]
        if kind == b"eXIf" and tiff_has_gps(body):
            return True
        if kind in (b"iTXt", b"tEXt") and any(t in body for t in XMP_GPS):
            return True
        if kind == b"IEND":
            break
        i += 12 + length
    return False


def webp_has_gps(d: bytes) -> bool:
    i = 12
    while i + 8 <= len(d):
        kind, length = d[i:i + 4], struct.unpack_from("<I", d, i + 4)[0]
        body = d[i + 8:i + 8 + length]
        if kind == b"EXIF" and tiff_has_gps(body[6:] if body.startswith(b"Exif\0\0") else body):
            return True
        if kind == b"XMP " and any(t in body for t in XMP_GPS):
            return True
        i += 8 + length + (length & 1)
    return False


def container_has_gps(d: bytes) -> bool:
    """HEIC/HEIF/AVIF/GIF: look for embedded EXIF blocks and XMP text."""
    start = 0
    while (k := d.find(b"Exif\0\0", start)) >= 0:
        if tiff_has_gps(d[k + 6:]):
            return True
        start = k + 1
    return any(t in d for t in XMP_GPS)


def has_gps(d: bytes) -> bool:
    if d[:2] == b"\xff\xd8":
        return jpeg_has_gps(d)
    if d[:8] == b"\x89PNG\r\n\x1a\n":
        return png_has_gps(d)
    if d[:4] == b"RIFF" and d[8:12] == b"WEBP":
        return webp_has_gps(d)
    if d[:4] in (b"II*\0", b"MM\0*"):
        return tiff_has_gps(d)
    return container_has_gps(d)


def staged_images():
    out = subprocess.run(["git", "diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"],
                         capture_output=True, check=True).stdout
    for name in filter(None, out.decode().split("\0")):
        if Path(name).suffix.lower() in IMAGE_EXT:
            blob = subprocess.run(["git", "show", f":{name}"], capture_output=True, check=True).stdout
            yield name, blob


def main(argv):
    if argv == ["--staged"]:
        items = list(staged_images())  # check what will be committed, not the working tree
    else:
        paths = [Path(a) for a in argv] if argv else sorted(
            p for root in SCAN_ROOTS for p in Path(root).rglob("*") if p.suffix.lower() in IMAGE_EXT)
        items = [(str(p), p.read_bytes()) for p in paths if p.is_file()]
    bad = [name for name, data in items if has_gps(data)]
    for name in bad:
        print(f"GPS location metadata: {name}")
    if bad:
        print(f"\n{len(bad)} image(s) would publish where they were taken. Remove it with:\n  {FIX}")
        return 1
    if argv != ["--staged"] or items:
        print(f"OK: {len(items)} image(s) checked, no GPS location metadata.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
