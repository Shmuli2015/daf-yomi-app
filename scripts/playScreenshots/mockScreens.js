function renderStatusBar(variant) {
  return `
    <div class="clean-status-bar ${variant}">
      <span class="sb-time">09:00</span>
      <span class="sb-camera"></span>
      <div class="sb-icons">
        <svg width="26" height="20" viewBox="0 0 26 20" fill="currentColor">
          <rect x="1" y="13" width="4" height="6" rx="1.5"/>
          <rect x="7" y="9" width="4" height="10" rx="1.5"/>
          <rect x="13" y="5" width="4" height="14" rx="1.5"/>
          <rect x="19" y="1" width="4" height="18" rx="1.5"/>
        </svg>
        <svg width="24" height="20" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
          <path d="M2 7C7.5 2 16.5 2 22 7"/>
          <path d="M6 11.5C9.5 8.5 14.5 8.5 18 11.5"/>
          <circle cx="12" cy="16.5" r="1.8" fill="currentColor" stroke="none"/>
        </svg>
        <svg width="34" height="18" viewBox="0 0 34 18" fill="none">
          <rect x="1" y="1.5" width="28" height="15" rx="4" stroke="currentColor" stroke-width="2"/>
          <rect x="4" y="4.5" width="22" height="9" rx="2" fill="currentColor"/>
          <rect x="30.5" y="6" width="2.5" height="6" rx="1" fill="currentColor"/>
        </svg>
      </div>
    </div>
  `;
}

function renderTabBar(activeKey) {
  const tabs = [
    {
      key: 'home',
      label: 'ראשי',
      icon: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/>',
    },
    {
      key: 'calendar',
      label: 'לוח שנה',
      icon: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    },
    {
      key: 'shas',
      label: 'ש״ס',
      icon: '<path d="M4 20V10M10 20V4M16 20v-7M22 20v-12"/>',
    },
    {
      key: 'settings',
      label: 'הגדרות',
      icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/>',
    },
  ];

  return `
    <div class="tab-bar">
      ${tabs
        .map(
          (tab) => `
          <div class="tab-item ${tab.key === activeKey ? 'active' : ''}">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              ${tab.icon}
            </svg>
            <span>${tab.label}</span>
          </div>
        `
        )
        .join('')}
    </div>
  `;
}

function renderReaderCommentariesScreen() {
  return `
    ${renderStatusBar('sb-white')}
    <div class="app-ui ui-white">
      <div class="reader-top-bar">
        <div class="reader-icon-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </div>
        <div class="reader-title-block">
          <div class="reader-masechet">ערכין</div>
          <div class="reader-daf">דף י״ג ע״א</div>
        </div>
        <div class="reader-icon-btn done">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
        </div>
      </div>

      <div class="reader-tabs">
        <div class="reader-tab active">גמרא</div>
        <div class="reader-tab">שטיינזלץ</div>
        <div class="reader-tab">חברותא</div>
      </div>

      <div class="reader-tools">
        <span class="tool-pill">Aa ניקוד</span>
        <div style="display:flex; gap:10px; align-items:center;">
          <span class="tool-circle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          </span>
          <span class="tool-circle">⇅</span>
          <span class="tool-circle">?</span>
          <span class="tool-circle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2.2" fill="currentColor"/></svg>
          </span>
        </div>
      </div>

      <div class="reader-body">
        <div class="daf-heading">ערכין י״ג א</div>
        <div class="gemara-text">
          בָּא חָרִים וְנָטַל חֶלְקוֹ וְחֵלֶק חֲבֵירָיו שֵׁשׁ, וְכֵן פַּשְׁחוּר וְכֵן אִמֵּר. הִתְקִינוּ נְבִיאִים שֶׁבֵּינֵיהֶם שֶׁאֲפִילּוּ יְהוֹיָרִיב רֹאשׁ מִשְׁמָרוֹת עוֹלֶה, לֹא יִדְחֶה יְדַעְיָה מִמְּקוֹמוֹ, אֶלָּא יְדַעְיָה עִיקָּר וִיהוֹיָרִיב טָפֵל לוֹ.
        </div>

        <div class="commentary-toggle-row">
          <span class="commentary-toggle-pill">3 פירושים (רש״י, תוספות, שטיינזלץ) ▲</span>
        </div>

        <div class="commentary-box">
          <div class="chip-row">
            <span class="filter-chip active">הכל</span>
            <span class="filter-chip">רש״י</span>
            <span class="filter-chip">תוספות</span>
            <span class="filter-chip">שטיינזלץ</span>
          </div>
          <div>
            <div class="commentary-item-title">רש״י</div>
            <div class="commentary-item-text">
              <span class="commentary-dh">אפילו יהויריב עולה:</span> מבבל לירושלים, שהיה ראש המשמרות בבית ראשון, לא ידחה ידעיה ממקומו שעלה תחילה בבניין בית שני.
            </div>
          </div>
          <div style="border-top: 1px solid rgba(180,83,9,0.16); padding-top: 12px;">
            <div class="commentary-item-title">תוספות</div>
            <div class="commentary-item-text">
              <span class="commentary-dh">בא חרים ונטל חלקו:</span> שחילקו ארבע המשמרות שעלו מן הגולה לעשרים וארבע משמרות כסדר בית ראשון.
            </div>
          </div>
        </div>

        <div class="gemara-text" style="font-size: 30px;">
          רַב אָשֵׁי אָמַר: הָנָךְ שִׁית שְׁנֵי עַד דְּסָלֵיק עֶזְרָא וּמַקְדִּישׁ לָא קָא חָשֵׁיב לְהוּ.
        </div>

        <div class="gemara-text" style="font-size: 30px; opacity: 0.92;">
          דִּכְתִיב: "בֵּאדַיִן בְּטֵלַת עֲבִידַת בֵּית אֱלָהָא דִּי בִירוּשְׁלֵם", וּכְתִיב: "וְשֵׁיצִיא בַּיְתָה דְנָה עַד יוֹם תְּלָתָה לִירַח אֲדָר".
        </div>
      </div>

      <div class="reader-footer">
        <span style="display:inline-flex; align-items:center; gap:8px;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C9963C" stroke-width="2.6" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
          עמוד קודם
        </span>
        <span style="display:inline-flex; align-items:center; gap:8px;">
          עמוד הבא
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C9963C" stroke-width="2.6" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>
        </span>
      </div>
    </div>
  `;
}

function renderReaderDarkModeScreen() {
  return `
    ${renderStatusBar('sb-dark')}
    <div class="app-ui ui-dark">
      <div class="reader-top-bar">
        <div class="reader-icon-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </div>
        <div class="reader-title-block">
          <div class="reader-masechet">ערכין</div>
          <div class="reader-daf">דף י״ג ע״א • שמור לאופליין</div>
        </div>
        <div class="reader-icon-btn done">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
        </div>
      </div>

      <div class="reader-tabs">
        <div class="reader-tab">גמרא</div>
        <div class="reader-tab active">שטיינזלץ</div>
        <div class="reader-tab">חברותא</div>
      </div>

      <div class="reader-tools">
        <span class="tool-pill">מצב כהה</span>
        <div style="display:flex; gap:10px; align-items:center;">
          <span class="tool-circle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          </span>
          <span class="tool-circle">⇅</span>
          <span class="tool-circle">?</span>
          <span class="tool-circle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2.2" fill="currentColor"/></svg>
          </span>
        </div>
      </div>

      <div class="reader-body" style="gap: 20px;">
        <div class="daf-heading">ביאור שטיינזלץ • ערכין י״ג א</div>

        <div class="steinsaltz-explain">
          <span class="steinsaltz-bold">בא חרים ונטל חלקו וחלק חביריו שש</span> משמרות, <span class="steinsaltz-bold">וכן פשחור וכן אמר</span>, עד שנשלמו עשרים וארבע משמרות כהונה.
        </div>

        <div class="steinsaltz-explain">
          <span class="steinsaltz-bold">התקינו נביאים שביניהם</span>, חגי זכריה ומלאכי, <span class="steinsaltz-bold">שאפילו יהויריב ראש משמרות עולה</span> מן הגולה לארץ ישראל, <span class="steinsaltz-bold">לא ידחה ידעיה ממקומו</span> שזכה להיות ראשון, <span class="steinsaltz-bold">אלא ידעיה עיקר ויהויריב טפל לו</span>.
        </div>

        <div class="commentary-box">
          <div class="commentary-item-title">נוח לקריאה בלילה וללא אינטרנט</div>
          <div style="font-size: 22px; line-height: 1.5; color: #E4E4E7;">
            התאמת מצב בהיר, ספיה או כהה, גלילה אוטומטית ושמירת מקום עצירה בכל דף.
          </div>
        </div>

        <div class="steinsaltz-explain">
          <span class="steinsaltz-bold">רב אשי אמר:</span> אותן שש שנים <span class="steinsaltz-bold">עד דסליק עזרא ומקדיש</span> את המקדש, לא חשבו אותן במניין השמיטין והיובלות.
        </div>

        <div class="steinsaltz-explain" style="opacity: 0.9;">
          <span class="steinsaltz-bold">דכתיב:</span> באדין בטלת עבידת בית אלהא די בירושלים, וכתיב: ושיציא ביתה דנה עד יום תלתה לירח אדר.
        </div>
      </div>

      <div class="reader-footer">
        <span style="display:inline-flex; align-items:center; gap:8px;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C9963C" stroke-width="2.6" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
          עמוד קודם
        </span>
        <span style="display:inline-flex; align-items:center; gap:8px;">
          עמוד הבא
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C9963C" stroke-width="2.6" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>
        </span>
      </div>
    </div>
  `;
}

function renderCleanNotificationsScreen() {
  return `
    ${renderStatusBar('sb-warm')}
    <div class="app-ui ui-warm">
      <div class="screen-header">
        <div class="screen-title-row">
          <span class="title-accent-bar"></span>
          <div class="screen-title">הגדרות</div>
        </div>
        <div class="screen-subtitle">התראות, חוויית קריאה ומסלול לימוד</div>
      </div>

      <div class="card">
        <div class="card-row">
          <div class="row-main">
            <div class="icon-circle">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            </div>
            <div>
              <div class="row-title">התראות ותזכורות</div>
              <div class="row-desc">יומי בשעה 09:00</div>
            </div>
          </div>
          <span style="color:#64748B; font-size:22px;">▲</span>
        </div>

        <div class="card-row">
          <div class="row-main">
            <div class="icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/></svg>
            </div>
            <div>
              <div class="row-title">תזכורת יומית</div>
              <div class="row-desc">קבל התראה בשעה היעודה</div>
            </div>
          </div>
          <div class="toggle-switch on"><div class="toggle-knob"></div></div>
        </div>

        <div class="seg-control">
          <div class="seg-btn active">כל יום</div>
          <div class="seg-btn">לפי ימים</div>
        </div>

        <div class="card-row">
          <div class="row-main">
            <div class="icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            </div>
            <div>
              <div class="row-title">זמן ההתראה</div>
              <div class="row-desc">מתי תרצה ללמוד כל יום?</div>
            </div>
          </div>
          <span class="value-pill">09:00</span>
        </div>

        <div class="card-row">
          <div class="row-main">
            <div class="icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
            </div>
            <div>
              <div class="row-title">צליל התראה</div>
              <div class="row-desc">השמעת צליל עם התזכורת היומית</div>
            </div>
          </div>
          <div class="toggle-switch on"><div class="toggle-knob"></div></div>
        </div>

        <div class="card-row">
          <div class="row-main">
            <div class="icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            </div>
            <div>
              <div class="row-title">פתיחת הדף מהתראה</div>
              <div class="row-desc">לחיצה פותחת ישר את הדף היומי בקורא</div>
            </div>
          </div>
          <div class="toggle-switch on"><div class="toggle-knob"></div></div>
        </div>

        <div class="card-row">
          <div class="row-main">
            <div class="icon-circle success">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6L9 17l-5-5"/></svg>
            </div>
            <div>
              <div class="row-title">תזכורות מדויקות</div>
              <div class="row-desc">התזכורת תגיע בדיוק בזמן שבחרת</div>
            </div>
          </div>
          <span class="value-pill success">פעיל</span>
        </div>
      </div>

      <div class="card" style="margin-bottom: 14px;">
        <div class="card-row">
          <div class="row-main">
            <div class="icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            </div>
            <div>
              <div class="row-title">חוויית קריאה ולימוד</div>
              <div class="row-desc">גמרא, בהיר, גופן 22, שמירה אופליין</div>
            </div>
          </div>
          <span style="color:#64748B; font-size:22px;">▼</span>
        </div>
      </div>

      <div class="card" style="margin-bottom: 12px;">
        <div class="card-row">
          <div class="row-main">
            <div class="icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </div>
            <div>
              <div class="row-title">גיבוי ופרטיות</div>
              <div class="row-desc">גיבוי אוטומטי פעיל • שמירה במכשיר בלבד</div>
            </div>
          </div>
          <span style="color:#64748B; font-size:22px;">▼</span>
        </div>
      </div>

      ${renderTabBar('settings')}
    </div>
  `;
}

function renderPersonalTrackScreen() {
  return `
    ${renderStatusBar('sb-warm')}
    <div class="app-ui ui-warm">
      <div class="personal-header">
        <div class="personal-title">הלימוד שלי</div>
        <div class="personal-date">כ׳ כסלו תשפ״ז • יום שני</div>
        <div class="pace-chip">קצב אישי: דף ליום • ימים א׳ עד ה׳</div>
      </div>

      <div class="hero-card">
        <div class="hero-top">
          <span class="soft-badge">היעד שלי להיום</span>
          <span class="outline-pill">כל הדפים ‹</span>
        </div>

        <div class="masechet-big">ברכות</div>
        <span class="soft-badge" style="font-size: 23px; padding: 8px 22px;">דף כ״ד</span>

        <div class="progress-meta">
          <span style="color:#334155;">23 מתוך 63 דפים</span>
          <span style="color:#C9963C;">37%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: 37%;"></div>
        </div>

        <div class="btn-primary">פתח ללימוד</div>
        <div class="btn-secondary">✓ סמן יעד יומי שנלמד</div>
      </div>

      <div class="streak-card">
        <div class="streak-top">
          <div style="display:flex; align-items:center; gap:14px;">
            <div class="icon-circle">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c.5 4-2 6.5-2 9.5a4 4 0 1 0 8 0c0-3.5-2.5-6-6-9.5z"/></svg>
            </div>
            <div>
              <div style="font-size:21px; color:#64748B; font-weight:700;">רצף לימוד נוכחי</div>
              <div style="font-size:36px; font-weight:900; color:#0F172A; line-height:1.1;">12 ימים</div>
            </div>
          </div>
          <span class="outline-pill">7 הימים האחרונים</span>
        </div>
        <div class="streak-bars">
          <div class="streak-col"><div class="streak-bar"></div><span>ג</span></div>
          <div class="streak-col"><div class="streak-bar"></div><span>ד</span></div>
          <div class="streak-col"><div class="streak-bar"></div><span>ה</span></div>
          <div class="streak-col"><div class="streak-bar"></div><span>ו</span></div>
          <div class="streak-col"><div class="streak-bar"></div><span>ש</span></div>
          <div class="streak-col"><div class="streak-bar"></div><span>א</span></div>
          <div class="streak-col"><div class="streak-bar"></div><span>ב</span></div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 14px; background: #FBF4E4; border-color: rgba(201,150,60,0.3);">
        <div class="card-row">
          <div class="row-main">
            <div class="icon-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z"/></svg>
            </div>
            <div>
              <div class="row-title" style="color:#9A6E18; font-size:21px;">פנינה יומית</div>
              <div class="row-desc" style="color:#0F172A; font-weight:700; font-size:21px;">ותלמוד תורה כנגד כולם (פאה א, א)</div>
            </div>
          </div>
        </div>
      </div>

      ${renderTabBar('home')}
    </div>
  `;
}

function renderSiyumShareScreen(appIconDataUri) {
  return `
    ${renderStatusBar('sb-warm')}
    <div class="app-ui ui-warm">
      <div class="siyum-wrap">
        <div class="siyum-sheet-title">כך ייראה השיתוף שלך</div>

        <div class="siyum-controls">
          <div class="siyum-seg-row">
            <div class="siyum-seg siyum-seg-active">בהיר יוקרתי</div>
            <div class="siyum-seg">כהה מלכותי</div>
          </div>
          <div class="siyum-seg-row">
            <div class="siyum-seg siyum-seg-active">סטורי (9:16)</div>
            <div class="siyum-seg">ריבוע (1:1)</div>
          </div>
        </div>

        <div class="share-frame-card">
          <div class="sf-brand">
            <span class="sf-line"></span>
            <span>מסע דף • מעקב דף יומי</span>
            <span class="sf-line"></span>
          </div>

          <div class="sf-chip">סיום מסכת ש״ס</div>

          <div class="ribbon-ring">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#C9963C" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="6"/>
              <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
            </svg>
          </div>

          <div class="mazal-title">מַזָּל טוֹב!</div>
          <div class="siyum-sub">לרגל סיום והשלמת</div>
          <div class="siyum-masechet">מסכת ברכות</div>

          <div class="siyum-pages-pill">זכית לסיים 63 דפי גמרא</div>

          <div class="hadran-box">
            <div class="hadran-1">הֲדָרָן עֲלָךְ מַסֶּכֶת בְּרָכוֹת וַהֲדָרָךְ עֲלָן</div>
            <div class="hadran-2">דַּעְתָּן עֲלָךְ וְדַעְתָּךְ עֲלָן • תּוֹרָה צִוָּה לָנוּ מֹשֶׁה</div>
          </div>

          <div class="sf-footer">
            <img class="sf-logo" src="${appIconDataUri}" alt="מסע דף" />
            <div>
              <div class="sf-app-name">מסע דף</div>
              <div class="sf-app-tag">האפליקציה ללימוד ומעקב הדף היומי</div>
            </div>
          </div>
        </div>

        <div class="siyum-toggles">
          <div class="siyum-toggle-row">
            <span>צרף טקסט</span>
            <span class="siyum-switch"><span class="siyum-switch-knob"></span></span>
          </div>
          <div class="siyum-toggle-row">
            <span>צרף קישור לחנות</span>
            <span class="siyum-switch"><span class="siyum-switch-knob"></span></span>
          </div>
        </div>

        <div class="siyum-actions">
          <div class="siyum-share-btn">שתף תמונה</div>
        </div>
      </div>
    </div>
  `;
}

module.exports = {
  renderStatusBar,
  renderReaderCommentariesScreen,
  renderReaderDarkModeScreen,
  renderCleanNotificationsScreen,
  renderPersonalTrackScreen,
  renderSiyumShareScreen,
};
