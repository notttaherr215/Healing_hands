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
# Meet & greet for fellow doctors: 4:5, Dr Adnan beside the event sign
m = ImageOps.exif_transpose(Image.open(f"{src}/dr-adnan-meet-and-greet-for-doctors.jpeg")).convert("RGB")
m.crop((170, 140, 1050, 1240)).resize((720, 900), Image.LANCZOS).save(f"{out}/dr-adnan-doctors-meet.webp", "WEBP", quality=82, method=6)
# ANCIAPP 2026 panel, Srinagar: 4:5 crop on Dr Adnan only; the other panellists' faces are left out
p = ImageOps.exif_transpose(Image.open(f"{src}/anciapp-srinagar-panel.jpeg")).convert("RGB")
p.crop((565, 240, 1125, 940)).save(f"{out}/dr-adnan-anciapp-panel.webp", "WEBP", quality=84, method=6)
# Consultation room detail (no people): flower vase and bowl on the desk, left of the shelf ornaments and the switchboard
r = desk.crop((0, 455, 372, 827)).resize((640, 640), Image.LANCZOS)
r.save(f"{out}/clinic-room-detail.webp", "WEBP", quality=84, method=6)
# ANCIAPP 2026: Dr Adnan presenting mementos on stage, and the group with fellow psychiatrists (Taher asked
# for every event photo to be shown, 11 Dec 2026). Fellow doctors at a public conference; captions stay factual.
f = ImageOps.exif_transpose(Image.open(f"{src}/anciapp-srinagar-felicitation.jpeg")).convert("RGB")
f.crop((180, 110, 1040, 755)).resize((960, 720), Image.LANCZOS).save(f"{out}/anciapp-felicitation.webp", "WEBP", quality=80, method=6)
g = ImageOps.exif_transpose(Image.open(f"{src}/anciapp-srinagar-group-with-felicitations.jpeg")).convert("RGB")
g.crop((120, 250, 1480, 1270)).resize((960, 720), Image.LANCZOS).save(f"{out}/anciapp-group.webp", "WEBP", quality=80, method=6)
# E Ward Medical Practitioners' Association talk on neurodevelopmental disorders (photos sent as a scanned PDF,
# pages saved as eward-ndd-talk-pageN.jpeg). Dr Adnan at the lectern; then two room shots, mostly from behind.
# Held back: page 6 (delegates facing the camera) and the slide close-ups.
e = Image.open(f"{src}/eward-ndd-talk-page8.jpeg").convert("RGB")
e.crop((910, 910, 2367, 2854)).resize((720, 960), Image.LANCZOS).save(f"{out}/dr-adnan-eward-talk.webp", "WEBP", quality=82, method=6)
e = Image.open(f"{src}/eward-ndd-talk-page11.jpeg").convert("RGB")
e.crop((1047, 774, 3322, 2480)).resize((960, 720), Image.LANCZOS).save(f"{out}/eward-talk-room.webp", "WEBP", quality=80, method=6)
e = Image.open(f"{src}/eward-ndd-talk-page7.jpeg").convert("RGB")
e.crop((182, 1274, 2912, 3322)).resize((960, 720), Image.LANCZOS).save(f"{out}/eward-talk-slide.webp", "WEBP", quality=80, method=6)
print("ok")
