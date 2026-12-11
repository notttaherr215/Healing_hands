// Condition pages: plain-language health education (allowed under NMC rules as long
// as it informs rather than sells). Built from the lists in source-content.md.
// TODO-DOCTOR: review every condition page for clinical accuracy before launch.

export type Condition = {
  slug: string;
  name: string;
  service: string; // service slug
  summary: string;
  what: string;
  signs: string[];
  treatment: string;
  families: string[];
  urgent: string;
};

const urgentGeneral =
  "Get help the same day if someone talks about wanting to die or harm themselves, cannot keep themselves safe, or is not eating, drinking or sleeping for days. Call 112 or go to the nearest hospital emergency department.";

export const conditions: Condition[] = [
  {
    slug: "adhd",
    name: "ADHD",
    service: "child-adolescent-psychiatry",
    summary: "Attention Deficit Hyperactivity Disorder: ongoing difficulty with attention, activity levels or impulse control.",
    what: "ADHD is a neurodevelopmental condition. It affects how the brain manages attention, activity and impulses. It usually shows up in childhood and can continue into adult life. It is not caused by bad parenting, and it is not a lack of intelligence.",
    signs: [
      "Finding it hard to focus, finish tasks or follow instructions",
      "Losing things often, forgetfulness in daily activities",
      "Restlessness, fidgeting, difficulty staying seated",
      "Acting or speaking without thinking, difficulty waiting for a turn",
      "Difficulties showing up both at home and at school",
    ],
    treatment: "A careful assessment with input from parents and school. Care may include parent training, behavioural strategies, school support and accommodations, and medicines where they are likely to help. Plans are reviewed regularly.",
    families: ["Keep routines predictable and instructions short", "Praise effort as well as results", "Share the school's observations with us", "Look after your own stress too"],
    urgent: urgentGeneral,
  },
  {
    slug: "autism",
    name: "Autism Spectrum Disorder",
    service: "neurodevelopmental-early-intervention",
    summary: "A difference in how a child communicates, relates to others and experiences the world.",
    what: "Autism is a lifelong neurodevelopmental difference. Every autistic child is different: some need a lot of support with speech and daily life, others mainly with social situations. Early identification and support make a real difference to communication and independence.",
    signs: [
      "Delayed speech, or loss of words a child once used",
      "Limited eye contact, pointing or response to their name",
      "Preferring to play alone, difficulty with back-and-forth play",
      "Repetitive movements, strong routines or intense interests",
      "Strong reactions to sounds, textures, lights or foods",
    ],
    treatment: "Developmental assessment, followed by an individual intervention plan. This may include speech, occupational and behavioural therapies, parent training, school guidance, and help with disability certification and government schemes. Medicines may help with some associated difficulties such as sleep or severe irritability.",
    families: ["You do not need to wait for a diagnosis to ask for help", "Note what your child enjoys and what upsets them", "Connect with other parents and support groups", "Ask us about certification and school accommodations"],
    urgent: "Seek help quickly if your child loses skills they had, stops eating, or is hurting themselves.",
  },
  {
    slug: "specific-learning-disorder",
    name: "Specific Learning Disorder",
    service: "neurodevelopmental-early-intervention",
    summary: "Dyslexia, dysgraphia and dyscalculia: persistent difficulty with reading, writing or maths despite good teaching.",
    what: "A specific learning disorder means a child has unexpected, persistent difficulty with reading (dyslexia), writing (dysgraphia) or numbers (dyscalculia), even though their general intelligence is typical. It is common, and with the right support children can do well.",
    signs: [
      "Slow, effortful reading or frequent guessing of words",
      "Spelling and handwriting much weaker than speech",
      "Difficulty with number facts and basic calculations",
      "Avoiding homework, frustration, or falling confidence",
    ],
    treatment: "Learning and cognitive assessment, a clear report, remedial education recommendations, and guidance on certification and exam accommodations available under Indian education boards. We also look for associated difficulties such as ADHD or anxiety.",
    families: ["Ask the school for written observations", "Protect your child's confidence: praise effort", "Ask us about certificates and exam accommodations"],
    urgent: urgentGeneral,
  },
  {
    slug: "depression",
    name: "Depression",
    service: "adult-psychiatry",
    summary: "Persistent low mood, loss of interest and low energy that affect daily life.",
    what: "Depression is more than sadness. It is a common and treatable health condition that affects mood, thinking, sleep, appetite and energy. It can affect people of any age, including children and older adults.",
    signs: [
      "Low mood most of the day, for two weeks or more",
      "Loss of interest or pleasure in usual activities",
      "Changes in sleep or appetite, tiredness",
      "Feeling worthless, guilty or hopeless",
      "Difficulty concentrating; thoughts of death or suicide",
    ],
    treatment: "A full assessment, then a plan that may include talking therapy such as CBT, lifestyle changes, and medicines where helpful. Progress is reviewed at follow-up visits.",
    families: ["Listen without judging or rushing to advice", "Encourage small routines: meals, sleep, short walks", "Ask directly about thoughts of suicide; asking does not put the idea there"],
    urgent: urgentGeneral,
  },
  {
    slug: "anxiety",
    name: "Anxiety disorders",
    service: "adult-psychiatry",
    summary: "Worry, fear or panic that is out of proportion and hard to control.",
    what: "Everyone feels anxious sometimes. An anxiety disorder is when worry or fear becomes frequent, intense and starts to limit daily life. It includes generalised anxiety, panic attacks, social anxiety and phobias.",
    signs: [
      "Constant worry that is hard to switch off",
      "Racing heart, breathlessness, sweating or trembling",
      "Sudden panic attacks",
      "Avoiding places, people or situations",
      "Poor sleep, irritability, tension",
    ],
    treatment: "Therapy such as CBT is often very effective, sometimes with medicines. We also teach practical skills for calming the body and managing worry.",
    families: ["Be patient; avoid saying 'just relax'", "Support gradual facing of feared situations rather than avoidance"],
    urgent: urgentGeneral,
  },
  {
    // TODO-DOCTOR: new guide (Dec 2026), needs clinical review before launch.
    slug: "exam-stress-and-performance-anxiety",
    name: "Exam stress and stage fright",
    service: "therapy-counselling",
    summary: "When nerves before exams, interviews, matches or performances get so strong they get in the way.",
    what: "A little nervousness before an exam or a performance is normal, and can even sharpen your focus. It becomes a problem when the fear is so strong that you can't prepare, you go blank on the day, you feel unwell for days beforehand, or you start avoiding the situation altogether. It is common in students, and it also affects adults facing interviews, presentations or public speaking. It is not a sign of weakness, and it responds well to help.",
    signs: [
      "Going blank in an exam even though you know the material",
      "Racing heart, nausea, shaky hands or sweating before a test, match or stage",
      "Not sleeping or eating properly in the run-up",
      "Putting off study, or studying all night and still feeling it's never enough",
      "Avoiding presentations, performances or competitions you once enjoyed",
      "Harsh self-talk, such as \"if I fail this, everything is over\"",
    ],
    treatment: "First we try to understand what is driving the fear: pressure, perfectionism, poor sleep, a learning difficulty that hasn't been picked up, or an underlying anxiety or mood problem. Care usually centres on practical skills: calming the body, handling unhelpful thoughts, planning study, and gradual practice. Medicines are considered only when they are likely to help. For children and teenagers we involve parents and, with consent, the school.",
    families: [
      "Talk about effort and learning, not only marks and ranks",
      "Protect sleep, meals and breaks during exam season",
      "Avoid comparisons with siblings, cousins or classmates",
      "If reading, writing or maths has always been a struggle, ask us about a learning assessment",
    ],
    urgent: "Exam and results time can be a risky period for young people. If someone talks about wanting to die or harm themselves, take it seriously: stay with them, remove anything they could use to hurt themselves, and call 112 or go to the nearest hospital emergency department.",
  },
  {
    // TODO-DOCTOR: new guide (Dec 2026), needs clinical review before launch.
    slug: "sleep-problems",
    name: "Sleep problems",
    service: "adult-psychiatry",
    summary: "Trouble falling asleep, staying asleep, or waking up tired, night after night.",
    what: "Everyone sleeps badly sometimes. Ongoing insomnia, lasting weeks or months, is different: it drains energy, mood, memory and patience. It is often linked with stress, anxiety, depression, pain, screen habits, shift work, caffeine or alcohol. Sleep and mental health affect each other both ways, so helping one often helps the other.",
    signs: [
      "Taking a long time to fall asleep on most nights",
      "Waking in the night or too early, and not getting back to sleep",
      "Feeling unrefreshed, irritable or foggy during the day",
      "Relying on alcohol or sleeping pills to get to sleep",
      "Loud snoring or pauses in breathing that others notice",
    ],
    treatment: "We look for what is keeping the problem going, including mood, worry, medicines, alcohol, caffeine and daily routine. The first step is usually sleep-focused therapy and habit changes (cognitive behavioural therapy for insomnia). Sleeping pills are used carefully and usually for a short time, because some can cause dependence. If your symptoms suggest a physical sleep disorder such as sleep apnoea, we will suggest the right specialist.",
    families: [
      "Keep a regular wake-up time, even on weekends",
      "Keep screens and work out of bed",
      "Tell us about snoring, breathing pauses or night-time confusion you notice",
      "Never share or borrow sleeping pills",
    ],
    urgent: "Get help quickly if poor sleep comes with thoughts of suicide, confusion, seeing or hearing things others don't, or a sudden burst of energy with little need for sleep. In an emergency call 112 or go to the nearest hospital emergency department.",
  },
  {
    slug: "ocd",
    name: "Obsessive Compulsive Disorder (OCD)",
    service: "adult-psychiatry",
    summary: "Unwanted, repeated thoughts and the urge to perform rituals to reduce the distress.",
    what: "OCD involves obsessions (unwanted, distressing thoughts, images or urges) and compulsions (repeated actions or mental rituals done to reduce the distress). People with OCD usually know the thoughts are excessive but find them very hard to resist.",
    signs: [
      "Repeated washing, checking, counting or arranging",
      "Intrusive, distressing thoughts that feel out of character",
      "Needing things to feel 'just right'",
      "Rituals taking up more than an hour a day",
    ],
    treatment: "Exposure and response prevention, a form of CBT, and medicines where helpful. Families are often involved, since rituals can affect everyone at home.",
    families: ["Avoid joining in rituals or giving repeated reassurance", "Be kind: the person is not choosing this"],
    urgent: urgentGeneral,
  },
  {
    slug: "bipolar-disorder",
    name: "Bipolar Affective Disorder",
    service: "adult-psychiatry",
    summary: "Episodes of depression and of unusually high or irritable mood and energy.",
    what: "Bipolar affective disorder causes episodes of depression and episodes of mania or hypomania, when mood, energy and activity are unusually high. Between episodes many people are well. With regular treatment and early warning plans, many people lead full lives.",
    signs: [
      "Periods of very little need for sleep",
      "Racing thoughts, fast speech, unusual confidence",
      "Overspending, risky decisions",
      "At other times, depression",
    ],
    treatment: "Mood-stabilising medicines, psychoeducation, regular routines and an early-warning plan agreed with the person and family.",
    families: ["Learn the early signs together", "Help keep sleep regular", "Keep a copy of the care plan and the clinic's number"],
    urgent: urgentGeneral,
  },
  {
    slug: "schizophrenia",
    name: "Schizophrenia and psychotic disorders",
    service: "adult-psychiatry",
    summary: "Conditions that affect how a person perceives reality, thinks and behaves.",
    what: "Psychosis means losing some contact with reality: for example hearing voices others do not hear, or holding fixed beliefs that are not shared by others. Schizophrenia is one condition that can cause psychosis. It is treatable, and early treatment improves outcomes.",
    signs: [
      "Hearing or seeing things others do not",
      "Strong suspicion or unusual beliefs",
      "Confused speech or thinking",
      "Withdrawal from family, friends, studies or work",
      "Neglecting self-care",
    ],
    treatment: "Medicines, regular follow-up, family psychoeducation and support with work, study and daily life. Treatment follows the rights and safeguards of the Mental Healthcare Act 2017.",
    families: ["Stay calm and avoid arguing about the beliefs", "Encourage regular treatment", "Look after your own health; ask about caregiver support"],
    urgent: urgentGeneral,
  },
  {
    slug: "dementia",
    name: "Dementia and memory problems",
    service: "geriatric-psychiatry",
    summary: "A gradual decline in memory, thinking and daily functioning in older adults.",
    what: "Dementia is a group of conditions that gradually affect memory, thinking, language and behaviour. Not all memory problems are dementia: depression, thyroid problems, vitamin deficiencies and medicines can also affect memory, which is why assessment matters.",
    signs: [
      "Forgetting recent events or repeating questions",
      "Getting lost in familiar places",
      "Difficulty managing money or medicines",
      "Changes in personality, mood or behaviour",
    ],
    treatment: "Cognitive assessment, checks for treatable causes, medicines where suitable, management of behavioural and psychological symptoms, and support and guidance for caregivers.",
    families: ["Keep routines simple and the home safe", "Bring a list of all medicines to the visit", "Caregivers need support too: ask us"],
    urgent: "Seek urgent help for sudden confusion, which may be delirium and needs prompt medical attention.",
  },
  {
    slug: "postpartum-depression",
    name: "Postpartum depression",
    service: "womens-mental-health",
    summary: "Depression or anxiety during pregnancy or in the year after birth.",
    what: "Many new mothers have a few days of 'baby blues'. When low mood, anxiety or exhaustion last longer than two weeks, or are severe, it may be postpartum depression. It is common and treatable, and getting help is good for both mother and baby.",
    signs: [
      "Persistent low mood, tearfulness or numbness",
      "Severe anxiety or intrusive worries about the baby",
      "Difficulty bonding, feeling like a bad mother",
      "Sleep problems beyond normal newborn care",
    ],
    treatment: "Assessment, counselling and therapy, family support, and medicines chosen with care when pregnant or breastfeeding.",
    families: ["Share night feeds and household work", "Let her rest and talk without judgement", "Do not dismiss it as tiredness"],
    urgent: "Seek same-day help if a mother has confused or unusual thoughts, thoughts of harming herself or the baby, or cannot sleep at all. Call 112 if anyone is in danger.",
  },
  {
    slug: "pmdd",
    name: "Premenstrual Dysphoric Disorder (PMDD)",
    service: "womens-mental-health",
    summary: "Severe mood symptoms in the week or two before a period, easing once it starts.",
    what: "PMDD is a severe form of premenstrual difficulty. Mood symptoms appear in the days before a period, are strong enough to affect work, study or relationships, and settle soon after the period starts.",
    signs: [
      "Marked irritability, anger or mood swings",
      "Low mood, anxiety or tension",
      "Feeling overwhelmed or out of control",
      "Symptoms that follow the menstrual cycle",
    ],
    treatment: "A symptom diary over two cycles, lifestyle approaches, therapy, and medicines where helpful, in coordination with your gynaecologist.",
    families: ["Help track symptoms on a calendar", "Plan lighter days in the difficult week where possible"],
    urgent: urgentGeneral,
  },
  {
    slug: "alcohol-and-gaming-addiction",
    name: "Alcohol and gaming addiction",
    service: "addiction-psychiatry",
    summary: "Loss of control over drinking, gaming or screen use, despite harm.",
    what: "Addiction is a treatable health condition, not a personal failure. It includes dependence on alcohol, tobacco and other substances, and behavioural addictions such as gaming, mobile use and gambling.",
    signs: [
      "Using more, or for longer, than intended",
      "Failed attempts to cut down",
      "Withdrawal symptoms or cravings",
      "Neglect of studies, work, family or health",
      "Irritability or anger when unable to use or play",
    ],
    treatment: "A non-judgemental assessment, safe detoxification where needed (planned with a hospital for alcohol withdrawal), medicines to reduce craving, motivational and relapse-prevention therapy, and family counselling.",
    families: ["Speak calmly when the person is sober", "Avoid covering up consequences", "Families can come for guidance even if the person is not ready"],
    urgent: "Stopping heavy drinking suddenly can be dangerous. Seek medical help for shaking, confusion, seeing things or seizures, and call 112 in an emergency.",
  },
];

export const conditionBySlug = (slug: string) => conditions.find((c) => c.slug === slug);
