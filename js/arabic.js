/* ============================================================
   عربي بدون تشكيل — كل كلمة بتتكتب على الشاشة من غير حركات
   (الصوت زي ما هو، التغيير على المكتوب بس)
   ============================================================ */
(function (global) {
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function bare(s) { return typeof s === 'string' ? s.replace(DIAC, '') : s; }
  function walk(o, depth) {
    if (depth > 8) return o;
    if (typeof o === 'string') return bare(o);
    if (Array.isArray(o)) {
      var arr = [];
      for (var i = 0; i < o.length; i++) arr.push(walk(o[i], depth + 1));
      return arr;
    }
    if (o && typeof o === 'object') {
      var out = {};
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) out[k] = walk(o[k], depth + 1);
      return out;
    }
    return o;
  }
  global.UTOPIA_BARE = bare;
  if (global.UTOPIA_DATA) global.UTOPIA_DATA = walk(global.UTOPIA_DATA, 0);
})(window);
