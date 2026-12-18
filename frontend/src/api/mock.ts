import { getQueryParam } from '../lib/format'
import { getEditKey, removeEditKey, saveEditKey } from '../lib/storage'
import type { CreateRecipeResponse, Recipe, SpeechResponse, Status } from '../types'

const SAMPLE_RECIPE: Recipe = {
  id: 'sample',
  title: "Dadi's Winter Gajar Ka Halwa",
  status: 'READY',
  video: { kind: 'file', url: '/sample.mp4' },
  is_sample: true,
  ingredients: [
    {
      id: 'ing-1',
      name: 'Red winter carrots (Gajar), grated',
      quantity: '1',
      unit: 'kg',
      source: 'said',
      her_words: 'Ek kilo laal wali gaajar lena, dho kar kaddukas kar lena',
      at: 18,
    },
    {
      id: 'ing-2',
      name: 'Water to rinse heavy kadhai',
      quantity: '2',
      unit: 'tbsp',
      source: 'said',
      her_words: 'Kadhai mein pehle do chammach paani daal do taaki doodh na lage',
      at: 42,
    },
    {
      id: 'ing-3',
      name: 'Full-cream milk',
      quantity: '1',
      unit: 'litre',
      source: 'said',
      her_words: 'Ek litre full-cream doodh daal do ismein',
      at: 54,
    },
    {
      id: 'ing-4',
      name: 'Desi ghee',
      quantity: '2',
      unit: 'tbsp',
      source: 'shown',
      her_words: 'Thoda ghee daal ke ache se bhoon lo',
      at: 78,
      gesture: {
        url: '/frames/ghee-spoon.svg',
        note: 'Cook scooped two brimming brass spoons of melted ghee into the kadhai.',
      },
    },
    {
      id: 'ing-5',
      name: 'Sugar (Cheeni)',
      quantity: '1',
      unit: 'cup',
      source: 'said',
      her_words: 'Ab ek cup cheeni daalenge, gaajar meethi hai toh kam bhi chalega',
      at: 196,
      corrected: {
        value: '3/4 cup',
        by: 'Cook',
      },
    },
    {
      id: 'ing-6',
      name: 'Crumbled khoya (Mawa)',
      quantity: '1',
      unit: 'katori',
      source: 'shown',
      her_words: 'Itna sa khoya haath se masal ke daalna',
      at: 252,
      gesture: {
        url: '/frames/khoya-bowl.svg',
        note: 'Shown in a medium steel katori bowl crumbled straight into the pan.',
      },
    },
    {
      id: 'ing-7',
      name: 'Ghee for roasting nuts',
      quantity: null,
      unit: null,
      source: 'unknown',
      her_words: 'Zara sa ghee alag se tave pe le lena',
      at: 284,
    },
    {
      id: 'ing-8',
      name: 'Cashews (Kaju), halved',
      quantity: '12',
      unit: 'pieces',
      source: 'said',
      her_words: 'Baara kaju beech mein se tod ke daal do',
      at: 295,
    },
    {
      id: 'ing-9',
      name: 'Almonds (Badam), slivered',
      quantity: '10',
      unit: 'pieces',
      source: 'said',
      her_words: 'Das badam patle kaat ke daalne hain',
      at: 304,
    },
    {
      id: 'ing-10',
      name: 'Raisins (Kishmish)',
      quantity: '1',
      unit: 'tbsp',
      source: 'said',
      her_words: 'Ek bada chammach kishmish jab nuts bhun jaayein',
      at: 312,
    },
    {
      id: 'ing-11',
      name: 'Green cardamom (Elaichi), crushed',
      quantity: '1',
      unit: 'pinch',
      source: 'shown',
      her_words: 'Bas khushboo ke liye thodi si elaichi',
      at: 336,
      gesture: {
        url: '/frames/cardamom-pinch.svg',
        note: 'Fingers dropped one small pinch of freshly crushed green cardamom seeds.',
      },
    },
    {
      id: 'ing-12',
      name: 'Saffron strands (Kesar)',
      quantity: null,
      unit: null,
      source: 'unknown',
      her_words: 'Thoda sa kesar upar se chhidak dena',
      at: 350,
    },
    {
      id: 'ing-13',
      name: 'Pistachios (Pista), chopped',
      quantity: '1',
      unit: 'tbsp',
      source: 'said',
      her_words: 'Ek chammach kata hua pista upar se',
      at: 368,
    },
    {
      id: 'ing-14',
      name: 'Rose water (Gulab jal)',
      quantity: null,
      unit: null,
      source: 'unknown',
      her_words: 'Aakhir mein andaaz se zara sa gulab jal',
      at: 378,
    },
    {
      id: 'ing-15',
      name: 'Black cardamom seeds (Badi elaichi)',
      quantity: null,
      unit: null,
      source: 'unknown',
      her_words: 'Ek badi elaichi ke daane koot ke',
      at: 340,
      corrected: {
        value: '1 whole pod',
        by: 'Cook',
      },
    },
  ],
  steps: [
    {
      id: 'step-1',
      text_en:
        'Rinse a heavy-bottomed kadhai with 2 tbsp water, pour in 1 litre full-cream milk, and add 1 kg grated red carrots.',
      text_hi:
        'एक भारी कड़ाही में 2 चम्मच पानी घुमाएँ, फिर 1 लीटर फुल-क्रीम दूध और 1 किलो कद्दूकस की हुई लाल गाजर डालें।',
      start: 14,
      end: 72,
      ingredient_ids: ['ing-1', 'ing-2', 'ing-3'],
      checks: [
        'Milk covers the grated carrots evenly',
        'Medium flame set without boiling over',
      ],
      checks_hi: [
        'दूध कद्दूकस गाजर को बराबर ढक ले',
        'मध्यम आँच रखें ताकि दूध उफने नहीं',
      ],
      needs_review: false,
    },
    {
      id: 'step-2',
      text_en:
        'Cook on medium heat, stirring every 3–4 minutes until the milk reduces almost completely and the carrots soften.',
      text_hi:
        'मध्यम आँच पर हर 3–4 मिनट में चलाते हुए पकाएँ, जब तक दूध लगभग सूख न जाए और गाजर नरम न हो जाए।',
      start: 73,
      end: 148,
      ingredient_ids: ['ing-1', 'ing-3'],
      checks: [
        'No raw milky pool remains at the bottom',
        'Carrots mash easily against the kadhai wall',
      ],
      checks_hi: [
        'तले में कच्चा दूध बाकी न रहे',
        'कड़ाही की दीवार से दबाने पर गाजर आसानी से मसल जाए',
      ],
      timer_seconds: 900,
      needs_review: false,
    },
    {
      id: 'step-3',
      text_en:
        'Add 2 tbsp desi ghee shown on the brass spoon and roast the carrots until the kitchen smells nutty and sweet.',
      text_hi:
        'पीतल के चम्मच से दिखाया गया 2 बड़े चम्मच देसी घी डालें और मीठी सोंधी खुशबू आने तक गाजर भूनें।',
      start: 78,
      end: 190,
      ingredient_ids: ['ing-4'],
      checks: [
        'Carrots turn a deeper glossy gajar red',
        'Ghee begins to glisten along the edges',
      ],
      checks_hi: [
        'गाजर गहरे चमकदार लाल रंग की दिखने लगे',
        'किनारों पर हल्का घी चमकने लगे',
      ],
      timer_seconds: 300,
      needs_review: false,
    },
    {
      id: 'step-4',
      text_en:
        'Stir in sugar (cook later clarified 3/4 cup instead of 1 full cup) and let the released sugar syrup cook down.',
      text_hi:
        'चीनी मिलाएँ (रसोइये ने बाद में 1 की जगह 3/4 कप बताया) और चीनी का पानी सूखने तक पकाएँ।',
      start: 194,
      end: 248,
      ingredient_ids: ['ing-5'],
      checks: [
        'Halwa looks glossy and pulls away from the sides',
        'No watery sugar syrup left at the pan base',
      ],
      checks_hi: [
        'हलवा चमकदार हो जाए और कड़ाही के किनारे छोड़ने लगे',
        'नीचे चीनी की पतली चाशनी बाकी न रहे',
      ],
      timer_seconds: 360,
      needs_review: true,
    },
    {
      id: 'step-5',
      text_en:
        'Crumble in the katori of khoya, add roasted cashews, almonds, raisins, and the pinch of crushed cardamom.',
      text_hi:
        'एक कटोरी खोया हाथ से मसलकर डालें, साथ में भुने काजू, बादाम, किशमिश और कुटी हुई इलायची मिलाएँ।',
      start: 250,
      end: 344,
      ingredient_ids: ['ing-6', 'ing-7', 'ing-8', 'ing-9', 'ing-10', 'ing-11', 'ing-15'],
      checks: [
        'Khoya melts into creamy flecks without burning',
        'Cardamom aroma rises immediately',
      ],
      checks_hi: [
        'खोया बिना जले मलाईदार दाने जैसा घुल जाए',
        'इलायची की ताज़ा खुशबू तुरंत आने लगे',
      ],
      needs_review: false,
    },
    {
      id: 'step-6',
      text_en:
        'Switch off the flame, top with chopped pistachios, and add the saffron and rose water once confirmed with the cook.',
      text_hi:
        'आँच बंद करें, ऊपर से कटे पिस्ते डालें और रसोइये से पूछकर केसर व गुलाब जल मिलाएँ।',
      start: 346,
      end: 392,
      ingredient_ids: ['ing-12', 'ing-13', 'ing-14'],
      checks: [
        'Ghee separates gently at the edges',
        'Serve warm in small bowls',
      ],
      checks_hi: [
        'किनारों से हल्का घी अलग दिखे',
        'छोटी कटोरियों में गरमागरम परोसें',
      ],
      needs_review: false,
    },
  ],
  questions: [
    {
      id: 'q-sugar',
      ingredient_id: 'ing-5',
      text: 'You said 1 cup sugar, or less if carrots are sweet — how much should a first-timer actually add?',
      answered: '3/4 cup',
    },
    {
      id: 'q-badi-elaichi',
      ingredient_id: 'ing-15',
      text: 'How much black cardamom (badi elaichi) did you crush at the end?',
      answered: '1 whole pod',
    },
    {
      id: 'q-ghee-nuts',
      ingredient_id: 'ing-7',
      text: 'How much ghee did you put on the small pan for roasting the cashews and almonds?',
    },
    {
      id: 'q-kesar',
      ingredient_id: 'ing-12',
      text: 'Roughly how many strands of saffron (kesar) did you sprinkle on top?',
    },
    {
      id: 'q-gulab',
      ingredient_id: 'ing-14',
      text: 'How much rose water (gulab jal) goes in at the end — a few drops or half a teaspoon?',
    },
  ],
}

const VALID_FORCED_STATES: ReadonlySet<Status> = new Set([
  'UPLOADING',
  'LISTENING',
  'WRITING',
  'LOOKING',
  'PROCESSING',
  'READY',
  'FAILED',
])

const recipeStore = new Map<string, Recipe>()
const processingTimers = new Map<string, number[]>()

function cloneRecipe(recipe: Recipe): Recipe {
  return structuredClone(recipe)
}

function ensureSampleSeeded(): void {
  if (!recipeStore.has('sample')) {
    recipeStore.set('sample', cloneRecipe(SAMPLE_RECIPE))
  }
  if (!getEditKey('sample')) {
    saveEditKey('sample', 'mock-sample-edit-key')
  }
}

ensureSampleSeeded()

function resolveId(id: string): string {
  return id === 'gajar-halwa' ? 'sample' : id
}

function clearTimers(id: string): void {
  const existing = processingTimers.get(id)
  if (existing) {
    existing.forEach((timerId) => window.clearTimeout(timerId))
    processingTimers.delete(id)
  }
}

export async function mockCreateRecipe(): Promise<CreateRecipeResponse> {
  await delay(250)
  const id = `rec-${Math.random().toString(36).slice(2, 8)}`
  const editKey = `mock-key-${Math.random().toString(36).slice(2, 10)}`

  const draft = cloneRecipe(SAMPLE_RECIPE)
  draft.id = id
  draft.title = 'New Kitchen Video Recipe'
  draft.status = 'UPLOADING'
  draft.error = undefined
  recipeStore.set(id, draft)
  saveEditKey(id, editKey)

  return {
    id,
    upload_url: `mock://upload/${id}`,
    edit_key: editKey,
    frame_upload_urls: Array.from({ length: 12 }, (_, i) => `mock://frames/${id}/${i}`),
  }
}

export async function mockUploadVideo(
  uploadUrl: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<void> {
  const id = uploadUrl.replace('mock://upload/', '')
  const steps = [15, 38, 62, 85, 100]
  for (const pct of steps) {
    await delay(180)
    onProgress?.(pct)
  }
  const existing = recipeStore.get(id)
  if (existing) {
    existing.video = { kind: 'file', url: URL.createObjectURL(file) }
    existing.title = file.name.replace(/\.[^/.]+$/, '') || 'Kitchen Recording'
    recipeStore.set(id, existing)
  }
}

export async function mockUploadFrame(): Promise<void> {
  await delay(20)
}

export async function mockStartProcessing(id: string): Promise<void> {
  const resolved = resolveId(id)
  await delay(200)
  const recipe = recipeStore.get(resolved)
  if (!recipe) {
    throw new Error('Recipe not found')
  }

  clearTimers(resolved)
  recipe.status = 'LISTENING'
  recipe.error = undefined
  recipeStore.set(resolved, recipe)

  const t1 = window.setTimeout(() => {
    const current = recipeStore.get(resolved)
    if (current && current.status === 'LISTENING') {
      current.status = 'WRITING'
    }
  }, 2400)

  const t2 = window.setTimeout(() => {
    const current = recipeStore.get(resolved)
    if (current && current.status === 'WRITING') {
      current.status = 'LOOKING'
    }
  }, 4800)

  const t3 = window.setTimeout(() => {
    const current = recipeStore.get(resolved)
    if (current && current.status === 'LOOKING') {
      current.status = 'READY'
    }
  }, 7200)

  processingTimers.set(resolved, [t1, t2, t3])
}

export async function mockGetRecipe(id: string): Promise<Recipe> {
  await delay(260)
  const resolved = resolveId(id)
  const stored = recipeStore.get(resolved)
  if (!stored) {
    throw new Error('Recipe not found')
  }

  const copy = cloneRecipe(stored)
  copy.id = id

  const forcedState = getQueryParam('state')?.toUpperCase() as Status | undefined
  if (forcedState && VALID_FORCED_STATES.has(forcedState)) {
    copy.status = forcedState
    if (forcedState === 'FAILED') {
      copy.error =
        'Could not hear clear Hindi or English speech in this clip. Try again in a quieter room.'
    } else {
      copy.error = undefined
    }
  }

  return copy
}

export async function mockSubmitAnswer(
  id: string,
  questionId: string,
  value: string,
): Promise<void> {
  await delay(240)
  const resolved = resolveId(id)
  const recipe = recipeStore.get(resolved)
  if (!recipe) {
    throw new Error('Recipe not found')
  }

  const question = recipe.questions.find((q) => q.id === questionId)
  if (!question) {
    throw new Error('Question not found')
  }

  const trimmed = value.trim()
  question.answered = trimmed

  if (question.ingredient_id) {
    const ingredient = recipe.ingredients.find((i) => i.id === question.ingredient_id)
    if (ingredient) {
      ingredient.corrected = {
        value: trimmed,
        by: 'Cook',
      }
    }
  }

  recipeStore.set(resolved, recipe)
}

export async function mockDeleteRecipe(id: string): Promise<void> {
  await delay(220)
  const resolved = resolveId(id)
  clearTimers(resolved)
  recipeStore.delete(resolved)
  removeEditKey(id)
  if (id !== resolved) {
    removeEditKey(resolved)
  }
}

export async function mockGetStepSpeech(): Promise<SpeechResponse> {
  await delay(180)
  return { url: '' }
}

export function resetMockSample(): void {
  clearTimers('sample')
  recipeStore.set('sample', cloneRecipe(SAMPLE_RECIPE))
  saveEditKey('sample', 'mock-sample-edit-key')
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}
