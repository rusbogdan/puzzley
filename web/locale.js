// Shared by the game, the offline privacy page and the old-WebView notice.
// Keep this small bootstrap compatible with pre-Chrome-88 WebViews.
var Language = (function () {
  'use strict';
  var key = 'puzzley:language';
  var mode = 'system';
  var saved = true;
  try {
    var value = localStorage.getItem(key);
    if (value === 'en' || value === 'ro') mode = value;
  } catch (_) { /* System remains available without storage. */ }

  function system() {
    var tags = window.puzzleyAndroidLocales || navigator.languages || [];
    if (!tags.length) tags = [navigator.language || ''];
    for (var i = 0; i < tags.length; i++) {
      var family = tags[i].toLowerCase().split(/[-_]/)[0];
      if (family === 'ro' || family === 'en') return family;
    }
    return 'en';
  }

  function refresh() {
    var lang = mode === 'system' ? system() : mode;
    document.documentElement.lang = lang;
    var sections = document.querySelectorAll('[data-language]');
    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      section.hidden = section.lang !== lang;
      if (!section.hidden && section.querySelector('h1')) document.title = section.querySelector('h1').textContent;
    }
    if (api.onchange) api.onchange(lang, mode, saved);
  }

  function select(next) {
    if (['en','ro','system'].indexOf(next) < 0) return;
    mode = next;
    try {
      if (mode === 'system') localStorage.removeItem(key);
      else localStorage.setItem(key, mode);
      saved = true;
    } catch (_) { saved = false; }
    refresh();
  }

  var api = {select: select, refresh: refresh};
  window.addEventListener('languagechange', refresh);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) refresh();
  });
  refresh();
  return api;
})();
