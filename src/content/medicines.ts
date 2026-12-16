// Suggestions for the prescription form's medicine box: generic names only (NMC asks for generic
// names, written legibly, preferably in capitals). No strengths or doses are suggested: the doctor
// types those every time. The list only saves typing; any name can be entered.
// TODO-DOCTOR: Dr Adnan can add or remove names here.

export const commonMedicines = [
  // Antidepressants
  "ESCITALOPRAM", "SERTRALINE", "FLUOXETINE", "PAROXETINE", "FLUVOXAMINE", "CITALOPRAM", "VORTIOXETINE",
  "VENLAFAXINE", "DESVENLAFAXINE", "DULOXETINE", "MIRTAZAPINE", "BUPROPION", "AGOMELATINE", "TRAZODONE",
  "AMITRIPTYLINE", "NORTRIPTYLINE", "IMIPRAMINE", "CLOMIPRAMINE", "DOTHIEPIN",
  // Antipsychotics
  "OLANZAPINE", "QUETIAPINE", "RISPERIDONE", "ARIPIPRAZOLE", "PALIPERIDONE", "AMISULPRIDE", "CLOZAPINE",
  "HALOPERIDOL", "LURASIDONE", "ZIPRASIDONE", "CARIPRAZINE", "BREXPIPRAZOLE", "TRIFLUOPERAZINE", "CHLORPROMAZINE",
  // Mood stabilisers and anticonvulsants
  "LITHIUM CARBONATE", "SODIUM VALPROATE", "DIVALPROEX SODIUM", "LAMOTRIGINE", "CARBAMAZEPINE", "OXCARBAZEPINE", "TOPIRAMATE",
  // Anxiety and sleep
  "CLONAZEPAM", "LORAZEPAM", "ALPRAZOLAM", "DIAZEPAM", "CHLORDIAZEPOXIDE", "ETIZOLAM", "BUSPIRONE", "HYDROXYZINE",
  "PREGABALIN", "PROPRANOLOL", "ZOLPIDEM", "MELATONIN",
  // ADHD and child psychiatry
  "METHYLPHENIDATE", "ATOMOXETINE", "CLONIDINE", "GUANFACINE",
  // Addiction
  "NALTREXONE", "ACAMPROSATE", "DISULFIRAM", "BACLOFEN", "BUPRENORPHINE", "NICOTINE REPLACEMENT", "VARENICLINE",
  // Memory and other
  "DONEPEZIL", "MEMANTINE", "RIVASTIGMINE", "MODAFINIL", "TRIHEXYPHENIDYL", "THIAMINE", "VITAMIN B12", "VITAMIN D3",
];

// Quick picks for how often and when. Free text is always allowed.
export const doseHints = ["1-0-0", "0-0-1", "1-0-1", "1-1-1", "0-1-0", "½-0-½", "SOS", "As directed"];
export const whenHints = ["After food", "Before food", "At bedtime", "Morning", "With milk"];
export const durationHints = ["7 days", "14 days", "1 month", "2 months", "Until review"];
