# قائمة الملفات الصوتية المطلوبة (تسجيل بشري)

مفيش سطر صامت دلوقتي: كل المفاتيح ليها ملف صوت حقيقي (بشري أو مولّد). لو عايز تبدل أي سطر بتسجيل بشري، حطّ الملف بنفس الاسم في مجلد `audio/`
والبرنامج هيستخدمه تلقائي (أي ملف أطول من ٠٫٤ ثانية بيستبدل صوت المتصفح).

**الملفات الصامتة الحالية بتتمسح أو بتتستبدل — مش محتاج تعدّل أي كود.**

## الحالة الحالية
- **صوت بشري: 54 مفتاح** (٢٨ حرف بالاسم، ٢١ رقم مصري من صفر لعشرين، ٣ كلمات، ٣ مؤثرات وحوش).
- **صوت مولّد (TTS) واتحفظ كملفات mp3: 97 مفتاح** (صوت كل حرف، كلمات الأمثلة الباقية، العشر جمل، وسطور الواجهة). مش تسجيل بشري.
- الأرقام المصرية وحرف الدال مساراتهم في `overrides` جوه `audio-manifest.js` (مجلدات `cc-by-nc/` و `cc-by-sa/`).


## سطور الواجهة والبداية

| المفتاح | اسم الملف | النص |
|---|---|---|
| `opening.voice` | `opening_voice.mp3` | أهلاً يا بطل. أنا حامي المدينة. يوتوبيا فاضية، ومحتاجة حد يبنيها ويحميها. |
| `opening.mission` | `opening_mission.mp3` | مهمتك: تتعلم حرف ورقم وجملة، وتاخد فلوس ونجوم، وتبني مدينة يوتوبيا وتحمي كل الناس من الوحوش اللي برّه السور. |
| `ui.praise` | `ui_praise.mp3` | أحسنت يا بطل! |
| `ui.praise2` | `ui_praise2.mp3` | برافو عليك! |
| `ui.praise3` | `ui_praise3.mp3` | جامد جداً! |
| `ui.tryagain` | `ui_tryagain.mp3` | حاول تاني، إنت تقدر. |
| `ui.wrong` | `ui_wrong.mp3` | مش دي، جرّب تاني. |
| `ui.listen` | `ui_listen.mp3` | اسمع كويس. |
| `ui.repeat` | `ui_repeat.mp3` | قول معايا. |
| `ui.pronounce` | `ui_pronounce.mp3` | قول الحرف بصوت عالي، وبعدين دوس. |
| `ui.write` | `ui_write.mp3` | اكتب الحرف بإيدك. |
| `ui.pick` | `ui_pick.mp3` | دوس على الحرف الصح. |
| `ui.maze` | `ui_maze.mp3` | وصل لباب الحرف الصح. |
| `ui.mazeHint` | `ui_mazehint.mp3` | ده الطريق الصح، خطوة واحدة. |
| `ui.wrongExit` | `ui_wrongexit.mp3` | ده مش الباب الصح، ارجع وجرب تاني. |
| `ui.build` | `ui_build.mp3` | خدت مكافأة! روح ابني المدينة. |
| `ui.cityEmpty` | `ui_cityempty.mp3` | المدينة فاضية، ابدأ بالسور. |
| `ui.locked` | `ui_locked.mp3` | ده لسه مقفول. |
| `ui.letterDone` | `ui_letterdone.mp3` | خلصت الحرف! |
| `ui.numberDone` | `ui_numberdone.mp3` | خلصت الرقم! خدت نجمة للدفاع. |
| `ui.sentenceDone` | `ui_sentencedone.mp3` | جملة جديدة! في ساكن جديد في المدينة. |
| `ui.wordDone` | `ui_worddone.mp3` | الكلمة خلصت. |
| `ui.resident` | `ui_resident.mp3` | وصل ساكن جديد للمدينة. |
| `ui.firstWall` | `ui_firstwall.mp3` | السور اتبنى! المدينة بقت محمية. |
| `ui.noMoney` | `ui_nomoney.mp3` | الفلوس مش كفاية لسه. |
| `ui.askCount` | `ui_askcount.mp3` | كام مرة الحرف ده في الجملة؟ |
| `ui.askNumber` | `ui_asknumber.mp3` | إيه الرقم اللي في الجملة؟ |
| `ui.instructorOn` | `ui_instructoron.mp3` | وضع المعلّم اتفعّل. |
| `ui.instructorOff` | `ui_instructoroff.mp3` | وضع المعلّم اتقفل. |

## الحروف (٣ ملفات لكل حرف: الاسم / الصوت / الكلمة)

| الحرف | المفتاح | اسم الملف | النص |
|---|---|---|---|
| أ | `letter.alef.name` | `letter_alef_name.mp3` | أَلِف |
| | `letter.alef.sound` | `letter_alef_sound.mp3` | أَ |
| | `letter.alef.word` | `letter_alef_word.mp3` | أَرْنَب |
| ب | `letter.beh.name` | `letter_beh_name.mp3` | بَاء |
| | `letter.beh.sound` | `letter_beh_sound.mp3` | بَ |
| | `letter.beh.word` | `letter_beh_word.mp3` | بَطَّة |
| ت | `letter.teh.name` | `letter_teh_name.mp3` | تَاء |
| | `letter.teh.sound` | `letter_teh_sound.mp3` | تِ |
| | `letter.teh.word` | `letter_teh_word.mp3` | تُفَّاحَة |
| ث | `letter.theh.name` | `letter_theh_name.mp3` | ثَاء |
| | `letter.theh.sound` | `letter_theh_sound.mp3` | ثَ |
| | `letter.theh.word` | `letter_theh_word.mp3` | ثَعْلَب |
| ج | `letter.jeem.name` | `letter_jeem_name.mp3` | جِيم |
| | `letter.jeem.sound` | `letter_jeem_sound.mp3` | جِ |
| | `letter.jeem.word` | `letter_jeem_word.mp3` | جَمَل |
| ح | `letter.hah.name` | `letter_hah_name.mp3` | حَاء |
| | `letter.hah.sound` | `letter_hah_sound.mp3` | حَ |
| | `letter.hah.word` | `letter_hah_word.mp3` | حُصَان |
| خ | `letter.khah.name` | `letter_khah_name.mp3` | خَاء |
| | `letter.khah.sound` | `letter_khah_sound.mp3` | خَ |
| | `letter.khah.word` | `letter_khah_word.mp3` | خَرُوف |
| د | `letter.dal.name` | `letter_dal_name.mp3` | دَال |
| | `letter.dal.sound` | `letter_dal_sound.mp3` | دَ |
| | `letter.dal.word` | `letter_dal_word.mp3` | دُبّ |
| ذ | `letter.thal.name` | `letter_thal_name.mp3` | ذَال |
| | `letter.thal.sound` | `letter_thal_sound.mp3` | ذِ |
| | `letter.thal.word` | `letter_thal_word.mp3` | ذِئْب |
| ر | `letter.reh.name` | `letter_reh_name.mp3` | رَاء |
| | `letter.reh.sound` | `letter_reh_sound.mp3` | رَ |
| | `letter.reh.word` | `letter_reh_word.mp3` | رِيشَة |
| ز | `letter.zain.name` | `letter_zain_name.mp3` | زَاي |
| | `letter.zain.sound` | `letter_zain_sound.mp3` | زَ |
| | `letter.zain.word` | `letter_zain_word.mp3` | زَرَافَة |
| س | `letter.seen.name` | `letter_seen_name.mp3` | سِين |
| | `letter.seen.sound` | `letter_seen_sound.mp3` | سِ |
| | `letter.seen.word` | `letter_seen_word.mp3` | سَمَكَة |
| ش | `letter.sheen.name` | `letter_sheen_name.mp3` | شِين |
| | `letter.sheen.sound` | `letter_sheen_sound.mp3` | شِ |
| | `letter.sheen.word` | `letter_sheen_word.mp3` | شَمْس |
| ص | `letter.sad.name` | `letter_sad_name.mp3` | صَاد |
| | `letter.sad.sound` | `letter_sad_sound.mp3` | صَ |
| | `letter.sad.word` | `letter_sad_word.mp3` | صَقْر |
| ض | `letter.dad.name` | `letter_dad_name.mp3` | ضَاد |
| | `letter.dad.sound` | `letter_dad_sound.mp3` | ضِ |
| | `letter.dad.word` | `letter_dad_word.mp3` | ضِفْدَع |
| ط | `letter.tah.name` | `letter_tah_name.mp3` | طَاء |
| | `letter.tah.sound` | `letter_tah_sound.mp3` | طَ |
| | `letter.tah.word` | `letter_tah_word.mp3` | طَيَّارَة |
| ظ | `letter.zah.name` | `letter_zah_name.mp3` | ظَاء |
| | `letter.zah.sound` | `letter_zah_sound.mp3` | ظَ |
| | `letter.zah.word` | `letter_zah_word.mp3` | ظَرْف |
| ع | `letter.ain.name` | `letter_ain_name.mp3` | عَين |
| | `letter.ain.sound` | `letter_ain_sound.mp3` | عَ |
| | `letter.ain.word` | `letter_ain_word.mp3` | عِنَب |
| غ | `letter.ghain.name` | `letter_ghain_name.mp3` | غَين |
| | `letter.ghain.sound` | `letter_ghain_sound.mp3` | غَ |
| | `letter.ghain.word` | `letter_ghain_word.mp3` | غَزَال |
| ف | `letter.feh.name` | `letter_feh_name.mp3` | فَاء |
| | `letter.feh.sound` | `letter_feh_sound.mp3` | فَ |
| | `letter.feh.word` | `letter_feh_word.mp3` | فِيل |
| ق | `letter.qaf.name` | `letter_qaf_name.mp3` | قَاف |
| | `letter.qaf.sound` | `letter_qaf_sound.mp3` | قَ |
| | `letter.qaf.word` | `letter_qaf_word.mp3` | قَمَر |
| ك | `letter.kaf.name` | `letter_kaf_name.mp3` | كَاف |
| | `letter.kaf.sound` | `letter_kaf_sound.mp3` | كِ |
| | `letter.kaf.word` | `letter_kaf_word.mp3` | كِتَاب |
| ل | `letter.lam.name` | `letter_lam_name.mp3` | لَام |
| | `letter.lam.sound` | `letter_lam_sound.mp3` | لَ |
| | `letter.lam.word` | `letter_lam_word.mp3` | لَيْمُون |
| م | `letter.meem.name` | `letter_meem_name.mp3` | مِيم |
| | `letter.meem.sound` | `letter_meem_sound.mp3` | مِ |
| | `letter.meem.word` | `letter_meem_word.mp3` | مَوْز |
| ن | `letter.noon.name` | `letter_noon_name.mp3` | نُون |
| | `letter.noon.sound` | `letter_noon_sound.mp3` | نَ |
| | `letter.noon.word` | `letter_noon_word.mp3` | نَحْلَة |
| ه | `letter.heh.name` | `letter_heh_name.mp3` | هَاء |
| | `letter.heh.sound` | `letter_heh_sound.mp3` | هَ |
| | `letter.heh.word` | `letter_heh_word.mp3` | هُدْهُد |
| و | `letter.waw.name` | `letter_waw_name.mp3` | وَاو |
| | `letter.waw.sound` | `letter_waw_sound.mp3` | وَ |
| | `letter.waw.word` | `letter_waw_word.mp3` | وَرْدَة |
| ي | `letter.yeh.name` | `letter_yeh_name.mp3` | يَاء |
| | `letter.yeh.sound` | `letter_yeh_sound.mp3` | يَ |
| | `letter.yeh.word` | `letter_yeh_word.mp3` | يَد |

## الأرقام

| الرقم | المفتاح | اسم الملف | النص |
|---|---|---|---|
| ٠ | `number.n0.word` | `number_n0_word.mp3` | صِفر |
| ١ | `number.n1.word` | `number_n1_word.mp3` | واحد |
| ٢ | `number.n2.word` | `number_n2_word.mp3` | اتنين |
| ٣ | `number.n3.word` | `number_n3_word.mp3` | تلاتة |
| ٤ | `number.n4.word` | `number_n4_word.mp3` | أربعة |
| ٥ | `number.n5.word` | `number_n5_word.mp3` | خمسة |
| ٦ | `number.n6.word` | `number_n6_word.mp3` | ستة |
| ٧ | `number.n7.word` | `number_n7_word.mp3` | سبعة |
| ٨ | `number.n8.word` | `number_n8_word.mp3` | تمانية |
| ٩ | `number.n9.word` | `number_n9_word.mp3` | تسعة |
| ١٠ | `number.n10.word` | `number_n10_word.mp3` | عشرة |
| ١١ | `number.n11.word` | `number_n11_word.mp3` | حداشر |
| ١٢ | `number.n12.word` | `number_n12_word.mp3` | اتناشر |
| ١٣ | `number.n13.word` | `number_n13_word.mp3` | تلاتاشر |
| ١٤ | `number.n14.word` | `number_n14_word.mp3` | أربعتاشر |
| ١٥ | `number.n15.word` | `number_n15_word.mp3` | خمستاشر |
| ١٦ | `number.n16.word` | `number_n16_word.mp3` | ستاشر |
| ١٧ | `number.n17.word` | `number_n17_word.mp3` | سبعتاشر |
| ١٨ | `number.n18.word` | `number_n18_word.mp3` | تمانتاشر |
| ١٩ | `number.n19.word` | `number_n19_word.mp3` | تسعتاشر |
| ٢٠ | `number.n20.word` | `number_n20_word.mp3` | عشرين |

## الكلمات

| المفتاح | اسم الملف | النص |
|---|---|---|
| `word.w-apple` | `word_w_apple.mp3` | تُفَّاحَة |
| `word.w-bird` | `word_w_bird.mp3` | عُصْفُور |
| `word.w-star` | `word_w_star.mp3` | نَجْمَة |
| `word.w-book` | `word_w_book.mp3` | كِتَاب |

## الجمل

| المفتاح | اسم الملف | النص |
|---|---|---|
| `sentence.s-apples` | `sentence_s_apples.mp3` | أكلت ثلاث تفاحات |
| `sentence.s-birds` | `sentence_s_birds.mp3` | عندي اتنين عصافير |
| `sentence.s-stars` | `sentence_s_stars.mp3` | شفت خمسة نجوم |
| `sentence.s-books` | `sentence_s_books.mp3` | قريت أربعة كتب |

---

**ملاحظات للتسجيل:**
- نطق مصري طبيعي، صوت دافئ وبطيء شوية (طفل عنده خمس سنين).
- الحرف في `letter.*.sound` يتسجل **صوته بس** (مثال: «بَ»)، مش اسمه.
- `letter.*.word` كلمة كاملة فيها الحرف، بنفس النطق اللي مكتوب في الجدول.
- سجّل في مكان هادي، MP3 بجودة متوسطة (64–96 kbps مونو) كفاية.
- أسماء الملفات بالحرف الصغير وبشرطة سفلية — بالظبط زي الجدول.



## مفاتيح لسه محتاجة تسجيل بشري (61)

- `letter.alef.sound` → `audio/letter_alef_sound.mp3`
- `letter.alef.word` → `audio/letter_alef_word.mp3`
- `letter.beh.sound` → `audio/letter_beh_sound.mp3`
- `letter.beh.word` → `audio/letter_beh_word.mp3`
- `letter.teh.sound` → `audio/letter_teh_sound.mp3`
- `letter.theh.sound` → `audio/letter_theh_sound.mp3`
- `letter.theh.word` → `audio/letter_theh_word.mp3`
- `letter.jeem.sound` → `audio/letter_jeem_sound.mp3`
- `letter.jeem.word` → `audio/letter_jeem_word.mp3`
- `letter.hah.sound` → `audio/letter_hah_sound.mp3`
- `letter.hah.word` → `audio/letter_hah_word.mp3`
- `letter.khah.sound` → `audio/letter_khah_sound.mp3`
- `letter.khah.word` → `audio/letter_khah_word.mp3`
- `letter.dal.sound` → `audio/letter_dal_sound.mp3`
- `letter.dal.word` → `audio/letter_dal_word.mp3`
- `letter.thal.sound` → `audio/letter_thal_sound.mp3`
- `letter.thal.word` → `audio/letter_thal_word.mp3`
- `letter.reh.sound` → `audio/letter_reh_sound.mp3`
- `letter.reh.word` → `audio/letter_reh_word.mp3`
- `letter.zain.sound` → `audio/letter_zain_sound.mp3`
- `letter.zain.word` → `audio/letter_zain_word.mp3`
- `letter.seen.sound` → `audio/letter_seen_sound.mp3`
- `letter.seen.word` → `audio/letter_seen_word.mp3`
- `letter.sheen.sound` → `audio/letter_sheen_sound.mp3`
- `letter.sad.sound` → `audio/letter_sad_sound.mp3`
- `letter.sad.word` → `audio/letter_sad_word.mp3`
- `letter.dad.sound` → `audio/letter_dad_sound.mp3`
- `letter.dad.word` → `audio/letter_dad_word.mp3`
- `letter.tah.sound` → `audio/letter_tah_sound.mp3`
- `letter.tah.word` → `audio/letter_tah_word.mp3`
- `letter.zah.sound` → `audio/letter_zah_sound.mp3`
- `letter.zah.word` → `audio/letter_zah_word.mp3`
- `letter.ain.sound` → `audio/letter_ain_sound.mp3`
- `letter.ain.word` → `audio/letter_ain_word.mp3`
- `letter.ghain.sound` → `audio/letter_ghain_sound.mp3`
- `letter.ghain.word` → `audio/letter_ghain_word.mp3`
- `letter.feh.sound` → `audio/letter_feh_sound.mp3`
- `letter.feh.word` → `audio/letter_feh_word.mp3`
- `letter.qaf.sound` → `audio/letter_qaf_sound.mp3`
- `letter.qaf.word` → `audio/letter_qaf_word.mp3`
- `letter.kaf.sound` → `audio/letter_kaf_sound.mp3`
- `letter.lam.sound` → `audio/letter_lam_sound.mp3`
- `letter.lam.word` → `audio/letter_lam_word.mp3`
- `letter.meem.sound` → `audio/letter_meem_sound.mp3`
- `letter.meem.word` → `audio/letter_meem_word.mp3`
- `letter.noon.sound` → `audio/letter_noon_sound.mp3`
- `letter.noon.word` → `audio/letter_noon_word.mp3`
- `letter.heh.sound` → `audio/letter_heh_sound.mp3`
- `letter.heh.word` → `audio/letter_heh_word.mp3`
- `letter.waw.sound` → `audio/letter_waw_sound.mp3`
- `letter.waw.word` → `audio/letter_waw_word.mp3`
- `letter.yeh.sound` → `audio/letter_yeh_sound.mp3`
- `letter.yeh.word` → `audio/letter_yeh_word.mp3`
- `word.w-bird` → `audio/word_w_bird.mp3`
- `word.w-star` → `audio/word_w_star.mp3`
- `sentence.s-apples` → `audio/sentence_s_apples.mp3`
- `sentence.s-birds` → `audio/sentence_s_birds.mp3`
- `sentence.s-stars` → `audio/sentence_s_stars.mp3`
- `sentence.s-books` → `audio/sentence_s_books.mp3`
- `opening.voice` → `audio/opening_voice.mp3`
- `opening.mission` → `audio/opening_mission.mp3`

---

## مفاتيح جمل ٥–١٠ (بقى ليها ملفات مولّدة)

الجمل الستة الجديدة ليها مفتاحين لكل واحدة: سطر الجملة نفسه، وصورة الكلمة بتاعتها.

| المفتاح | الملف المتوقع |
|---|---|
| sentence.s-milk | audio/sentence_s_milk.mp3 |
| sentence.s-bike | audio/sentence_s_bike.mp3 |
| sentence.s-toys | audio/sentence_s_toys.mp3 |
| sentence.s-roses | audio/sentence_s_roses.mp3 |
| sentence.s-windows | audio/sentence_s_windows.mp3 |
| sentence.s-butterflies | audio/sentence_s_butterflies.mp3 |
| word.w-milk | audio/word_w_milk.mp3 |
| word.w-bike | audio/word_w_bike.mp3 |
| word.w-toys | audio/word_w_toys.mp3 |
| word.w-roses | audio/word_w_roses.mp3 |
| word.w-windows | audio/word_w_windows.mp3 |
| word.w-butterflies | audio/word_w_butterflies.mp3 |

أي ملف حقيقي أطول من ٠٫٤ ثانية بيتحطّ بنفس الاسم في `audio/` وبيشتغل تلقائي بدل صوت المتصفح.
