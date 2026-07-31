/**
 * Seed vocabulary — a handful of starter words so the app is never empty.
 * Replace or clear these via the UI at any time.
 */
export const SEED_WORDS = [
  {
    id: 'seed-1',
    hanzi: '你好',
    pinyin: 'nǐ hǎo',
    english: 'Hello',
    tags: ['HSK1', 'Greetings'],
    examples: [
      {
        chinese: '你好，我叫李明。',
        pinyin: 'Nǐ hǎo, wǒ jiào Lǐ Míng.',
        english: 'Hello, my name is Li Ming.',
      },
    ],
    bucket: 1,
    nextReview: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-2',
    hanzi: '谢谢',
    pinyin: 'xiè xiè',
    english: 'Thank you',
    tags: ['HSK1', 'Greetings'],
    examples: [
      {
        chinese: '谢谢你的帮助。',
        pinyin: 'Xiè xiè nǐ de bāngzhù.',
        english: 'Thank you for your help.',
      },
    ],
    bucket: 1,
    nextReview: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-3',
    hanzi: '吃饭',
    pinyin: 'chī fàn',
    english: 'To eat / eat a meal',
    tags: ['HSK1', 'Food'],
    examples: [
      {
        chinese: '我们去吃饭吧。',
        pinyin: 'Wǒmen qù chī fàn ba.',
        english: "Let's go eat.",
      },
    ],
    bucket: 1,
    nextReview: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-4',
    hanzi: '朋友',
    pinyin: 'péng yǒu',
    english: 'Friend',
    tags: ['HSK1'],
    examples: [
      {
        chinese: '他是我最好的朋友。',
        pinyin: 'Tā shì wǒ zuì hǎo de péngyǒu.',
        english: 'He is my best friend.',
      },
    ],
    bucket: 1,
    nextReview: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-5',
    hanzi: '水',
    pinyin: 'shuǐ',
    english: 'Water',
    tags: ['HSK1', 'Food'],
    examples: [
      {
        chinese: '请给我一杯水。',
        pinyin: 'Qǐng gěi wǒ yī bēi shuǐ.',
        english: 'Please give me a glass of water.',
      },
    ],
    bucket: 1,
    nextReview: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
]
