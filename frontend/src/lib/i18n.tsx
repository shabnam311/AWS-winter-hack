import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Language } from '../types'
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

  // Dish titles (slug -> localized title)
  dishTitles: Record<string, string>
}

const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'Andaaz Se',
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
      'Tap any ingredient to watch the moment the cook said it. Each amount is labelled Cook said, Shown on video or Not said.',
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
    brandName: 'अंदाज़ से',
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
    brandName: 'انداز سے',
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
    brandName: 'அந்தாஸ் சே',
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
    brandName: 'అందాజ్ సే',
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
