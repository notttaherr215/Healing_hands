// Home page and first-visit copy. Written to speak to the reader directly.
// NMC: these are everyday thoughts, not patients' words, and nothing here promises an outcome.

/**
 * The hero: thoughts that pop up, one after another, around a line-drawn head.
 * Raw and honest, but no crisis wording here (safe-messaging), and they are everyday thoughts,
 * not patients' words. TODO-DOCTOR: happy with each line?
 */
export const mindThoughts = [
  "I'm tired of pretending I'm fine.",
  "Everyone else seems to have it figured out.",
  "I'm not lazy. I just can't start.",
  "My mind won't switch off, even at 3 am.",
  "Why do I feel empty when nothing is wrong?",
  "What if they find out I'm not coping?",
  "I snap at the people I love most.",
  "I love my baby. Why don't I feel it?",
  "Just one drink, to take the edge off.",
  "Am I too much, or not enough?",
];

/** The same thoughts, settling into a calm line as you scroll on. */
export const settleWords = ["tired of pretending", "can't switch off", "not coping", "too much", "not enough"];

/** "Does any of this sound familiar?" Thoughts people often carry before they talk to anyone. */
export const thoughts = [
  {
    text: "Everyone else seems to cope. Why can't I?",
    label: "Self-doubt, worry and low mood",
    href: "/services/adult-psychiatry/",
  },
  {
    text: "My child is bright, but homework ends in tears every night.",
    label: "Learning and attention",
    href: "/conditions/specific-learning-disorder/",
  },
  {
    text: "My teenager barely talks to us any more, and lives on their phone.",
    label: "Teenagers, moods and screens",
    href: "/services/child-adolescent-psychiatry/",
  },
  {
    text: "I've just had a baby. I'm supposed to be happy. Why do I feel like this?",
    label: "After childbirth",
    href: "/conditions/postpartum-depression/",
  },
  {
    text: "Mum asks me the same question three times now. Is that just age?",
    label: "Memory in older adults",
    href: "/conditions/dementia/",
  },
  {
    text: "One drink to unwind has quietly turned into every night.",
    label: "Alcohol and other habits",
    href: "/conditions/alcohol-and-gaming-addiction/",
  },
];

/** What the clinic feels like. TODO-DOCTOR: confirm each line is true of the clinic. */
export const safePoints = [
  {
    title: "A private room, one-to-one",
    body: "The door stays closed. Come on your own, or bring someone you trust.",
  },
  {
    title: "What you say stays here",
    body: "Confidential under the Mental Healthcare Act 2017. Shared only with your consent, or where the law requires it to keep someone safe.",
  },
  {
    title: "Evenings, so life carries on",
    body: "Monday to Saturday, 5 to 9 pm, and Sundays on request. No time off work or school.",
  },
  {
    title: "No wrong way to begin",
    body: "“I'm not sure this is anything” is a perfectly good first sentence.",
  },
];

/** First visit, step by step. Used on the home page and on Your visit. */
export const visitSteps = [
  {
    title: "Send a message",
    body: "WhatsApp or call. We'll find an evening that suits you. No referral needed.",
  },
  {
    title: "Come as you are",
    body: "Bring old prescriptions or reports if you have them. Family or a friend is welcome.",
  },
  {
    title: "Talk it through",
    body: "Dr Adnan listens first: what's been happening and, for children, development and school.",
  },
  {
    title: "Decide together",
    body: "You leave knowing what's likely going on and what happens next. Nothing is decided without you.",
  },
];
