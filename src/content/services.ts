// Service copy supplied by the clinic (docs/source-content.md), lightly edited
// for the web and for NMC advertising rules.

export type Service = {
  slug: string;
  title: string;
  short: string; // card summary
  who: string; // who it is for
  icon: "child" | "puzzle" | "adult" | "path" | "elder" | "woman" | "talk" | "wave";
  lead: string;
  intro: string[];
  listTitle: string;
  items: string[];
  approach: string;
  extra?: { title: string; body: string }[];
};

export const services: Service[] = [
  {
    slug: "child-adolescent-psychiatry",
    title: "Child & Adolescent Psychiatry",
    short: "Assessment and care for emotional, behavioural, developmental and psychological difficulties in children and teenagers.",
    who: "Children and teenagers, and the parents who worry about them",
    icon: "child",
    lead: "Every child is unique, and every child deserves the opportunity to thrive.",
    intro: [
      "We provide specialised psychiatric assessment and treatment for children and adolescents experiencing emotional, behavioural, developmental and psychological difficulties.",
      "Parents are part of every step. We explain what we find in plain language, agree a plan together, and work with schools when it helps your child.",
    ],
    listTitle: "We see children and teenagers for",
    items: [
      "Attention Deficit Hyperactivity Disorder (ADHD)",
      "Autism Spectrum Disorder (ASD)",
      "Specific Learning Disorders (dyslexia, dysgraphia, dyscalculia)",
      "Intellectual developmental disorders",
      "Speech and language development concerns",
      "Behavioural difficulties and emotional dysregulation",
      "Childhood anxiety and depression",
      "School refusal and scholastic difficulties",
      "Social communication difficulties",
      "Sleep and feeding difficulties",
      "Adolescent emotional and behavioural problems",
      "Screen and gaming addiction",
      "Parent management training",
    ],
    approach: "Our approach emphasises early identification, developmental assessment, family involvement and individualised intervention.",
  },
  {
    slug: "neurodevelopmental-early-intervention",
    title: "Neurodevelopmental Care & Early Intervention",
    short: "Developmental assessment, autism and ADHD care, and long-term support for children and their families.",
    who: "Families of children with developmental concerns, at any age",
    icon: "puzzle",
    lead: "Early identification can make a meaningful difference in a child's developmental journey.",
    intro: [
      "Healing Hands focuses on comprehensive assessment, intervention planning and long-term support for children with neurodevelopmental conditions.",
      "If you have noticed delayed speech, difficulty with play or friendships, restlessness, or trouble with reading, writing or numbers, an assessment can help you understand what is happening and what to do next.",
    ],
    listTitle: "Services include",
    items: [
      "Developmental and behavioural assessments",
      "Autism assessment and management",
      "ADHD evaluation and management",
      "Developmental delay assessment",
      "Learning and cognitive assessments",
      "Individualised intervention planning",
      "Parent counselling and training",
      "School guidance and coordination",
      "Functional and adaptive skills support",
      "Guidance on disability certification and available government schemes",
    ],
    approach: "Our goal is to help every child develop communication, social, emotional, behavioural and functional skills.",
  },
  {
    slug: "adult-psychiatry",
    title: "General Adult Psychiatry",
    short: "Confidential care for depression, anxiety, OCD, bipolar disorder, psychosis, sleep and stress-related conditions.",
    who: "Adults at any stage of life",
    icon: "adult",
    lead: "Mental health difficulties can affect anyone, at any stage of life.",
    intro: [
      "We offer confidential and comprehensive psychiatric care for adults. The first conversation is about understanding you: what has been happening, how it affects your life, and what you would like to change.",
    ],
    listTitle: "Conditions we help with",
    items: [
      "Depression and mood disorders",
      "Anxiety disorders and panic attacks",
      "Obsessive Compulsive Disorder (OCD)",
      "Bipolar affective disorder",
      "Schizophrenia and psychotic disorders",
      "Stress- and trauma-related conditions",
      "Sleep disorders",
      "Personality difficulties",
      "Somatic symptom disorders",
    ],
    approach: "Treatment is individualised and may include medication management, psychotherapy and lifestyle-based interventions.",
  },
  {
    slug: "addiction-psychiatry",
    title: "Addiction Psychiatry",
    short: "Non-judgemental help with alcohol, tobacco, substances, gaming, gambling and other behavioural addictions.",
    who: "Anyone worried about their own use, or a family member's",
    icon: "path",
    lead: "Addiction is a treatable health condition, not a personal failure.",
    intro: [
      "We provide assessment, treatment and relapse-prevention support for substance-related and behavioural addictions. Families are welcome, and often the first to reach out.",
    ],
    listTitle: "We help with",
    items: [
      "Alcohol dependence",
      "Tobacco and nicotine dependence",
      "Cannabis, opioid, stimulant and other substance use",
      "Prescription medication dependence",
      "Internet, mobile and gaming addiction",
      "Gambling and other behavioural addictions",
      "Relapse prevention",
      "Family counselling",
      "Recovery and rehabilitation planning",
    ],
    approach: "We believe in a non-judgemental, recovery-oriented approach that supports long-term wellness.",
  },
  {
    slug: "geriatric-psychiatry",
    title: "Geriatric Psychiatry",
    short: "Care for memory problems, dementia, low mood, anxiety and sleep in older adults, with support for caregivers.",
    who: "Older adults and the families who care for them",
    icon: "elder",
    lead: "Mental health and emotional well-being remain important at every age.",
    intro: [
      "We provide psychiatric assessment and management for older adults, with attention to their psychological, cognitive, medical and social needs. Caregivers carry a great deal, and we make time for them too.",
    ],
    listTitle: "Services include",
    items: [
      "Dementia and memory disorders",
      "Depression in older adults",
      "Anxiety disorders",
      "Sleep disturbances",
      "Behavioural and psychological symptoms of dementia",
      "Delirium assessment",
      "Late-onset psychiatric disorders",
      "Support where elder abuse is a concern",
      "Caregiver counselling, family guidance and support",
    ],
    approach: "Our focus is to promote dignity, independence and quality of life among older adults.",
  },
  {
    slug: "womens-mental-health",
    title: "Women's Mental Health",
    short: "Support through PMDD, pregnancy, the postpartum months and menopause.",
    who: "Women at every stage of life",
    icon: "woman",
    lead: "Women's mental health needs can change across different stages of life.",
    intro: [
      "We provide psychiatric assessment and management during times of change, including pregnancy and the months after birth, when getting help early matters for both mother and baby.",
    ],
    listTitle: "We provide care for",
    items: [
      "Premenstrual Dysphoric Disorder (PMDD) and premenstrual emotional difficulties",
      "Depression and anxiety",
      "Pregnancy-related (peripartum) mental health concerns",
      "Postpartum depression, anxiety and other postpartum conditions",
      "Emotional difficulties during menopause",
      "Stress and adjustment difficulties",
    ],
    approach: "Our approach recognises the interaction between biological, psychological and social factors affecting women's mental health.",
  },
  {
    slug: "therapy-counselling",
    title: "Psychological Interventions & Counselling",
    short: "CBT, DBT, motivational therapy, counselling and family guidance, alongside or instead of medication.",
    who: "Individuals, parents and families",
    icon: "talk",
    lead: "Medication is not the only component of mental healthcare.",
    intro: [
      "Psychological interventions can play an important role in recovery. Depending on individual needs, therapy may be offered on its own or together with medication.",
    ],
    listTitle: "Therapies offered",
    items: [
      "Cognitive Behavioural Therapy (CBT)",
      "Dialectical Behaviour Therapy (DBT)",
      "Motivational Enhancement Therapy (MET)",
      "Supportive psychotherapy and counselling",
      "Behavioural interventions",
      "Parent counselling and family guidance",
      "Stress management and emotional regulation strategies",
      "Relapse prevention and coping skills",
    ],
    approach: "Therapy is planned around your goals and reviewed together as you progress.",
  },
  {
    slug: "brain-stimulation-treatments",
    title: "ECT, TMS & tDCS",
    short: "Brain stimulation treatments, considered when other treatments have not helped enough.",
    who: "Adults for whom these treatments are clinically recommended",
    icon: "wave",
    lead: "Some conditions respond best when standard treatment is combined with brain stimulation.",
    intro: [
      "These are established medical treatments. They are only considered after a full assessment, and only with informed consent, as required under the Mental Healthcare Act 2017. Dr Adnan will explain the benefits, risks and alternatives, and answer every question you and your family have before any decision.",
      // TODO-DOCTOR: confirm where each treatment is delivered (clinic or attached hospitals) and that "DCS" on the flyer means tDCS.
      "Where treatment is given depends on the procedure; we will tell you at your consultation.",
    ],
    listTitle: "Treatments",
    items: [
      "ECT (electroconvulsive therapy), given under anaesthesia in a hospital setting",
      "TMS (transcranial magnetic stimulation), a non-invasive treatment using magnetic pulses",
      "tDCS (transcranial direct current stimulation), a gentle, non-invasive treatment using a weak electrical current",
    ],
    approach: "Brain stimulation is always one part of a wider care plan, never a stand-alone shortcut.",
    extra: [
      { title: "Is ECT safe?", body: "Modern ECT is given under short general anaesthesia with muscle relaxants and close monitoring. Like any medical treatment it has side effects, most commonly temporary headache or memory difficulties, which Dr Adnan will discuss with you in detail." },
      { title: "Does TMS or tDCS need anaesthesia?", body: "No. Both are given while you are awake and you can usually return to your day straight afterwards." },
    ],
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);

export const approachSteps = [
  { title: "Assessment", body: "Understanding your concerns, history and clinical needs." },
  { title: "Diagnosis", body: "A comprehensive psychiatric and developmental evaluation." },
  { title: "Individualised treatment", body: "A treatment plan built around your needs." },
  { title: "Family involvement", body: "Empowering families and caregivers through education and guidance." },
  { title: "Follow-up and recovery", body: "Monitoring progress and supporting long-term well-being." },
];

// Work outside the clinic. Kept factual: no numbers or outcome claims (NMC).
// TODO-DOCTOR: confirm wording, and add specific programmes, partner organisations and dates.
export const community = [
  {
    title: "Community programmes",
    body: "Mental health care and screening taken to communities that find it hard to reach a clinic, working with local trusts and hospitals in south Mumbai.",
  },
  {
    title: "Mental health awareness camps",
    body: "Camps and talks for schools, housing societies, community centres and workplaces on recognising early signs and seeking help without stigma.",
  },
  {
    title: "Information and education (IEC)",
    body: "Simple, accurate material on mental health for parents, teachers and families: talks, leaflets and posters.",
  },
  {
    title: "Voluntary work",
    body: "Time given outside the clinic to charitable trusts and community organisations, so that care reaches people who might otherwise go without it.",
  },
];

export const communityRoles = [
  "Unity Foundation",
  "Member, Cortex Advisory Committee",
  "E Ward Medical Association",
  "D Ward Medical Association",
];

