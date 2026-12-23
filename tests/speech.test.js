/* اختبارات منطق السماع (بدون ميكروفون): التطبيع والحكم على النتيجة */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'speech.js'), 'utf8');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(code, ctx);
const S = ctx.UtopiaSpeech;

let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; console.log('  ✅ ' + name); }
  else { fail++; console.log('  ❌ ' + name + (extra ? ' — ' + extra : '')); }
}
const beh = { id: 'beh', char: 'ب', name: 'بَاء', sound: 'بَ' };

t('بيشيل التشكيل', S.normalize('بَاء') === 'باء', S.normalize('بَاء'));
t('يوحّد الألف', S.normalize('ألف') === 'الف');
t('يوحّد التاء المربوطة', S.normalize('تة') === 'ته');
t('بيشيل المسافات والعلامات', S.normalize(' بَاء ') === 'باء');

t('الاسم مقبول', S.judge(beh, [{ text: 'باء', confidence: 0.9 }]).verdict === 'right');
t('الصوت مقبول', S.judge(beh, [{ text: 'ب', confidence: 0.8 }]).verdict === 'right');
t('الاسم جوه جملة مقبول', S.judge(beh, [{ text: 'ده باء', confidence: 0.7 }]).verdict === 'right');
t('حرف مختلف بوضوح = غلط', S.judge(beh, [{ text: 'تاء', confidence: 0.9 }]).verdict === 'wrong');
t('نتيجة فاضية = مش سامعك', S.judge(beh, []).verdict === 'unsure');
t('نص فاضي = مش سامعك', S.judge(beh, [{ text: '   ', confidence: 0.9 }]).verdict === 'unsure');
t('ثقة ضعيفة = مش سامعك', S.judge(beh, [{ text: 'تاء', confidence: 0.1 }]).verdict === 'unsure');
t('ثقة ضعيفة بس مطابقة = صح', S.judge(beh, [{ text: 'باء', confidence: 0.1 }]).verdict === 'right');
t('كل الحروف ليها بدائل مقبولة', Object.keys(S.acceptedFor({ id: 'jeem', name: 'جِيم', sound: 'جِ', char: 'ج' })).length > 0);
t('من غير دعم، listen بيرجع مش سامعك', (() => {
  let got = null;
  const ret = S.listen(beh, r => { got = r; });
  return ret === null && got && got.verdict === 'unsure' && got.reason === 'unsupported';
})());

console.log(`\n${fail ? '❌ فشل ' + fail : '✅ كله نجح'} — نجح ${pass}، فشل ${fail}\n`);
if (fail) process.exitCode = 1;
