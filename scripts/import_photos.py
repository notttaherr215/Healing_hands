# Makes web copies of photos and PDF handouts picked from the shared Google Drive folder, using the crops recorded in
# data/photo-library.json. Usage: python3 scripts/import_photos.py <downloads-dir> [--only <driveId> ...]
# <downloads-dir> holds the Drive originals, each saved as <driveId>.<ext> (the monthly sync does this).
# Every output is re-encoded from pixels only, so EXIF (GPS, camera, dates), XMP and ICC data are dropped.
# An item with "page" takes the photo on that page (1-based) of a scanned PDF.
# Items with status "skip" or "rejected" are ignored; "new" and "live" are (re)built.
import json, sys, glob, os
from PIL import Image, ImageOps

def clean_pdf(src, out):
    # Resources page handouts: copy the pages only, so author, software and dates are not published
    from pypdf import PdfReader, PdfWriter
    w = PdfWriter()
    for page in PdfReader(src).pages:
        w.add_page(page)
    w.add_metadata({"/Title": os.path.splitext(os.path.basename(out))[0]})
    with open(out, "wb") as f:
        w.write(f)
    print("ok", out)

def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__ or "usage: import_photos.py <downloads-dir> [--only id ...]")
    src = args[0]
    only = set(args[args.index("--only") + 1:]) if "--only" in args else None
    lib = json.load(open("data/photo-library.json"))
    made = 0
    for it in lib["items"]:
        if it.get("status") not in ("new", "live"):
            continue
        if only and it["driveId"] not in only:
            continue
        found = glob.glob(os.path.join(src, it["driveId"] + ".*"))
        if not found:
            print("missing original for", it["driveId"], it["drivePath"]); continue
        if it["out"].endswith(".pdf"):
            clean_pdf(found[0], it["out"]); made += 1; continue
        if it.get("page"):
            # A photo inside a scanned PDF (phone scanner apps bundle event photos this way): "page" is 1-based
            from pypdf import PdfReader
            im = PdfReader(found[0]).pages[it["page"] - 1].images[0].image.convert("RGB")
        else:
            im = ImageOps.exif_transpose(Image.open(found[0])).convert("RGB")
        if it.get("crop"):
            im = im.crop(tuple(it["crop"]))
        if it.get("size"):
            im = im.resize(tuple(it["size"]), Image.LANCZOS)
        clean = Image.new("RGB", im.size); clean.paste(im)  # pixels only, no metadata carried over
        clean.save(it["out"], "WEBP", quality=it.get("quality", 82), method=6)
        check = Image.open(it["out"])
        assert not check.info.get("exif") and not check.info.get("xmp"), it["out"]
        it["width"], it["height"] = clean.size
        print("ok", it["out"], clean.size); made += 1
    json.dump(lib, open("data/photo-library.json", "w"), indent=2, ensure_ascii=False)
    open("data/photo-library.json", "a").write("\n")
    print(made, "photo(s) written")

if __name__ == "__main__":
    main()
