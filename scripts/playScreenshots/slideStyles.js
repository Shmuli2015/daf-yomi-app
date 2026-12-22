function buildSlideStyles() {
  return `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html, body {
      width: 1080px;
      height: 1920px;
      overflow: hidden;
      font-family: 'Segoe UI', 'Arial', sans-serif;
      direction: rtl;
      -webkit-font-smoothing: antialiased;
    }

    .canvas {
      position: relative;
      width: 1080px;
      height: 1920px;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-top: 66px;
      overflow: hidden;
    }

    .canvas.theme-light {
      background: linear-gradient(165deg, #FBF6EC 0%, #F3E8D2 55%, #EAD8B7 100%);
      color: #0F172A;
    }

    .canvas.theme-dark {
      background: linear-gradient(165deg, #0B0F19 0%, #131B2E 52%, #1A1710 100%);
      color: #FFFDF9;
    }

    .bg-glow {
      position: absolute;
      width: 920px;
      height: 920px;
      border-radius: 50%;
      top: 460px;
      left: 80px;
      pointer-events: none;
    }

    .theme-light .bg-glow {
      background: radial-gradient(circle, rgba(201, 150, 60, 0.22) 0%, rgba(201, 150, 60, 0) 70%);
    }

    .theme-dark .bg-glow {
      background: radial-gradient(circle, rgba(201, 150, 60, 0.24) 0%, rgba(201, 150, 60, 0) 68%);
    }

    .header-block {
      position: relative;
      z-index: 2;
      width: 940px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      margin-bottom: 42px;
    }

    .badge-pill {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 10px 26px;
      border-radius: 999px;
      font-size: 26px;
      font-weight: 700;
      margin-bottom: 22px;
      letter-spacing: 0.2px;
    }

    .theme-light .badge-pill {
      background: rgba(201, 150, 60, 0.16);
      border: 1.5px solid rgba(154, 110, 24, 0.34);
      color: #8A5E10;
    }

    .theme-dark .badge-pill {
      background: rgba(201, 150, 60, 0.16);
      border: 1.5px solid rgba(243, 210, 130, 0.38);
      color: #F3D282;
    }

    .headline {
      font-size: 62px;
      font-weight: 800;
      line-height: 1.16;
      letter-spacing: -0.5px;
      margin-bottom: 16px;
    }

    .theme-light .headline {
      color: #0F172A;
    }

    .theme-dark .headline {
      color: #FFFDF9;
    }

    .subtitle {
      font-size: 32px;
      font-weight: 500;
      line-height: 1.38;
      max-width: 860px;
    }

    .theme-light .subtitle {
      color: #475569;
    }

    .theme-dark .subtitle {
      color: #CBD5E1;
    }

    .phone-stage {
      position: relative;
      z-index: 2;
      flex: 1;
      display: flex;
      align-items: flex-start;
      justify-content: center;
    }

    .phone-frame {
      position: relative;
      width: 744px;
      height: 1476px;
      border-radius: 62px;
      padding: 14px;
      background: linear-gradient(145deg, #2A2A30 0%, #141417 55%, #242429 100%);
      box-shadow:
        0 34px 70px rgba(15, 23, 42, 0.28),
        0 12px 28px rgba(15, 23, 42, 0.16),
        inset 0 0 0 2px rgba(255, 255, 255, 0.12);
    }

    .theme-dark .phone-frame {
      box-shadow:
        0 38px 80px rgba(0, 0, 0, 0.65),
        0 0 0 1.5px rgba(243, 210, 130, 0.22),
        inset 0 0 0 2px rgba(255, 255, 255, 0.12);
    }

    .phone-screen {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 49px;
      overflow: hidden;
      background: #F8FAFC;
    }

    .phone-screen.screen-dark {
      background: #121212;
    }

    .photo-viewport {
      position: absolute;
      top: 52px;
      left: 0;
      right: 0;
      bottom: 0;
      overflow: hidden;
      background: #FFFFFF;
    }

    .photo-header-overlay {
      position: absolute;
      top: 52px;
      left: 0;
      right: 0;
      z-index: 15;
      background: #F3EFE4;
      padding: 18px 28px 10px 28px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
    }

    .photo-header-title-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 4px;
    }

    .photo-header-bar {
      width: 5px;
      height: 36px;
      border-radius: 999px;
      background: #C9963C;
    }

    .photo-header-title {
      font-size: 38px;
      font-weight: 800;
      color: #0F172A;
      line-height: 1.15;
    }

    .photo-header-sub {
      font-size: 20px;
      font-weight: 600;
      color: #475569;
      padding-right: 17px;
    }

    .screen-photo {
      width: 100%;
      height: auto;
      display: block;
    }

    .clean-status-bar {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 52px;
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 34px 0 34px;
      direction: ltr;
    }

    .clean-status-bar.sb-warm {
      background: #F4EFE4;
      color: #0F172A;
    }

    .clean-status-bar.sb-white {
      background: #FFFFFF;
      color: #0F172A;
    }

    .clean-status-bar.sb-dark {
      background: #121212;
      color: #FFFFFF;
    }

    .clean-status-bar.sb-deep-dark {
      background: #0B0F19;
      color: #FFFFFF;
    }

    .sb-time {
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 0.3px;
    }

    .sb-camera {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #111114;
      box-shadow: inset 0 0 0 3px #1E293B;
    }

    .sb-icons {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .app-ui {
      width: 100%;
      height: 100%;
      padding-top: 52px;
      display: flex;
      flex-direction: column;
      position: relative;
    }

    .app-ui.ui-warm {
      background: linear-gradient(180deg, #F4EFE4 0%, #F8FAFC 34%, #F8FAFC 100%);
      color: #0F172A;
    }

    .app-ui.ui-white {
      background: #FFFFFF;
      color: #0F172A;
    }

    .app-ui.ui-dark {
      background: #121212;
      color: #FFFFFF;
    }

    .app-ui.ui-deep-dark {
      background: linear-gradient(160deg, #0B0F19 0%, #131B2E 50%, #0B0F19 100%);
      color: #FFFDF9;
    }

    .reader-top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 24px 12px 24px;
    }

    .reader-icon-btn {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1.5px solid #E2E8F0;
      background: #FFFFFF;
      color: #0F172A;
    }

    .ui-dark .reader-icon-btn {
      background: #1E1E1E;
      border-color: #27272A;
      color: #FFFFFF;
    }

    .reader-icon-btn.done {
      background: rgba(16, 185, 129, 0.14);
      border-color: rgba(16, 185, 129, 0.45);
      color: #10B981;
    }

    .reader-title-block {
      text-align: center;
    }

    .reader-masechet {
      font-size: 28px;
      font-weight: 800;
      line-height: 1.15;
    }

    .reader-daf {
      font-size: 20px;
      font-weight: 600;
      color: #64748B;
      margin-top: 2px;
    }

    .ui-dark .reader-daf {
      color: #A1A1AA;
    }

    .reader-tabs {
      margin: 6px 24px 12px 24px;
      padding: 6px;
      border-radius: 18px;
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 6px;
      background: #F6F0E4;
    }

    .ui-dark .reader-tabs {
      background: #1E1E1E;
      border: 1px solid #27272A;
    }

    .reader-tab {
      height: 48px;
      border-radius: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-size: 21px;
      font-weight: 700;
      color: #475569;
    }

    .ui-dark .reader-tab {
      color: #A1A1AA;
    }

    .reader-tab.active {
      background: #C9963C;
      color: #FFFFFF;
    }

    .reader-tools {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px 14px 24px;
      border-bottom: 1.5px solid #E2E8F0;
    }

    .ui-dark .reader-tools {
      border-bottom-color: #27272A;
    }

    .tool-pill {
      height: 46px;
      padding: 0 18px;
      border-radius: 14px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 19px;
      font-weight: 700;
      background: #C9963C;
      color: #FFFFFF;
    }

    .tool-circle {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #F6F0E4;
      color: #9A6E18;
      font-size: 19px;
      font-weight: 700;
    }

    .ui-dark .tool-circle {
      background: #1E1E1E;
      border: 1px solid #27272A;
      color: #C9963C;
    }

    .tool-font-group {
      height: 46px;
      padding: 0 16px;
      border-radius: 14px;
      display: inline-flex;
      align-items: center;
      gap: 14px;
      background: #F6F0E4;
      color: #0F172A;
      font-size: 19px;
      font-weight: 700;
    }

    .ui-dark .tool-font-group {
      background: #1E1E1E;
      border: 1px solid #27272A;
      color: #FFFFFF;
    }

    .reader-body {
      flex: 1;
      padding: 20px 28px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .daf-heading {
      text-align: center;
      font-size: 30px;
      font-weight: 800;
      color: #B45309;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(180, 83, 9, 0.16);
    }

    .ui-dark .daf-heading {
      color: #C9963C;
      border-bottom-color: rgba(201, 150, 60, 0.24);
    }

    .gemara-text {
      font-family: 'Frank Ruhl', 'David', 'Segoe UI', serif;
      font-size: 32px;
      line-height: 1.56;
      text-align: right;
      color: #0F172A;
    }

    .ui-dark .gemara-text {
      color: #F8FAFC;
    }

    .steinsaltz-bold {
      font-weight: 800;
      color: #FFFFFF;
    }

    .steinsaltz-explain {
      font-family: 'Segoe UI', 'Arial', sans-serif;
      font-size: 27px;
      line-height: 1.58;
      color: #D4D4D8;
    }

    .commentary-toggle-row {
      display: flex;
      justify-content: flex-end;
    }

    .commentary-toggle-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 18px;
      border-radius: 999px;
      background: rgba(180, 83, 9, 0.1);
      color: #9A5508;
      font-size: 19px;
      font-weight: 700;
    }

    .commentary-box {
      border-radius: 18px;
      padding: 18px 20px;
      background: rgba(180, 83, 9, 0.06);
      border: 1.5px solid rgba(180, 83, 9, 0.2);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .ui-dark .commentary-box {
      background: rgba(201, 150, 60, 0.1);
      border-color: rgba(201, 150, 60, 0.28);
    }

    .chip-row {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .filter-chip {
      padding: 6px 16px;
      border-radius: 999px;
      font-size: 18px;
      font-weight: 700;
      background: #FFFFFF;
      border: 1px solid rgba(180, 83, 9, 0.25);
      color: #64748B;
    }

    .filter-chip.active {
      background: #B45309;
      border-color: #B45309;
      color: #FFFFFF;
    }

    .commentary-item-title {
      font-size: 21px;
      font-weight: 800;
      color: #B45309;
      margin-bottom: 4px;
    }

    .ui-dark .commentary-item-title {
      color: #F3D282;
    }

    .commentary-item-text {
      font-size: 23px;
      line-height: 1.54;
      color: #1E293B;
    }

    .commentary-dh {
      font-weight: 800;
      color: #0F172A;
    }

    .reader-footer {
      height: 82px;
      padding: 0 28px;
      border-top: 1.5px solid #E2E8F0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 21px;
      font-weight: 700;
      color: #0F172A;
    }

    .ui-dark .reader-footer {
      border-top-color: #27272A;
      color: #FFFFFF;
      background: #18181B;
    }

    .tab-bar {
      margin-top: auto;
      height: 104px;
      background: #FFFFFF;
      border-top: 1px solid #E2E8F0;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      align-items: center;
      padding: 0 12px 12px 12px;
    }

    .tab-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      font-size: 18px;
      font-weight: 700;
      color: #334155;
    }

    .tab-item.active {
      color: #C9963C;
    }

    .screen-header {
      padding: 20px 28px 16px 28px;
      text-align: right;
    }

    .screen-title-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 4px;
    }

    .title-accent-bar {
      width: 6px;
      height: 36px;
      border-radius: 999px;
      background: #C9963C;
    }

    .screen-title {
      font-size: 38px;
      font-weight: 800;
      color: #0F172A;
    }

    .screen-subtitle {
      font-size: 21px;
      font-weight: 500;
      color: #64748B;
      padding-right: 18px;
    }

    .card {
      margin: 0 24px 18px 24px;
      background: #FFFFFF;
      border-radius: 28px;
      border: 1.5px solid #E2E8F0;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
      overflow: hidden;
    }

    .card-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 22px 24px;
      border-bottom: 1px solid #F1F5F9;
      gap: 16px;
    }

    .card-row:last-child {
      border-bottom: none;
    }

    .row-main {
      display: flex;
      align-items: center;
      gap: 16px;
      flex: 1;
    }

    .icon-circle {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: rgba(201, 150, 60, 0.14);
      border: 1px solid rgba(201, 150, 60, 0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #C9963C;
      flex-shrink: 0;
    }

    .icon-circle.success {
      background: rgba(16, 185, 129, 0.14);
      border-color: rgba(16, 185, 129, 0.35);
      color: #10B981;
    }

    .row-title {
      font-size: 24px;
      font-weight: 800;
      color: #0F172A;
      margin-bottom: 3px;
    }

    .row-desc {
      font-size: 19px;
      color: #64748B;
      line-height: 1.32;
    }

    .toggle-switch {
      width: 64px;
      height: 36px;
      border-radius: 999px;
      background: #E2E8F0;
      position: relative;
      flex-shrink: 0;
    }

    .toggle-switch.on {
      background: rgba(201, 150, 60, 0.35);
    }

    .toggle-knob {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #C9963C;
      position: absolute;
      top: 4px;
      left: 4px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
    }

    .seg-control {
      margin: 16px 24px;
      padding: 6px;
      border-radius: 18px;
      border: 1.5px solid #E2E8F0;
      background: #F8FAFC;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }

    .seg-btn {
      height: 54px;
      border-radius: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-size: 21px;
      font-weight: 700;
      color: #334155;
    }

    .seg-btn.active {
      background: #C9963C;
      color: #FFFFFF;
    }

    .value-pill {
      padding: 10px 20px;
      border-radius: 999px;
      background: rgba(201, 150, 60, 0.14);
      border: 1px solid rgba(201, 150, 60, 0.3);
      color: #9A6E18;
      font-size: 21px;
      font-weight: 800;
      flex-shrink: 0;
    }

    .value-pill.success {
      background: rgba(16, 185, 129, 0.14);
      border-color: rgba(16, 185, 129, 0.38);
      color: #059669;
    }

    .personal-header {
      padding: 18px 28px 14px 28px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 6px;
    }

    .personal-title {
      font-size: 32px;
      font-weight: 800;
      color: #0F172A;
    }

    .personal-date {
      font-size: 20px;
      font-weight: 600;
      color: #475569;
    }

    .pace-chip {
      margin-top: 6px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 18px;
      border-radius: 999px;
      background: rgba(201, 150, 60, 0.14);
      border: 1px solid rgba(201, 150, 60, 0.3);
      color: #9A6E18;
      font-size: 19px;
      font-weight: 700;
    }

    .hero-card {
      margin: 8px 24px 18px 24px;
      padding: 26px;
      border-radius: 32px;
      background: #FFFFFF;
      border: 2px solid rgba(201, 150, 60, 0.35);
      box-shadow: 0 14px 32px rgba(15, 23, 42, 0.08);
    }

    .hero-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }

    .soft-badge {
      padding: 8px 18px;
      border-radius: 999px;
      background: rgba(201, 150, 60, 0.14);
      color: #9A6E18;
      font-size: 20px;
      font-weight: 800;
    }

    .outline-pill {
      padding: 8px 18px;
      border-radius: 999px;
      border: 1.5px solid #E2E8F0;
      background: #F8FAFC;
      color: #9A6E18;
      font-size: 19px;
      font-weight: 700;
    }

    .masechet-big {
      font-size: 56px;
      font-weight: 900;
      color: #0F172A;
      line-height: 1.1;
      margin-bottom: 10px;
    }

    .progress-meta {
      display: flex;
      justify-content: space-between;
      font-size: 20px;
      font-weight: 700;
      margin-top: 22px;
      margin-bottom: 10px;
    }

    .progress-track {
      height: 12px;
      border-radius: 999px;
      background: #E2E8F0;
      overflow: hidden;
      margin-bottom: 24px;
    }

    .progress-fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #C9963C 0%, #D9A74A 100%);
    }

    .btn-primary {
      height: 68px;
      border-radius: 20px;
      background: linear-gradient(90deg, #B8832B 0%, #C9963C 100%);
      color: #FFFFFF;
      font-size: 25px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-bottom: 14px;
      box-shadow: 0 8px 18px rgba(201, 150, 60, 0.3);
    }

    .btn-secondary {
      height: 64px;
      border-radius: 20px;
      background: rgba(16, 185, 129, 0.14);
      border: 1.5px solid rgba(16, 185, 129, 0.45);
      color: #059669;
      font-size: 23px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }

    .streak-card {
      margin: 0 24px 18px 24px;
      padding: 22px 26px;
      border-radius: 28px;
      background: #FFFFFF;
      border: 1.5px solid #E2E8F0;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
    }

    .streak-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }

    .streak-bars {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 12px;
      text-align: center;
    }

    .streak-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 700;
      color: #475569;
    }

    .streak-bar {
      width: 18px;
      height: 68px;
      border-radius: 999px;
      background: #C9963C;
    }

    .streak-bar.empty {
      background: #E2E8F0;
      height: 36px;
      margin-top: 32px;
    }

    .siyum-wrap {
      flex: 1;
      padding: 18px 24px 20px 24px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 14px;
    }

    .siyum-sheet-title {
      font-size: 28px;
      font-weight: 900;
      color: #0F172A;
      text-align: center;
      margin-bottom: 2px;
    }

    .siyum-controls {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .siyum-seg-row {
      display: flex;
      gap: 8px;
      padding: 5px;
      border-radius: 999px;
      background: #F1F5F9;
      border: 1px solid #E2E8F0;
    }

    .siyum-seg {
      flex: 1;
      height: 44px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: 700;
      color: #64748B;
    }

    .siyum-seg-active {
      background: #FFFFFF;
      color: #B47D1E;
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.08);
    }

    .share-frame-card {
      position: relative;
      border-radius: 28px;
      padding: 28px 26px 22px 26px;
      background: linear-gradient(155deg, #FFFDF9 0%, #F8EED9 55%, #FFFDF9 100%);
      border: 2px solid rgba(201, 150, 60, 0.55);
      box-shadow:
        0 18px 40px rgba(15, 23, 42, 0.1),
        inset 0 0 0 7px rgba(201, 150, 60, 0.1);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .sf-brand {
      display: flex;
      align-items: center;
      gap: 14px;
      color: #9A6E18;
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 10px;
    }

    .sf-line {
      width: 40px;
      height: 2px;
      background: rgba(201, 150, 60, 0.48);
    }

    .sf-chip {
      padding: 6px 20px;
      border-radius: 999px;
      background: rgba(201, 150, 60, 0.15);
      border: 1px solid rgba(201, 150, 60, 0.42);
      color: #9A6E18;
      font-size: 18px;
      font-weight: 800;
      margin-bottom: 16px;
    }

    .ribbon-ring {
      width: 112px;
      height: 112px;
      border-radius: 50%;
      border: 2px solid rgba(201, 150, 60, 0.45);
      background: rgba(201, 150, 60, 0.14);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
    }

    .mazal-title {
      font-family: 'Frank Ruhl', 'David', serif;
      font-size: 58px;
      font-weight: 900;
      color: #B47D1E;
      line-height: 1.05;
      margin-bottom: 6px;
    }

    .siyum-sub {
      font-size: 22px;
      font-weight: 600;
      color: #475569;
      margin-bottom: 6px;
    }

    .siyum-masechet {
      font-size: 46px;
      font-weight: 900;
      color: #0F172A;
      margin-bottom: 14px;
    }

    .siyum-pages-pill {
      padding: 8px 24px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.85);
      border: 1.5px solid rgba(201, 150, 60, 0.45);
      color: #9A6E18;
      font-size: 20px;
      font-weight: 800;
      margin-bottom: 14px;
    }

    .hadran-box {
      width: 100%;
      padding: 14px 18px;
      border-radius: 18px;
      background: rgba(201, 150, 60, 0.12);
      border: 1px solid rgba(201, 150, 60, 0.32);
      margin-bottom: 16px;
    }

    .hadran-1 {
      font-family: 'Frank Ruhl', 'David', serif;
      font-size: 22px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 5px;
    }

    .hadran-2 {
      font-size: 17px;
      font-weight: 700;
      color: #9A6E18;
    }

    .sf-footer {
      width: 100%;
      padding-top: 14px;
      border-top: 1px solid rgba(201, 150, 60, 0.28);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
    }

    .sf-logo {
      width: 42px;
      height: 42px;
      border-radius: 10px;
      object-fit: cover;
    }

    .sf-app-name {
      font-size: 20px;
      font-weight: 800;
      color: #0F172A;
      text-align: right;
    }

    .sf-app-tag {
      font-size: 14px;
      color: #64748B;
      text-align: right;
    }

    .siyum-toggles {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .siyum-toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 18px;
      border-radius: 16px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      font-size: 18px;
      font-weight: 700;
      color: #0F172A;
    }

    .siyum-switch {
      width: 48px;
      height: 28px;
      border-radius: 999px;
      background: #C9963C;
      padding: 3px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }

    .siyum-switch-knob {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #FFFFFF;
      box-shadow: 0 2px 4px rgba(15, 23, 42, 0.18);
    }

    .siyum-actions {
      display: flex;
      gap: 12px;
    }

    .siyum-share-btn {
      flex: 1;
      height: 60px;
      border-radius: 18px;
      background: linear-gradient(90deg, #B8832B 0%, #C9963C 100%);
      color: #FFFFFF;
      font-size: 22px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      box-shadow: 0 8px 18px rgba(201, 150, 60, 0.3);
    }

    .siyum-close-btn {
      width: 150px;
      height: 66px;
      border-radius: 20px;
      background: #FFFFFF;
      border: 1.5px solid #E2E8F0;
      color: #334155;
      font-size: 22px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `;
}

module.exports = { buildSlideStyles };
