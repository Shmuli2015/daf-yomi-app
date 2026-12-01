(function () {
  var isEn = location.hash === '#en';
  document.documentElement.lang = isEn ? 'en' : 'he';
  document.documentElement.dir = isEn ? 'ltr' : 'rtl';
  document.documentElement.classList.toggle('lang-en', isEn);
  document.documentElement.classList.toggle('lang-he', !isEn);
})();
