const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { buildSlideStyles } = require('./playScreenshots/slideStyles');
const {
  renderStatusBar,
  renderReaderCommentariesScreen,
  renderReaderDarkModeScreen,
  renderCleanNotificationsScreen,
  renderPersonalTrackScreen,
  renderSiyumShareScreen,
} = require('./playScreenshots/mockScreens');
const { SLIDES_CONFIG } = require('./playScreenshots/slidesConfig');

const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT_DIR, 'assets', 'play-screenshots');

function findBrowserExecutable() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error('Could not find Chrome or Edge executable for headless rendering');
}

function fileToDataUri(relPath, mimeType) {
  const fullPath = path.join(ROOT_DIR, relPath);
  const buffer = fs.readFileSync(fullPath);
  return `data:${mimeType};base64,${buffer.toString('base64')}`;
}

function renderScreenInner(slide, appIconDataUri) {
  if (slide.sourceType === 'image') {
    const imgDataUri = fileToDataUri(slide.imagePath, 'image/jpeg');
    const cropTop = slide.cropTop || 44;
    const headerOverlayHtml = slide.headerOverlay
      ? `
        <div class="photo-header-overlay" style="height: ${slide.headerOverlay.height}px;">
          <div class="photo-header-title-row">
            <span class="photo-header-bar"></span>
            <div class="photo-header-title">${slide.headerOverlay.title}</div>
          </div>
          <div class="photo-header-sub">${slide.headerOverlay.subtitle}</div>
        </div>
      `
      : '';
    return `
      ${renderStatusBar(slide.statusBarVariant)}
      ${headerOverlayHtml}
      <div class="photo-viewport">
        <img class="screen-photo" style="margin-top: -${cropTop}px;" src="${imgDataUri}" alt="${slide.headline}" />
      </div>
    `;
  }

  switch (slide.mockKey) {
    case 'readerCommentaries':
      return renderReaderCommentariesScreen();
    case 'readerDarkMode':
      return renderReaderDarkModeScreen();
    case 'notifications':
      return renderCleanNotificationsScreen();
    case 'personalTrack':
      return renderPersonalTrackScreen();
    case 'siyumShare':
      return renderSiyumShareScreen(appIconDataUri);
    default:
      throw new Error(`Unknown mockKey: ${slide.mockKey}`);
  }
}

function buildSlideHtml(slide, appIconDataUri) {
  const themeClass = slide.theme === 'dark' ? 'theme-dark' : 'theme-light';
  const screenDarkClass = slide.screenDark || slide.theme === 'dark' ? 'screen-dark' : '';
  const innerHtml = renderScreenInner(slide, appIconDataUri);

  return `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>${buildSlideStyles()}</style>
</head>
<body>
  <div class="canvas ${themeClass}">
    <div class="bg-glow"></div>
    <div class="header-block">
      <div class="badge-pill">${slide.badge}</div>
      <h1 class="headline">${slide.headline}</h1>
      <p class="subtitle">${slide.subtitle}</p>
    </div>
    <div class="phone-stage">
      <div class="phone-frame">
        <div class="phone-screen ${screenDarkClass}">
          ${innerHtml}
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function main() {
  const browserPath = findBrowserExecutable();
  const appIconDataUri = fileToDataUri('assets/icon.png', 'image/png');
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'play-slides-'));
  const userDataDir = path.join(tempDir, 'profile');
  fs.mkdirSync(userDataDir, { recursive: true });

  try {
    for (const slide of SLIDES_CONFIG) {
      const htmlPath = path.join(tempDir, `${slide.fileName}.html`);
      const outPath = path.join(OUTPUT_DIR, slide.fileName);
      fs.writeFileSync(htmlPath, buildSlideHtml(slide, appIconDataUri), 'utf8');

      const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
      execFileSync(
        browserPath,
        [
          '--headless=new',
          '--disable-gpu',
          '--no-sandbox',
          '--hide-scrollbars',
          '--force-device-scale-factor=1',
          '--window-size=1080,1920',
          `--user-data-dir=${userDataDir}`,
          `--screenshot=${outPath}`,
          fileUrl,
        ],
        { stdio: 'pipe' }
      );
      console.log(`Generated ${slide.fileName}`);
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main();
