// Single source of truth for clinic details. Edit here, not in pages.
// Items marked TODO-DOCTOR need confirming by Dr Adnan before launch.

export const site = {
  name: "Healing Hands Clinic",
  shortName: "Healing Hands",
  tagline: "Understanding Minds. Nurturing Potential. Transforming Lives.",
  headline: "Understanding minds. Nurturing potential.",
  strapline: "Comprehensive Mental Health & Neurodevelopmental Care",
  closing: "Because healing begins with understanding.",
  url: "https://healingahand.com", // bought on Cloudflare, 11 Dec 2026
  // Soft launch: while false, search engines are asked not to index the site (robots.txt and
  // a noindex tag). Set to true once Dr Adnan has approved the copy.
  launched: true, // launched 12 Dec 2026 on Taher's go; Dr Adnan reviews the copy after launch
  // Page titles and the default description lead with the hub, not one doctor.
  title: "Healing Hands | Mental health hub in Mazgaon, Mumbai",
  description:
    "A mental health hub in Mazgaon, Mumbai: psychiatry, therapy, assessment, family guidance and community programmes for every age. Founded and led by psychiatrist Dr Adnan Colombowala.",
};

export const doctor = {
  name: "Dr Adnan Colombowala",
  shortName: "Dr Adnan",
  quals: "MBBS, MD (Psychiatry), DNB (Psychiatry), PDF (Child & Adolescent Psychiatry)",
  qualsShort: "MBBS | MD Psychiatry | DNB Psychiatry | PDF – Child & Adolescent Psychiatry",
  role: "Consultant Psychiatrist | Child & Adolescent Mental Health Specialist",
  // Registration number: not shown on the site (Taher's decision, 11 Dec 2026). It must still appear on
  // prescriptions, certificates and receipts.
  /**
   * Dr Adnan's own story, "Why I started Healing Hands", in his words (sent by Taher, 12 Dec 2026).
   * Shown on his profile. Edit only with his OK; never rewrite it in our voice.
   */
  story: [
    "I started Healing Hands with a simple yet meaningful vision: to make quality mental healthcare accessible, compassionate and comprehensive.",
    "As a psychiatrist, my clinical experiences have helped me understand that mental health challenges affect not just individuals but entire families. This is particularly evident in children with neurodevelopmental disorders, adolescents experiencing emotional difficulties, individuals struggling with addiction, and older adults facing the challenges of ageing.",
    "I realised that treatment should go beyond prescribing medication. Every individual deserves to be understood, supported and empowered to achieve their fullest potential.",
    "Healing Hands was established to create a space where people feel heard, families feel supported, and mental health is approached with dignity, empathy and scientific understanding.",
    "My growing interest in Child and Adolescent Psychiatry has further strengthened this vision. I believe that early identification, timely intervention, parental guidance and community awareness can significantly change the developmental trajectory of a child.",
  ] as string[],
  /** His long-term vision for Healing Hands, in his words (same message). Used on his profile and the About page. */
  vision: [
    "My long-term vision for Healing Hands is to build more than a psychiatric practice. I aspire to develop it into a comprehensive mental health and developmental care initiative, with a special focus on children with neurodevelopmental disorders, early intervention, rehabilitation, parental support and inclusive development.",
    "I envision Healing Hands eventually growing into a charitable trust that can extend these services to children and families who may not otherwise have access to them.",
  ],
  /** His closing lines. */
  belief: "At Healing Hands, we believe that every individual deserves an opportunity to heal, grow and live with dignity.",
  closing: "Healing is not just about treating an illness. It is about helping people rediscover their potential.",
};

// Photos supplied by the family (Dec 2026). Optimised copies live in public/images/;
// full-size originals are kept in the project's shared files (healing-hands/assets/originals/).
export const photos = {
  clinic: { src: "/images/dr-adnan-clinic.webp", width: 1046, height: 930, alt: "Dr Adnan Colombowala standing at the door of Healing Hands Clinic, Mazgaon, beside the clinic's logo" },
  portrait: { src: "/images/dr-adnan-portrait.webp", width: 800, height: 1000, alt: "Dr Adnan Colombowala at his desk in the clinic" },
  // TODO-DOCTOR: replace with proper photos of the clinic (entrance, waiting area, consultation room), no people.
  room: { src: "/images/clinic-room-detail.webp", width: 640, height: 640, alt: "A white flower in a glass vase and a bowl of potpourri on the desk in the consultation room" },
};

export const contact = {
  // Booking line, confirmed by Taher 11 Dec 2026: calls and WhatsApp for appointments.
  booking: "+91 99209 80723",
  // Other clinic numbers (from the visiting card and the flyer). Hidden from the site since the Dec 2026
  // audit, so people see one number to book on. Set showOtherPhones to true to list them again.
  otherPhones: ["+91 90679 80717", "+91 73875 52533"],
  showOtherPhones: false,
  whatsapp: "919920980723",
  whatsappDisplay: "+91 99209 80723",
  // Cloudflare Email Routing forwards hello@ to the clinic's private inbox (set up 12 Dec 2026, docs/EMAIL.md).
  // Keep the private inbox address off the site.
  email: "hello@healingahand.com",
  instagram: "healing128110", // confirmed by Taher, 11 Dec 2026
};

/**
 * Public listings for the clinic and Dr Adnan (Google, Justdial, Practo, Bing). Paste each URL once the
 * listing is claimed and verified (docs/LISTINGS-PACK.md). Filled URLs go into the structured data
 * (sameAs), which helps search engines tie the listings to this site and tell us apart from other
 * clinics called "Healing Hands". Nothing here shows reviews or ratings on the site (NMC, Oct 2026).
 */
export const listings: { name: string; url: string | null }[] = [
  { name: "Google Business Profile, Healing Hands Clinic", url: "https://share.google/xgDm4rF8VrVJU7c6T" }, // Google share link sent by Taher, 16 Dec 2026
  { name: "Justdial, Healing Hands Clinic", url: null },
  { name: "Justdial, Dr Adnan Colombowala", url: null },
  { name: "Practo, Dr Adnan Colombowala", url: null },
  { name: "Bing Places, Healing Hands Clinic", url: null },
];
export const listingUrls = listings.map((l) => l.url).filter((u): u is string => Boolean(u));

export const instagramUrl = `https://www.instagram.com/${contact.instagram}/`;
export const mailLink = (subject?: string, body?: string) =>
  `mailto:${contact.email}${subject ? `?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}` : ""}`;

/** Every number shown on the site, booking line first. */
export const allPhones = [contact.booking, ...(contact.showOtherPhones ? contact.otherPhones : [])];

/**
 * First-visit facts people look for before they book. Each one stays hidden until it has a value,
 * so nothing is guessed. TODO-DOCTOR: answer the questions in docs/RESOURCES-NEEDED.md (item 34).
 * Write each value as a short phrase. Fees are not listed: they depend on the service (Taher, 12 Dec 2026).
 */
// Taher, 16 Dec 2026: visit length depends on the person (no fixed time); online consultations and home
// visits are both offered. TODO-DOCTOR: Dr Adnan to approve the wording and say which areas home visits cover.
export const visitFacts: { label: string; value: string | null }[] = [
  { label: "Visit length", value: "Depends on you. First visits usually run longer" },
  { label: "Online consultations", value: "Available" },
  { label: "Home visits", value: "Available on request" },
  { label: "Languages", value: null },
];
export const shownVisitFacts = visitFacts.filter((f): f is { label: string; value: string } => Boolean(f.value));

export type Location = {
  id: string;
  name: string;
  lines: string[];
  hours: string;
  hoursSchema: { days: string[]; opens: string; closes: string };
  mapQuery: string;
  /** The place's own Google link, when we have one. Map buttons use it instead of an address search. */
  mapUrl?: string;
  directions: string;
};

// Dr Adnan's own clinic.
// Other places where Dr Adnan consults are in otherPlaces below.
export const locations: Location[] = [
  {
    id: "mazgaon",
    name: "Healing Hands Clinic, Mazgaon",
    lines: [
      "Shop No. 5, 88/89 Loonat Manzil",
      "Matharpakdi Road, near RNZ Service Centre",
      "Mazgaon, Mumbai 400010",
    ],
    hours: "Monday to Saturday, 5.00 pm to 9.00 pm. Sundays on request.", // Sundays on demand (Taher, 13 Dec 2026); not in hoursSchema because they are not regular hours
    hoursSchema: {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "17:00",
      closes: "21:00",
    },
    mapQuery: "Loonat Manzil, Matharpakdi Road, Mazgaon, Mumbai 400010",
    mapUrl: "https://share.google/xgDm4rF8VrVJU7c6T", // the clinic's Google listing, sent by Taher 16 Dec 2026
    directions:
      "A short taxi or auto ride from Dockyard Road (Harbour line) or Byculla (Central line) stations.", // TODO-DOCTOR: confirm
  },
];

// Hospitals where patients can see Dr Adnan on set days (Taher, 13 Dec 2026). `days` drives the
// day choices in the booking form. ACI Cumballa Hill Hospital was taken off in Dec 2026 and put
// back on 13 Dec 2026 with Saturday 4 to 5 pm, on Taher's word. Conwest Jain Hospital, Girgaon (a
// charitable hospital) added 16 Dec 2026, Mondays 3 to 4 pm, on Taher's word (he said "Jain Convest").
// TODO-DOCTOR: confirm each place's name, timings and Google Maps pin (mapQuery is a search, not a pin).
export type OtherPlace = { id: string; name: string; lines: string[]; when: string; days: string[]; mapQuery: string };

export const otherPlaces: OtherPlace[] = [
  {
    id: "bhabha-bandra",
    name: "K. B. Bhabha Hospital, Bandra",
    lines: ["R. K. Patkar Marg", "Bandra West, Mumbai"],
    when: "Monday to Saturday, 9.00 am to 12.00 noon",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    mapQuery: "K B Bhabha Hospital, Bandra West, Mumbai",
  },
  {
    id: "conwest-jain-girgaon",
    name: "Conwest Jain Hospital, Girgaon",
    lines: ["Conwest & Manjula S. Badani Jain Hospital", "Girgaon, Mumbai"],
    when: "Mondays, 3.00 pm to 4.00 pm",
    days: ["Monday"],
    mapQuery: "Conwest and Manjula S Badani Jain Hospital, Girgaon, Mumbai",
  },
  {
    id: "unity-dongri",
    name: "Unity Diagnostics Centre, Dongri",
    lines: ["Decor Tower, Khadak", "Dongri, Mumbai"],
    when: "Thursdays, 4.00 pm to 5.00 pm",
    days: ["Thursday"],
    mapQuery: "Unity Diagnostics Centre, Decor Tower, Khadak, Dongri, Mumbai",
  },
  {
    id: "noor-mohammad-ali-road",
    name: "Noor Hospital, Mohammed Ali Road",
    lines: ["Mohammed Ali Road", "Mumbai"],
    when: "Saturdays, 10.00 am to 11.00 am",
    days: ["Saturday"],
    mapQuery: "Noor Hospital, Mohammed Ali Road, Mumbai",
  },
  {
    id: "aci-kemps-corner",
    name: "ACI Cumballa Hill Hospital, Kemps Corner",
    lines: ["August Kranti Marg, Kemps Corner", "Mumbai"],
    when: "Saturdays, 4.00 pm to 5.00 pm",
    days: ["Saturday"],
    mapQuery: "ACI Cumballa Hill Hospital, Kemps Corner, Mumbai",
  },
];

/**
 * The home page's "at a glance" facts. The years roll over on their own each January (the browser
 * recalculates them on each visit). No patient counts: NMC's 2026 advertising guideline (clause
 * 8.1(iii)) forbids advertising the "number of patients treated", and Taher removed it on 13 Dec 2026.
 * TODO-DOCTOR: confirm the start year.
 */
export const practice = {
  /** 2026 minus 7: "7+" in 2026, "8+" from 1 January 2027. */
  startYear: 2019,
};

export function yearsInPractice(now = new Date()) {
  return now.getFullYear() - practice.startYear;
}

export type GlanceFact = { id: string; value: number; plus?: boolean; label: string };

/** Built from the date passed in, so the server and the visitor's browser use the same rules. */
export function atAGlance(now = new Date(), serviceCount = 0): GlanceFact[] {
  return [
    { id: "years", value: yearsInPractice(now), plus: true, label: "years in practice as a psychiatrist" },
    { id: "places", value: locations.length + otherPlaces.length, label: "places to see him, from Mazgaon to Bandra" },
    { id: "days", value: 7, label: "days a week, with Sundays on request" },
    { id: "services", value: serviceCount, label: "services, from child psychiatry to community programmes" },
  ];
}

// Every place a patient can book, for the contact form.
export const allPlaces = [...locations.map((l) => l.name), ...otherPlaces.map((o) => o.name)];

export const hospitalAttachments = [
  "Balaji Hospital, Byculla",
  "Siddhachal Hospital, Lalbaug",
  "Unity Trust, Dongri",
  "Saifee Ambulance, Bhendi Bazaar",
  "Chabri Bazaar Trust, Bhendi Bazaar",
];

// TODO-DOCTOR: full name of the Cortex advisory committee and role at Unity Foundation (IAPP confirmed from the ANCIAPP 2026 press coverage)
export const memberships = [
  "Indian Psychiatric Society (IPS)",
  "Bombay Psychiatric Society (BPS)",
  "Indian Association of Private Psychiatry (IAPP)",
  "E Ward Medical Association",
  "D Ward Medical Association",
  "Unity Foundation",
  "Member, Cortex Advisory Committee",
];

// Verify each number on its official site before launch.
export const helplines = [
  { name: "Emergency (police, ambulance, fire)", number: "112", tel: "112", note: "24×7, free" },
  { name: "Tele MANAS, Government of India", number: "14416 or 1-800-891-4416", tel: "14416", note: "24×7, free, many languages" },
  { name: "iCall, TISS Mumbai", number: "+91 91529 87821", tel: "+919152987821", note: "Counselling by phone, Mon to Sat, daytime" },
];

export const nav = [
  { href: "/about/", label: "About" },
  { href: "/services/", label: "Services" },
  { href: "/conditions/", label: "Conditions" },
  { href: "/community/", label: "Community" },
  { href: "/your-visit/", label: "Your visit" },
  { href: "/faqs/", label: "FAQs" },
  { href: "/resources/", label: "Resources" },
  { href: "/contact/", label: "Contact" },
];

export const waLink = (text?: string) =>
  `https://wa.me/${contact.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const mapLink = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

/** A place's own Google link if we have it, else a Maps search for its address. */
export const placeMapLink = (l: { mapQuery: string; mapUrl?: string }) => l.mapUrl ?? mapLink(l.mapQuery);

/** The local phrase used in page titles and descriptions, so searches like "child psychiatrist Mazgaon" match. */
export const placePhrase = "Mazgaon, Mumbai";

export const telLink = (display: string) => `tel:${display.replace(/[^+\d]/g, "")}`;
