// Demo answers until a real AI backend is connected.
// Each rule matches keywords in any language and answers in the selected UI language.
const RULES = [
  {
    keys: ['салам', 'саламатсыз', 'привет', 'здравств', 'hello', ' hi ', 'hey'],
    reply: {
      kg: (name) => `Салам${name ? ', ' + name : ''}! 👋 Мен Nexora AI жардамчысымын.\nКод, текст, котормо же жаңы идеялар — эмне керек болсо сураңыз.`,
      ru: (name) => `Привет${name ? ', ' + name : ''}! 👋 Я ассистент Nexora AI.\nКод, тексты, перевод или новые идеи — спрашивайте что угодно.`,
      en: (name) => `Hi${name ? ', ' + name : ''}! 👋 I’m the Nexora AI assistant.\nCode, writing, translation or fresh ideas — ask me anything.`,
    },
  },
  {
    keys: ['react', 'hook', 'jsx', 'component', 'компонент'],
    reply: {
      kg: () =>
        'React — интерфейс куруу үчүн JavaScript китепканасы. ⚛️\n\nНегизги түшүнүктөр:\n• Компоненттер — интерфейстин кайра колдонулуучу бөлүктөрү\n• useState — компоненттин абалын сактайт\n• useEffect — рендерден кийинки иштер (API, таймер)\n• Props — маалыматты ата-компоненттен балага берүү\n\nМисал:\nconst [count, setCount] = useState(0)',
      ru: () =>
        'React — JavaScript-библиотека для создания интерфейсов. ⚛️\n\nГлавные понятия:\n• Компоненты — переиспользуемые части интерфейса\n• useState — хранит состояние компонента\n• useEffect — действия после рендера (API, таймеры)\n• Props — передача данных от родителя к дочернему компоненту\n\nПример:\nconst [count, setCount] = useState(0)',
      en: () =>
        'React is a JavaScript library for building user interfaces. ⚛️\n\nKey ideas:\n• Components — reusable pieces of UI\n• useState — keeps a component’s state\n• useEffect — work after render (API calls, timers)\n• Props — pass data from parent to child\n\nExample:\nconst [count, setCount] = useState(0)',
    },
  },
  {
    keys: ['javascript', ' js', 'код', 'code', 'bug', 'error', 'ката', 'ошибк', 'sql'],
    reply: {
      kg: () =>
        'Код менен жардам берейин! 💻\n\nКодуңузду жана кандай ката чыгып жатканын жибериңиз. Мен:\n1. Катанын себебин түшүндүрөм\n2. Оңдолгон вариантын көрсөтөм\n3. Мындан ары кантип алдын алууну айтам',
      ru: () =>
        'Помогу с кодом! 💻\n\nПришлите код и текст ошибки. Я:\n1. Объясню причину ошибки\n2. Покажу исправленный вариант\n3. Подскажу, как избежать её в будущем',
      en: () =>
        'Happy to help with code! 💻\n\nSend me your code and the error you see. I will:\n1. Explain what causes the error\n2. Show a fixed version\n3. Tell you how to avoid it next time',
    },
  },
  {
    keys: ['translate', 'котор', 'перевед', 'перевод'],
    reply: {
      kg: () =>
        'Котормо 🌍\n\n“Good morning, how are you?”\n🇰🇬 Кутман таң, кандайсыз?\n🇷🇺 Доброе утро, как дела?\n\nБашка текстти жибериңиз — үч тилде даярдап берем.',
      ru: () =>
        'Перевод 🌍\n\n«Good morning, how are you?»\n🇰🇬 Кутман таң, кандайсыз?\n🇷🇺 Доброе утро, как дела?\n\nПришлите другой текст — переведу на все три языка.',
      en: () =>
        'Translation 🌍\n\n“Good morning, how are you?”\n🇰🇬 Кутман таң, кандайсыз?\n🇷🇺 Доброе утро, как дела?\n\nSend me any other text and I’ll do all three languages.',
    },
  },
  {
    keys: ['idea', 'идея', 'идей', 'startup', 'стартап'],
    reply: {
      kg: () =>
        'Студенттер үчүн 5 стартап идея 💡\n\n1. Окуу китептерин алмашуу платформасы\n2. Жергиликтүү репетиторлорду табуу колдонмосу\n3. Кыргыз тилин үйрөнүү боюнча AI-чатбот\n4. Ашкана калдыктарын азайтуучу тамак-аш алмашуу\n5. Жаштар үчүн фриланс тапшырмалар биржасы',
      ru: () =>
        '5 идей стартапов для студентов 💡\n\n1. Платформа обмена учебниками\n2. Приложение для поиска местных репетиторов\n3. AI-чатбот для изучения кыргызского языка\n4. Обмен едой, чтобы меньше выбрасывать продукты\n5. Биржа фриланс-заданий для молодёжи',
      en: () =>
        '5 startup ideas for students 💡\n\n1. A textbook swap platform\n2. An app to find local tutors\n3. An AI chatbot for learning Kyrgyz\n4. Food sharing to cut kitchen waste\n5. A freelance task board for young people',
    },
  },
  {
    keys: ['post', 'instagram', 'пост', 'article', 'макала', 'стать'],
    reply: {
      kg: () =>
        'Пост үчүн вариант ✍️\n\n🚀 Жаңы сайтыбыз ишке кирди!\nЭми бардык кызматтарыбыз бир жерде — тез, ыңгайлуу жана заманбап.\nШилтеме профилде 👆\n\n#жаңылык #сайт #кыргызстан',
      ru: () =>
        'Вариант поста ✍️\n\n🚀 Наш новый сайт запущен!\nТеперь все услуги в одном месте — быстро, удобно и современно.\nСсылка в профиле 👆\n\n#новости #сайт #кыргызстан',
      en: () =>
        'Here’s a post idea ✍️\n\n🚀 Our new website is live!\nAll our services in one place — fast, simple and modern.\nLink in bio 👆\n\n#news #website #kyrgyzstan',
    },
  },
  {
    keys: ['рахмат', 'спасибо', 'thank'],
    reply: {
      kg: () => 'Эч нерсе эмес! 😊 Дагы суроо болсо, жаза бериңиз.',
      ru: () => 'Пожалуйста! 😊 Если будут ещё вопросы — пишите.',
      en: () => 'You’re welcome! 😊 Ask me anything else any time.',
    },
  },
  {
    keys: ['ким', 'who are you', 'кто ты'],
    reply: {
      kg: () => 'Мен Nexora AI — сиздин жеке AI жардамчыңызмын. Код жазам, текст түзөм, которуп берем жана идея табууга жардам берем. 🤖',
      ru: () => 'Я Nexora AI — ваш личный AI-ассистент. Пишу код, создаю тексты, перевожу и помогаю находить идеи. 🤖',
      en: () => 'I’m Nexora AI — your personal AI assistant. I write code, create text, translate and help you find ideas. 🤖',
    },
  },
]

const FALLBACKS = {
  kg: [
    'Жакшы суроо! 🤔 Азырынча мен демо режимде иштеп жатам, ошондуктан толук жооп бере албайм. Чыныгы AI туташканда бул суроого кеңири жооп берем.',
    'Түшүндүм! Бул тема боюнча кененирээк айтып бериңизчи — эмне максатта керек?\n\n(Демо режим: чыныгы AI жакында кошулат.)',
    'Кызыктуу! ✨ Сурооңузду кадамдарга бөлүп карайлы. Кайсы бөлүгүнөн баштайбыз?\n\n(Бул азырынча демо жооп.)',
  ],
  ru: [
    'Хороший вопрос! 🤔 Сейчас я работаю в демо-режиме, поэтому не могу ответить полностью. Когда подключится настоящий AI, отвечу подробно.',
    'Понял! Расскажите подробнее — для чего это нужно?\n\n(Демо-режим: настоящий AI скоро будет подключён.)',
    'Интересно! ✨ Давайте разобьём вопрос на шаги. С какой части начнём?\n\n(Пока это демо-ответ.)',
  ],
  en: [
    'Great question! 🤔 I’m running in demo mode right now, so I can’t give a full answer yet. Once a real AI is connected I’ll answer this in detail.',
    'Got it! Tell me a bit more — what do you need this for?\n\n(Demo mode: a real AI is coming soon.)',
    'Interesting! ✨ Let’s break your question into steps. Which part should we start with?\n\n(This is a demo reply for now.)',
  ],
}

export function getFakeReply(text, name, lang = 'en') {
  const code = FALLBACKS[lang] ? lang : 'en'
  const t = ` ${text.toLowerCase()} `
  const rule = RULES.find((r) => r.keys.some((k) => t.includes(k)))
  if (rule) return rule.reply[code](name)
  return FALLBACKS[code][text.length % FALLBACKS[code].length]
}
