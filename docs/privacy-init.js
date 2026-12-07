window.applyPrivacyDocumentLang = (lang) => {
  const isEn = lang === 'en';
  document.documentElement.lang = isEn ? 'en' : 'he';
  document.documentElement.dir = isEn ? 'ltr' : 'rtl';
  document.documentElement.classList.toggle('lang-en', isEn);
  document.documentElement.classList.toggle('lang-he', !isEn);
  return isEn;
};

window.applyPrivacyDocumentLang(location.hash === '#en' ? 'en' : 'he');
