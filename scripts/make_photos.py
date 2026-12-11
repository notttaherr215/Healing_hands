# Makes the web photos in public/images from the originals (kept outside the repo in the
# project files, healing-hands/assets/originals). Usage: python3 scripts/make_photos.py <originals-dir> public/images
import sys
from PIL import Image, ImageOps
src = sys.argv[1]; out = sys.argv[2]
desk = ImageOps.exif_transpose(Image.open(f"{src}/dr-adnan-at-desk.jpeg")).convert("RGB")
door = ImageOps.exif_transpose(Image.open(f"{src}/dr-adnan-at-clinic-door.jpeg")).convert("RGB")
# Desk: tight 4:5 crop on Dr Adnan, leaving out the framed pictures and wall poster
d = desk.crop((880, 175, 1400, 825)).resize((800, 1000), Image.LANCZOS)
d.save(f"{out}/dr-adnan-portrait.webp", "WEBP", quality=82, method=6)
# Door: 4:5 crop with the clinic logo and Dr Adnan, head to thighs, stopping above the bin behind the glass
c = door.crop((44, 80, 1090, 1010)).resize((1046, 930), Image.LANCZOS)
c.save(f"{out}/dr-adnan-clinic.webp", "WEBP", quality=82, method=6)
print("ok")
