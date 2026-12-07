function applyLang(lang) {
  const isEn = window.applyPrivacyDocumentLang(lang);

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const active = btn.getAttribute('data-lang') === lang;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  const hePanel = document.getElementById('privacy-he');
  const enPanel = document.getElementById('privacy-en');
  if (hePanel) hePanel.hidden = isEn;
  if (enPanel) enPanel.hidden = !isEn;
}

function langFromHash() {
  return location.hash === '#en' ? 'en' : 'he';
}

applyLang(langFromHash());

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', (event) => {
    event.preventDefault();
    const lang = btn.getAttribute('data-lang');
    const nextHash = `#${lang}`;
    if (location.hash !== nextHash) {
      history.pushState(null, '', nextHash);
    }
    applyLang(lang);
    window.scrollTo(0, 0);
  });
});

window.addEventListener('popstate', () => {
  applyLang(langFromHash());
});
