// Recent outreach, talks and professional events. Facts only, from what the clinic sent
// (event photos, the school newsletter, the conference programme). NMC: no praise quoted
// from articles, no outcome claims, no photos of students or patients, and no other
// people's faces used as endorsement.

export type OutreachEvent = {
  id: string;
  kind: string; // short tag shown above the title
  title: string;
  where: string;
  when?: string;
  body: string;
  photo?: { src: string; width: number; height: number; alt: string };
  icon?: string; // shown instead of a photo
  iconNote?: string;
  gallery?: { src: string; width: number; height: number; alt: string; caption?: string }[];
};

export const outreach: OutreachEvent[] = [
  {
    id: "anciapp-2026",
    kind: "National conference",
    title: "ANCIAPP 2026, Srinagar",
    where: "27th Annual National Conference of the Indian Association of Private Psychiatry",
    when: "19–22 November 2026",
    // TODO-DOCTOR: confirm the panel's topic and Dr Adnan's role, so we can name the session.
    body: "Dr Adnan took part in a panel discussion at the association's national conference in Srinagar, which brought psychiatrists from across India together over four days.",
    photo: {
      src: "/images/dr-adnan-anciapp-panel.webp",
      width: 560,
      height: 700,
      alt: "Dr Adnan Colombowala seated on a panel on stage at ANCIAPP 2026 in Srinagar",
    },
    gallery: [
      {
        src: "/images/anciapp-felicitation.webp",
        width: 960,
        height: 720,
        alt: "Dr Adnan Colombowala presenting a framed memento on stage at ANCIAPP 2026, with fellow psychiatrists",
        caption: "Presenting mementos on stage",
      },
      {
        src: "/images/anciapp-group.webp",
        width: 960,
        height: 720,
        alt: "Dr Adnan Colombowala with fellow psychiatrists on stage at ANCIAPP 2026 in Srinagar",
        caption: "With fellow psychiatrists",
      },
    ],
  },
  {
    id: "st-xaviers-performance-anxiety",
    kind: "School workshop",
    title: "Overcoming Performance Anxiety",
    // TODO-DOCTOR: add the date and confirm the school's name as it should appear.
    where: "St Xavier's Boys' Academy, Mumbai, for the school's Wellness Club",
    body: "A workshop for students at his own former school on what anxiety does to the body and practical ways to manage it: deep breathing, grounding, visualisation and positive self-talk. Students brought their questions on exam stress, public speaking and stage fright.",
    icon: "talk",
    iconNote: "We don't show photos of students.",
  },
  {
    id: "ashara-mubaraka-medical-camps",
    kind: "Voluntary medical camp",
    title: "Ashara Mubaraka medical camps",
    // From Taher, 12 Dec 2026: Chennai in 2025 (Ashara Mubaraka 1447H, Muharram 1447 began late June 2025)
    // and London in June 2026 (1448H). TODO-DOCTOR: his role at the camps. Facts only: describe the
    // voluntary work, never offer free care as a reason to book.
    where: "Chennai (1447H) and London (1448H)",
    when: "June–July 2025 and June 2026",
    body: "Dr Adnan has volunteered as a psychiatrist at the medical camps held during Ashara Mubaraka, in Chennai in 2025 and in London in June 2026, where doctors give their time to see and treat attendees without charge.",
    icon: "heart",
  },
  {
    id: "doctors-meet-and-greet",
    kind: "For fellow doctors",
    title: "Meet and greet for fellow doctors",
    // TODO-DOCTOR: add the date and venue, and confirm the purpose described here.
    where: "Mumbai",
    body: "An evening hosted by Dr Adnan for doctors in the area. Family doctors, paediatricians and physicians are often the first to notice a mental health concern, and working closely with them helps patients reach the right care sooner.",
    photo: {
      src: "/images/dr-adnan-doctors-meet.webp",
      width: 720,
      height: 900,
      alt: "Dr Adnan Colombowala beside a sign for his meet and greet for fellow doctors",
    },
  },
];
