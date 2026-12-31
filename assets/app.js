(function () {
  'use strict';

  var STORAGE_KEY = 'site-lang';
  var currentLang = 'zh';

  function dictionary(lang) {
    return window.I18N[lang] || window.I18N.zh;
  }

  function t(key) {
    var value = dictionary(currentLang)[key];
    return value === undefined ? key : value;
  }

  function applyLang(lang, persist) {
    currentLang = lang === 'en' ? 'en' : 'zh';
    var dict = dictionary(currentLang);

    document.documentElement.setAttribute('data-lang', currentLang);
    document.documentElement.setAttribute('lang', currentLang === 'zh' ? 'zh-CN' : 'en');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var value = dict[el.getAttribute('data-i18n')];
      if (value !== undefined) el.textContent = value;
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var parts = pair.split(':');
        if (parts.length !== 2) return;
        var value = dict[parts[1]];
        if (value !== undefined) el.setAttribute(parts[0], value);
      });
    });

    if (dict['site.title']) document.title = dict['site.title'];

    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, currentLang); } catch (err) {}
    }
  }

  function readSavedLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'zh' || saved === 'en') return saved;
    } catch (err) {}
    return 'zh';
  }

  function initLangToggle() {
    var toggle = document.getElementById('lang-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', function () {
      applyLang(currentLang === 'zh' ? 'en' : 'zh', true);
    });
  }

  function initNav() {
    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('primary-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.tagName !== 'A') return;
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  }

  function legacyCopy(text, done) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); done(); } catch (err) {}
    document.body.removeChild(area);
  }

  function initCopy() {
    var button = document.getElementById('copy-wechat');
    var value = document.getElementById('wechat-value');
    if (!button || !value) return;

    var timer = null;

    function reset() {
      button.textContent = t('contact.copy');
    }

    function success() {
      button.textContent = t('contact.copied');
      if (timer) clearTimeout(timer);
      timer = setTimeout(reset, 1600);
    }

    button.addEventListener('click', function () {
      var text = value.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(success, function () {
          legacyCopy(text, success);
        });
      } else {
        legacyCopy(text, success);
      }
    });
  }

  applyLang(readSavedLang(), false);
  initLangToggle();
  initNav();
  initCopy();
})();
