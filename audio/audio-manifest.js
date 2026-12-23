/* ============================================================
   audio-manifest.js — بيان الصوت (كل سطر صوتي في اللعبة)
   ------------------------------------------------------------
   كل سطر في اللعبة له مفتاح زي:  letter.alef.name
   والملف المتوقع اسمه:           audio/letter_alef_name.mp3
   (المفتاح مع استبدال النقط بشرطة سفلية + امتداد .mp3)

   يعني مش محتاج تعدّل كود عشان تحطّ تسجيل بشري:
   حِطّ الملف بنفس الاسم في مجلد audio/ وخلاص.

   الملفات الموجودة دلوقتي "بدائل صامتة" مدتها 0.2 ثانية،
   والبرنامج بيكتشفها من المدة وبيقرأ السطر بصوت المتصفح
   (speechSynthesis) بدلها. أول ما تحطّ تسجيل حقيقي أطول من
   0.4 ثانية، الصوت البشري بيشتغل تلقائي.

   لو عايز مسار مختلف لملف معيّن، ضيفه في overrides.
   ============================================================ */

window.UTOPIA_AUDIO = {

  base: 'audio/',
  ext: '.mp3',

  /* أقل مدة تعتبر "تسجيل حقيقي" — أقل من كده يبقى بديل صامت */
  placeholderMaxDuration: 0.4,

  /* استثناءات: مفتاح → مسار ملف مخصص */
  overrides: {
    /* الأرقام المصرية (CC BY-NC 4.0) وحرف الدال (CC BY-SA 4.0) محفوظين
       في مجلدات منفصلة عشان يفضلوا واضحين كمجموعة مستقلة زي ما الترخيص بيطلب. */
    'letter.dal.name': { file: 'audio/cc-by-sa/letter_dal_name.mp3' },
    /* أسطر التعليمة العامة — صوت واحد لكل نوع مرحلة */
    'ui.stage.hear': { file: 'audio/ui_stage_hear.mp3' },
    'ui.stage.repeat': { file: 'audio/ui_stage_repeat.mp3' },
    'ui.stage.repeat.how': { file: 'audio/ui_stage_repeat_how.mp3' },
    'ui.stage.pronounce': { file: 'audio/ui_stage_pronounce.mp3' },
    'ui.stage.pronounce.how': { file: 'audio/ui_stage_pronounce_how.mp3' },
    'ui.stage.trace': { file: 'audio/ui_stage_trace.mp3' },
    'ui.stage.dotted': { file: 'audio/ui_stage_dotted.mp3' },
    'ui.stage.free': { file: 'audio/ui_stage_free.mp3' },
    'ui.stage.write.how': { file: 'audio/ui_stage_write_how.mp3' },
    'ui.stage.write.free.how': { file: 'audio/ui_stage_write_free_how.mp3' },
    'ui.stage.pick': { file: 'audio/ui_stage_pick.mp3' },
    'ui.stage.pick.where': { file: 'audio/ui_stage_pick_where.mp3' },
    'ui.stage.maze': { file: 'audio/ui_stage_maze.mp3' },
    'ui.stage.maze.how': { file: 'audio/ui_stage_maze_how.mp3' },
    'ui.stage.maze.neutral': { file: 'audio/ui_stage_maze_neutral.mp3' },
    'ui.stage.word': { file: 'audio/ui_stage_word.mp3' },
    'ui.stage.word.how': { file: 'audio/ui_stage_word_how.mp3' },
    'ui.stage.sentence': { file: 'audio/ui_stage_sentence.mp3' },
    'ui.stage.sentence.how': { file: 'audio/ui_stage_sentence_how.mp3' },
    'ui.stage.count': { file: 'audio/ui_stage_count.mp3' },
    /* أسئلة «كام مرة» بصوت كامل — المقطع نفسه بيقول اسم الحرف */
    'q.letter.alef': { file: 'audio/q_letter_alef.mp3' },
    'q.letter.ain': { file: 'audio/q_letter_ain.mp3' },
    'q.letter.sheen': { file: 'audio/q_letter_sheen.mp3' },
    'q.letter.beh': { file: 'audio/q_letter_beh.mp3' },
    'q.letter.teh': { file: 'audio/q_letter_teh.mp3' },
    'ui.stage.qnumber': { file: 'audio/ui_stage_qnumber.mp3' },
    'ui.screen.hub': { file: 'audio/ui_screen_hub.mp3' },
    'ui.screen.letters': { file: 'audio/ui_screen_letters.mp3' },
    'ui.screen.numbers': { file: 'audio/ui_screen_numbers.mp3' },
    'ui.screen.sentences': { file: 'audio/ui_screen_sentences.mp3' },
    'ui.screen.city': { file: 'audio/ui_screen_city.mp3' },
    'ui.try.again': { file: 'audio/ui_try_again.mp3' },
    'ui.not.heard': { file: 'audio/ui_not_heard.mp3' },
    'ui.write.incomplete': { file: 'audio/ui_write_incomplete.mp3' },
    'ui.write.wrong': { file: 'audio/ui_write_wrong.mp3' },
    'ui.skip.offer': { file: 'audio/ui_skip_offer.mp3' },
    'ui.locked.numbers': { file: 'audio/ui_locked_numbers.mp3' },
    'ui.locked.sentences': { file: 'audio/ui_locked_sentences.mp3' },
    'number.n0.word': { file: 'audio/cc-by-nc/number_n0_word.mp3' },
    'number.n1.word': { file: 'audio/cc-by-nc/number_n1_word.mp3' },
    'number.n2.word': { file: 'audio/cc-by-nc/number_n2_word.mp3' },
    'number.n3.word': { file: 'audio/cc-by-nc/number_n3_word.mp3' },
    'number.n4.word': { file: 'audio/cc-by-nc/number_n4_word.mp3' },
    'number.n5.word': { file: 'audio/cc-by-nc/number_n5_word.mp3' },
    'number.n6.word': { file: 'audio/cc-by-nc/number_n6_word.mp3' },
    'number.n7.word': { file: 'audio/cc-by-nc/number_n7_word.mp3' },
    'number.n8.word': { file: 'audio/cc-by-nc/number_n8_word.mp3' },
    'number.n9.word': { file: 'audio/cc-by-nc/number_n9_word.mp3' },
    'number.n10.word': { file: 'audio/cc-by-nc/number_n10_word.mp3' },
    'number.n11.word': { file: 'audio/cc-by-nc/number_n11_word.mp3' },
    'number.n12.word': { file: 'audio/cc-by-nc/number_n12_word.mp3' },
    'number.n13.word': { file: 'audio/cc-by-nc/number_n13_word.mp3' },
    'number.n14.word': { file: 'audio/cc-by-nc/number_n14_word.mp3' },
    'number.n15.word': { file: 'audio/cc-by-nc/number_n15_word.mp3' },
    'number.n16.word': { file: 'audio/cc-by-nc/number_n16_word.mp3' },
    'number.n17.word': { file: 'audio/cc-by-nc/number_n17_word.mp3' },
    'number.n18.word': { file: 'audio/cc-by-nc/number_n18_word.mp3' },
    'number.n19.word': { file: 'audio/cc-by-nc/number_n19_word.mp3' },
    'number.n20.word': { file: 'audio/cc-by-nc/number_n20_word.mp3' },
  },

  /* سطور إضافية مش موجودة في data.js */
  text: {
    'opening.voice': 'أهلاً يا بطل. أنا حامي المدينة. يوتوبيا فاضية، ومحتاجة حد يبنيها ويحميها.',
    'opening.mission': 'مهمتك: تتعلم حرف ورقم وجملة، وتاخد فلوس ونجوم، وتبني مدينة يوتوبيا وتحمي كل الناس من الوحوش اللي برّه السور.',
    'ui.welcome': 'أهلاً بيك في يوتوبيا.'
  }
};
