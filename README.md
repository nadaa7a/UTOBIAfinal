# يوتوبيا — لعبة تعلّم عربي للأطفال

لعبة في المتصفح لطفل عنده خمس سنين، بالمصري، كلها من اليمين للشمال.
الطفل بيتعلّم حرف ورقم وجملة، وكل درس بيديله فلوس أو نجوم يبني بيها مدينة
مسوّرة اسمها **يوتوبيا** ويحميها من الوحوش اللي برّه السور.

المشروع ده هو نفسه اللي بيتسلّم للكورس: الكود كامل، والخوارزميات
(BFS و A* و DFS) شغّالة جوه اللعبة مش على الورق بس.

---

## ١) إزاي تشغّل اللعبة

مفيش تنزيل ولا build ولا npm. **دوس دبل كليك على `index.html`** وخلاص.

يفضَّل تفتحها بـ Chrome أو Edge أو Safari (حديث).

لو حصلت مشكلة في الصوت أو الحفظ، شغّلها من سيرفر محلي:

```bash
cd utopia
python3 -m http.server 8000
# وبعدين افتح: http://localhost:8000
```

المتصفح بيمنع الصوت التلقائي لحد أول لمسة، فالصوت بيبدأ أول ما الطفل يدوس
على الشاشة أو على «ابدأ الحماية».

---

## ٢) إيه اللي شغّال فعلاً دلوقتي

| الجزء | الحالة |
|---|---|
| شاشة البداية (صوت + مهمة + زرار واحد) | شغّالة |
| المحطة بثلاث أيقونات + قفل وشرح كل قفل | شغّالة |
| درس الحرف بست خطوات (سماع → تكرار → نطق → كتابة ×٣ → اختيار → متاهة) | شغّال |
| حروف مكتملة | **٢٨ حرف** (أ ب ت ث … ي) جاهزين كلهم بالبيانات، ونفس المحرّك بيخدمهم |
| درس الرقم بنفس المحرّك | شغّال — **٢١ رقم** من صفر لعشرين بالنطق المصري |
| الكلمة + الجملة + أسئلة عليها | شغّالة — **١٠ جمل** جاهزة |
| المتاهة: ٣ أبواب + BFS + A* (مساعدة) + DFS (حفر) | شغّالة |
| المدينة: تحريك + تكبير + أماكن مضيئة + ورقة بناء + خصم مرة واحدة | شغّالة |
| الفلوس جوه السور، النجوم برّه السور | شغّالة |
| العنصر الغالي بيبان مطفّي ومش بيتداس | شغّال |
| حفظ واسترجاع (فلوس، نجوم، مباني، تقدّم، سكّان) | شغّال |
| السكّان: المدينة تبدأ فاضية، وكل جملة بتدخّل ساكن — الباقي واقفين برّه السور خايفين، بيبصّوا للقلعة وبعدين يبصّوا ورا على الوحوش. كل ساكن جسم كامل على الخريطة (مفيش دواير بورتريه)، وبينهم مسافة فما بيتراكبوش | شغّال |
| المتاهة: ١٠ مراحل ثابتة بالترتيب + تقدّم محفوظ + مولّد عشوائي | شغّال |
| النطق: سماع صوت الطفل (ar-EG) لو الجهاز بيدعم، ولو مش بيدعم بيكمّل بزرار | شغّال |
| وضع المعلّم (يفتح كل المراحل ويحطّ فلوس للتجربة) | شغّال |
| صوت: تسجيلات بشرية (أسماء الحروف، الأرقام المصرية، ٣ كلمات، وحوش) + صوت المتصفح للباقي | شغّال |

**اللي لسه ناقص / محدود (بصراحة):**

- الصوت **مختلط** ومفيش سطر صامت: تسجيلات بشرية حقيقية (أسماء الـ٢٨ حرف، أرقام
  صفر–عشرين بالنطق المصري، ٦ كلمات أمثلة: تفاحة، كتاب، شمس، بيت، ماء، قلم،
  و٣ مؤثرات وحوش)، والباقي **صوت مولّد بالكمبيوتر (TTS)** اتولّد مرة واحدة
  واتحفظ كملفات mp3: أصوات الحروف نفسها، سطور العشر جمل، وسطور الواجهة.
  الصوت المولّد مش تسجيل بشري، والفرق مكتوب في شاشة الحقوق وفي القسم ١٠.
  التفاصيل في `audio/README-audio.md`.
- «النطق» مش بيتعرّف على صوت الطفل. الطفل بيقول ويدوس «قلتها». التعرف الصوتي
  الحقيقي على طفل عنده خمس سنين مش موثوق، ومينفعش يوقف تقدّمه أو يزوّر نجاح.
- كل حاجة في المدينة **لوحات مرسومة**: خريطة المدينة، ١٧ عنصر بناء، وحشين،
  **٣٦ صورة كلمة** (كلمة مثال لكل حرف من الـ٢٨ + كلمات الجمل: لبن، عجلة، ألعاب،
  وردات، شبابيك، فراشات)، و**١٠ صور أطفال** للسكّان. مش أشكال مرسومة بالكود.
  الرسم بالكود (SVG) والإيموجي موجودين كخطة احتياطية بس لو صورة ناقصة.
  فيه كمان صورة «قمر» جاهزة في `assets/words/w-qamar.jpg` بس مش مستخدمة،
  لأن كلمة حرف القاف في اللعبة «قلم» وصوتها تسجيل بشري بيقول «قلم».

---

## ٣) ملفات المشروع

```
utopia/
├── index.html              كل الشاشات في صفحة واحدة
├── css/style.css           التنسيقات (RTL، ألوان، حركات)
├── js/
│   ├── icons.js            أيقونات SVG + تحويل الأرقام لعربي (١٢٣)
│   ├── data.js             ← كل المحتوى: حروف، أرقام، كلمات، جمل، مدينة، أسعار
│   ├── algorithms.js       ← BFS و A* و DFS (من غير أي DOM، قابلة للاختبار)
│   ├── audio.js            طبقة الصوت: ملف حقيقي أو صوت المتصفح
│   ├── maze.js             رسم المتاهة والحركة والمساعدة
│   ├── lesson.js           محرّك الدرس (خطوات الحرف/الرقم/الكلمة/الجملة)
│   ├── city.js             المدينة: كاميرا، أماكن، بناء، شراء
│   └── app.js              الشاشات، الحفظ، المكافآت، وضع المعلّم
├── audio/
│   ├── audio-manifest.js   بيان الصوت (القاعدة + الاستثناءات + السطور)
│   └── *.mp3               بدائل صامتة (٠٫٢ ثانية) — مكان التسجيلات البشرية
├── assets/
│   ├── city-base.png       خريطة المدينة (فوق من فوق بالكامل)
│   ├── opening.png         صورة شاشة البداية
│   ├── items/              ١٧ رسمة بناء + ٢ وحش (PNG بخلفية شفافة)
│   ├── words/              ٣٦ صورة كلمة مرسومة (PNG)
│   ├── avatars/            ١٠ صور أطفال مرسومة (PNG)
│   ├── residents/          ٣٠ رسمة جسم كامل (بيبص للقلعة / بيبص ورا / مبسوط)
│   └── residents/walk/     ٨٠ صورة مشي (٤ إطارات × ١٠ أطفال × حالتين)
│                            كل ساكن ١٢٤px على الخريطة، ومفيش دواير بورتريه
├── tests/
│   ├── algorithms.test.js  اختبارات الخوارزميات (Node)
│   └── browser-check.mjs   اختبار حقيقي للمتصفح بيلعب الدرس كله لوحده
└── README.md               الملف ده
```

---

## ٤) الخوارزميات الثلاثة — فين بالظبط

كلها في **`js/algorithms.js`**، دوال نقية من غير أي لمسة على الـ DOM،
وعشان كده الاختبارات بتشغّلها في Node زي ما اللعبة بتشغّلها في المتصفح.

| الخوارزمية | الدالة | بتعمل إيه في اللعبة |
|---|---|---|
| **BFS** — بحث بالعرض | `bfs()` | بيتأكد إن كل باب من التلاتة **متوصل فعلاً** من البداية، وبيحسب المسافة لكل باب. كمان مرجع للمقارنة. |
| **A\*** — بحث موجّه | `astar()` | زرار «مساعدة»: بيحسب الطريق للباب الصح وبيوري **الخطوة الجاية بس**. الهيوريستيك: مسافة مانهاتن. |
| **DFS** — بحث بالعمق | `carveMazeDFS()` و `dfsSearch()` | الأول بيحفر المتاهة (recursive backtracker). التاني بحث بالعمق للمقارنة (مش بيضمن أقصر طريق). |

وظايف مساعدة:

- `generateMaze()` — بتحفر بـ DFS، بتفتح **٣ أبواب بالظبط** على الحرف، وبتتحقق
  من التلاتة بـ BFS. لو باب مش متوصل بتشيله وتجيب غيره. يعني مستحيل تطلع
  متاهة فيها باب وهمي.
- `compareSearchAlgorithms()` — بتشغّل التلاتة على نفس المتاهة وترجّع
  (لقى/طول الطريق/عدد الخلايا اللي اتزارت/الزمن). بتظهر جوه اللعبة في
  **وضع المعلّم** تحت المتاهة، وهي نفسها اللي بتطبع في الاختبار.

**فكرة مهمة للتقرير:** في متاهة «كاملة» (perfect maze) مفيش غير طريق واحد
بين أي نقطتين، فـ A* و BFS بيزاروا تقريباً نفس عدد الخلايا. ميزة A* بتظهر
لما يكون فيه أكتر من طريق (متاهات فيها حلقات أو خرائط مفتوحة). ده مكتوب
كده بصراحة في الملخّص، ومش بنقول إن A* أسرع دايمًا.

### مكان الكود بالظبط (أرقام السطور)

| الملف | الدالة | السطر |
|---|---|---|
| `js/algorithms.js` | `bfs()` — البحث بالعرض | 45 |
| `js/algorithms.js` | `bfsDistances()` — كل المسافات من البداية | 87 |
| `js/algorithms.js` | `astar()` — A* بهيوريستيك مانهاتن | 133 |
| `js/algorithms.js` | `carveMazeDFS()` — حفر المتاهة بـ DFS | 190 |
| `js/algorithms.js` | `dfsSearch()` — بحث بالعمق للمقارنة | 225 |
| `js/algorithms.js` | `generateMaze()` — التوليد + التحقق بـ BFS | 272 |
| `js/algorithms.js` | `carveExitCorridor()` — فتح باب على الحرف | 342 |
| `js/algorithms.js` | `compareSearchAlgorithms()` — جدول المقارنة | 374 |
| `js/maze.js` | `mount()` — بتولّد المتاهة وتوزّع الأبواب | 42 |
| `js/maze.js` | `showHint()` — A* بيحسب الخطوة الجاية | 195 |
| `js/maze.js` | `buildAlgPanel()` — جدول المقارنة جوه اللعبة | 249 |
| `js/lesson.js` | `stepMaze()` — تركيب المتاهة في الدرس | 459 |


---

## ٥) إزاي تزوّد محتوى من غير ما تلمس المحرّك

كل حاجة في **`js/data.js`**. المحرّك بيقرأ من المصفوفات دي وخلاص.

**حرف جديد** — ضيف عنصر في `letters`:

```js
{ id:'alef', char:'أ', name:'أَلِف', sound:'أَ', word:{ text:'أَرْنَب', emoji:'🐰' } }
```

**رقم جديد** — في `numbers`: `{ id:'n21', value:21, char:'٢١', word:'واحد وعشرين' }`

**جملة جديدة** — في `sentences`، ولازم `wordId` (من `words`) و `numberId`
(من `numbers`)، وسؤال عن حرف في الجملة:

```js
{
  id:'s-x', text:'شربت تلاتة كوبايات', wordId:'w-apple', numberId:'n3',
  numberWord:'تلاتة',
  letterQuestion:{ letter:'ا', question:'كام مرة فيه حرف الألف؟' },
  resident:{ name:'مريم', emoji:'👧' }
}
```

**عنصر مدينة جديد** — في `city.items`: `{ id:'bakery', name:'فرن', price:90,
currency:'money', icon:'house', slot:'inside' }` (الأيقونة من `js/icons.js`،
أو حطّ `svg` جاهز).

**مكان بناء جديد** — في `city.plots`: `{ id:'plot-i', slot:'inside',
angle:160, radius:0.3 }` (angle بالدرجات: ٠ يمين، ٩٠ تحت).

مش محتاج تعدّل أي ملف تاني. القوائم والشاشات بتتبني من البيانات أوتوماتيك.

---

## ٦) الصوت: إزاي تحطّ تسجيلات بشرية

1. اسم الملف = مفتاح السطر، والنقط بتتحول لشرطة سفلية، والامتداد `.mp3`:
   - `letter.alef.name` → `audio/letter_alef_name.mp3`
   - `opening.voice` → `audio/opening_voice.mp3`
   - `sentence.s-apples` → `audio/sentence_s_apples.mp3`
2. حطّ الملف في مجلد `audio/` بنفس الاسم بالظبط.
3. خلاص. البرنامج بيقيس مدة الملف: البديل الصامت ٠٫٢ ثانية، فأي تسجيل حقيقي
   أطول من ٠٫٤ ثانية بيشتغل تلقائي بدل صوت المتصفح.

قائمة كل المفاتيح وأسماء الملفات في **`audio/README-audio.md`**.
لو عايز مسار مختلف لملف معيّن، ضيفه في `overrides` جوه `audio/audio-manifest.js`.

الصوت عمره ما بيكسر اللعبة: لو ملف ناقص أو بايظ، بيرجع لصوت المتصفح فورًا.

---

## ٧) وضع المعلّم (للعرض والتصوير)

- زرار **«وضع المعلّم»** فوق على الشمال: بيسأل تأكيد، وبعدها بيفتح كل المراحل
  ويحطّ ٣٠٠ جنيه و١٢ نجمة، ويظهر شريط واضح إن الوضع مفعّل. تدوسه تاني يتقفل.
- **مش بيدّي تقدّم وهمي**: مابيسجّلش حروف ولا أرقام إنها اتخلصت. هو بس بيفتح
  الأبواب ويدّي فلوس للتجربة.
- روابط سريعة للعرض (اكتبها في شريط العنوان بعد `index.html`):
  - `#hub` `#letters` `#numbers` `#sentences` `#city`
  - `#lesson/letter/alef` — يفتح درس حرف الألف على طول
  - `#demo` — يجهّز مدينة مبنية (سور + بيت + جنينة + عربية + برج + طيارة)
    وسكّان، عشان تعرض شكل المدينة النهائي في ثانية.
- لمسح كل التقدّم: من Console اكتب `localStorage.removeItem('utopia.save.v1')`
  واعمل Refresh (أو استخدم نافذة خاصة).

---

## ٨) الاختبارات

```bash
# الخوارزميات (١٢ اختبار: حفر، ٣ أبواب، أقصر طريق، المقارنة…)
node tests/algorithms.test.js

# منطق السماع (١٤ اختبار: تطبيع، اسم، صوت، حرف مختلف، فاضي…)
node tests/speech.test.js

# المراحل الثابتة (٩ اختبارات: ١٠ مراحل، ٣ أبواب، توصيل، A*)
node tests/maze-levels.test.js

# اللعبة نفسها في متصفح حقيقي (٧٧ فحص: الدرس كله، المتاهة، الشراء، الحفظ، السكّان، السماع، مراحل المتاهة)
node tests/browser-check.mjs
```

اختبار المتصفح بيلعب الدرس بدل الطفل: بيسمع، يكرر، يرسم على الكانفس،
يختار، ويحل المتاهة بمفاتيح الكيبورد، ويتأكد إن الفلوس اتخصمت مرة واحدة
وإن التقدّم اتحفظ بعد إعادة التحميل. محتاج Chrome مثبّت على الجهاز.

---

---

## ٩-د) مشي السكّان (دورة مشي مرسومة)

- كل طفل عنده **٤ صور مشي** لكل حالة في `assets/residents/walk/`:
  `<الاسم>-happy-1..4.png` جوّه المدينة، و`<الاسم>-scared-1..4.png` برّه السور
  (خايف، كتفه مرفوع، إيده على صدره). الأربعة بنفس المقاس وبنفس خط الأرض،
  فالرجلين بتتبدّل من غير ما الجسم ينطّ.
- **الإطار مربوط بالمسافة**: الصورة بتتغيّر بمعدّل `speed / (stride × 2)`
  دورة في الثانية، يعني نفس المسافة اللي بيمشيها فعلاً — فالرجلين ما بيتزحلطوش
  على الأرض.
- كل ساكن بيمشي في **حارة آمنة** (قوس على نفس نصف القطر) محسوبة من عقبات
  الخريطة: مسافة عن الوحوش والمباني والسور والسكّان التانيين. لو الحارة ضيقة
  جداً بيمشي في مكانه (بيدبّ) بدل ما يخبط في حاجة.
- الوش بيقلب مع اتجاه المشي، وبرّه السور كل شوية **بيقف ويبصّ ورا على الوحوش**
  (صورة `-back`) وبعدها يكمل مشي.
- الاختبارات: `tests/browser-check.mjs` بيتأكد إن إطار المشي بيتغيّر مع الوقت
  لكل العشرة في الحالتين، وإن المسافة بين كل ساكن وكل وحش/مبنى/سور/ساكن تاني
  بتفضل موجبة في الحالات التلاتة (برّه، مختلط، جوّه) وهو بيمشي.

---

## ٩-ج) المتاهة: عشر مراحل ثابتة

- **`js/maze-levels.js`** فيه عشر متاهات ثابتة، من ٩×٩ لـ١٩×١٩، كل واحدة اتولّدت
  مرة واحدة بمولّد DFS اللي في `algorithms.js` واتحفظت كنص، فالمولّد نفسه لسه
  هو مصدر المراحل (مش صور جاهزة).
- الطفل بيلعبهم **بالترتيب**: المرحلة الأولى مفتوحة، وكل مرحلة بتفتح اللي بعدها.
  التقدّم محفوظ في `state.maze.done` وبيتحفظ مع باقي اللعبة.
- شاشة «المتاهة: ١٠ مراحل» من المحطة، وفيها كل مرحلة ومقاسها وحالتها
  (خلصت / ابدأ / مقفولة)، وزرار **«متاهة جديدة عشوائية»** بيفضل يشغّل المولّد
  لو الطفل عايز يلعب براحته.
- متاهة الدرس (جوه درس الحرف) لسه من المولّد، فهي تدريب مش مرحلة محفوظة.
- كل مرحلة متأكدين منها: ٣ أبواب، والبداية مفتوحة، وكل باب متوصل بالبداية
  (مسافات BFS)، و A* بيلاقي طريق لكل باب. الاختبارات في `tests/maze-levels.test.js`.

---

## ٩-ب) سماع نطق الطفل (Speech Recognition)

في خطوة «قولها بصوت عالي» اللعبة بتحاول تسمع الطفل فعلاً:

- بتستخدم `SpeechRecognition` / `webkitSpeechRecognition` باللغة `ar-EG` (مصري).
- بتقبل **اسم الحرف** (باء)، و**شكله المنطوق** (ب)، وأشكاله المتداولة (با، به)،
  وبتشيل التشكيل وتوحّد الألف والتاء المربوطة قبل المقارنة، فطفل بيقول الصوت
  مش بيتحسب غلط.
- لو الجهاز مش بيدعم، أو النتيجة فاضية، أو الثقة ضعيفة، أو حصل خطأ في الميكروفون:
  الرسالة **«مش سامعك، جرّب تاني»** والطفل بيكمّل عادي. **عمرنا ما بنقول لطفل
  إنه غلط** إلا لما نسمع صوت مختلف بوضوح.
- بعد محاولتين الزرار «كملت» بيبان بوضوح، والتقدّم مش بيتوقف أبداً.
- المنطق كله في `js/speech.js` من غير أي لمسة على الواجهة، ومختبَر لوحده
  في `tests/speech.test.js` (١٤ اختبار: تطبيع، اسم، صوت، حرف مختلف، فاضي، ثقة ضعيفة).

**حدود لازم تتقال في المناقشة:** دقة التعرّف على صوت طفل عنده خمس سنين محدودة،
والمتصفح بيرجع نص وثقة، مش حكم. عشان كده اللعبة بتستخدمه للتشجيع بس، ومش
بتوقف التقدّم ولا بتسجّل «غلط» غير في حالة واحدة واضحة.

---

## ١٠) حقوق الأصوات (مطلوب لتراخيص CC BY / BY-SA / BY-NC)

**ملاحظة مهمة عن الصوت:** مش كل الأصوات تسجيلات بشرية. أسماء الحروف والأرقام
المصرية وكلمات الأمثلة ومؤثرات الوحوش **تسجيلات بشرية** من المكتبات اللي تحت.
أما أصوات الحروف نفسها، وسطور العشر جمل، وسطور الواجهة فهي **صوت مولّد بالكمبيوتر
(TTS)**، اتولّد مرة واحدة واتحفظ كملفات mp3 جوه `audio/`، ومش تسجيل بشري ومش
من مكتبة مفتوحة.

كل الأصوات البشرية مصدرها مكتبات مفتوحة (ويكيميديا كومنز، Lingua Libre، Shtooka،
وكتاب الجامعة المفتوح). نفس القائمة ظاهرة **جوه اللعبة** في شاشة «الأصوات وحقوقها»
(زرار `i` فوق، أو الرابط تحت زرار «ابدأ الحماية»).

**تنبيهان مهمان لازم يتقالوا بصراحة:**
1. **أرقام صفر–عشرين مرخّصة CC BY-NC 4.0 (غير تجاري).** من حقنا نستخدمها في مشروع
   جامعي، لكن **اللعبة بديها مينفعش تتباع أو تتستخدم تجارياً**. الملفات محفوظة لوحدها
   في `audio/cc-by-nc/`، ولو المشروع هيتحوّل لمنتج تجاري لازم تتشال وتتبدل.
2. **حرف الدال مرخّص CC BY-SA 4.0 (مشاركة بالمثل).** الملف ده لازم يفضل تحت نفس
   الترخيص، ومحفوظ لوحده في `audio/cc-by-sa/`.

| الاستخدام في اللعبة | الملف الصوتي | المصدر | الترخيص | الصفحة الأصلية |
|---|---|---|---|---|
| حرف العين | عين (ع) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ع.wav |
| حرف الألف | ألف (ا) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ا.wav |
| حرف الباء | باء (ب) | TwoThirty (own work, PD-self, 2006) | Public domain | https://commons.wikimedia.org/wiki/File:باء.ogg |
| حرف الضاد | ضاد (ض) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ض.wav |
| حرف الذال | ذال (ذ) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ذ.wav |
| حرف الفاء | فاء (ف) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ف.wav |
| حرف الغين | غين (غ) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-غ.wav |
| حرف الحاء | حاء (ح) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ح.wav |
| حرف الهاء | هاء (ه) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ه.wav |
| حرف الجيم | جيم (ج) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ج.wav |
| حرف الكاف | كاف (ك) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ك.wav |
| حرف الخاء | خاء (خ) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-خ.wav |
| حرف اللام | لام (ل) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ل.wav |
| حرف الميم | ميم (م) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-م.wav |
| حرف النون | نون (ن) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ن.wav |
| حرف القاف | قاف (ق) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ق.wav |
| حرف الراء | راء (ر) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ر.wav |
| حرف الصاد | صاد (ص) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ص.wav |
| حرف السين | سين (س) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-س.wav |
| حرف الشين | شين (ش) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ش.wav |
| حرف التاء | تاء (ت) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ت.wav |
| حرف الطاء | طاء (ط) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ط.wav |
| حرف الثاء | ثاء (ث) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ث.wav |
| حرف الواو | واو (و) | Nhaily Mustapha (speaker), Vion Nicolas - Shtooka Project | CC BY 3.0 US | https://commons.wikimedia.org/wiki/File:Ar-و.ogg |
| حرف الياء | ياء (ي) | Speaker: AlNatiq Recorder: AlNatiq | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-AlNatiq-ي.wav |
| حرف الظاء | ظاء (ظ) | Speaker: Rashed Aljahdali Recorder: Rashed Aljahdali | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-Rashed_Aljahdali-ظ.wav |
| حرف الزاي | زاي (ز) | Speaker: Rashed Aljahdali Recorder: Rashed Aljahdali | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-Rashed_Aljahdali-ز.wav |
| كلمة كتاب (حرف الكاف) | كتاب | Speaker: Annisa Tiara Ramadhani Recorder: Annisa Tiara Ramad | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-Annisa_Tiara_Ramadhani-كتاب.wav |
| كلمة شمس (حرف الشين) | شمس | Speaker: Annisa Tiara Ramadhani Recorder: Annisa Tiara Ramad | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-Annisa_Tiara_Ramadhani-شمس.wav |
| كلمة تفاحة (درس الجملة وحرف التاء) | تفاحة | Nhaily Mustapha (speaker), Vion Nicolas - Shtooka Project | CC BY 3.0 US | https://commons.wikimedia.org/wiki/File:Ar-تفاحة.ogg |
| كلمة بيت (حرف الباء) | ar-word-beit | Annisa Tiara Ramadhani | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-Annisa_Tiara_Ramadhani-بيت.wav |
| كلمة ماء (حرف الميم) | ar-word-maa | Annisa Tiara Ramadhani | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-Annisa_Tiara_Ramadhani-ماء.wav |
| كلمة قلم (حرف القاف) | ar-word-qalam | Annisa Tiara Ramadhani | CC0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-Annisa_Tiara_Ramadhani-قلم.wav |
| صوت وحش (نطّة) | boing | cfork | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Boing_raw.ogg |
| صوت وحش (ضحكة) | monster giggle | morgantj (freesound.org) | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Four_Years_Old_child_laughing.ogg |
| صوت وحش (زمجرة) | monster growl | stilgar | Public domain | https://commons.wikimedia.org/wiki/File:Monster_growls.ogg |
| حرف الدال | دال (د) | Speaker: Nehaoua Recorder: Nehaoua | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:LL-Q13955_(ara)-Nehaoua-د.wav |
| الرقم 0 | مصري: صفر (0) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 1 | مصري: واحد (1) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 2 | مصري: اتنين (2) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 3 | مصري: تلاتة (3) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 4 | مصري: أربعة (4) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 5 | مصري: خمسة (5) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 6 | مصري: ستة (6) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 7 | مصري: سبعة (7) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 8 | مصري: تمانية (8) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 9 | مصري: تسعة (9) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 10 | مصري: عشرة (10) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 11 | مصري: حداشر (11) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 12 | مصري: اتناشر (12) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 13 | مصري: تلاتاشر (13) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 14 | مصري: أربعتاشر (14) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 15 | مصري: خمستاشر (15) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 16 | مصري: ستاشر (16) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 17 | مصري: سبعتاشر (17) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 18 | مصري: تمنتاشر (18) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 19 | مصري: تسعتاشر (19) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |
| الرقم 20 | مصري: عشرين (20) | David Hollenberg, Amira Ghazy, Abdulrahman Eissa, Hanan Elsh | CC BY-NC 4.0 | https://opentext.uoregon.edu/introarabic/chapter/count-in-arabic/ |

**ملاحظات:**
- الملفات اتحولت من `.ogg` لـ `.mp3` (مونو ٤٤١٫١ كيلوهرتز) عشان تشتغل على كل المتصفحات،
  ومؤثرات الوحوش اتقصّت لمدة قصيرة. المحتوى الصوتي ما اتغيّرش.
- أرقام الفصحى اللي كانت في النسخة السابقة اتشالت من اللعبة خلاص، والمصري هو المستخدم.
- `cc-by-sa/ar-number-16.ogg` **ما اتستعملش** (احتمال إن التسجيل لرقم تاني، والأرقام
  كلها بقت من المجموعة المصرية).
- اللي لسه بدون تسجيل بشري (صوت كل حرف، كلمات أمثلة غير التلاتة المسجّلة، الجمل الأربعة،
  وسطور الواجهة) بيتقرأ بصوت المتصفح لحد ما يتسجل. القائمة الكاملة في
  `audio/README-audio.md`.
- ملفات اتسلّمت ومالهاش مفتاح في المحتوى (همزة، تاء مربوطة، بيت، ماء، قلم) ما اتحطّتش
  في اللعبة، وحقوقها محفوظة لو احتجناها.

## ١١) أسئلة متوقعة في المناقشة

**ليه DFS لتوليد المتاهة؟** لأنه بيحفر طريق طويل وملتوي (بيفضل يمشي لحد ما
يقفل) فالمتاهة تطلع ممتعة للطفل، وبيرجّع لورا لما يقفل — وده نفس فكرة
«البحث بالعمق» اللي بنشرحها.

**ليه BFS مش DFS للتحقق؟** لأننا عايزين **نعرف كل الأبواب التلاتة متوصلة**،
وده معناه نزور كل الخلايا المتاحة مرة واحدة — و BFS بيعملها بالترتيب وبيدينا
المسافة كمان.

**ليه A* للمساعدة؟** لأننا عايزين أقل عدد خطوات للباب الصح، ومع هيوريستيك
مانهاتن (تقدير مقبول، مش أكبر من الحقيقة) بنوصل لأقصر طريق من غير ما نلف
حوالين المتاهة كلها.

**إيه دور «الذكاء الاصطناعي» في المشروع؟** البحث الاستدلالي (informed search)
هو جوهر الجزء الذكي في اللعبة: توليد بيئة، التحقق منها، وتلميح ذكي للطفل.
مفيش تدريب موديل، ومش بنقول إن فيه.
