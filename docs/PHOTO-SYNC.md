# Photos and resources from Google Drive

Taher and Dr Adnan drop photos and files into one shared Google Drive folder. Once a month a
scheduled Claude task checks every folder, finds what is new, prepares web copies and opens a pull
request. Nothing reaches the site until Taher merges it.

Why not show photos straight from Drive? Drive links are slow, can't be cropped, keep the camera
metadata (including GPS), and the site's Content-Security-Policy (`img-src 'self'`) blocks them on
purpose. So the site always serves its own cleaned copies from `public/images/`.

## The Drive folder ("Healing Hands website", owned by Taher)

```
Healing Hands website/
  How this folder works (read me)
  Events/
    2026-11 ANCIAPP Srinagar/     one folder per event: "YYYY-MM Event name, City"
      About                       date, place, what Dr Adnan did, anything not to say
      Best/                       the picks: only these go on the site
      (everything else)           archive, never published
  Clinic/
    Best/
  Resources/                      handouts and PDFs for the Resources page
  Do not use/                     never read, never published
```

Folder ids are in `data/photo-library.json` under `drive`.

## The ledger: `data/photo-library.json`

One entry per Drive file the site has looked at, keyed by Drive file id. `status` is one of:

- `new`: picked, crop chosen, waiting in an open PR.
- `live`: merged and on the site.
- `skip`: looked at and left out (say why in `note`, e.g. "student faces"). It is not offered again.
- `rejected`: Taher said no in a PR review.

`crop` is `[left, top, right, bottom]` in pixels of the original after EXIF rotation; `size` is the
optional final size; `usedOn` says which content entry shows it.

## The monthly run, step by step

1. List every file under the Drive root (`'<root>' in ancestors`, images and PDFs), skipping
   anything under `Do not use/`. Drop every id already in the ledger. What's left is new.
2. Photos: take only those inside a `Best/` folder. For an event folder with new photos but no
   `Best/`, don't publish: list up to 3 suggestions in the PR description and ask Taher to move his
   picks into `Best/`.
3. Download each new pick as `<driveId>.<ext>` into a scratch folder outside the repo. Look at
   every photo before using it:
   - no patients, ever; no students or children; no third-party faces unless they are fellow
     professionals at a public event, and then the caption stays factual;
   - no certificates, thank-you notes or praise used as endorsement (NMC);
   - choose a crop that keeps Dr Adnan or the place and leaves out anyone else.
   Anything that fails gets `status: "skip"` and a `note`.
4. Add the picks to the ledger with `status: "new"`, `out` (`public/images/<event-slug>-<n>.webp`)
   and a crop, then run `python3 scripts/import_photos.py <scratch> --only <ids>`. It re-encodes
   pixels only, so EXIF, GPS, XMP and ICC data are dropped, and it checks the output has none.
5. Content:
   - Event photos: add or extend the event in `src/content/outreach.ts` (Community page). Text comes
     only from the event's `About` note; anything unknown is a `TODO-DOCTOR` comment, never a guess.
     Alt text describes what is in the picture.
   - Clinic photos: add to `photos` in `src/content/site.ts` only if a page needs a new one.
   - Resources PDFs: ledger entry with `out: "public/resources/<slug>.pdf"`, the same script strips
     the PDF's metadata, then add an entry to `src/content/downloads.ts` (the Resources page shows
     a "Handouts to keep" section once the list has one). Medical content needs Dr Adnan's OK first,
     so say so in the PR.
6. Run `npm run lint`, `npm run build`, `npm run check`. Open a PR titled
   "Monthly photo sync, <Month YYYY>" with each new photo listed (Drive path, where it shows, the
   crop decision) and anything skipped with the reason. Set `lastChecked` in the ledger.
7. If nothing is new, open no PR; just report "nothing new".

On merge, flip the PR's items from `new` to `live`. If Taher rejects an item, mark it `rejected`.
