// Short summary pages in Hindi (/hi/) and Urdu (/ur/), Dec 2026. Translated by Claude from the
// English site. TODO-DOCTOR: a native speaker (ideally Dr Adnan) must check every line before launch.
// Keep these to facts that are on the English pages; NMC and MHCA rules apply in every language.

export type LangPage = {
  code: "hi" | "ur";
  dir: "ltr" | "rtl";
  name: string; // the language's own name
  title: string; // browser title
  description: string;
  heading: string;
  lead: string;
  whatsappText: string;
  buttons: { whatsapp: string; call: string; english: string };
  helpHeading: string;
  help: string[];
  confidential: string;
  doctorLabel: string;
  doctorName: string;
  whereHeading: string;
  clinicHours: string;
  /** One line per hospital in otherPlaces (site.ts), keyed by its id. TODO-DOCTOR: check the wording. */
  places: Record<string, string>;
  bookHeading: string;
  book: string;
  emergencyHeading: string;
  emergency: string;
  note: string;
};

export const languagePages: LangPage[] = [
  {
    code: "hi",
    dir: "ltr",
    name: "हिन्दी",
    title: "हीलिंग हैंड्स मझगाँव: मनोचिकित्सा, हिन्दी में जानकारी",
    description: "हीलिंग हैंड्स, मझगाँव, मुंबई: हर उम्र के लिए मनोचिकित्सा, थेरेपी और परिवार के लिए सहयोग। कॉल या WhatsApp: +91 99209 80723.",
    heading: "हीलिंग हैंड्स: मझगाँव, मुंबई में मानसिक स्वास्थ्य देखभाल",
    lead: "हर उम्र के लिए मनोचिकित्सा (साइकियाट्री), थेरेपी और परिवार के लिए सहयोग। सोमवार से शनिवार शाम को, और रविवार को अनुरोध पर। किसी रेफ़रल की ज़रूरत नहीं। शुरुआत करने के लिए सही शब्दों की ज़रूरत नहीं है।",
    whatsappText: "नमस्ते, मैं हीलिंग हैंड्स में अपॉइंटमेंट लेना चाहता/चाहती हूँ।",
    buttons: { whatsapp: "WhatsApp पर संदेश भेजें", call: "कॉल करें", english: "English website" },
    helpHeading: "हम किन बातों में मदद करते हैं",
    help: [
      "बच्चों का विकास, ध्यान और पढ़ाई से जुड़ी कठिनाइयाँ (ADHD, ऑटिज़्म, लर्निंग डिसऑर्डर)",
      "चिंता (एंग्ज़ायटी), डिप्रेशन, OCD और नींद की समस्याएँ",
      "शराब, नशे और गेमिंग की लत",
      "बुज़ुर्गों में याददाश्त की समस्याएँ",
      "गर्भावस्था के दौरान और प्रसव के बाद मानसिक स्वास्थ्य",
      "बातचीत द्वारा थेरेपी और काउंसलिंग",
    ],
    confidential: "आप जो भी बताते हैं, वह मानसिक स्वास्थ्य देखभाल अधिनियम 2017 (Mental Healthcare Act 2017) के तहत गोपनीय रहता है।",
    doctorLabel: "संस्थापक और प्रमुख मनोचिकित्सक",
    doctorName: "डॉ. अदनान कोलंबोवाला",
    whereHeading: "कहाँ और कब",
    clinicHours: "सोमवार से शनिवार, शाम 5 बजे से रात 9 बजे तक। रविवार अनुरोध पर।",
    places: {
      "bhabha-bandra": "के. बी. भाभा हॉस्पिटल, बांद्रा: सोमवार से शनिवार, सुबह 9 बजे से दोपहर 12 बजे तक",
      "conwest-jain-girgaon": "कॉनवेस्ट जैन हॉस्पिटल, गिरगांव: हर सोमवार, दोपहर 3 बजे से 4 बजे तक",
      "unity-dongri": "यूनिटी डायग्नोस्टिक्स सेंटर, डोंगरी: हर गुरुवार, शाम 4 बजे से 5 बजे तक",
      "noor-mohammad-ali-road": "नूर हॉस्पिटल, मोहम्मद अली रोड: हर शनिवार, सुबह 10 बजे से 11 बजे तक",
      "aci-kemps-corner": "एसीआई कम्बाला हिल हॉस्पिटल, केम्प्स कॉर्नर: हर शनिवार, शाम 4 बजे से 5 बजे तक",
    },
    bookHeading: "अपॉइंटमेंट कैसे लें",
    book: "कॉल या WhatsApp करें। परामर्श अंग्रेज़ी और हिंदी में होते हैं।",
    emergencyHeading: "आपात स्थिति में",
    emergency: "हीलिंग हैंड्स आपातकालीन सेवा नहीं है। आपात स्थिति में 112 पर कॉल करें। मुफ़्त 24×7 सहायता: टेली मानस 14416.",
    note: "यह पेज हिंदी में एक छोटा सारांश है। पूरी वेबसाइट अंग्रेज़ी में है।",
  },
  {
    code: "ur",
    dir: "rtl",
    name: "اردو",
    title: "ہیلنگ ہینڈز مزگاؤں: نفسیاتی علاج، اردو میں معلومات",
    description: "ہیلنگ ہینڈز، مزگاؤں، ممبئی: ہر عمر کے لیے نفسیاتی علاج، تھیراپی اور خاندان کے لیے مدد۔ کال یا واٹس ایپ: +91 99209 80723",
    heading: "ہیلنگ ہینڈز: مزگاؤں، ممبئی میں ذہنی صحت کی دیکھ بھال",
    lead: "ہر عمر کے لیے نفسیاتی علاج (سائیکائٹری)، تھیراپی اور خاندان کے لیے مدد۔ پیر سے ہفتہ شام کے وقت، اور اتوار کو درخواست پر۔ کسی ریفرل کی ضرورت نہیں۔ شروع کرنے کے لیے صحیح الفاظ کی ضرورت نہیں۔",
    whatsappText: "السلام علیکم، میں ہیلنگ ہینڈز میں اپائنٹمنٹ لینا چاہتا/چاہتی ہوں۔",
    buttons: { whatsapp: "واٹس ایپ پر پیغام بھیجیں", call: "کال کریں", english: "English website" },
    helpHeading: "ہم کن چیزوں میں مدد کرتے ہیں",
    help: [
      "بچوں کی نشوونما، توجہ اور پڑھائی کی مشکلات (ADHD، آٹزم، لرننگ ڈس آرڈر)",
      "بے چینی (اینگزائٹی)، ڈپریشن، OCD اور نیند کے مسائل",
      "شراب، نشے اور گیمنگ کی لت",
      "بزرگوں میں یادداشت کے مسائل",
      "حمل کے دوران اور زچگی کے بعد ذہنی صحت",
      "بات چیت کے ذریعے تھیراپی اور کاؤنسلنگ",
    ],
    confidential: "آپ جو کچھ بتاتے ہیں وہ مینٹل ہیلتھ کیئر ایکٹ 2017 کے تحت راز میں رکھا جاتا ہے۔",
    doctorLabel: "بانی اور سربراہ ماہرِ نفسیات",
    doctorName: "ڈاکٹر عدنان کولمبووالا",
    whereHeading: "کہاں اور کب",
    clinicHours: "پیر سے ہفتہ، شام 5 بجے سے رات 9 بجے تک۔ اتوار درخواست پر۔",
    places: {
      "bhabha-bandra": "کے۔ بی۔ بھابھا ہسپتال، باندرہ: پیر سے ہفتہ، صبح 9 بجے سے دوپہر 12 بجے تک",
      "conwest-jain-girgaon": "کونویسٹ جین ہسپتال، گرگاؤں: ہر پیر، دوپہر 3 بجے سے 4 بجے تک",
      "unity-dongri": "یونٹی ڈائیگنوسٹکس سینٹر، ڈونگری: ہر جمعرات، شام 4 بجے سے 5 بجے تک",
      "noor-mohammad-ali-road": "نور ہسپتال، محمد علی روڈ: ہر ہفتہ، صبح 10 بجے سے 11 بجے تک",
      "aci-kemps-corner": "اے سی آئی کمبالا ہل ہسپتال، کیمپس کارنر: ہر ہفتہ، شام 4 بجے سے 5 بجے تک",
    },
    bookHeading: "اپائنٹمنٹ کیسے لیں",
    // Urdu consultations are not confirmed yet (faqs.ts), so this only invites people to ask.
    book: "کال یا واٹس ایپ کریں۔ مشورہ انگریزی اور ہندی میں ہوتا ہے؛ اگر آپ اردو میں بات کرنا چاہیں تو ضرور پوچھیں۔",
    emergencyHeading: "ایمرجنسی میں",
    emergency: "ہیلنگ ہینڈز ایمرجنسی سروس نہیں ہے۔ ایمرجنسی میں 112 پر کال کریں۔ مفت 24×7 مدد: ٹیلی مانس 14416۔",
    note: "یہ صفحہ اردو میں ایک مختصر خلاصہ ہے۔ مکمل ویب سائٹ انگریزی میں ہے۔",
  },
];

export const langPage = (code: LangPage["code"]) => languagePages.find((l) => l.code === code)!;

/** hreflang links between the English home page and the Hindi and Urdu summaries. */
export const languageAlternates = (canonical: string) => ({
  canonical,
  languages: { "en-IN": "/", "hi-IN": "/hi/", "ur-IN": "/ur/", "x-default": "/" },
});
