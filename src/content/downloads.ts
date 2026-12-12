// Handouts and guides for the Resources page. Files come from the shared Google Drive folder
// (Resources/), are cleaned of metadata by scripts/import_photos.py and live in public/resources/.
// Add one only after Dr Adnan has approved its content. The section is hidden while this list is empty.

export type Download = {
  title: string;
  description: string;
  file: string; // path under public/, e.g. "/resources/sleep-guide.pdf"
  kind: "PDF" | "Image";
  size: string; // shown to the reader, e.g. "240 KB"
  reviewed: string; // month Dr Adnan last reviewed it, e.g. "December 2026"
};

export const downloads: Download[] = [];
