import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { DisplayStatus, Ingredient, Language, Step } from '../types'
import { getStoredLanguage, saveLanguage } from './storage'

export interface LanguageOption {
  code: Language
  nativeLabel: string
  shortLabel: string
  englishName: string
  dir: 'ltr' | 'rtl'
}

export const LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', shortLabel: 'E', englishName: 'English', dir: 'ltr' },
  { code: 'hi', nativeLabel: 'हिन्दी', shortLabel: 'ह', englishName: 'Hindi', dir: 'ltr' },
  { code: 'ur', nativeLabel: 'اردو', shortLabel: 'ا', englishName: 'Urdu', dir: 'rtl' },
  { code: 'ta', nativeLabel: 'தமிழ்', shortLabel: 'த', englishName: 'Tamil', dir: 'ltr' },
  { code: 'te', nativeLabel: 'తెలుగు', shortLabel: 'త', englishName: 'Telugu', dir: 'ltr' },
]

export interface Translations {
  // Brand & Nav
  brandName: string
  brandTagline: string
  skipToContent: string
  sampleMode: string
  makeRecipe: string
  languageLabel: string
  textSizeLabel: string

  // Home Hero
  heroBadge: string
  heroTitle: string
  heroSubtitle: string
  seeExample: string
  makeRecipeFromVideo: string

  // Proof Card
  exampleCardTitle: string
  cookSays: string
  vaguePhraseQuote: string
  vaguePhraseDesc: string
  afterCookAnswers: string
  addedLaterCook: string
  vagueAnswerDesc: string

  // Gallery
  galleryHeading: string
  browseAll: string
  checkedBy: string
  minsUnit: string
  cookTimeLabel: string

  // 3-Step Strip
  step1Title: string
  step1Desc: string
  step2Title: string
  step2Desc: string
  step3Title: string
  step3Desc: string

  // Recipes Page
  kitchenArchive: string
  backHome: string
  allTag: string

  // Not Found
  notFoundCode: string
  notFoundTitle: string
  notFoundDesc: string
  backToHome: string
  trySample: string

  // Cook Mode
  cookRecipeBtn: string
  cookStep: string
  cookOf: string
  cookPrevious: string
  cookNext: string
  cookListen: string
  cookHearCook: string
  cookAmountsInStep: string
  cookWhatToLookFor: string
  cookStartTimer: string
  cookScreenAwake: string
  cookDone: string

  // Recipe View & Trust Bar
  shareBtn: string
  linkCopied: string
  startCookMode: string
  cookLabel: string
  videoLabel: string
  ingredientsLabel: string
  prepLabel: string
  cookingTimeLabel: string
  servingsLabel: string
  creditsLabel: string
  tapTimestampHint: string
  ingredientsSubtitle: string
  stepsLabel: string
  stepsSubtitle: string
  trustEveryAmount: string
  trustNotSaidSummary: string
  trustSeeQuestions: string
  trustWhatMean: string
  trustTapColour: string
  trustShowAll: string
  howMuchMissing: string
  cookDidNotTell: string
  askTheCookBtn: string
  closeBtn: string
  stepOneAmountMissing: string
  lookForThis: string
  statusLabels: Record<DisplayStatus, { label: string; shortLabel: string; explain: string }>

  // Save to Homepage Prompt
  savePromptTitle: string
  savePromptDesc: string
  savePromptYes: string
  savePromptNo: string
  savePromptSaving: string
  savePromptSaved: string
  savePromptViewHome: string

  // Dish titles (slug -> localized title)
  dishTitles: Record<string, string>
}

const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'Cook with Dadi',
    brandTagline: 'Recipes from how people really cook',
    skipToContent: 'Skip to recipe content',
    sampleMode: 'Sample mode',
    makeRecipe: 'Make a recipe',
    languageLabel: 'Site language',
    textSizeLabel: 'Text size',

    heroBadge: 'For recipes that say “andaaz se”',
    heroTitle: 'Turn “thoda sa” into a recipe you can follow.',
    heroSubtitle:
      'Upload a video of someone cooking. We write the recipe using only what they said. Anything vague stays marked Not said, and we ask the cook.',
    seeExample: 'See an example recipe',
    makeRecipeFromVideo: 'Make a recipe from a video',

    exampleCardTitle: 'Example: a vague amount',
    cookSays: 'The cook says',
    vaguePhraseQuote: '“thoda sa ghee”',
    vaguePhraseDesc:
      'Never guessed as 1 tsp. Marked Not said and queued as a question for the cook.',
    afterCookAnswers: 'After the cook answers',
    addedLaterCook: 'Added later · Cook',
    vagueAnswerDesc: '2 spoons. Added later by the cook.',

    galleryHeading: 'Recipes from real kitchens',
    browseAll: 'Browse all recipes',
    checkedBy: 'Checked by',
    minsUnit: 'mins',
    cookTimeLabel: 'Time',

    step1Title: '1. Record',
    step1Desc:
      'Film hands and pan on your phone while the cook talks naturally in their own language.',
    step2Title: '2. Check',
    step2Desc:
      'Tap any ingredient to watch the moment the cook said it. Each amount is labelled Cook said, Estimated from video or Not said.',
    step3Title: '3. Cook',
    step3Desc:
      'One big step per screen, multi-language toggle, persistent timers, and replay of the cook’s own voice.',

    kitchenArchive: 'Kitchen Archive',
    backHome: 'Back home',
    allTag: 'All',

    notFoundCode: 'Page 404',
    notFoundTitle: 'That recipe page isn’t in the notebook',
    notFoundDesc: 'Check the link you opened, or try our sample recipe.',
    backToHome: 'Back to home',
    trySample: 'Try a sample',

    cookRecipeBtn: 'Recipe',
    cookStep: 'Step',
    cookOf: 'of',
    cookPrevious: 'Previous',
    cookNext: 'Next',
    cookListen: 'Listen',
    cookHearCook: 'Hear the cook',
    cookAmountsInStep: 'Amounts in this step',
    cookWhatToLookFor: 'What to look for',
    cookStartTimer: 'Start timer',
    cookScreenAwake: 'Screen staying awake',
    cookDone: 'Done!',

    shareBtn: 'Share',
    linkCopied: 'Link copied',
    startCookMode: 'Start Cook Mode',
    cookLabel: 'Cook',
    videoLabel: 'Video',
    ingredientsLabel: 'Ingredients',
    prepLabel: 'Prep',
    cookingTimeLabel: 'Cooking time',
    servingsLabel: 'Servings',
    creditsLabel: 'Credits',
    tapTimestampHint: 'Tap a ▶ time next to any ingredient or step to jump to that moment.',
    ingredientsSubtitle: 'The cook’s own words are in quotes. Tick items as you gather them.',
    stepsLabel: 'Steps',
    stepsSubtitle: 'Tap any step to watch the clip',
    trustEveryAmount: 'Every amount in this recipe comes from the cook.',
    trustNotSaidSummary: 'amounts are missing. We did not guess.',
    trustSeeQuestions: 'Ask the cook below ↓',
    trustWhatMean: 'What do these labels mean?',
    trustTapColour: 'Tap a colour to show only those ingredients.',
    trustShowAll: 'Show all',
    howMuchMissing: 'How much?',
    cookDidNotTell: 'The cook did not tell us the amount.',
    askTheCookBtn: 'Ask the cook',
    closeBtn: 'Close',
    stepOneAmountMissing: 'One amount is missing',
    lookForThis: 'Look for this',
    statusLabels: {
      said: { label: 'The cook told us this', shortLabel: 'told by cook', explain: 'The cook said this amount out loud.' },
      shown: { label: 'Estimated from video', shortLabel: 'estimated', explain: 'Estimated by looking at the pan, spoon, or portion in the video.' },
      not_said: { label: 'Amount not told', shortLabel: 'missing', explain: 'The cook gave no amount. We did not guess. Ask the cook.' },
      answered: { label: 'The cook added this later', shortLabel: 'added later', explain: 'The cook answered this after the recipe was made.' },
    },

    savePromptTitle: 'Save this recipe to the homepage?',
    savePromptDesc: 'Add a recipe card with a video thumbnail to the homepage so anyone can open and cook it.',
    savePromptYes: 'Yes, save to homepage',
    savePromptNo: 'No, keep private',
    savePromptSaving: 'Saving...',
    savePromptSaved: 'Saved to the homepage!',
    savePromptViewHome: 'View on homepage',

    dishTitles: {
      'butter-chicken': 'Butter Chicken (Murgh Makhani)',
      'hyderabadi-biryani': 'Hyderabadi Chicken Dum Biryani',
      'masala-dosa': 'Crispy Masala Dosa',
      'paneer-tikka': 'Smoky Paneer Tikka',
      'chole-bhature': 'Punjabi Chole Bhature',
      'gulab-jamun': 'Warm Gulab Jamun',
    },
  },
  hi: {
    brandName: 'कुक विद दादी',
    brandTagline: 'असली रसोई के देसी नुस्खे',
    skipToContent: 'सीधे रेसिपी पर जाएँ',
    sampleMode: 'सैंपल मोड',
    makeRecipe: 'रेसिपी बनाएँ',
    languageLabel: 'साइट की भाषा',
    textSizeLabel: 'टेक्स्ट का आकार',

    heroBadge: 'उन रेसिपीज़ के लिए जो कहती हैं “अंदाज़ से”',
    heroTitle: '“थोड़ा सा” को ऐसी रेसिपी में बदलें जिसे कोई भी बना सके।',
    heroSubtitle:
      'खाना बनाते हुए वीडियो अपलोड करें। हम सिर्फ वही लिखते हैं जो रसोइये ने कहा। जो बात साफ़ न हो उसे “नहीं बताया” लिखा जाता है और रसोइये से पूछा जाता है।',
    seeExample: 'एक उदाहरण रेसिपी देखें',
    makeRecipeFromVideo: 'वीडियो से रेसिपी बनाएँ',

    exampleCardTitle: 'उदाहरण: अंदाज़ से मात्रा',
    cookSays: 'रसोइये ने कहा',
    vaguePhraseQuote: '“थोड़ा सा घी”',
    vaguePhraseDesc:
      '1 चम्मच मानकर अंदाज़ा नहीं लगाया। “नहीं बताया” लिखकर रसोइये के लिए सवाल जोड़ा।',
    afterCookAnswers: 'रसोइये के जवाब के बाद',
    addedLaterCook: 'बाद में जोड़ा · रसोइया',
    vagueAnswerDesc: '2 चम्मच। रसोइये ने बाद में बताया।',

    galleryHeading: 'असली रसोई से मशहूर व्यंजन',
    browseAll: 'सभी रेसिपी देखें',
    checkedBy: 'जाँच की',
    minsUnit: 'मिनट',
    cookTimeLabel: 'समय',

    step1Title: '1. रिकॉर्ड करें',
    step1Desc:
      'फ़ोन से हाथ और कढ़ाई का वीडियो बनाएँ, जब रसोइया अपनी भाषा में सहजता से बता रहा हो।',
    step2Title: '2. जाँचें',
    step2Desc:
      'किसी भी सामग्री पर टैप करें और वीडियो का वह पल देखें। हर मात्रा पर “कहा”, “दिखाया” या “नहीं बताया” लिखा होता है।',
    step3Title: '3. पकाएँ',
    step3Desc:
      'एक स्क्रीन पर एक बड़ा चरण, भाषा बदलने की सुविधा, टाइमर और रसोइये की आवाज़ दोबारा सुनें।',

    kitchenArchive: 'रसोई संग्रह',
    backHome: 'होम पर वापस',
    allTag: 'सभी',

    notFoundCode: 'पेज 404',
    notFoundTitle: 'यह रेसिपी नोटबुक में नहीं मिली',
    notFoundDesc: 'लिंक जाँचें या हमारी सैंपल रेसिपी आज़माएँ।',
    backToHome: 'होम पर जाएँ',
    trySample: 'सैंपल देखें',

    cookRecipeBtn: 'रेसिपी',
    cookStep: 'चरण',
    cookOf: 'में से',
    cookPrevious: 'पिछला',
    cookNext: 'अगला',
    cookListen: 'सुनें',
    cookHearCook: 'रसोइये को सुनें',
    cookAmountsInStep: 'इस चरण की सामग्री',
    cookWhatToLookFor: 'क्या देखना है',
    cookStartTimer: 'टाइमर शुरू करें',
    cookScreenAwake: 'स्क्रीन चालू रहेगी',
    cookDone: 'पूरा हुआ!',

    shareBtn: 'शेयर करें',
    linkCopied: 'लिंक कॉपी हो गया',
    startCookMode: 'कुक मोड शुरू करें',
    cookLabel: 'रसोइया',
    videoLabel: 'वीडियो',
    ingredientsLabel: 'सामग्री',
    prepLabel: 'तैयारी',
    cookingTimeLabel: 'पकाने का समय',
    servingsLabel: 'परोसने की मात्रा',
    creditsLabel: 'क्रेडिट',
    tapTimestampHint: 'उस पल को देखने के लिए किसी भी सामग्री या चरण के पास ▶ समय पर टैप करें।',
    ingredientsSubtitle: 'रसोइये के अपने शब्द उद्धरण में हैं। सामान इकट्ठा करते समय टिक करें।',
    stepsLabel: 'चरण',
    stepsSubtitle: 'क्लिप देखने के लिए किसी भी चरण पर टैप करें',
    trustEveryAmount: 'इस रेसिपी की हर मात्रा रसोइये ने खुद बताई है।',
    trustNotSaidSummary: 'मात्राएँ नहीं बताई गई हैं। हमने अंदाज़ा नहीं लगाया।',
    trustSeeQuestions: 'नीचे रसोइये से पूछें ↓',
    trustWhatMean: 'इन लेबल का क्या मतलब है?',
    trustTapColour: 'केवल वही सामग्री देखने के लिए रंग पर टैप करें।',
    trustShowAll: 'सभी दिखाएँ',
    howMuchMissing: 'कितना डालें?',
    cookDidNotTell: 'रसोइये ने मात्रा नहीं बताई।',
    askTheCookBtn: 'रसोइये से पूछें',
    closeBtn: 'बंद करें',
    stepOneAmountMissing: 'एक मात्रा गायब है',
    lookForThis: 'इस पर ध्यान दें',
    statusLabels: {
      said: { label: 'रसोइये ने बताया', shortLabel: 'बताया', explain: 'रसोइये ने यह मात्रा बोलकर बताई।' },
      shown: { label: 'वीडियो से अनुमानित', shortLabel: 'अनुमानित', explain: 'वीडियो में कड़ाही, चम्मच या मात्रा देखकर अनुमान लगाया गया।' },
      not_said: { label: 'मात्रा नहीं बताई', shortLabel: 'गायब', explain: 'मात्रा नहीं बताई गई। हमने अंदाज़ा नहीं लगाया।' },
      answered: { label: 'रसोइये ने बाद में जोड़ा', shortLabel: 'बाद में जोड़ा', explain: 'रेसिपी बनने के बाद रसोइये ने जवाब दिया।' },
    },

    savePromptTitle: 'क्या इस रेसिपी को होमपेज पर सेव करें?',
    savePromptDesc: 'वीडियो थंबनेल के साथ होमपेज पर एक नया रेसिपी बॉक्स जोड़ें ताकि कोई भी इसे देख और बना सके।',
    savePromptYes: 'हाँ, होमपेज पर सेव करें',
    savePromptNo: 'नहीं',
    savePromptSaving: 'सेव हो रहा है...',
    savePromptSaved: 'होमपेज पर सेव हो गई!',
    savePromptViewHome: 'होमपेज पर देखें',

    dishTitles: {
      'butter-chicken': 'बटर चिकन (मुर्ग़ मखनी)',
      'hyderabadi-biryani': 'हैदराबादी चिकन दम बिरयानी',
      'masala-dosa': 'कुरकुरा मसाला डोसा',
      'paneer-tikka': 'तंदूरी पनीर टिक्का',
      'chole-bhature': 'पंजाबी छोले भटूरे',
      'gulab-jamun': 'गरमा-गरम गुलाब जामुन',
    },
  },
  ur: {
    brandName: 'کُک ود دادی',
    brandTagline: 'اصلی باورچی خانے کی ترکیبیں',
    skipToContent: 'سیدھے ترکیب پر جائیں',
    sampleMode: 'سیمپل موڈ',
    makeRecipe: 'ترکیب بنائیں',
    languageLabel: 'سائٹ کی زبان',
    textSizeLabel: 'تحریر کا سائز',

    heroBadge: 'ان ترکیبوں کے لیے جو کہتی ہیں “انداز سے”',
    heroTitle: '“تھوڑا سا” کو ایسی ترکیب میں بدلیں جس پر کوئی بھی عمل کر سکے۔',
    heroSubtitle:
      'کھانا پکانے کی ویڈیو اپ لوڈ کریں۔ ہم صرف وہی لکھتے ہیں جو باورچی نے کہا۔ جو بات واضح نہ ہو اسے “نہیں بتایا” لکھا جاتا ہے اور باورچی سے پوچھا جاتا ہے۔',
    seeExample: 'ایک مثال ترکیب دیکھیں',
    makeRecipeFromVideo: 'ویڈیو سے ترکیب بنائیں',

    exampleCardTitle: 'مثال: اندازے کی مقدار',
    cookSays: 'باورچی نے کہا',
    vaguePhraseQuote: '“تھوڑا سا گھی”',
    vaguePhraseDesc:
      '1 چمچ فرض نہیں کیا گیا۔ “نہیں بتایا” لکھ کر باورچی کے لیے سوال شامل کیا۔',
    afterCookAnswers: 'باورچی کے جواب کے بعد',
    addedLaterCook: 'بعد میں شامل · باورچی',
    vagueAnswerDesc: '2 چمچ۔ باورچی نے بعد میں بتایا۔',

    galleryHeading: 'اصلی باورچی خانوں کی مشہور ترکیبیں',
    browseAll: 'تمام ترکیبیں دیکھیں',
    checkedBy: 'تصدیق شدہ',
    minsUnit: 'منٹ',
    cookTimeLabel: 'وقت',

    step1Title: '1. ریکارڈ کریں',
    step1Desc:
      'فون سے ہاتھ اور برتن کی ویڈیو بنائیں جب باورچی اپنی زبان میں قدرتی انداز میں بتا رہا ہو۔',
    step2Title: '2. جانچیں',
    step2Desc:
      'کسی بھی جز پر ٹیپ کریں اور ویڈیو کا وہ لمحہ دیکھیں۔ ہر مقدار پر “کہا”، “دکھایا” یا “نہیں بتایا” درج ہوتا ہے۔',
    step3Title: '3. پکائیں',
    step3Desc:
      'ایک اسکرین پر ایک بڑا مرحلہ، زبان کی تبدیلی، ٹائمر اور باورچی کی اپنی آواز سنیں۔',

    kitchenArchive: 'باورچی خانہ آرکائیو',
    backHome: 'ہوم پر واپس',
    allTag: 'سب',

    notFoundCode: 'صفحہ 404',
    notFoundTitle: 'یہ ترکیب نوٹ بک میں نہیں ملی',
    notFoundDesc: 'اپنا لنک چیک کریں یا ہماری سیمپل ترکیب آزمائیں۔',
    backToHome: 'ہوم پر جائیں',
    trySample: 'سیمپل دیکھیں',

    cookRecipeBtn: 'ترکیب',
    cookStep: 'مرحلہ',
    cookOf: 'از',
    cookPrevious: 'پچھلا',
    cookNext: 'اگلا',
    cookListen: 'سنیں',
    cookHearCook: 'باورچی کو سنیں',
    cookAmountsInStep: 'اس مرحلے کے اجزاء',
    cookWhatToLookFor: 'کیا دیکھنا ہے',
    cookStartTimer: 'ٹائمر شروع کریں',
    cookScreenAwake: 'اسکرین جاگتی رہے گی',
    cookDone: 'مکمل!',

    shareBtn: 'شیئر کریں',
    linkCopied: 'لنک کاپی ہو گیا',
    startCookMode: 'کک موڈ شروع کریں',
    cookLabel: 'باورچی',
    videoLabel: 'ویڈیو',
    ingredientsLabel: 'اجزاء',
    prepLabel: 'تیاری',
    cookingTimeLabel: 'پکانے کا وقت',
    servingsLabel: 'افراد کے لیے',
    creditsLabel: 'کریڈٹس',
    tapTimestampHint: 'وہ لمحہ دیکھنے کے لیے کسی بھی جز یا مرحلے کے ساتھ ▶ وقت پر ٹیپ کریں۔',
    ingredientsSubtitle: 'باورچی کے اپنے الفاظ واوین میں ہیں۔ سامان جمع کرتے وقت نشان لگائیں۔',
    stepsLabel: 'مراحل',
    stepsSubtitle: 'کلپ دیکھنے کے لیے کسی بھی مرحلے پر ٹیپ کریں',
    trustEveryAmount: 'اس ترکیب کی ہر مقدار باورچی نے خود بتائی ہے۔',
    trustNotSaidSummary: 'مقداریں نہیں بتائی گئیں۔ ہم نے اندازہ نہیں لگایا۔',
    trustSeeQuestions: 'نیچے باورچی سے پوچھیں ↓',
    trustWhatMean: 'ان لیبلز کا کیا مطلب ہے؟',
    trustTapColour: 'صرف وہ اجزاء دیکھنے کے لیے رنگ پر ٹیپ کریں۔',
    trustShowAll: 'سب دکھائیں',
    howMuchMissing: 'کتنا ڈالیں؟',
    cookDidNotTell: 'باورچی نے مقدار نہیں بتائی۔',
    askTheCookBtn: 'باورچی سے پوچھیں',
    closeBtn: 'بند کریں',
    stepOneAmountMissing: 'ایک مقدار غائب ہے',
    lookForThis: 'اس پر دھیان دیں',
    statusLabels: {
      said: { label: 'باورچی نے بتایا', shortLabel: 'بتایا', explain: 'باورچی نے یہ مقدار بول کر بتائی۔' },
      shown: { label: 'ویڈیو سے اندازہ', shortLabel: 'اندازہ', explain: 'ویڈیو میں برتن، چمچ یا مقدار دیکھ کر اندازہ لگایا گیا۔' },
      not_said: { label: 'مقدار نہیں بتائی', shortLabel: 'غائب', explain: 'مقدار نہیں بتائی گئی۔ ہم نے اندازہ نہیں لگایا۔' },
      answered: { label: 'باورچی نے بعد میں شامل کیا', shortLabel: 'بعد میں شامل', explain: 'ترکیب بننے کے بعد باورچی نے جواب دیا۔' },
    },

    savePromptTitle: 'کیا اس ترکیب کو ہوم پیج پر محفوظ کریں؟',
    savePromptDesc: 'ویڈیو تھمب نیل کے ساتھ ہوم پیج پر ایک نیا باکس شامل کریں تاکہ کوئی بھی اسے کھول کر پکا سکے۔',
    savePromptYes: 'ہاں، ہوم پیج پر محفوظ کریں',
    savePromptNo: 'نہیں',
    savePromptSaving: 'محفوظ ہو رہا ہے...',
    savePromptSaved: 'ہوم پیج پر محفوظ ہو گئی!',
    savePromptViewHome: 'ہوم پیج پر دیکھیں',

    dishTitles: {
      'butter-chicken': 'بٹر چکن (مرغ مکھنی)',
      'hyderabadi-biryani': 'حیدرآبادی چکن دم بریانی',
      'masala-dosa': 'کرسپی مسالہ ڈوسا',
      'paneer-tikka': 'اسموکی پنیر ٹکا',
      'chole-bhature': 'پنجابی چھولے بھٹورے',
      'gulab-jamun': 'گرما گرم گلاب جامن',
    },
  },
  ta: {
    brandName: 'குக் வித் தாதி',
    brandTagline: 'உண்மையான சமையலறைகளின் சமையல் குறிப்புகள்',
    skipToContent: 'சமையல் குறிப்புக்குச் செல்லவும்',
    sampleMode: 'மாதிரி முறை',
    makeRecipe: 'சமையல் குறிப்பு உருவாக்கு',
    languageLabel: 'தளத்தின் மொழி',
    textSizeLabel: 'எழுத்து அளவு',

    heroBadge: '“அந்தாஸ் சே” (கணக்குப்படி) எனக் கூறும் சமையல்களுக்கு',
    heroTitle: '“கொஞ்சமா” என்பதைப் பின்பற்றக்கூடிய சமையல் குறிப்பாக மாற்றுங்கள்.',
    heroSubtitle:
      'சமைக்கும் வீடியோவைப் பதிவேற்றவும். சமையல்காரர் சொன்னதை மட்டுமே நாங்கள் எழுதுகிறோம். தெளிவற்றவை “சொல்லவில்லை” எனக் குறிக்கப்பட்டு சமையல்காரரிடம் கேட்கப்படும்.',
    seeExample: 'மாதிரி சமையல் குறிப்பைப் பார்க்கவும்',
    makeRecipeFromVideo: 'வீடியோவிலிருந்து சமையல் குறிப்பு உருவாக்கு',

    exampleCardTitle: 'உதாரணம்: தெளிவற்ற அளவு',
    cookSays: 'சமையல்காரர் சொல்வது',
    vaguePhraseQuote: '“கொஞ்சமா நெய்”',
    vaguePhraseDesc:
      '1 டீஸ்பூன் என ஊகிக்கவில்லை. “சொல்லவில்லை” எனக் குறித்து சமையல்காரருக்குக் கேள்வியாக வைக்கப்பட்டது.',
    afterCookAnswers: 'சமையல்காரர் பதிலளித்த பிறகு',
    addedLaterCook: 'பின்னர் சேர்க்கப்பட்டது · சமையல்காரர்',
    vagueAnswerDesc: '2 கரண்டி. சமையல்காரர் பின்னர் சேர்த்தது.',

    galleryHeading: 'உண்மையான சமையலறைகளின் பிரபல உணவுகள்',
    browseAll: 'அனைத்து சமையல்களையும் பார்க்கவும்',
    checkedBy: 'சரிபார்த்தவர்',
    minsUnit: 'நிமிடங்கள்',
    cookTimeLabel: 'நேரம்',

    step1Title: '1. பதிவு செய்',
    step1Desc:
      'சமையல்காரர் தன் மொழியில் இயல்பாகப் பேசும்போது கைகளையும் பாத்திரத்தையும் உங்கள் போனில் படமெடுக்கவும்.',
    step2Title: '2. சரிபார்',
    step2Desc:
      'எந்தப் பொருளையும் தட்டி வீடியோவில் அந்தத் தருணத்தைப் பார்க்கவும். ஒவ்வொரு அளவும் “சொன்னது”, “காட்டியது” அல்லது “சொல்லவில்லை” எனக் குறிக்கப்பட்டிருக்கும்.',
    step3Title: '3. சமை',
    step3Desc:
      'திரைக்கு ஒரு பெரிய படி, பல மொழி மாற்றம், டைமர்கள் மற்றும் சமையல்காரரின் குரலை மீண்டும் கேளுங்கள்.',

    kitchenArchive: 'சமையலறை தொகுப்பு',
    backHome: 'முகப்புக்குத் திரும்பு',
    allTag: 'அனைத்தும்',

    notFoundCode: 'பக்கம் 404',
    notFoundTitle: 'அந்தச் சமையல் குறிப்பு நோட்டில் இல்லை',
    notFoundDesc: 'நீங்கள் திறந்த இணைப்பைச் சரிபார்க்கவும் அல்லது மாதிரியை முயற்சிக்கவும்.',
    backToHome: 'முகப்புக்குச் செல்',
    trySample: 'மாதிரியைப் பார்',

    cookRecipeBtn: 'சமையல்',
    cookStep: 'படி',
    cookOf: '/',
    cookPrevious: 'முந்தையது',
    cookNext: 'அடுத்தது',
    cookListen: 'கேளுங்கள்',
    cookHearCook: 'சமையல்காரர் குரல்',
    cookAmountsInStep: 'இந்தப் படியின் அளவுகள்',
    cookWhatToLookFor: 'கவனிக்க வேண்டியவை',
    cookStartTimer: 'டைமர் தொடங்கு',
    cookScreenAwake: 'திரை விழித்திருக்கும்',
    cookDone: 'முடிந்தது!',

    shareBtn: 'பகிர்',
    linkCopied: 'இணைப்பு நகலெடுக்கப்பட்டது',
    startCookMode: 'சமையல் பயன்முறை',
    cookLabel: 'சமையல்காரர்',
    videoLabel: 'வீடியோ',
    ingredientsLabel: 'பொருட்கள்',
    prepLabel: 'தயாரிப்பு',
    cookingTimeLabel: 'சமைக்கும் நேரம்',
    servingsLabel: 'பரிமாறும் அளவு',
    creditsLabel: 'நன்றி',
    tapTimestampHint: 'அந்தத் தருணத்தைப் பார்க்க எந்தப் பொருள் அல்லது படியின் ▶ நேரத்தையும் தட்டவும்.',
    ingredientsSubtitle: 'சமையல்காரரின் சொந்த வார்த்தைகள் மேற்கோளில் உள்ளன. சேகரிக்கும்போது டிக் செய்யவும்.',
    stepsLabel: 'படிகள்',
    stepsSubtitle: 'வீடியோவைப் பார்க்க எந்தப் படியையும் தட்டவும்',
    trustEveryAmount: 'இந்தச் சமையலின் ஒவ்வொரு அளவும் சமையல்காரரிடமிருந்து வந்தது.',
    trustNotSaidSummary: 'அளவுகள் சொல்லப்படவில்லை. நாங்கள் ஊகிக்கவில்லை.',
    trustSeeQuestions: 'கீழே சமையல்காரரிடம் கேளுங்கள் ↓',
    trustWhatMean: 'இந்த லேபிள்களின் அர்த்தம் என்ன?',
    trustTapColour: 'அந்தப் பொருட்களை மட்டும் காண நிறத்தைத் தட்டவும்.',
    trustShowAll: 'அனைத்தையும் காட்டு',
    howMuchMissing: 'எவ்வளவு?',
    cookDidNotTell: 'சமையல்காரர் அளவைச் சொல்லவில்லை.',
    askTheCookBtn: 'சமையல்காரரிடம் கேளுங்கள்',
    closeBtn: 'மூடு',
    stepOneAmountMissing: 'ஒரு அளவு இல்லை',
    lookForThis: 'இதைக் கவனியுங்கள்',
    statusLabels: {
      said: { label: 'சமையல்காரர் சொன்னார்', shortLabel: 'சொன்னது', explain: 'சமையல்காரர் இந்த அளவை வாய்மொழியாகச் சொன்னார்.' },
      shown: { label: 'வீடியோவிலிருந்து மதிப்பீடு', shortLabel: 'மதிப்பீடு', explain: 'வீடியோவில் பாத்திரம் அல்லது கரண்டியைப் பார்த்து மதிப்பிடப்பட்டது.' },
      not_said: { label: 'அளவு சொல்லப்படவில்லை', shortLabel: 'இல்லை', explain: 'அளவு சொல்லப்படவில்லை. நாங்கள் ஊகிக்கவில்லை.' },
      answered: { label: 'சமையல்காரர் பின்னர் சேர்த்தார்', shortLabel: 'பின்னர் சேர்த்தது', explain: 'குறிப்பு உருவாக்கப்பட்ட பிறகு சமையல்காரர் பதிலளித்தார்.' },
    },

    savePromptTitle: 'இந்தச் சமையல் குறிப்பை முகப்புப் பக்கத்தில் சேமிக்கவா?',
    savePromptDesc: 'வீடியோ படத்துடன் முகப்புப் பக்கத்தில் புதிய பெட்டியைச் சேர்க்கவும்.',
    savePromptYes: 'ஆம், முகப்பில் சேமி',
    savePromptNo: 'வேண்டாம்',
    savePromptSaving: 'சேமிக்கிறது...',
    savePromptSaved: 'முகப்புப் பக்கத்தில் சேமிக்கப்பட்டது!',
    savePromptViewHome: 'முகப்பில் பார்க்கவும்',

    dishTitles: {
      'butter-chicken': 'பட்டர் சிக்கன் (முர்க் மக்னி)',
      'hyderabadi-biryani': 'ஹைதராபாத் சிக்கன் தம் பிரியாணி',
      'masala-dosa': 'மொறுமொறு மசாலா தோசை',
      'paneer-tikka': 'தந்தூரி பனீர் டிக்கா',
      'chole-bhature': 'பஞ்சாபி சோலே படூரே',
      'gulab-jamun': 'சூடான குலாப் ஜாமுன்',
    },
  },
  te: {
    brandName: 'కుక్ విత్ దాదీ',
    brandTagline: 'నిజమైన వంటగదుల నుండి వంటకాలు',
    skipToContent: 'వంటకం వద్దకు వెళ్ళండి',
    sampleMode: 'నమూనా మోడ్',
    makeRecipe: 'వంటకం తయారు చేయండి',
    languageLabel: 'సైట్ భాష',
    textSizeLabel: 'అక్షరాల పరిమాణం',

    heroBadge: '“అందాజ్ సే” అని చెప్పే వంటకాల కోసం',
    heroTitle: '“కొంచెం వేయండి” అనే దాన్ని సులభంగా అనుసరించే వంటకంగా మార్చండి.',
    heroSubtitle:
      'వంట చేస్తున్న వీడియోను అప్‌లోడ్ చేయండి. వంట చేసేవారు చెప్పినది మాత్రమే మేము రాస్తాము. స్పష్టంగా లేనివి “చెప్పలేదు” అని గుర్తించి వారిని అడుగుతాము.',
    seeExample: 'నమూనా వంటకాన్ని చూడండి',
    makeRecipeFromVideo: 'వీడియో నుండి వంటకం చేయండి',

    exampleCardTitle: 'ఉదాహరణ: అంచనా కొలత',
    cookSays: 'వంట చేసేవారు చెప్పింది',
    vaguePhraseQuote: '“కొంచెం నెయ్యి”',
    vaguePhraseDesc:
      '1 టీస్పూన్ అని ఊహించలేదు. “చెప్పలేదు” అని గుర్తించి వంట చేసేవారి కోసం ప్రశ్నగా ఉంచబడింది.',
    afterCookAnswers: 'వంట చేసేవారు సమాధానం చెప్పిన తర్వాత',
    addedLaterCook: 'తర్వాత చేర్చబడింది · వంటవారు',
    vagueAnswerDesc: '2 స్పూన్లు. వంట చేసేవారు తర్వాత చేర్చారు.',

    galleryHeading: 'నిజమైన వంటగదుల నుండి ప్రసిద్ధ వంటకాలు',
    browseAll: 'అన్ని వంటకాలు చూడండి',
    checkedBy: 'తనిఖీ చేసినవారు',
    minsUnit: 'నిమిషాలు',
    cookTimeLabel: 'సమయం',

    step1Title: '1. రికార్డ్ చేయండి',
    step1Desc:
      'వంట చేసేవారు తమ భాషలో సహజంగా మాట్లాడుతుండగా చేతులు మరియు పాన్‌ను ఫోన్‌లో వీడియో తీయండి.',
    step2Title: '2. తనిఖీ చేయండి',
    step2Desc:
      'ఏదైనా పదార్థంపై నొక్కి వీడియోలో ఆ క్షణాన్ని చూడండి. ప్రతి కొలతపై “చెప్పారు”, “చూపించారు” లేదా “చెప్పలేదు” అని ఉంటుంది.',
    step3Title: '3. వండండి',
    step3Desc:
      'స్క్రీన్‌పై ఒక పెద్ద స్టెప్, 5 భాషల మార్పు, టైమర్లు మరియు వంట చేసేవారి స్వరాన్ని మళ్ళీ వినండి.',

    kitchenArchive: 'వంటగది ఆర్కైవ్',
    backHome: 'హోమ్‌కు తిరిగి వెళ్ళండి',
    allTag: 'అన్నీ',

    notFoundCode: 'పేజీ 404',
    notFoundTitle: 'ఆ వంటకం నోట్‌బుక్‌లో లేదు',
    notFoundDesc: 'మీరు తెరిచిన లింక్‌ను తనిఖీ చేయండి లేదా నమూనా వంటకాన్ని ప్రయత్నించండి.',
    backToHome: 'హోమ్‌కు వెళ్ళండి',
    trySample: 'నమూనా చూడండి',

    cookRecipeBtn: 'వంటకం',
    cookStep: 'స్టెప్',
    cookOf: '/',
    cookPrevious: 'మునుపటి',
    cookNext: 'తదుపరి',
    cookListen: 'వినండి',
    cookHearCook: 'వంటవారిని వినండి',
    cookAmountsInStep: 'ఈ స్టెప్‌లోని కొలతలు',
    cookWhatToLookFor: 'గమనించాల్సినవి',
    cookStartTimer: 'టైమర్ ప్రారంభించండి',
    cookScreenAwake: 'స్క్రీన్ ఆన్‌లో ఉంటుంది',
    cookDone: 'పూర్తయింది!',

    shareBtn: 'షేర్ చేయండి',
    linkCopied: 'లింక్ కాపీ చేయబడింది',
    startCookMode: 'కుక్ మోడ్ ప్రారంభించండి',
    cookLabel: 'వంటవారు',
    videoLabel: 'వీడియో',
    ingredientsLabel: 'పదార్థాలు',
    prepLabel: 'తయారీ',
    cookingTimeLabel: 'వండే సమయం',
    servingsLabel: 'వడ్డించే పరిమాణం',
    creditsLabel: 'క్రెడిట్స్',
    tapTimestampHint: 'ఆ క్షణాన్ని చూడటానికి ఏదైనా పదార్థం లేదా స్టెప్ పక్కన ఉన్న ▶ సమయంపై నొక్కండి.',
    ingredientsSubtitle: 'వంటవారి సొంత మాటలు కోట్స్‌లో ఉన్నాయి. సిద్ధం చేసుకునేటప్పుడు టిక్ చేయండి.',
    stepsLabel: 'దశలు',
    stepsSubtitle: 'క్లిప్ చూడటానికి ఏదైనా దశపై నొక్కండి',
    trustEveryAmount: 'ఈ వంటకంలోని ప్రతి కొలత వంటవారి నుండే వచ్చింది.',
    trustNotSaidSummary: 'కొలతలు చెప్పలేదు. మేము ఊహించలేదు.',
    trustSeeQuestions: 'క్రింద వంటవారిని అడగండి ↓',
    trustWhatMean: 'ఈ లేబుల్స్ అర్థం ఏమిటి?',
    trustTapColour: 'ఆ పదార్థాలను మాత్రమే చూడటానికి రంగుపై నొక్కండి.',
    trustShowAll: 'అన్నీ చూపించు',
    howMuchMissing: 'ఎంత వేయాలి?',
    cookDidNotTell: 'వంటవారు కొలత చెప్పలేదు.',
    askTheCookBtn: 'వంటవారిని అడగండి',
    closeBtn: 'మూసివేయండి',
    stepOneAmountMissing: 'ఒక కొలత లేదు',
    lookForThis: 'దీన్ని గమనించండి',
    statusLabels: {
      said: { label: 'వంటవారు చెప్పారు', shortLabel: 'చెప్పారు', explain: 'వంటవారు ఈ కొలతను మాటల్లో చెప్పారు.' },
      shown: { label: 'వీడియో నుండి అంచనా', shortLabel: 'అంచనా', explain: 'వీడియోలో గిన్నె లేదా గరిటెను చూసి అంచనా వేయబడింది.' },
      not_said: { label: 'కొలత చెప్పలేదు', shortLabel: 'లేదు', explain: 'కొలత చెప్పలేదు. మేము ఊహించలేదు.' },
      answered: { label: 'వంటవారు తర్వాత చేర్చారు', shortLabel: 'తర్వాత చేర్చారు', explain: 'వంటకం తయారయ్యాక వంటవారు సమాధానం చెప్పారు.' },
    },

    savePromptTitle: 'ఈ వంటకాన్ని హోమ్‌పేజీలో సేవ్ చేయాలా?',
    savePromptDesc: 'వీడియో థంబ్‌నెయిల్‌తో హోమ్‌పేజీలో కొత్త బాక్స్‌ను జోడించండి.',
    savePromptYes: 'అవును, హోమ్‌పేజీలో సేవ్ చేయండి',
    savePromptNo: 'వద్దు',
    savePromptSaving: 'సేవ్ అవుతోంది...',
    savePromptSaved: 'హోమ్‌పేజీలో సేవ్ చేయబడింది!',
    savePromptViewHome: 'హోమ్‌పేజీలో చూడండి',

    dishTitles: {
      'butter-chicken': 'బటర్ చికెన్ (ముర్గ్ మఖనీ)',
      'hyderabadi-biryani': 'హైదరాబాదీ చికెన్ దమ్ బిర్యానీ',
      'masala-dosa': 'క్రిస్పీ మసాలా దోస',
      'paneer-tikka': 'స్మోకీ పనీర్ టిక్కా',
      'chole-bhature': 'పంజాబీ చోలే భటూరే',
      'gulab-jamun': 'వేడి వేడి గులాబ్ జామూన్',
    },
  },
}

interface I18nContextValue {
  lang: Language
  setLang: (next: Language) => void
  t: Translations
  dir: 'ltr' | 'rtl'
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => getStoredLanguage())

  const dir: 'ltr' | 'rtl' = lang === 'ur' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    document.documentElement.dataset.lang = lang
  }, [lang, dir])

  const setLang = (next: Language) => {
    setLangState(next)
    saveLanguage(next)
  }

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang,
      t: TRANSLATIONS[lang],
      dir,
    }),
    [lang, dir],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return ctx
}

export function getStepText(step: Step, lang: Language): string {
  switch (lang) {
    case 'hi':
      return step.text_hi || step.text_en
    case 'ur':
      return step.text_ur || step.text_en
    case 'ta':
      return step.text_ta || step.text_en
    case 'te':
      return step.text_te || step.text_en
    default:
      return step.text_en
  }
}

export function getStepChecks(step: Step, lang: Language): string[] {
  const localized =
    lang === 'hi'
      ? step.checks_hi
      : lang === 'ur'
        ? step.checks_ur
        : lang === 'ta'
          ? step.checks_ta
          : lang === 'te'
            ? step.checks_te
            : step.checks
  return localized && localized.length > 0 ? localized : step.checks
}

export function getIngredientName(ing: Ingredient, lang: Language): string {
  switch (lang) {
    case 'hi':
      return ing.name_hi || ing.name
    case 'ur':
      return ing.name_ur || ing.name
    case 'ta':
      return ing.name_ta || ing.name
    case 'te':
      return ing.name_te || ing.name
    default:
      return ing.name
  }
}
