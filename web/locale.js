// Shared by the game, the offline privacy page and the old-WebView notice.
// Keep this small bootstrap compatible with pre-Chrome-88 WebViews.
var Language = (function () {
  'use strict';
  var key = 'puzzley:language';
  var mode = 'system';
  var saved = true;
  try {
    var value = localStorage.getItem(key);
    if (Object.prototype.hasOwnProperty.call(languageNames, value)) mode = value;
  } catch (_) { /* System remains available without storage. */ }

  function system() {
    var tags = window.puzzleyAndroidLocales || navigator.languages || [];
    if (!tags.length) tags = [navigator.language || ''];
    for (var i = 0; i < tags.length; i++) {
      var family = tags[i].toLowerCase().split(/[-_]/)[0];
      if (family === 'fil') family = 'tl';
      if (family === 'no') family = 'nb';
      if (family === 'in') family = 'id';
      if (Object.prototype.hasOwnProperty.call(languageNames, family)) return family;
    }
    return 'en';
  }

  function refresh() {
    var lang = mode === 'system' ? system() : mode;
    document.documentElement.lang = lang;
    document.documentElement.dir = /^(ar|fa|ur)$/.test(lang) ? 'rtl' : 'ltr';
    var policy = document.querySelector('main > section[data-language]');
    if (policy && translations[lang] && !document.querySelector('section[lang="' + lang + '"]')) {
      var section = document.createElement('section');
      section.setAttribute('data-language', '');
      section.lang = lang;
      var strings = translations[lang];
      var paragraphs = ['Privacy policy', 'The game works offline. No accounts, ads, analytics or purchases. No personal data is collected, sent or shared.',
        'Photos are optional. Images from the system camera or picker are processed locally for this session. Originals stay unchanged. Android stores temporary camera copies in a private cache and deletes older copies on a later launch.',
        'Progress, best scores and language are saved locally. The age group only changes the timer. Clear progress in Options or uninstall to remove local data.'];
      paragraphs.forEach(function (key, index) {
        var item = document.createElement(index ? 'p' : 'h1');
        item.textContent = strings[key];
        section.appendChild(item);
      });
      var contact = document.createElement('p');
      contact.textContent = strings['Privacy questions'] + ' · TIMEL.ES SRL · office@timel.es';
      section.appendChild(contact);
      policy.parentNode.appendChild(section);
    }
    var sections = document.querySelectorAll('[data-language]');
    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      section.hidden = section.lang !== lang;
      if (!section.hidden && section.querySelector('h1')) document.title = section.querySelector('h1').textContent;
    }
    if (api.onchange) api.onchange(lang, mode, saved);
  }

  function select(next) {
    if (next !== 'system' && !Object.prototype.hasOwnProperty.call(languageNames, next)) return;
    mode = next;
    try {
      if (mode === 'system') localStorage.removeItem(key);
      else localStorage.setItem(key, mode);
      saved = true;
    } catch (_) { saved = false; }
    refresh();
  }

  // The original bilingual pairs are also used by the artwork and save tests.
  // Never use a translated label as an identifier.
  function text(pair) {
    var lang = document.documentElement.lang;
    if (lang === 'ro') return pair[1];
    if (lang === 'en') return pair[0];
    return translations[lang][pair[0]] || pair[0];
  }

  var api = {text: text, names: languageNames, select: select, refresh: refresh};
  window.addEventListener('languagechange', refresh);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) refresh();
  });
  refresh();
  return api;
})();
