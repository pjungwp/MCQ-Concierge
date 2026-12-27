// Icons, text size, QR sharing and About. The avatar, photograph and biography are the ones in Dr. Lin's Fetal Monitoring Simulator.
const ICONS = {
  spark: '<path d="M12 3l2 5.6L19.6 11 14 13l-2 6-2-6-5.6-2L10 8.600z" fill="#e8a33d"/><circle cx="19" cy="5" r="1.800" fill="#c4552f"/><circle cx="5" cy="18.500" r="1.500" fill="#2f8f7e"/>',
  swap: '<path d="M4 8h13l-3.500-3.500M20 16H7l3.500 3.500" fill="none" stroke="#2f8f7e" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
  out: '<path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"/>',
  rules: '<rect x="3" y="4" width="18" height="16" rx="4" fill="#cfe4d8"/><path d="M7 9.500l1.500 1.500L11 8M7 15l1.500 1.500L11 13.500" stroke="#06675c" stroke-width="1.900" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 10h4M14 15.500h4" stroke="#06675c" stroke-width="1.900" stroke-linecap="round"/>',
  reader: '<circle cx="8" cy="12" r="4.500" fill="#fff" stroke="#6a4c93" stroke-width="2"/><circle cx="17" cy="12" r="4.500" fill="#e5dbf2" stroke="#6a4c93" stroke-width="2"/><path d="M12.300 12h.5" stroke="#6a4c93" stroke-width="2"/>',
  sign: '<path d="M4 18c3-1 4-9 7-9 2.500 0-1 7 1.500 7S15 12 17 12s1 4 3.500 3.500" fill="none" stroke="#b0482a" stroke-width="2.200" stroke-linecap="round"/><path d="M4 21h16" stroke="#e8a33d" stroke-width="2" stroke-linecap="round"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" fill="#fbe5d4" stroke="#b0482a" stroke-width="1.900"/><circle cx="12" cy="12" r="3" fill="#b0482a"/>',
  book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1z" fill="#cfe4d8" stroke="#06675c" stroke-width="1.900" stroke-linejoin="round"/><path d="M12 6v13" stroke="#06675c" stroke-width="1.900"/>',
  sheet: '<rect x="5" y="3" width="14" height="18" rx="3" fill="#fbe5d4" stroke="#b0482a" stroke-width="1.900"/><path d="M9 8h6M9 12h6M9 16h3" stroke="#b0482a" stroke-width="1.900" stroke-linecap="round"/>',
  build: '<rect x="3" y="4" width="8" height="7" rx="2" fill="#2f8f7e"/><rect x="13" y="4" width="8" height="7" rx="2" fill="#e8a33d"/><rect x="3" y="13" width="8" height="7" rx="2" fill="#c4552f"/><path d="M17 13.500v6M14 16.500h6" stroke="#6a4c93" stroke-width="2.400" stroke-linecap="round"/>',
  test: '<path d="M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 006 21h12a1.700 1.700 0 001.500-2.500L14 9V3" fill="#e5dbf2" stroke="#6a4c93" stroke-width="1.900" stroke-linejoin="round"/><circle cx="11" cy="16" r="1.400" fill="#c4552f"/><circle cx="14.500" cy="18" r="1" fill="#2f8f7e"/>',
  list: '<circle cx="5" cy="7" r="2" fill="#c4552f"/><circle cx="5" cy="17" r="2" fill="#2f8f7e"/><path d="M10 7h10M10 17h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  chart: '<path d="M5 20v-7M12 20V6M19 20v-10" stroke-width="4" stroke-linecap="round" stroke="#2f8f7e"/><path d="M12 20V6" stroke-width="4" stroke-linecap="round" stroke="#e8a33d"/>',
};
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
/** The three landing pictures share one motif: an answer sheet's bubbles. */
const ART = {
  create: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="22" fill="#cfe4d8"/><rect x="27" y="20" width="58" height="80" rx="8" fill="#fffdf8"/><path d="M37 34h38M37 42h26" stroke="#9db9ac" stroke-width="4" stroke-linecap="round"/><g fill="none" stroke="#06675c" stroke-width="3"><circle cx="41" cy="57" r="5"/><circle cx="41" cy="72" r="5"/><circle cx="41" cy="87" r="5"/></g><circle cx="41" cy="72" r="5" fill="#c4552f" stroke="#c4552f" stroke-width="3"/><path d="M53 57h22M53 72h18M53 87h22" stroke="#9db9ac" stroke-width="4" stroke-linecap="round"/><g transform="rotate(38 88 62)"><rect x="82" y="30" width="13" height="50" rx="3" fill="#e8a33d"/><path d="M82 80h13l-6.500 13z" fill="#fbe5d4"/><path d="M86 88l2.500 5 2.500-5z" fill="#163e3b"/><rect x="82" y="26" width="13" height="8" rx="3" fill="#d98a86"/></g></svg>',
  improve: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="22" fill="#fbdcc6"/><rect x="18" y="28" width="62" height="62" rx="8" fill="#fffdf8"/><path d="M28 40h40" stroke="#dcb8a2" stroke-width="4" stroke-linecap="round"/><circle cx="33" cy="54" r="5" fill="none" stroke="#b0482a" stroke-width="3"/><circle cx="33" cy="68" r="5" fill="none" stroke="#b0482a" stroke-width="3"/><path d="M44 54h24M44 68h14M28 80h20" stroke="#dcb8a2" stroke-width="4" stroke-linecap="round"/><circle cx="72" cy="66" r="21" fill="#dff0ea" stroke="#163e3b" stroke-width="5"/><path d="M87 82l15 16" stroke="#163e3b" stroke-width="8" stroke-linecap="round"/><path d="M62 66l7 7 13-14" fill="none" stroke="#06675c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  workshop: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="22" fill="#e5dbf2"/><circle cx="60" cy="45" r="27" fill="#fffdf8" stroke="#6a4c93" stroke-width="5"/><path d="M60 45V18a27 27 0 0119 46z" fill="#e8a33d"/><circle cx="60" cy="45" r="4" fill="#163e3b"/><path d="M60 45V25" stroke="#163e3b" stroke-width="4" stroke-linecap="round"/><g><circle cx="33" cy="83" r="8" fill="#c4552f"/><path d="M19 106c0-9 6-13 14-13s14 4 14 13z" fill="#c4552f"/><circle cx="87" cy="83" r="8" fill="#2f8f7e"/><path d="M73 106c0-9 6-13 14-13s14 4 14 13z" fill="#2f8f7e"/><circle cx="60" cy="86" r="8" fill="#163e3b"/><path d="M46 109c0-9 6-13 14-13s14 4 14 13z" fill="#163e3b"/></g></svg>',
  done: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M42 66L30 110l18-9 12 15 8-46zM78 66l12 44-18-9-12 15-8-46z" fill="#c4552f"/><circle cx="60" cy="48" r="38" fill="#e8a33d"/><circle cx="60" cy="48" r="28" fill="#fffdf8"/><path d="M47 49l9 9 18-20" fill="none" stroke="#06675c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const SIZES = [[100, 'Standard'], [115, 'Large'], [130, 'Extra large']], SZK = 'mcq-text-size';
function setSize(n) { if (!SIZES.some(([x]) => x === n)) n = 100; document.documentElement.style.fontSize = n + '%'; setSize.n = n; try { localStorage.setItem(SZK, String(n)); } catch (e) { /* this visit only */ } }
let first = 100; try { first = +localStorage.getItem(SZK) || 100; } catch (e) { /* default */ } setSize(first);
/* Dialogs sit on top of the page; the phone's back button closes them. */
const dlg = $('#dlg');
function dialog(title, body) { dlg.innerHTML = `<div class="row between"><h2>${title}</h2><button data-a="close" aria-label="Close">Close</button></div>${body}`; if (!dlg.open) { history.pushState({ dlg: 1 }, ''); dlg.showModal(); } }
addEventListener('popstate', () => { if (dlg.open) dlg.close(); });
dlg.addEventListener('cancel', (e) => { e.preventDefault(); history.back(); }); dlg.addEventListener('click', (e) => { if (e.target === dlg) history.back(); });
const sizeBody = () => `<div class="stack">${SIZES.map(([n, t]) => `<button data-a="size" data-v="${n}" aria-pressed="${setSize.n === n}">${t}</button>`).join('')}</div><p>Which of the following is the most appropriate next step?</p>`;
const appLink = () => 'https://mededforge.org/apps/mcq/';
Object.assign(A, {
  close: () => { history.back(); return 1; },
  size: (v) => { setSize(+v); dialog('Text size', sizeBody()); return 1; }, textsize: () => { dialog('Text size', sizeBody()); return 1; },
  share: () => { const url = appLink(); dialog('Share MCQ Concierge', `<div style="display:grid;justify-items:center;gap:12px;text-align:center;min-width:0">
    <canvas id="qr" role="img" aria-label="Scan to open MCQ Concierge on MedEdForge" style="display:block;width:min(100%,296px,48dvh);height:auto;image-rendering:pixelated;border-radius:0"></canvas>
    <a class="appURL" style="color:inherit;overflow-wrap:anywhere;text-underline-offset:3px" href="${url}">${url.slice(8)}</a>
    <button class="go" data-a="copyurl">Copy link</button>
  </div>`);
    const m = qrEncoder.create(url,{errorCorrectionLevel:'M'}).modules, c = $('#qr'), k = 8; c.width = c.height = (m.size + 8) * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#163e3b'; for (let y = 0; y < m.size; y++) for (let x = 0; x < m.size; x++) if (m.get(y, x)) g.fillRect((x + 4) * k, (y + 4) * k, k, k); return 1; },
  copyurl: () => { copy(appLink(), 'Link copied'); return 1; },
});
V.about = () => `<section class="band"><div class="in narrow"><h1>About MCQ Concierge</h1><p>Design, refine and validate multiple-choice questions with AI, while faculty make the decisions. Companion to the workshop <b>Beyond Prompting: Evidence-Based Assessment Design With Artificial Intelligence</b>, APGO Faculty Development Seminar 2027.</p>
<div class="who"><img src="photo.webp" width="96" height="96" alt="Dr. Weiping Lin"><p><b>Weiping Lin, D.O., FACOG, FACOOG</b><br><a href="mailto:Wlin@holyname.org">Wlin@holyname.org</a></p></div>
<p><b>Workshop faculty:</b> Raimot Olanrewaju, MD; Weiping Lin, DO; Alexis Gimovsky, MD; Hedwige “Didi” Saint Louis, MD, MPH.</p>
<h2>Install as an app</h2><ul><li><b>iPhone or iPad:</b> in Safari, tap Share, then Add to Home Screen.</li><li><b>Android:</b> in Chrome, open the menu and choose Install app.</li><li><b>Computer:</b> in Chrome or Edge, use the install icon in the address bar.</li></ul>
<h2>Use and limits</h2><p>AI drafts; faculty decide. Start with formative use. Higher-stakes use needs more evidence and review. This tool is in beta and has not been validated by clinicians. For education only, not for clinical care.</p><p>Your projects stay in this browser. <a href="#projects">Back them up or delete them</a> at any time. AI steps send only what the button says.</p>
<h2>Rights</h2><p>© 2026 Weiping Lin, D.O., FACOG, FACOOG. All rights reserved. You are welcome to use and share this app for educational, non-commercial purposes with attribution. Commercial reproduction, resale or redistribution needs written permission from the author.</p>
<h2>Credits</h2><p>An L’Infini Studio app, developed with AI-assisted coding. Question engine: OB/GYN MCQ Designer ${C.ENGINE}; workflow ${C.ORCH}. App version ${D.VERSION}.</p></div></section>`;
