/* ──────────────────────────────────────────────────────────────────────────
   TQI — "Suggest a correction" widget
   Self-contained, dependency-free. Injected on every public page.
   Quiet/editorial styling; floating button + footer link open one dialog.
   Auto-fills page name, any descriptor code in view, and current language.
   Translates itself (EN / RU / KK) following the site language toggle.
   Static prototype: submit shows a thank-you state (no backend).
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  if (window.__tqiCorrectionInit) return;
  window.__tqiCorrectionInit = true;

  /* ---------- translations ---------- */
  var I18N = {
    en: {
      fab: 'Suggest a correction',
      eyebrow: 'Help us keep this accurate',
      title: 'Suggest a correction',
      sub: 'Spotted a typo, a factual slip, a translation that reads wrong, or a broken link? Tell us what to look at. Descriptor wording is rendered from the published index, so corrections to it are checked against the source.',
      ctx: { page: 'Page', code: 'Code', viewing: 'Viewing' },
      typeLabel: 'Type of issue',
      types: ['Typo or wording', 'Translation (EN / RU / KK)', 'Factual accuracy', 'Accessibility barrier', 'Broken link', 'Something else'],
      langLabel: 'Language concerned',
      langs: ['English', 'Russian', 'Kazakh', 'Not language-specific'],
      descLabel: 'What should we correct?',
      descPh: 'Describe the issue. If you can, quote the exact text and suggest the fix.',
      emailLabel: 'Your email <span class="opt">\u2014 optional, only if you\u2019d like a reply</span>',
      submit: 'Send suggestion',
      fine: 'No account needed. We review every suggestion. See our <a href="legal.html#privacy">privacy notice</a>.',
      thanksTitle: 'Thank you',
      thanksBody: 'Your suggestion has been noted. Corrections are reviewed against the published framework before any change is made \u2014 if you left an email, we\u2019ll let you know what we decide.',
      close: 'Close',
      langNames: { en: 'English', ru: 'Russian', kz: 'Kazakh' }
    },
    ru: {
      fab: '\u041F\u0440\u0435\u0434\u043B\u043E\u0436\u0438\u0442\u044C \u0438\u0441\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435',
      eyebrow: '\u041F\u043E\u043C\u043E\u0433\u0438\u0442\u0435 \u043D\u0430\u043C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0442\u043E\u0447\u043D\u043E\u0441\u0442\u044C',
      title: '\u041F\u0440\u0435\u0434\u043B\u043E\u0436\u0438\u0442\u044C \u0438\u0441\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435',
      sub: '\u0417\u0430\u043C\u0435\u0442\u0438\u043B\u0438 \u043E\u043F\u0435\u0447\u0430\u0442\u043A\u0443, \u0444\u0430\u043A\u0442\u0438\u0447\u0435\u0441\u043A\u0443\u044E \u043E\u0448\u0438\u0431\u043A\u0443, \u043D\u0435\u0442\u043E\u0447\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u0438\u043B\u0438 \u043D\u0435\u0440\u0430\u0431\u043E\u0447\u0443\u044E \u0441\u0441\u044B\u043B\u043A\u0443? \u041F\u043E\u0434\u0441\u043A\u0430\u0436\u0438\u0442\u0435, \u043D\u0430 \u0447\u0442\u043E \u043E\u0431\u0440\u0430\u0442\u0438\u0442\u044C \u0432\u043D\u0438\u043C\u0430\u043D\u0438\u0435. \u0424\u043E\u0440\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u043A\u0438 \u0434\u0435\u0441\u043A\u0440\u0438\u043F\u0442\u043E\u0440\u043E\u0432 \u0431\u0435\u0440\u0443\u0442\u0441\u044F \u0438\u0437 \u043E\u043F\u0443\u0431\u043B\u0438\u043A\u043E\u0432\u0430\u043D\u043D\u043E\u0433\u043E \u0438\u043D\u0434\u0435\u043A\u0441\u0430, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u0438\u0441\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u044F \u0441\u0432\u0435\u0440\u044F\u044E\u0442\u0441\u044F \u0441 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u043E\u043C.',
      ctx: { page: '\u0421\u0442\u0440\u0430\u043D\u0438\u0446\u0430', code: '\u041A\u043E\u0434', viewing: '\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440' },
      typeLabel: '\u0422\u0438\u043F \u043F\u0440\u043E\u0431\u043B\u0435\u043C\u044B',
      types: ['\u041E\u043F\u0435\u0447\u0430\u0442\u043A\u0430 \u0438\u043B\u0438 \u0444\u043E\u0440\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u043A\u0430', '\u041F\u0435\u0440\u0435\u0432\u043E\u0434 (EN / RU / KK)', '\u0424\u0430\u043A\u0442\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0442\u043E\u0447\u043D\u043E\u0441\u0442\u044C', '\u0411\u0430\u0440\u044C\u0435\u0440 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E\u0441\u0442\u0438', '\u041D\u0435\u0440\u0430\u0431\u043E\u0447\u0430\u044F \u0441\u0441\u044B\u043B\u043A\u0430', '\u0414\u0440\u0443\u0433\u043E\u0435'],
      langLabel: '\u042F\u0437\u044B\u043A',
      langs: ['\u0410\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u0438\u0439', '\u0420\u0443\u0441\u0441\u043A\u0438\u0439', '\u041A\u0430\u0437\u0430\u0445\u0441\u043A\u0438\u0439', '\u041D\u0435 \u0437\u0430\u0432\u0438\u0441\u0438\u0442 \u043E\u0442 \u044F\u0437\u044B\u043A\u0430'],
      descLabel: '\u0427\u0442\u043E \u043D\u0443\u0436\u043D\u043E \u0438\u0441\u043F\u0440\u0430\u0432\u0438\u0442\u044C?',
      descPh: '\u041E\u043F\u0438\u0448\u0438\u0442\u0435 \u043F\u0440\u043E\u0431\u043B\u0435\u043C\u0443. \u041F\u043E \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 \u043F\u0440\u043E\u0446\u0438\u0442\u0438\u0440\u0443\u0439\u0442\u0435 \u0442\u043E\u0447\u043D\u044B\u0439 \u0442\u0435\u043A\u0441\u0442 \u0438 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0438\u0442\u0435 \u0438\u0441\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435.',
      emailLabel: '\u0412\u0430\u0448 e-mail <span class="opt">\u2014 \u043D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E, \u0435\u0441\u043B\u0438 \u0445\u043E\u0442\u0438\u0442\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u043E\u0442\u0432\u0435\u0442</span>',
      submit: '\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C',
      fine: '\u0420\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u044F \u043D\u0435 \u043D\u0443\u0436\u043D\u0430. \u041C\u044B \u0440\u0430\u0441\u0441\u043C\u0430\u0442\u0440\u0438\u0432\u0430\u0435\u043C \u043A\u0430\u0436\u0434\u043E\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435. \u0421\u043C. \u043D\u0430\u0448\u0443 <a href="legal.html#privacy">\u043F\u043E\u043B\u0438\u0442\u0438\u043A\u0443 \u043A\u043E\u043D\u0444\u0438\u0434\u0435\u043D\u0446\u0438\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u0438</a>.',
      thanksTitle: '\u0421\u043F\u0430\u0441\u0438\u0431\u043E',
      thanksBody: '\u0412\u0430\u0448\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u043E. \u0418\u0441\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u044F \u0441\u0432\u0435\u0440\u044F\u044E\u0442\u0441\u044F \u0441 \u043E\u043F\u0443\u0431\u043B\u0438\u043A\u043E\u0432\u0430\u043D\u043D\u043E\u0439 \u0440\u0430\u043C\u043A\u043E\u0439 \u043F\u0435\u0440\u0435\u0434 \u0432\u043D\u0435\u0441\u0435\u043D\u0438\u0435\u043C \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0439 \u2014 \u0435\u0441\u043B\u0438 \u0432\u044B \u0443\u043A\u0430\u0437\u0430\u043B\u0438 e-mail, \u043C\u044B \u0441\u043E\u043E\u0431\u0449\u0438\u043C \u043E \u0440\u0435\u0448\u0435\u043D\u0438\u0438.',
      close: '\u0417\u0430\u043A\u0440\u044B\u0442\u044C',
      langNames: { en: '\u0410\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u0438\u0439', ru: '\u0420\u0443\u0441\u0441\u043A\u0438\u0439', kz: '\u041A\u0430\u0437\u0430\u0445\u0441\u043A\u0438\u0439' }
    },
    kz: {
      fab: '\u0422\u04AF\u0437\u0435\u0442\u0443 \u04B1\u0441\u044B\u043D\u0443',
      eyebrow: '\u0414\u04D9\u043B\u0434\u0456\u043A\u0442\u0456 \u0441\u0430\u049B\u0442\u0430\u0443\u0493\u0430 \u043A\u04E9\u043C\u0435\u043A\u0442\u0435\u0441\u0456\u04A3\u0456\u0437',
      title: '\u0422\u04AF\u0437\u0435\u0442\u0443 \u04B1\u0441\u044B\u043D\u0443',
      sub: '\u049A\u0430\u0442\u0435 \u0442\u0435\u0440\u0443\u0434\u0456, \u043D\u0430\u049B\u0442\u044B \u049B\u0430\u0442\u0435\u043B\u0456\u043A\u0442\u0456, \u0434\u04B1\u0440\u044B\u0441 \u0435\u043C\u0435\u0441 \u0430\u0443\u0434\u0430\u0440\u043C\u0430\u043D\u044B \u043D\u0435\u043C\u0435\u0441\u0435 \u0436\u04B1\u043C\u044B\u0441 \u0456\u0441\u0442\u0435\u043C\u0435\u0439\u0442\u0456\u043D \u0441\u0456\u043B\u0442\u0435\u043C\u0435\u043D\u0456 \u0431\u0430\u0439\u049B\u0430\u0434\u044B\u04A3\u044B\u0437 \u0431\u0430? \u041D\u0435\u0433\u0435 \u043D\u0430\u0437\u0430\u0440 \u0430\u0443\u0434\u0430\u0440\u0443 \u043A\u0435\u0440\u0435\u043A\u0442\u0456\u0433\u0456\u043D \u0430\u0439\u0442\u044B\u04A3\u044B\u0437. \u0414\u0435\u0441\u043A\u0440\u0438\u043F\u0442\u043E\u0440 \u0442\u04B1\u0436\u044B\u0440\u044B\u043C\u0434\u0430\u0440\u044B \u0436\u0430\u0440\u0438\u044F\u043B\u0430\u043D\u0493\u0430\u043D \u0438\u043D\u0434\u0435\u043A\u0441\u0442\u0435\u043D \u0430\u043B\u044B\u043D\u0430\u0434\u044B, \u0441\u043E\u043D\u0434\u044B\u049B\u0442\u0430\u043D \u0442\u04AF\u0437\u0435\u0442\u0443\u043B\u0435\u0440 \u0434\u0435\u0440\u0435\u043A\u043A\u04E9\u0437\u0431\u0435\u043D \u0441\u0430\u043B\u044B\u0441\u0442\u044B\u0440\u044B\u043B\u0430\u0434\u044B.',
      ctx: { page: '\u0411\u0435\u0442', code: '\u041A\u043E\u0434', viewing: '\u041A\u04E9\u0440\u0443 \u0442\u0456\u043B\u0456' },
      typeLabel: '\u041C\u04D9\u0441\u0435\u043B\u0435 \u0442\u04AF\u0440\u0456',
      types: ['\u049A\u0430\u0442\u0435 \u0442\u0435\u0440\u0443 \u043D\u0435\u043C\u0435\u0441\u0435 \u0442\u04B1\u0436\u044B\u0440\u044B\u043C', '\u0410\u0443\u0434\u0430\u0440\u043C\u0430 (EN / RU / KK)', '\u041D\u0430\u049B\u0442\u044B\u043B\u044B\u049B', '\u049A\u043E\u043B\u0436\u0435\u0442\u0456\u043C\u0434\u0456\u043B\u0456\u043A \u043A\u0435\u0434\u0435\u0440\u0433\u0456\u0441\u0456', '\u0416\u04B1\u043C\u044B\u0441 \u0456\u0441\u0442\u0435\u043C\u0435\u0439\u0442\u0456\u043D \u0441\u0456\u043B\u0442\u0435\u043C\u0435', '\u0411\u0430\u0441\u049B\u0430'],
      langLabel: '\u049A\u0430\u0439 \u0442\u0456\u043B',
      langs: ['\u0410\u0493\u044B\u043B\u0448\u044B\u043D', '\u041E\u0440\u044B\u0441', '\u049A\u0430\u0437\u0430\u049B', '\u0422\u0456\u043B\u0433\u0435 \u049B\u0430\u0442\u044B\u0441\u044B \u0436\u043E\u049B'],
      descLabel: '\u041D\u0435\u043D\u0456 \u0442\u04AF\u0437\u0435\u0442\u0443 \u043A\u0435\u0440\u0435\u043A?',
      descPh: '\u041C\u04D9\u0441\u0435\u043B\u0435\u043D\u0456 \u0441\u0438\u043F\u0430\u0442\u0442\u0430\u04A3\u044B\u0437. \u041C\u04AF\u043C\u043A\u0456\u043D \u0431\u043E\u043B\u0441\u0430, \u043D\u0430\u049B\u0442\u044B \u043C\u04D9\u0442\u0456\u043D\u0434\u0456 \u043A\u0435\u043B\u0442\u0456\u0440\u0456\u043F, \u0442\u04AF\u0437\u0435\u0442\u0443\u0434\u0456 \u04B1\u0441\u044B\u043D\u044B\u04A3\u044B\u0437.',
      emailLabel: '\u0421\u0456\u0437\u0434\u0456\u04A3 e-mail <span class="opt">\u2014 \u043C\u0456\u043D\u0434\u0435\u0442\u0442\u0456 \u0435\u043C\u0435\u0441, \u0436\u0430\u0443\u0430\u043F \u049B\u0430\u043B\u0430\u0441\u0430\u04A3\u044B\u0437 \u0493\u0430\u043D\u0430</span>',
      submit: '\u0416\u0456\u0431\u0435\u0440\u0443',
      fine: '\u0422\u0456\u0440\u043A\u0435\u043B\u0443 \u049B\u0430\u0436\u0435\u0442 \u0435\u043C\u0435\u0441. \u0411\u0456\u0437 \u04D9\u0440\u0431\u0456\u0440 \u04B1\u0441\u044B\u043D\u044B\u0441\u0442\u044B \u049B\u0430\u0440\u0430\u0439\u043C\u044B\u0437. <a href="legal.html#privacy">\u049A\u04B1\u043F\u0438\u044F\u043B\u044B\u043B\u044B\u049B \u0441\u0430\u044F\u0441\u0430\u0442\u044B\u043D</a> \u049B\u0430\u0440\u0430\u04A3\u044B\u0437.',
      thanksTitle: '\u0420\u0430\u0445\u043C\u0435\u0442',
      thanksBody: '\u04B0\u0441\u044B\u043D\u044B\u0441\u044B\u04A3\u044B\u0437 \u049B\u0430\u0431\u044B\u043B\u0434\u0430\u043D\u0434\u044B. \u0422\u04AF\u0437\u0435\u0442\u0443\u043B\u0435\u0440 \u04E9\u0437\u0433\u0435\u0440\u0456\u0441 \u0435\u043D\u0433\u0456\u0437\u0456\u043B\u043C\u0435\u0441 \u0431\u04B1\u0440\u044B\u043D \u0436\u0430\u0440\u0438\u044F\u043B\u0430\u043D\u0493\u0430\u043D \u0436\u04AF\u0439\u0435\u043C\u0435\u043D \u0441\u0430\u043B\u044B\u0441\u0442\u044B\u0440\u044B\u043B\u0430\u0434\u044B \u2014 e-mail \u049B\u0430\u043B\u0434\u044B\u0440\u0441\u0430\u04A3\u044B\u0437, \u0448\u0435\u0448\u0456\u043C \u0442\u0443\u0440\u0430\u043B\u044B \u0445\u0430\u0431\u0430\u0440\u043B\u0430\u0439\u043C\u044B\u0437.',
      close: '\u0416\u0430\u0431\u0443',
      langNames: { en: '\u0410\u0493\u044B\u043B\u0448\u044B\u043D', ru: '\u041E\u0440\u044B\u0441', kz: '\u049A\u0430\u0437\u0430\u049B' }
    }
  };

  /* ---------- styles ---------- */
  var css = '' +
  '.cw-fab{position:fixed;right:24px;bottom:24px;z-index:900;display:inline-flex;align-items:center;gap:9px;' +
    'font-family:var(--sans,system-ui),sans-serif;font-size:13px;font-weight:600;color:var(--ink,#1A1815);' +
    'background:var(--paper,#FBF8F2);border:1px solid var(--rule,#D9CFBE);border-radius:999px;padding:10px 18px;' +
    'cursor:pointer;box-shadow:0 10px 26px -14px rgba(26,24,21,.32);transition:all .18s ease;}' +
  '.cw-fab:hover{border-color:var(--accent,#C8612E);transform:translateY(-2px);}' +
  '.cw-fab .cw-pen{width:14px;height:14px;flex:none;color:var(--accent-deep,#9E4A1E);}' +
  '@media(max-width:560px){.cw-fab{right:16px;bottom:16px;padding:10px 14px;}.cw-fab .cw-lbl{display:none;}}' +
  '.cw-foot-link{background:none;border:none;cursor:pointer;font:inherit;color:inherit;padding:0;}' +
  '.cw-foot-link:hover{color:var(--accent-deep,#9E4A1E);}' +
  '.cw-ov{position:fixed;inset:0;z-index:1000;display:none;align-items:flex-start;justify-content:center;' +
    'padding:6vh 20px 40px;background:rgba(26,24,21,.46);backdrop-filter:blur(3px);overflow-y:auto;}' +
  '.cw-ov.open{display:flex;}' +
  '.cw-card{width:100%;max-width:528px;background:var(--paper,#FBF8F2);border:1px solid var(--rule-soft,#E5DBC9);' +
    'border-radius:18px;box-shadow:0 40px 80px -28px rgba(26,24,21,.45);padding:34px 34px 30px;position:relative;opacity:1;' +
    'font-family:var(--sans,system-ui),sans-serif;animation:cwIn .22s ease;}' +
  '@keyframes cwIn{from{transform:translateY(10px);}to{transform:none;}}' +
  '.cw-x{position:absolute;top:18px;right:18px;width:34px;height:34px;border-radius:9px;border:1px solid var(--rule-soft,#E5DBC9);' +
    'background:none;cursor:pointer;color:var(--muted,#7A6E5C);font-size:18px;line-height:1;display:grid;place-items:center;transition:all .15s;}' +
  '.cw-x:hover{border-color:var(--accent,#C8612E);color:var(--ink,#1A1815);}' +
  '.cw-eyebrow{font-family:var(--mono,monospace);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent-deep,#9E4A1E);}' +
  '.cw-card h2{font-family:var(--serif,Georgia),serif;font-weight:400;font-size:25px;letter-spacing:-.02em;' +
    'color:var(--ink,#1A1815);margin:8px 0 6px;line-height:1.12;}' +
  '.cw-sub{font-size:13.5px;color:var(--muted,#7A6E5C);line-height:1.55;margin-bottom:18px;max-width:44ch;}' +
  '.cw-ctx{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:20px;}' +
  '.cw-chip{display:inline-flex;align-items:baseline;gap:6px;font-family:var(--mono,monospace);font-size:11px;' +
    'color:var(--ink-soft,#3A352C);background:var(--cream-deep,#EDE5D7);border:1px solid var(--rule-soft,#E5DBC9);' +
    'border-radius:999px;padding:5px 12px;}' +
  '.cw-chip b{color:var(--muted,#7A6E5C);font-weight:500;letter-spacing:.08em;text-transform:uppercase;font-size:9.5px;}' +
  '.cw-field{display:flex;flex-direction:column;gap:6px;margin-bottom:14px;}' +
  '.cw-field label{font-family:var(--mono,monospace);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#7A6E5C);}' +
  '.cw-field label .opt{color:var(--rule,#C9BBA4);}' +
  '.cw-field select,.cw-field input,.cw-field textarea{font-family:var(--sans,system-ui),sans-serif;font-size:14.5px;' +
    'color:var(--ink,#1A1815);background:#fff;border:1px solid var(--rule,#D9CFBE);border-radius:10px;padding:11px 13px;' +
    'width:100%;outline:none;transition:border-color .15s;}' +
  '.cw-field textarea{min-height:96px;resize:vertical;line-height:1.5;}' +
  '.cw-field select:focus,.cw-field input:focus,.cw-field textarea:focus{border-color:var(--accent,#C8612E);}' +
  '.cw-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;}' +
  '@media(max-width:480px){.cw-row{grid-template-columns:1fr;}.cw-card{padding:28px 22px 26px;}}' +
  '.cw-actions{display:flex;align-items:center;gap:14px;margin-top:20px;}' +
  '.cw-submit{font-family:var(--sans,system-ui),sans-serif;font-size:14px;font-weight:600;color:#fff;' +
    'background:var(--accent,#C8612E);border:1px solid var(--accent,#C8612E);border-radius:10px;padding:12px 22px;cursor:pointer;transition:all .18s;}' +
  '.cw-submit:hover{background:var(--accent-deep,#9E4A1E);border-color:var(--accent-deep,#9E4A1E);}' +
  '.cw-fine{font-size:12px;color:var(--muted,#7A6E5C);line-height:1.45;}' +
  '.cw-fine a{color:var(--accent-deep,#9E4A1E);}' +
  '.cw-thanks{display:none;text-align:center;padding:14px 6px 6px;}' +
  '.cw-card.done .cw-thanks{display:block;}' +
  '.cw-card.done .cw-form,.cw-card.done .cw-ctx,.cw-card.done .cw-eyebrow,.cw-card.done>h2,.cw-card.done .cw-sub{display:none;}' +
  '.cw-tick{width:54px;height:54px;border-radius:50%;background:var(--accent-soft,#F3E3D6);color:var(--accent-deep,#9E4A1E);' +
    'display:grid;place-items:center;margin:0 auto 18px;font-size:26px;}' +
  '.cw-thanks h2{font-family:var(--serif,Georgia),serif;font-weight:400;font-size:24px;letter-spacing:-.02em;color:var(--ink,#1A1815);margin-bottom:8px;}' +
  '.cw-thanks p{font-size:14px;color:var(--muted,#7A6E5C);line-height:1.6;max-width:40ch;margin:0 auto 8px;}' +
  '.cw-thanks .cw-submit{margin-top:18px;}';

  var style = document.createElement('style');
  style.id = 'cw-styles';
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- markup ---------- */
  var pen = '<svg class="cw-pen" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

  var fab = document.createElement('button');
  fab.className = 'cw-fab';
  fab.type = 'button';
  fab.setAttribute('aria-haspopup', 'dialog');
  fab.innerHTML = pen + '<span class="cw-lbl"></span>';
  document.body.appendChild(fab);

  var ov = document.createElement('div');
  ov.className = 'cw-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-labelledby', 'cw-title');
  ov.innerHTML =
    '<div class="cw-card">' +
      '<button class="cw-x" type="button" aria-label="Close">&times;</button>' +
      '<span class="cw-eyebrow"></span>' +
      '<h2 id="cw-title"></h2>' +
      '<p class="cw-sub"></p>' +
      '<div class="cw-ctx" id="cw-ctx"></div>' +
      '<form class="cw-form" id="cw-form" novalidate>' +
        '<div class="cw-row">' +
          '<div class="cw-field">' +
            '<label for="cw-type" data-k="typeLabel"></label>' +
            '<select id="cw-type" required>' +
              '<option value="Typo or wording"></option>' +
              '<option value="Translation"></option>' +
              '<option value="Factual accuracy"></option>' +
              '<option value="Accessibility"></option>' +
              '<option value="Broken link"></option>' +
              '<option value="Something else"></option>' +
            '</select>' +
          '</div>' +
          '<div class="cw-field">' +
            '<label for="cw-lang" data-k="langLabel"></label>' +
            '<select id="cw-lang">' +
              '<option value="en"></option>' +
              '<option value="ru"></option>' +
              '<option value="kz"></option>' +
              '<option value="none"></option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="cw-field">' +
          '<label for="cw-desc" data-k="descLabel"></label>' +
          '<textarea id="cw-desc" required></textarea>' +
        '</div>' +
        '<div class="cw-field">' +
          '<label for="cw-email" id="cw-email-label"></label>' +
          '<input id="cw-email" type="email" autocomplete="email" placeholder="you@school.kz">' +
        '</div>' +
        '<div class="cw-actions">' +
          '<button class="cw-submit" type="submit" id="cw-send"></button>' +
          '<p class="cw-fine"></p>' +
        '</div>' +
      '</form>' +
      '<div class="cw-thanks" role="status">' +
        '<div class="cw-tick" aria-hidden="true">\u2713</div>' +
        '<h2 id="cw-thanks-title"></h2>' +
        '<p id="cw-thanks-body"></p>' +
        '<button class="cw-submit" type="button" id="cw-close2"></button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(ov);

  var card = ov.querySelector('.cw-card');
  var ctxWrap = ov.querySelector('#cw-ctx');
  var form = ov.querySelector('#cw-form');
  var langSel = ov.querySelector('#cw-lang');
  var typeSel = ov.querySelector('#cw-type');
  var lastFocus = null;
  var footBtn = null;

  /* ---------- language ---------- */
  function activeLang() {
    var b = document.querySelector('.lang button.on, .lang button.active, [data-lang].on');
    if (b && b.dataset && b.dataset.lang) return norm(b.dataset.lang);
    return norm(document.documentElement.getAttribute('lang') || 'en');
  }
  function norm(c) { c = (c || 'en').toLowerCase(); return c === 'kk' ? 'kz' : (I18N[c] ? c : 'en'); }

  function applyLang(code) {
    var t = I18N[norm(code)];
    fab.querySelector('.cw-lbl').textContent = t.fab;
    fab.setAttribute('aria-label', t.fab);
    ov.querySelector('.cw-eyebrow').textContent = t.eyebrow;
    ov.querySelector('#cw-title').textContent = t.title;
    ov.querySelector('.cw-sub').textContent = t.sub;
    ov.querySelector('[data-k="typeLabel"]').textContent = t.typeLabel;
    ov.querySelector('[data-k="langLabel"]').textContent = t.langLabel;
    ov.querySelector('[data-k="descLabel"]').textContent = t.descLabel;
    ov.querySelector('#cw-email-label').innerHTML = t.emailLabel;
    ov.querySelector('#cw-desc').setAttribute('placeholder', t.descPh);
    ov.querySelector('#cw-send').textContent = t.submit;
    ov.querySelector('.cw-fine').innerHTML = t.fine;
    ov.querySelector('#cw-thanks-title').textContent = t.thanksTitle;
    ov.querySelector('#cw-thanks-body').textContent = t.thanksBody;
    ov.querySelector('#cw-close2').textContent = t.close;
    var topts = typeSel.options, tl = t.types;
    for (var i = 0; i < topts.length && i < tl.length; i++) topts[i].textContent = tl[i];
    var lopts = langSel.options, ll = t.langs;
    for (var j = 0; j < lopts.length && j < ll.length; j++) lopts[j].textContent = ll[j];
    if (footBtn) footBtn.textContent = t.fab;
    if (ctxWrap.childNodes.length) buildContext();
  }

  /* ---------- context detection ---------- */
  function pageName() {
    var h1 = document.querySelector('main h1, .hero h1, h1');
    if (h1) {
      var t = h1.textContent.replace(/\s+/g, ' ').trim();
      if (t) return t.length > 56 ? t.slice(0, 53) + '\u2026' : t;
    }
    return (document.title || 'This page').split('\u2014')[0].split('\u2014')[0].trim();
  }
  function descriptorCode() {
    var nodes = document.querySelectorAll('.dcode, .sc-code, .sd-head .code, .sd-deschead .dc, .bar-code, .sd-toc .tc');
    var re = /\b\d{1,2}(?:\.\d+){1,3}\b/;
    for (var i = 0; i < nodes.length; i++) {
      var m = (nodes[i].textContent || '').match(re);
      if (m) return m[0];
    }
    return null;
  }
  function buildContext() {
    var lang = activeLang();
    var t = I18N[lang];
    var chips = [];
    chips.push('<span class="cw-chip"><b>' + t.ctx.page + '</b> ' + escapeHtml(pageName()) + '</span>');
    var code = descriptorCode();
    if (code) chips.push('<span class="cw-chip"><b>' + t.ctx.code + '</b> ' + escapeHtml(code) + '</span>');
    chips.push('<span class="cw-chip"><b>' + t.ctx.viewing + '</b> ' + (t.langNames[lang] || t.langNames.en) + '</span>');
    ctxWrap.innerHTML = chips.join('');
    if (I18N[lang]) langSel.value = lang;
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------- open / close ---------- */
  function open() {
    card.classList.remove('done');
    form.reset();
    applyLang(activeLang());
    buildContext();
    ov.classList.add('open');
    document.body.style.overflow = 'hidden';
    lastFocus = document.activeElement;
    setTimeout(function () { typeSel.focus(); }, 40);
  }
  function close() {
    ov.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  fab.addEventListener('click', open);
  ov.querySelector('.cw-x').addEventListener('click', close);
  ov.querySelector('#cw-close2').addEventListener('click', close);
  ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && ov.classList.contains('open')) close();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var desc = ov.querySelector('#cw-desc');
    if (!desc.value.trim()) { desc.focus(); desc.style.borderColor = 'var(--accent,#C8612E)'; return; }
    card.classList.add('done');
    ov.scrollTop = 0;
  });

  /* ---------- follow the site language toggle ---------- */
  var mo = new MutationObserver(function () { applyLang(activeLang()); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.lang button, [data-lang]')) {
      setTimeout(function () { applyLang(activeLang()); }, 0);
    }
  });

  /* ---------- footer link ---------- */
  function addFooterLink() {
    var anchor = document.querySelector('a[href="legal.html#privacy"], a[href="legal.html#accessibility"], a[href="legal.html#terms"]');
    if (!anchor || !anchor.parentNode) return;
    if (anchor.parentNode.querySelector('.cw-foot-link')) return;
    footBtn = document.createElement('button');
    footBtn.type = 'button';
    footBtn.className = 'cw-foot-link';
    footBtn.addEventListener('click', open);
    anchor.parentNode.insertBefore(footBtn, anchor);
    applyLang(activeLang());
  }

  /* ---------- init ---------- */
  applyLang(activeLang());
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addFooterLink);
  } else {
    addFooterLink();
  }
})();
