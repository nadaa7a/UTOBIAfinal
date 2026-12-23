/* ============================================================
   data.js — كل محتوى اللعبة في مكان واحد
   ------------------------------------------------------------
   المدرس أو الطالب يقدر يزود حروف وأرقام وجمل وعناصر مدينة من هنا
   من غير ما يلمس كود المحرك (app.js / lesson.js / maze.js).

   طريقة الإضافة:
   1) حرف جديد  : ضيف عنصر في مصفوفة letters بنفس الشكل.
   2) رقم جديد   : ضيف عنصر في مصفوفة numbers بنفس الشكل.
   3) جملة جديدة : ضيف عنصر في sentences، ولازم يكون فيه wordId
                   بيشاور على كلمة موجودة في words، و numberId بيشاور
                   على رقم موجود في numbers.
   4) عنصر مدينة : ضيف عنصر في city.items واختار slot:
                   'wall' | 'inside' | 'outside'.
   5) الصوت      : أي سطر جديد بيتولد له مفتاح صوت تلقائي
                   (letter.<id>.name مثلا) — راجع audio/audio-manifest.js
   ============================================================ */

window.UTOPIA_DATA = {

  /* ------------------- إعدادات المحرك ------------------- */
  config: {
    letterRepeat: 4,          // كام مرة نكرر الحرف في خطوة التكرار
    numberRepeat: 3,
    wordRepeat: 2,
    writingInkRatio: 0.028,   // نسبة الحبر المطلوبة لاعتبار الكتابة كافية
    maze: { cols: 15, rows: 15 },
    unlocks: {
      numbersAfterLetters: 1, // الأرقام تفتح بعد أول حرف
      sentencesAfterNumbers: 3 // الجمل تفتح بعد ٣ أرقام
    },
    reward: {
      letterMoney: 20,        // فلوس آخر درس حرف
      letterStep: 5,          // الزيادة بعد كل مراجعة
      letterEvery: 4,         // كل كام حرف نزود
      numberStars: 1,         // نجمة لكل رقم
      numberBonusEvery: 4,    // نجمة زيادة كل ٤ أرقام
      sentenceMoney: 40,      // فلوس آخر جملة
      wordMoney: 10           // فلوس خطوة الكلمة
    }
  },

  /* ------------------- الحروف ------------------- */
  /* char: شكل الحرف | name: اسمه | sound: صوته | word: كلمة فيها الحرف */
  letters: [
    { id:'alef',    char:'أ', name:'ألف',   sound:'أ',  word:{ text:'أرنب',  emoji:'🐰', img:'assets/words/w-arnab.jpg' } },
    { id:'beh',     char:'ب', name:'باء',    sound:'ب',  word:{ text:'بيت',   emoji:'🏠', img:'assets/words/w-house.jpg' } },
    { id:'teh',     char:'ت', name:'تاء',    sound:'ت',  word:{ text:'تفاحة', emoji:'🍎', img:'assets/words/w-apple.jpg' } },
    { id:'theh',    char:'ث', name:'ثاء',    sound:'ث',  word:{ text:'ثعلب',  emoji:'🦊', img:'assets/words/w-thalab.jpg' } },
    { id:'jeem',    char:'ج', name:'جيم',    sound:'ج',  word:{ text:'جمل',    emoji:'🐪', img:'assets/words/w-gamal.jpg' } },
    { id:'hah',     char:'ح', name:'حاء',    sound:'ح',  word:{ text:'حصان',   emoji:'🐴', img:'assets/words/w-hosan.jpg' } },
    { id:'khah',    char:'خ', name:'خاء',    sound:'خ',  word:{ text:'خروف',   emoji:'🐑', img:'assets/words/w-kharoof.jpg' } },
    { id:'dal',     char:'د', name:'دال',    sound:'د',  word:{ text:'دب',     emoji:'🐻', img:'assets/words/w-debb.jpg' } },
    { id:'thal',    char:'ذ', name:'ذال',    sound:'ذ',  word:{ text:'ذئب',    emoji:'🐺', img:'assets/words/w-theeb.jpg' } },
    { id:'reh',     char:'ر', name:'راء',    sound:'ر',  word:{ text:'ريشة',   emoji:'🪶', img:'assets/words/w-reesha.jpg' } },
    { id:'zain',    char:'ز', name:'زاي',    sound:'ز',  word:{ text:'زرافة', emoji:'🦒', img:'assets/words/w-zarafa.jpg' } },
    { id:'seen',    char:'س', name:'سين',    sound:'س',  word:{ text:'سمكة',  emoji:'🐟', img:'assets/words/w-samaka.jpg' } },
    { id:'sheen',   char:'ش', name:'شين',    sound:'ش',  word:{ text:'شمس',   emoji:'☀️', img:'assets/words/w-sun.jpg' } },
    { id:'sad',     char:'ص', name:'صاد',    sound:'ص',  word:{ text:'صقر',    emoji:'🦅', img:'assets/words/w-saqr.jpg' } },
    { id:'dad',     char:'ض', name:'ضاد',    sound:'ض',  word:{ text:'ضفدع',  emoji:'🐸', img:'assets/words/w-dofdaa.jpg' } },
    { id:'tah',     char:'ط', name:'طاء',    sound:'ط',  word:{ text:'طيارة', emoji:'✈️', img:'assets/words/w-tayara.jpg' } },
    { id:'zah',     char:'ظ', name:'ظاء',    sound:'ظ',  word:{ text:'ظرف',    emoji:'✉️', img:'assets/words/w-zarf.jpg' } },
    { id:'ain',     char:'ع', name:'عين',    sound:'ع',  word:{ text:'عنب',    emoji:'🍇', img:'assets/words/w-enab.jpg' } },
    { id:'ghain',   char:'غ', name:'غين',    sound:'غ',  word:{ text:'غزال',   emoji:'🦌', img:'assets/words/w-ghazal.jpg' } },
    { id:'feh',     char:'ف', name:'فاء',    sound:'ف',  word:{ text:'فيل',     emoji:'🐘', img:'assets/words/w-feel.jpg' } },
    { id:'qaf',     char:'ق', name:'قاف',    sound:'ق',  word:{ text:'قلم',   emoji:'✏️', img:'assets/words/w-pen.jpg' } },
    { id:'kaf',     char:'ك', name:'كاف',    sound:'ك',  word:{ text:'كتاب',  emoji:'📕', img:'assets/words/w-book.jpg' } },
    { id:'lam',     char:'ل', name:'لام',    sound:'ل',  word:{ text:'ليمون', emoji:'🍋', img:'assets/words/w-laymoon.jpg' } },
    { id:'meem',    char:'م', name:'ميم',    sound:'م',  word:{ text:'ماء',    emoji:'💧', img:'assets/words/w-water.jpg' } },
    { id:'noon',    char:'ن', name:'نون',    sound:'ن',  word:{ text:'نحلة',  emoji:'🐝', img:'assets/words/w-nahla.jpg' } },
    { id:'heh',     char:'ه', name:'هاء',    sound:'ه',  word:{ text:'هدهد',  emoji:'🐦', img:'assets/words/w-hodhod.jpg' } },
    { id:'waw',     char:'و', name:'واو',    sound:'و',  word:{ text:'وردة',  emoji:'🌹', img:'assets/words/w-warda.jpg' } },
    { id:'yeh',     char:'ي', name:'ياء',    sound:'ي',  word:{ text:'يد',      emoji:'✋', img:'assets/words/w-yad.jpg' } },
  ],

  /* ------------------- الأرقام (صفر → عشرين) ------------------- */
  /* char: الرقم بالعربي | word: نطقه بالمصري */
  numbers: [
    { id:'n0',  value:0,  char:'٠',  word:'صفر' },
    { id:'n1',  value:1,  char:'١',  word:'واحد' },
    { id:'n2',  value:2,  char:'٢',  word:'اتنين' },
    { id:'n3',  value:3,  char:'٣',  word:'تلاتة' },
    { id:'n4',  value:4,  char:'٤',  word:'أربعة' },
    { id:'n5',  value:5,  char:'٥',  word:'خمسة' },
    { id:'n6',  value:6,  char:'٦',  word:'ستة' },
    { id:'n7',  value:7,  char:'٧',  word:'سبعة' },
    { id:'n8',  value:8,  char:'٨',  word:'تمانية' },
    { id:'n9',  value:9,  char:'٩',  word:'تسعة' },
    { id:'n10', value:10, char:'١٠', word:'عشرة' },
    { id:'n11', value:11, char:'١١', word:'حداشر' },
    { id:'n12', value:12, char:'١٢', word:'اتناشر' },
    { id:'n13', value:13, char:'١٣', word:'تلاتاشر' },
    { id:'n14', value:14, char:'١٤', word:'أربعتاشر' },
    { id:'n15', value:15, char:'١٥', word:'خمستاشر' },
    { id:'n16', value:16, char:'١٦', word:'ستاشر' },
    { id:'n17', value:17, char:'١٧', word:'سبعتاشر' },
    { id:'n18', value:18, char:'١٨', word:'تمانتاشر' },
    { id:'n19', value:19, char:'١٩', word:'تسعتاشر' },
    { id:'n20', value:20, char:'٢٠', word:'عشرين' }
  ],

  /* ------------------- الكلمات ------------------- */
  words: [
    { id:'w-apple',  text:'تفاحة', icon:'apple', emoji:'🍎', img:'assets/words/w-apple.jpg' },
    { id:'w-bird',   text:'عصفور', icon:'bird',  emoji:'🐦', img:'assets/words/w-bird.jpg' },
    { id:'w-star',   text:'نجمة',  icon:'star',  emoji:'⭐', img:'assets/words/w-star.jpg' },
    { id:'w-book',   text:'كتاب',   icon:'book',  emoji:'📕', img:'assets/words/w-book.jpg' },
    { id:'w-milk',   text:'لبن',    emoji:'🥛', img:'assets/words/w-milk.jpg' },
    { id:'w-bike',   text:'عجلة',  emoji:'🚲', img:'assets/words/w-bike.jpg' },
    { id:'w-toys',   text:'ألعاب', emoji:'🧸', img:'assets/words/w-toys.jpg' },
    { id:'w-roses',  text:'وردات', emoji:'🌹', img:'assets/words/w-roses.jpg' },
    { id:'w-windows',text:'شبابيك', emoji:'🪟', img:'assets/words/w-windows.jpg' },
    { id:'w-butterflies', text:'فراشات', emoji:'🦋', img:'assets/words/w-butterflies.jpg' }
  ],

  /* ------------------- الجمل ------------------- */
  /* كل جملة: كلمة → جملة → أسئلة → ساكن جديد + فلوس */
  sentences: [
    {
      id:'s-apples',
      text:'أكلت ثلاث تفاحات',
      emoji:'🍎🍎🍎',
      wordId:'w-apple',
      numberId:'n3',
      numberWord:'ثلاث',
      letterQuestion:{ letter:'ا', question:'كام مرة فيه حرف الألف في الجملة؟' },
      resident:{ name:'سلمى', emoji:'👧' , avatar:'assets/avatars/salma.jpg', avatarBase:'salma' }
    },
    {
      id:'s-birds',
      text:'عندي اتنين عصافير',
      emoji:'🐦🐦',
      wordId:'w-bird',
      numberId:'n2',
      numberWord:'اتنين',
      letterQuestion:{ letter:'ع', question:'كام مرة فيه حرف العين في الجملة؟' },
      resident:{ name:'كريم', emoji:'👦' , avatar:'assets/avatars/karim.jpg', avatarBase:'karim' }
    },
    {
      id:'s-stars',
      text:'شفت خمسة نجوم',
      emoji:'⭐⭐⭐⭐⭐',
      wordId:'w-star',
      numberId:'n5',
      numberWord:'خمسة',
      letterQuestion:{ letter:'ش', question:'كام مرة فيه حرف الشين في الجملة؟' },
      resident:{ name:'نور', emoji:'🧒' , avatar:'assets/avatars/nour.jpg', avatarBase:'nour' }
    },
    {
      id:'s-books',
      text:'عندي أربعة كتب',
      emoji:'📕📕📕📕',
      wordId:'w-book',
      numberId:'n4',
      numberWord:'أربعة',
      letterQuestion:{ letter:'ب', question:'كام مرة فيه حرف الباء في الجملة؟' },
      resident:{ name:'يوسف', emoji:'🧑' , avatar:'assets/avatars/youssef.jpg', avatarBase:'youssef' }
    },
    {
      id:'s-milk',
      text:'شربت كوبين لبن',
      emoji:'🥛🥛',
      wordId:'w-milk',
      numberId:'n2',
      numberWord:'اتنين',
      letterQuestion:{ letter:'ب', question:'كام مرة فيه حرف الباء في الجملة؟' },
      resident:{ name:'مريم', emoji:'👧', avatar:'assets/avatars/maryam.jpg', avatarBase:'maryam' }
    },
    {
      id:'s-bike',
      text:'ركبت عجلة واحدة',
      emoji:'🚲',
      wordId:'w-bike',
      numberId:'n1',
      numberWord:'واحدة',
      letterQuestion:{ letter:'ع', question:'كام مرة فيه حرف العين في الجملة؟' },
      resident:{ name:'عمر', emoji:'👦', avatar:'assets/avatars/omar.jpg', avatarBase:'omar' }
    },
    {
      id:'s-toys',
      text:'عندي سبع ألعاب',
      emoji:'🧸🧸',
      wordId:'w-toys',
      numberId:'n7',
      numberWord:'سبعة',
      letterQuestion:{ letter:'ع', question:'كام مرة فيه حرف العين في الجملة؟' },
      resident:{ name:'ليلى', emoji:'🧒', avatar:'assets/avatars/layla.jpg', avatarBase:'layla' }
    },
    {
      id:'s-roses',
      text:'زرعت تمانية وردات',
      emoji:'🌹🌹',
      wordId:'w-roses',
      numberId:'n8',
      numberWord:'تمانية',
      letterQuestion:{ letter:'ت', question:'كام مرة فيه حرف التاء في الجملة؟' },
      resident:{ name:'حسن', emoji:'🧑', avatar:'assets/avatars/hassan.jpg', avatarBase:'hassan' }
    },
    {
      id:'s-windows',
      text:'فتحت تلات شبابيك',
      emoji:'🪟🪟',
      wordId:'w-windows',
      numberId:'n3',
      numberWord:'تلاتة',
      letterQuestion:{ letter:'ت', question:'كام مرة فيه حرف التاء في الجملة؟' },
      resident:{ name:'جميلة', emoji:'👧', avatar:'assets/avatars/gameela.jpg', avatarBase:'gameela' }
    },
    {
      id:'s-butterflies',
      text:'شفت تسع فراشات',
      emoji:'🦋🦋',
      wordId:'w-butterflies',
      numberId:'n9',
      numberWord:'تسعة',
      letterQuestion:{ letter:'ش', question:'كام مرة فيه حرف الشين في الجملة؟' },
      resident:{ name:'طارق', emoji:'👦', avatar:'assets/avatars/tariq.jpg', avatarBase:'tariq' }
    }
  ],

  /* بدائل خاطئة لسؤال الرقم في الجملة */
  numberPool: ['اتنين','تلاتة','أربعة','خمسة','ستة','سبعة','تمانية','تسعة','عشرة','واحدة'],

  /* ------------------- المدينة ------------------- */
  city: {
    /* عناصر البناء: currency = money جوه السور | stars بره السور */
    items: [
      { id:'wall',    name:'السور الأول', price:20,  currency:'money', icon:'wall',  img:'assets/items/wall.png', slot:'wall',
        desc:'أول حاجة تبنيها. من غيره مفيش مدينة.' },
      { id:'house',   name:'بيت',        price:60,  currency:'money', icon:'house',   img:'assets/items/house.png',   slot:'inside' },
      { id:'garden',  name:'جنينة',      price:45,  currency:'money', icon:'garden',  img:'assets/items/garden.png',  slot:'inside' },
      { id:'well',    name:'بير مية',    price:55,  currency:'money', icon:'well',    img:'assets/items/well.png',    slot:'inside' },
      { id:'car',     name:'عربية',      price:80,  currency:'money', icon:'car',     img:'assets/items/car.png',     slot:'inside' },
      { id:'fountain',name:'نافورة',     price:70,  currency:'money', icon:'fountain',img:'assets/items/fountain.png',slot:'inside' },
      { id:'play',    name:'ملعب',       price:100, currency:'money', icon:'play',    img:'assets/items/play.png',    slot:'inside' },
      { id:'greenhouse', name:'صوبة',    price:110, currency:'money', icon:'garden',  img:'assets/items/greenhouse.png', slot:'inside' },
      { id:'market',  name:'سوق',        price:120, currency:'money', icon:'market',  img:'assets/items/market.png',  slot:'inside' },
      { id:'lamptower', name:'برج نور',  price:130, currency:'money', icon:'tower',   img:'assets/items/lamptower.png', slot:'inside' },
      { id:'school',  name:'مدرسة',      price:150, currency:'money', icon:'school',  img:'assets/items/school.png',  slot:'inside' },
      { id:'lake',    name:'بحيرة بمراكب', price:160, currency:'money', icon:'fountain', img:'assets/items/lake.png', slot:'inside' },
      { id:'funfair', name:'ملاهي',      price:180, currency:'money', icon:'play',    img:'assets/items/funfair.png', slot:'inside' },
      { id:'station', name:'محطة قطار',   price:200, currency:'money', icon:'school',  img:'assets/items/station.png', slot:'inside' },

      { id:'tower', name:'برج مراقبة', price:2, currency:'stars', icon:'tower', img:'assets/items/tower.png', slot:'outside' },
      { id:'tank',  name:'دبابة',      price:4, currency:'stars', icon:'tank',  img:'assets/items/tank.png',  slot:'outside' },
      { id:'plane', name:'طيارة حربية', price:6, currency:'stars', icon:'plane', img:'assets/items/plane.png', slot:'outside' }
    ],

    /* أماكن البناء: angle بالدرجات (0 = يمين، 90 = تحت) و radius نسبة من نص الصورة */
    plots: [
      { id:'plot-wall',    slot:'wall',    angle:90,  radius:0.455, label:'السور' },
      /* الحلقة الخارجية: في نص المساحات الخضرا بين الطرق الشعاعية */
      { id:'plot-a',       slot:'inside',  angle:22.5,  radius:0.335 },
      { id:'plot-b',       slot:'inside',  angle:67.5,  radius:0.335 },
      { id:'plot-c',       slot:'inside',  angle:112.5, radius:0.335 },
      { id:'plot-d',       slot:'inside',  angle:157.5, radius:0.335 },
      { id:'plot-e',       slot:'inside',  angle:202.5, radius:0.335 },
      { id:'plot-f',       slot:'inside',  angle:247.5, radius:0.335 },
      { id:'plot-g',       slot:'inside',  angle:292.5, radius:0.335 },
      { id:'plot-h',       slot:'inside',  angle:337.5, radius:0.335 },
      /* الحلقة الداخلية: أقرب للميدان */
      { id:'plot-i',       slot:'inside',  angle:22.5,  radius:0.165 },
      { id:'plot-j',       slot:'inside',  angle:112.5, radius:0.165 },
      { id:'plot-k',       slot:'inside',  angle:202.5, radius:0.165 },
      { id:'plot-l',       slot:'inside',  angle:292.5, radius:0.165 },
      { id:'plot-def-1',   slot:'outside', angle:45,  radius:0.615 },
      { id:'plot-def-2',   slot:'outside', angle:135, radius:0.615 },
      { id:'plot-def-3',   slot:'outside', angle:225, radius:0.615 },
      { id:'plot-def-4',   slot:'outside', angle:315, radius:0.615 }
    ],

    /* الوحوش اللي بره السور (زخرفة متحركة) */
    monsters: [
      { angle:30,  radius:0.50, size:1.15 },
      { angle:120, radius:0.50, size:0.9  },
      { angle:210, radius:0.50, size:1.05 },
      { angle:300, radius:0.50, size:0.85 }
    ],

    /* أماكن السكان الجداد جوه السور */
    residentSpots: [
      { angle:60, radius:0.22 }, { angle:150, radius:0.23 },
      { angle:240, radius:0.22 }, { angle:300, radius:0.24 },
      { angle:0, radius:0.2 },    { angle:180, radius:0.2 }
    ]
  },

  /* ------------------- سطور الصوت العامة ------------------- */
  /* أي سطر هنا بيتقرأ ب TTS لو ملفه الصوتي مش موجود */
  ui: {
    'ui.praise':        'أحسنت يا بطل!',
    'ui.praise2':       'برافو عليك!',
    'ui.praise3':       'أحسنت!',
    'ui.tryagain':      'حاول تاني، إنت تقدر.',
    'ui.wrong':         'مش دي، جرب تاني.',
    'ui.listen':        'اسمع كويس.',
    'ui.repeat':        'قول معايا.',
    'ui.pronounce':     'قول الحرف بصوت عالي، وبعدين دوس.',
    'ui.write':         'اكتب الحرف بإيدك.',
    'ui.pick':          'دوس على الحرف الصح.',
    'ui.maze':          'وصل لباب الحرف الصح.',
    'ui.mazeHint':      'ده الطريق الصح، خطوة واحدة.',
    'ui.wrongExit':     'ده مش الباب الصح، ارجع وجرب تاني.',
    'ui.build':         'خدت مكافأة! روح ابني المدينة.',
    'ui.cityEmpty':     'المدينة فاضية، ابدأ بالسور.',
    'ui.locked':        'ده لسه مقفول.',
    'ui.letterDone':    'خلصت الحرف!',
    'ui.numberDone':    'خلصت الرقم! خدت نجمة للدفاع.',
    'ui.sentenceDone':  'جملة جديدة! في ساكن جديد في المدينة.',
    'ui.wordDone':      'الكلمة خلصت.',
    'ui.resident':      'وصل ساكن جديد للمدينة.',
    'ui.firstWall':     'السور اتبنى! المدينة بقت محمية.',
    'ui.noMoney':       'الفلوس مش كفاية لسه.',
    'ui.askCount':      'كام مرة الحرف ده في الجملة؟',
    'ui.askNumber':     'إيه الرقم اللي في الجملة؟',
    'ui.instructorOn':  'وضع المعلم اتفعل.',
    'ui.instructorOff': 'وضع المعلم اتقفل.'
  }
};
