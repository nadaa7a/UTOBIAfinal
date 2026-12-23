/* ============================================================
   icons.js — أيقونات SVG مرسومة بالكود
   ------------------------------------------------------------
   استخدمنا SVG بدل الإيموجي عشان اللعبة تبان زي ما هي على أي جهاز
   (مش كل الأجهزة فيها خط إيموجي)، وكمان عشان نتحكم في الألوان.
   كل أيقونة: مفتاح → نص SVG بـ viewBox 64×64.
   ============================================================ */
(function (global) {
  'use strict';

  var I = {

    /* ---------- واجهة ---------- */
    coin: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#ffc857" stroke="#c98a1a" stroke-width="3"/><circle cx="32" cy="32" r="18" fill="#ffd97a"/><path d="M32 21l3.4 7.2 7.6 1-5.5 5.4 1.3 7.6L32 38.6l-6.8 3.6 1.3-7.6-5.5-5.4 7.6-1z" fill="#c98a1a"/></svg>',
    star: '<svg viewBox="0 0 64 64"><path d="M32 5l7.9 16.1 17.8 2.6-12.9 12.5 3.1 17.7L32 45.6 16.1 53.9l3.1-17.7L6.3 23.7l17.8-2.6z" fill="#ffc857" stroke="#c98a1a" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 64 64"><path d="M22 28v-7a10 10 0 0120 0v7" fill="none" stroke="#c9bce8" stroke-width="6" stroke-linecap="round"/><rect x="13" y="26" width="38" height="30" rx="7" fill="#c9bce8"/><circle cx="32" cy="39" r="4.5" fill="#4a3a70"/><rect x="30" y="41" width="4" height="8" rx="2" fill="#4a3a70"/></svg>',
    plus: '<svg viewBox="0 0 64 64"><rect x="27" y="12" width="10" height="40" rx="5" fill="#ffd98a"/><rect x="12" y="27" width="40" height="10" rx="5" fill="#ffd98a"/></svg>',
    letters: '<svg viewBox="0 0 64 64"><rect x="5" y="9" width="54" height="46" rx="11" fill="#3a2a63" stroke="#ffc857" stroke-width="2.5"/><text x="32" y="43" font-size="26" text-anchor="middle" fill="#fff3d0" font-family="Cairo,Tahoma,DejaVu Sans,sans-serif">أ ب</text></svg>',
    numbers: '<svg viewBox="0 0 64 64"><rect x="5" y="9" width="54" height="46" rx="11" fill="#3a2a63" stroke="#ffc857" stroke-width="2.5"/><text x="32" y="44" font-size="27" text-anchor="middle" fill="#fff3d0" font-family="Cairo,Tahoma,DejaVu Sans,sans-serif">١٢٣</text></svg>',
    book: '<svg viewBox="0 0 64 64"><path d="M32 19c-6-5-14-6.5-23-5.5v33c9-1 17 0 23 5z" fill="#63e6d2"/><path d="M32 19c6-5 14-6.5 23-5.5v33c-9-1-17 0-23 5z" fill="#3fb9a8"/><path d="M32 19v32" stroke="#1f6f65" stroke-width="2"/></svg>',
    city: '<svg viewBox="0 0 64 64"><path d="M32 6L4 30h8v28h40V30h8z" fill="#ffd98a"/><rect x="24" y="38" width="16" height="20" fill="#8a5a3b"/></svg>',
    sound: '<svg viewBox="0 0 64 64"><path d="M10 25h9l12-10v34L19 39h-9z" fill="#ffd98a"/><path d="M39 24c6 4 6 12 0 16M46 17c10 8 10 22 0 30" stroke="#ffd98a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 64 64"><path d="M10 25h9l12-10v34L19 39h-9z" fill="#c9bce8"/><path d="M40 26l14 12M54 26L40 38" stroke="#ff6b6b" stroke-width="3.5" stroke-linecap="round"/></svg>',

    /* ---------- عناصر المدينة ---------- */
    wall: '<svg viewBox="0 0 64 64"><rect x="6" y="30" width="52" height="26" fill="#d9b877"/><rect x="6" y="22" width="10" height="9" fill="#d9b877"/><rect x="22" y="22" width="10" height="9" fill="#d9b877"/><rect x="38" y="22" width="10" height="9" fill="#d9b877"/><rect x="52" y="22" width="6" height="9" fill="#d9b877"/><path d="M25 56V42a7 7 0 0114 0v14z" fill="#8a5a3b"/><path d="M8 36h48" stroke="#b8944f" stroke-width="2"/></svg>',
    house: '<svg viewBox="0 0 64 64"><rect x="15" y="30" width="34" height="24" rx="3" fill="#f0d9a8"/><path d="M32 10L8 31h48z" fill="#d9534f"/><rect x="27" y="40" width="10" height="14" fill="#8a5a3b"/><rect x="19" y="36" width="6" height="6" fill="#6fa8dc"/></svg>',
    garden: '<svg viewBox="0 0 64 64"><rect x="29" y="34" width="7" height="22" rx="3" fill="#8a5a3b"/><circle cx="32" cy="24" r="14" fill="#5cb85c"/><circle cx="21" cy="32" r="9" fill="#4a9e4a"/><circle cx="43" cy="32" r="9" fill="#4a9e4a"/></svg>',
    well: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="46" rx="19" ry="7" fill="#7f8fa6"/><rect x="13" y="26" width="38" height="20" fill="#95a5b8"/><ellipse cx="32" cy="26" rx="19" ry="7" fill="#b8c6d6"/><ellipse cx="32" cy="26" rx="12" ry="4" fill="#3fa9f5"/></svg>',
    car: '<svg viewBox="0 0 64 64"><path d="M18 30l6-11h16l6 11z" fill="#f2755f"/><rect x="7" y="29" width="50" height="15" rx="7" fill="#e0533d"/><circle cx="18" cy="46" r="6.5" fill="#2d2d2d"/><circle cx="46" cy="46" r="6.5" fill="#2d2d2d"/><circle cx="18" cy="46" r="2.5" fill="#8d8d8d"/><circle cx="46" cy="46" r="2.5" fill="#8d8d8d"/></svg>',
    market: '<svg viewBox="0 0 64 64"><rect x="11" y="27" width="42" height="26" rx="3" fill="#f0d9a8"/><path d="M11 27l5-11h32l5 11z" fill="#d9534f"/><path d="M20 27v26M32 27v26M44 27v26" stroke="#c9a86a" stroke-width="2"/><rect x="26" y="38" width="12" height="15" fill="#8a5a3b"/></svg>',
    school: '<svg viewBox="0 0 64 64"><rect x="11" y="25" width="42" height="28" rx="3" fill="#f0d9a8"/><path d="M32 10l22 15H10z" fill="#4a7fb5"/><rect x="27" y="39" width="10" height="14" fill="#8a5a3b"/><rect x="17" y="31" width="7" height="7" fill="#6fa8dc"/><rect x="40" y="31" width="7" height="7" fill="#6fa8dc"/></svg>',
    fountain: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="48" rx="23" ry="8" fill="#7f8fa6"/><ellipse cx="32" cy="46" rx="17" ry="6" fill="#3fa9f5"/><rect x="29" y="30" width="6" height="16" fill="#b8c6d6"/><path d="M32 30c-7-4-11-9-11-15M32 30c7-4 11-9 11-15" stroke="#8fd6ff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="21" fill="#fff3d0"/><path d="M32 20l9 6.5-3.4 10.5h-11L23 26.5z" fill="#2d2d2d"/><path d="M11 34h42M22 15l20 28M42 15L22 43" stroke="#2d2d2d" stroke-width="2" fill="none"/></svg>',

    /* ---------- دفاعات (نجوم) ---------- */
    tower: '<svg viewBox="0 0 64 64"><rect x="22" y="20" width="20" height="34" rx="4" fill="#c9bce8"/><rect x="18" y="11" width="28" height="10" rx="3" fill="#e8e0ff"/><circle cx="32" cy="32" r="5" fill="#ffc857"/><rect x="13" y="53" width="38" height="6" rx="3" fill="#8f7fc4"/></svg>',
    tank: '<svg viewBox="0 0 64 64"><rect x="9" y="36" width="46" height="15" rx="7" fill="#6f7f6a"/><rect x="17" y="26" width="23" height="12" rx="4" fill="#8a9a83"/><rect x="37" y="29" width="21" height="5" rx="2.5" fill="#a8b8a0"/><circle cx="21" cy="53" r="4.5" fill="#3d473a"/><circle cx="43" cy="53" r="4.5" fill="#3d473a"/></svg>',
    plane: '<svg viewBox="0 0 64 64"><path d="M32 6l6 24 20 8v6l-21-4-1 12 8 6v2l-12-4-12 4v-2l8-6-1-12-21 4v-6l20-8z" fill="#9fb3d1"/></svg>',

    /* ---------- صور الكلمات ---------- */
    apple: '<svg viewBox="0 0 64 64"><circle cx="32" cy="39" r="19" fill="#e0533d"/><circle cx="24" cy="34" r="9" fill="#f2755f" opacity=".65"/><rect x="30" y="13" width="4" height="11" rx="2" fill="#8a5a3b"/><path d="M35 18c6-7 13-7 15-5-2 7-9 9-15 5z" fill="#5cb85c"/></svg>',
    bird: '<svg viewBox="0 0 64 64"><ellipse cx="35" cy="37" rx="18" ry="14" fill="#63b3ed"/><circle cx="22" cy="26" r="11" fill="#7fc4f5"/><path d="M12 25l-9 4 9 4z" fill="#f6ad55"/><circle cx="19" cy="23" r="2.2" fill="#1a202c"/><path d="M42 34c9 2 13 9 11 16-7-2-11-7-11-16z" fill="#4299e1"/></svg>',
    resident: '<svg viewBox="0 0 64 64"><circle cx="32" cy="22" r="10" fill="#ffd98a"/><path d="M13 57c0-11 8.5-19 19-19s19 8 19 19z" fill="#63e6d2"/></svg>'
  };

  /* أرقام عربية-هندية (١٢٣) — لطيفة أكتر للطفل من 123 */
  var AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }

  function svg(key) { return I[key] || ''; }

  global.UTOPIA_ICONS = I;
  global.UtopiaIcons = { svg: svg, ar: ar, all: I };
})(typeof window !== 'undefined' ? window : globalThis);
