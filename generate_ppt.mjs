import PptxGenJS from 'pptxgenjs';

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
pptx.author = 'EMRC Learning Hub';
pptx.company = 'EMRC — Osmania University, Hyderabad';
pptx.title = 'EMRC Learning Hub — Platform & Business Value Presentation';
pptx.subject = 'Full Functionality, Monetization & Growth Strategy';

// Brand Palette (aligned with the app's navy/indigo/teal/amber aesthetic)
const C = {
  navy: '1E2452',
  navyLight: '333B7D',
  indigo: '4F46E5',
  indigoSoft: 'EEF2FF',
  teal: '0F766E',
  tealSoft: 'CCFBF1',
  amber: 'D97706',
  amberSoft: 'FEF3C7',
  rose: 'BE123C',
  roseSoft: 'FFE4E6',
  emerald: '15803D',
  emeraldSoft: 'DCFCE7',
  slate: '0F172A',
  muted: '475569',
  lightBg: 'F8FAFF',
  card: 'FFFFFF',
  border: 'CBD5E1',
  white: 'FFFFFF',
  sky: '38BDF8',
};

function addBg(slide, color = C.lightBg) {
  slide.background = { color };
}

function addTopBar(slide, section, title, subtitle) {
  // Slim accent bar
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0, y: 0, w: 13.333, h: 0.12, fill: { color: C.indigo },
  });
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0, y: 0, w: 4.4, h: 0.12, fill: { color: C.teal },
  });
  // Section pill
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.65, y: 0.36, w: 2.5, h: 0.32, rectRadius: 0.15, fill: { color: C.indigoSoft },
  });
  slide.addText(section.toUpperCase(), {
    x: 0.7, y: 0.36, w: 2.4, h: 0.32,
    fontSize: 9.5, bold: true, color: C.indigo, align: 'center', valign: 'middle',
    fontFace: 'Calibri',
  });
  // Title
  slide.addText(title, {
    x: 0.65, y: 0.74, w: 12.0, h: 0.52,
    fontSize: 26, bold: true, color: C.slate, fontFace: 'Georgia',
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.65, y: 1.24, w: 12.0, h: 0.32,
      fontSize: 12.5, color: C.muted, fontFace: 'Calibri',
    });
  }
}

function addFooter(slide, pageNum, total = 14) {
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0, y: 7.08, w: 13.333, h: 0.42, fill: { color: C.navyLight },
  });
  slide.addText('EMRC Learning Hub  ·  Osmania University, Hyderabad  ·  Confidential Business Proposal', {
    x: 0.65, y: 7.08, w: 9.5, h: 0.42,
    fontSize: 9.5, color: 'E2E8F0', valign: 'middle', fontFace: 'Calibri',
  });
  slide.addText(`${pageNum} / ${total}`, {
    x: 11.4, y: 7.08, w: 1.3, h: 0.42,
    fontSize: 9.5, bold: true, color: C.white, align: 'right', valign: 'middle', fontFace: 'Calibri',
  });
}

function addCard(slide, x, y, w, h, opts = {}) {
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h,
    rectRadius: 0.12,
    fill: { color: opts.fill || C.card },
    line: { color: opts.border || C.border, pt: opts.borderPt || 0.75 },
    shadow: { type: 'outer', color: '000000', blur: 6, offset: 2, angle: 45, opacity: 0.06 },
  });
  if (opts.accentTop) {
    slide.addShape(pptx.shapes.RECTANGLE, {
      x: x + 0.08, y: y + 0.02, w: w - 0.16, h: 0.08, fill: { color: opts.accentTop },
    });
  }
}

function addBullets(slide, items, x, y, w, h, fontSize = 11.5, color = C.slate) {
  const textRuns = items.map((t, i) => ({
    text: t,
    options: {
      bullet: { code: '25CF', indent: 14 },
      spaceAfter: 6,
      breakLine: i < items.length - 1,
      color,
      fontSize,
      fontFace: 'Calibri',
    },
  }));
  slide.addText(textRuns, { x, y, w, h, valign: 'top' });
}

// ============================================================
// SLIDE 1 — COVER
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s, C.navy);
  // Decorative right gradient blocks
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 8.6, y: -0.6, w: 5.5, h: 8.7, rectRadius: 0.4, fill: { color: C.navyLight },
  });
  s.addShape(pptx.shapes.OVAL, {
    x: 9.2, y: 1.0, w: 3.8, h: 3.8, fill: { color: C.indigo, transparency: 70 },
  });
  s.addShape(pptx.shapes.OVAL, {
    x: 10.6, y: 4.1, w: 2.5, h: 2.5, fill: { color: C.teal, transparency: 65 },
  });

  // Top badge
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.75, y: 1.15, w: 4.6, h: 0.42, rectRadius: 0.2,
    fill: { color: 'FFFFFF', transparency: 88 },
    line: { color: C.sky, pt: 0.8 },
  });
  s.addText('EMRC  ·  OSMANIA UNIVERSITY, HYDERABAD', {
    x: 0.85, y: 1.15, w: 4.4, h: 0.42,
    fontSize: 10.5, bold: true, color: 'E0F2FE', valign: 'middle', align: 'center', fontFace: 'Calibri',
  });

  // Main Title
  s.addText('EMRC Learning Hub', {
    x: 0.75, y: 1.95, w: 7.5, h: 0.95,
    fontSize: 44, bold: true, color: C.white, fontFace: 'Georgia',
  });
  s.addText('Turning Academic Excellence into\nScalable Digital Revenue.', {
    x: 0.75, y: 2.95, w: 7.4, h: 1.25,
    fontSize: 25, italic: true, color: '93C5FD', fontFace: 'Georgia',
  });
  s.addText(
    'A complete multi-portal LMS for Faculty Development, University Students & Sanskrit Academy — built to stream, download offline, host live cohorts, and generate predictable recurring revenue.',
    { x: 0.75, y: 4.45, w: 7.2, h: 1.0, fontSize: 13.5, color: 'CBD5E1', fontFace: 'Calibri' }
  );

  // Right side quick stat stack
  const heroStats = [
    { label: 'Addressable Base', val: '4,820+', sub: 'Teachers & Students', color: C.sky },
    { label: 'Core Revenue Models', val: '3 Tiers', sub: 'Online · Offline · Live', color: '5EEAD4' },
    { label: 'Projected Annual Scale', val: '₹1.2Cr+', sub: 'At 25% active conversion', color: 'FCD34D' },
  ];
  heroStats.forEach((st, i) => {
    addCard(s, 9.15, 1.5 + i * 1.55, 3.5, 1.3, { fill: '1E2452', border: '6366F1', borderPt: 1 });
    s.addText(st.val, {
      x: 9.4, y: 1.65 + i * 1.55, w: 3.0, h: 0.55,
      fontSize: 26, bold: true, color: st.color, fontFace: 'Georgia',
    });
    s.addText(st.label.toUpperCase(), {
      x: 9.4, y: 2.18 + i * 1.55, w: 3.0, h: 0.25,
      fontSize: 9.5, bold: true, color: 'E2E8F0', fontFace: 'Calibri',
    });
    s.addText(st.sub, {
      x: 9.4, y: 2.42 + i * 1.55, w: 3.0, h: 0.25,
      fontSize: 10, color: '94A3B8', fontFace: 'Calibri',
    });
  });

  // Footer strip
  s.addText('Customer Executive Deck  ·  2026', {
    x: 0.75, y: 6.65, w: 6, h: 0.35, fontSize: 11, color: '94A3B8', fontFace: 'Calibri',
  });
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Welcome the customer and frame EMRC Learning Hub as both an academic impact platform AND a revenue-generating digital business.\n' +
    '• Emphasize that EMRC Osmania University already has high-trust content (UGC/CEC certified 4-quadrant pedagogy + Sanskrit Academy). This portal monetizes that asset 24/7.\n' +
    '• Highlight the 3 monetization tiers right up front: Online Streaming, Offline Downloads, and Live Interactive Cohorts.'
  );
}

// ============================================================
// SLIDE 2 — EXECUTIVE SUMMARY & BUSINESS OPPORTUNITY
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Executive Summary', 'Why EMRC Learning Hub Is a High-Margin Business', 'Transforming static university video archives into a repeatable revenue engine');

  const kpis = [
    { num: '3 Portals', lbl: 'Unified Platform', desc: 'Public Storefront, Teacher & Student Portals, and Admin Command Center', color: C.indigo },
    { num: '₹1,199–₹3,999', lbl: 'Price Ladder', desc: 'Per-module Online, Offline Pack, and Live Cohort ticket sizes', color: C.teal },
    { num: '80%+', lbl: 'Gross Margin', desc: 'Digital videos & recorded workshops incur near-zero incremental cost', color: C.amber },
    { num: '24/7', lbl: 'Global Reach', desc: 'Self-serve registration, checkout, learning & certificates anytime', color: C.emerald },
  ];
  kpis.forEach((k, i) => {
    const x = 0.65 + i * 3.06;
    addCard(s, x, 1.85, 2.86, 2.0, { accentTop: k.color });
    s.addText(k.num, { x: x + 0.22, y: 2.15, w: 2.42, h: 0.55, fontSize: 21, bold: true, color: k.color, fontFace: 'Georgia' });
    s.addText(k.lbl, { x: x + 0.22, y: 2.75, w: 2.42, h: 0.3, fontSize: 12.5, bold: true, color: C.slate, fontFace: 'Calibri' });
    s.addText(k.desc, { x: x + 0.22, y: 3.08, w: 2.42, h: 0.65, fontSize: 10.5, color: C.muted, fontFace: 'Calibri' });
  });

  // Value comparison
  addCard(s, 0.65, 4.15, 5.85, 2.55, { fill: C.roseSoft, border: 'FECDD3' });
  s.addText('Before: Traditional University Model', { x: 0.95, y: 4.38, w: 5.2, h: 0.38, fontSize: 15, bold: true, color: C.rose, fontFace: 'Georgia' });
  addBullets(s, [
    'Free YouTube views with minimal monetization or learner tracking',
    'Limited physical seat capacity for Faculty Development Programs',
    'Manual spreadsheets for registrations, attendance & certificates',
    'No offline access for rural colleges or low-bandwidth campuses',
  ], 0.95, 4.86, 5.25, 1.65, 11.2, '4C0519');

  addCard(s, 6.83, 4.15, 5.85, 2.55, { fill: C.emeraldSoft, border: 'BBF7D0' });
  s.addText('After: EMRC Learning Hub Portal', { x: 7.13, y: 4.38, w: 5.2, h: 0.38, fontSize: 15, bold: true, color: C.emerald, fontFace: 'Georgia' });
  addBullets(s, [
    'Direct-to-educator & student revenue across 3 high-converting formats',
    'Unlimited online scale + high-ticket live interactive workshops',
    'Automated Admin analytics, payouts, Q&A desk, announcements & RBAC',
    'Encrypted offline packs unlock Tier-2/3 college & commuter markets',
  ], 7.13, 4.86, 5.25, 1.65, 11.2, '052E16');

  addFooter(s, 2);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Position the shift from "cost center" (hosting workshops manually) to "profit center" (monetizing every lecture and workshop).\n' +
    '• Point out the 80%+ gross margin advantage: once a 4-quadrant video is recorded, selling the 1,000th copy costs almost nothing.\n' +
    '• Stress that this is NOT just a website—it is an end-to-end commercial platform with payments, analytics, and governance built in.'
  );
}

// ============================================================
// SLIDE 3 — PLATFORM ECOSYSTEM OVERVIEW
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Platform Architecture', 'Complete End-to-End Ecosystem', 'Four seamlessly connected experiences powered by a live .NET REST API backend');

  const pillars = [
    {
      title: 'Public Storefront',
      badge: 'ACQUISITION',
      color: C.indigo,
      bg: C.indigoSoft,
      items: [
        'Dynamic hero carousel & audience switcher',
        'Course catalogue & track-based filtering',
        'Transparent 3-tier pricing cards',
        'Master trainers showcase & trust metrics',
        'Live upcoming sessions preview & booking',
        'Unified Login / Register entry points',
      ],
    },
    {
      title: 'Teacher Portal',
      badge: 'HIGH ARPU',
      color: C.navyLight,
      bg: 'E0E7FF',
      items: [
        'Personal PD dashboard & weekly activity chart',
        'My Trainings & 4-quadrant video player',
        'Browse Catalog with instant cart checkout',
        'Live Workshops room & seat reservation',
        'Encrypted Offline Video downloads',
        'Profile & verifiable PD certificates',
      ],
    },
    {
      title: 'Student Portal',
      badge: 'HIGH VOLUME',
      color: C.teal,
      bg: C.tealSoft,
      items: [
        'Dedicated Sanskrit & Degree subjects hub',
        'OU Degree Sem I & II, Sandhi, Shabdas',
        'Bhagavad Gita & IKS structured tracks',
        'Live doubt-clearing classes & Q&A',
        'Offline study access for exam prep',
        'Self-serve registration & progress tracking',
      ],
    },
    {
      title: 'Admin Command Center',
      badge: 'CONTROL & ROI',
      color: C.amber,
      bg: C.amberSoft,
      items: [
        'Live KPIs, revenue & format breakdown',
        '4-step Course Creation & Publishing Studio',
        'Categories CRUD synced with backend API',
        'Teacher & Student directories + status control',
        'Pricing & Revenue + refunds management',
        'Reports, Announcements, Q&A Desk & RBAC',
      ],
    },
  ];

  pillars.forEach((p, i) => {
    const x = 0.65 + i * 3.06;
    addCard(s, x, 1.85, 2.86, 4.15, { accentTop: p.color });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.2, y: 2.1, w: 1.35, h: 0.28, rectRadius: 0.14, fill: { color: p.bg },
    });
    s.addText(p.badge, {
      x: x + 0.2, y: 2.1, w: 1.35, h: 0.28, fontSize: 8.5, bold: true, color: p.color, align: 'center', valign: 'middle',
    });
    s.addText(p.title, {
      x: x + 0.2, y: 2.48, w: 2.46, h: 0.4, fontSize: 15, bold: true, color: C.slate, fontFace: 'Georgia',
    });
    addBullets(s, p.items, x + 0.18, 2.98, 2.5, 2.9, 10.2, C.muted);
  });

  // Bottom bar
  addCard(s, 0.65, 6.2, 12.03, 0.6, { fill: C.navy, border: C.navy });
  s.addText('Integrated Technology Stack:   React + TypeScript + Tailwind CSS  |  Azure App Service & .NET Web API  |  REST JSON Endpoints  |  GitHub Actions CI/CD', {
    x: 0.85, y: 6.2, w: 11.63, h: 0.6, fontSize: 11, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Calibri',
  });

  addFooter(s, 3);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Walk through the 4 pillars left-to-right: Acquire (Public Storefront) → Monetize Faculty (Teacher Portal) → Scale Volume (Student Portal) → Govern & Optimize (Admin Center).\n' +
    '• Mention that the platform is already wired to live REST APIs for Auth, Students, Teachers, Categories, Dashboard Analytics, and Status Management.\n' +
    '• Emphasize modern cloud readiness (Azure App Service + CI/CD) so IT teams feel confident about security and uptime.'
  );
}

// ============================================================
// SLIDE 4 — REVENUE MODEL: PAY PER TRAINING FORMAT
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Monetization Engine', '3-Tier Pay-Per-Training Revenue Model', 'Multiple price points capture every buyer segment — from budget learners to institutional cohorts');

  const tiers = [
    {
      name: 'Online Video',
      tag: 'ENTRY TIER',
      price: '₹1,199',
      old: '₹1,599 / video',
      color: C.navyLight,
      bg: C.indigoSoft,
      features: [
        '1080p web & mobile streaming',
        'Downloadable lesson plans & rubrics',
        'Verified PD completion certificate',
        'Zero marginal delivery cost',
        'Ideal for individual self-paced buyers',
      ],
      metric: 'Est. Margin: ~90%',
    },
    {
      name: 'Offline Download',
      tag: 'MOST POPULAR',
      price: '₹1,899',
      old: '₹2,299 / video',
      color: C.indigo,
      bg: 'E0E7FF',
      highlight: true,
      features: [
        'Includes full Online streaming access',
        'Encrypted offline video downloads',
        'Auto-sync PD progress when online',
        'Solves rural / low-bandwidth campuses',
        '+₹700–₹800 instant upsell add-on',
      ],
      metric: 'Est. Margin: ~88%',
    },
    {
      name: 'Live Training',
      tag: 'PREMIUM COHORT',
      price: '₹3,299',
      old: '₹3,999 / seat',
      color: C.teal,
      bg: C.tealSoft,
      features: [
        'Interactive live workshops with Master Trainers',
        'Live Q&A & practical classroom coaching',
        'Includes Online + Offline replay bundle',
        'Accredited PD hours certificate',
        'Scarcity pricing (35–50 seats/cohort)',
      ],
      metric: 'Est. Margin: ~70%',
    },
  ];

  tiers.forEach((t, i) => {
    const x = 0.65 + i * 4.1;
    addCard(s, x, 1.85, 3.83, 4.35, {
      border: t.highlight ? C.indigo : C.border,
      borderPt: t.highlight ? 2.2 : 0.75,
      accentTop: t.color,
    });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 2.15, y: 2.08, w: 1.45, h: 0.28, rectRadius: 0.14,
      fill: { color: t.highlight ? C.indigo : t.bg },
    });
    s.addText(t.tag, {
      x: x + 2.15, y: 2.08, w: 1.45, h: 0.28, fontSize: 8.5, bold: true,
      color: t.highlight ? C.white : t.color, align: 'center', valign: 'middle',
    });
    s.addText(t.name, { x: x + 0.25, y: 2.05, w: 1.9, h: 0.36, fontSize: 16, bold: true, color: C.slate, fontFace: 'Georgia' });
    s.addText(t.price, { x: x + 0.25, y: 2.58, w: 1.8, h: 0.58, fontSize: 32, bold: true, color: t.color, fontFace: 'Georgia' });
    s.addText(t.old, { x: x + 2.0, y: 2.74, w: 1.6, h: 0.32, fontSize: 11, color: C.muted, strike: true, fontFace: 'Calibri' });
    s.addShape(pptx.shapes.LINE, { x: x + 0.25, y: 3.3, w: 3.33, h: 0, line: { color: C.border, pt: 0.75 } });
    addBullets(s, t.features, x + 0.22, 3.45, 3.35, 2.0, 10.8, C.slate);
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.25, y: 5.55, w: 3.33, h: 0.42, rectRadius: 0.1, fill: { color: t.bg },
    });
    s.addText(t.metric, {
      x: x + 0.25, y: 5.55, w: 3.33, h: 0.42, fontSize: 11, bold: true, color: t.color, align: 'center', valign: 'middle',
    });
  });

  // Upsell note
  s.addText('Key Business Insight:  Offering "Offline Add-on" (+₹800 configurable in Admin) lifts Average Order Value (AOV) by 40–58% with zero extra production cost.', {
    x: 0.65, y: 6.4, w: 12.03, h: 0.4, fontSize: 12, bold: true, color: C.navy, align: 'center', fontFace: 'Calibri',
  });

  addFooter(s, 4);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Explain price anchoring: showing ₹1,599 crossed out next to ₹1,199 immediately boosts conversion.\n' +
    '• Highlight the "Most Popular" Offline Download tier — it solves a real Indian campus pain point (unreliable Wi-Fi) while adding ~₹700-₹800 pure profit per order.\n' +
    '• Admin controls the Offline Add-on rate directly from the Pricing & Revenue page — instant dynamic pricing without code changes.'
  );
}

// ============================================================
// SLIDE 5 — REVENUE PROJECTIONS & FINANCIAL SCENARIOS
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Financial Projections', 'Money-Making Potential: 12-Month Scenarios', 'Illustrative revenue models based on active paid learners across Online, Offline & Live tiers');

  // Left: Bar Chart
  const chartData = [
    { name: 'Online (₹1,199)', labels: ['Conservative', 'Growth', 'Institutional Scale'], values: [5.99, 14.39, 29.98] },
    { name: 'Offline (₹1,899)', labels: ['Conservative', 'Growth', 'Institutional Scale'], values: [7.60, 22.79, 47.48] },
    { name: 'Live (₹3,299)', labels: ['Conservative', 'Growth', 'Institutional Scale'], values: [4.95, 16.50, 39.59] },
  ];
  s.addChart(pptx.ChartType.bar, chartData, {
    x: 0.65, y: 1.85, w: 7.1, h: 4.55,
    barGrouping: 'stacked',
    chartColors: [C.navyLight, C.teal, C.indigo],
    showLegend: true,
    legendPos: 't',
    legendFontSize: 10,
    catAxisLabelFontSize: 11,
    valAxisTitle: 'Revenue (₹ Lakhs / Year)',
    valAxisTitleFontSize: 10,
    valAxisLabelFormatCode: '₹0"L"',
    valGridLine: { color: 'E2E8F0', size: 0.5 },
    showValue: false,
  });

  // Right: Scenario cards
  const scenarios = [
    { name: 'Conservative', learners: '1,050 paid orders/yr', rev: '₹18.5 Lakhs', sub: '500 Online · 400 Offline · 150 Live', color: C.teal },
    { name: 'Growth (Target)', learners: '2,900 paid orders/yr', rev: '₹53.7 Lakhs', sub: '1,200 Online · 1,200 Offline · 500 Live', color: C.indigo },
    { name: 'Institutional Scale', learners: '6,200 paid orders/yr', rev: '₹1.17 Crore', sub: '2,500 Online · 2,500 Offline · 1,200 Live', color: C.amber },
  ];
  scenarios.forEach((sc, i) => {
    addCard(s, 8.05, 1.85 + i * 1.52, 4.63, 1.32, { accentTop: sc.color });
    s.addText(sc.name, { x: 8.3, y: 2.0, w: 2.6, h: 0.3, fontSize: 12.5, bold: true, color: C.slate, fontFace: 'Calibri' });
    s.addText(sc.rev, { x: 8.3, y: 2.32, w: 4.1, h: 0.45, fontSize: 22, bold: true, color: sc.color, fontFace: 'Georgia' });
    s.addText(`${sc.learners}  ·  ${sc.sub}`, { x: 8.3, y: 2.78, w: 4.2, h: 0.28, fontSize: 9.8, color: C.muted, fontFace: 'Calibri' });
  });

  s.addText('*Note: Illustrative projections using portal base rates. Actual revenue depends on marketing reach, institutional tie-ups & pricing.', {
    x: 0.65, y: 6.5, w: 12.0, h: 0.32, fontSize: 9.5, italic: true, color: C.muted, fontFace: 'Calibri',
  });

  addFooter(s, 5);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Walk through the 3 scenarios so the customer sees both realistic day-1 upside and big-picture scale.\n' +
    '• Even in the Conservative scenario (just ~88 orders/month), the portal generates ₹18.5L/year.\n' +
    '• With affiliated Osmania University colleges adopting bulk packs, crossing ₹1 Crore annually becomes very achievable.'
  );
}

// ============================================================
// SLIDE 6 — ADDITIONAL B2B & B2C REVENUE STREAMS
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Growth Multipliers', '6 Additional Revenue Streams Built for Expansion', 'Beyond single-course sales — stack recurring, institutional, and certification revenue');

  const streams = [
    { title: 'College & University Licensing', tag: 'B2B RECURRING', price: '₹50k – ₹2L / yr', desc: 'Annual bulk seat licenses for affiliated colleges to train all faculty members under one invoice.', color: C.indigo },
    { title: 'Sanskrit & Degree Student Packs', tag: 'HIGH VOLUME', price: '₹499 – ₹999 / sem', desc: 'Semester bundles for OU Degree Sanskrit, Sandhi, Shabdas & Bhagavad Gita exam preparation.', color: C.teal },
    { title: 'Sponsored Live Cohorts & FDPs', tag: 'HIGH TICKET', price: '₹3,299+ / seat', desc: 'UGC/CEC-aligned national workshops with live Q&A, recordings, and limited-seat urgency.', color: C.amber },
    { title: 'Accredited Certificate Fees', tag: 'HIGH MARGIN', price: '₹299 – ₹499', desc: 'Verified digital PD certificates for promotions, NAAC/IQAC documentation & faculty appraisals.', color: C.emerald },
    { title: 'Offline Campus Kits (Add-On)', tag: 'UPSELL', price: '+₹800 / module', desc: 'Encrypted downloadable packs for rural institutions and self-paced commuting educators.', color: C.navyLight },
    { title: 'Upcoming Subject Expansion', tag: 'NEW MARKETS', price: '5+ New Tracks', desc: 'Maths, Physics, Computer Science, Commerce & English already mapped in Student Portal.', color: C.rose },
  ];

  streams.forEach((st, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.65 + col * 4.1;
    const y = 1.9 + row * 2.4;
    addCard(s, x, y, 3.83, 2.12, { accentTop: st.color });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.22, y: y + 0.24, w: 1.5, h: 0.26, rectRadius: 0.13, fill: { color: C.indigoSoft },
    });
    s.addText(st.tag, { x: x + 0.22, y: y + 0.24, w: 1.5, h: 0.26, fontSize: 8, bold: true, color: st.color, align: 'center', valign: 'middle' });
    s.addText(st.price, { x: x + 2.0, y: y + 0.22, w: 1.6, h: 0.3, fontSize: 11.5, bold: true, color: st.color, align: 'right', fontFace: 'Calibri' });
    s.addText(st.title, { x: x + 0.22, y: y + 0.65, w: 3.4, h: 0.42, fontSize: 14.5, bold: true, color: C.slate, fontFace: 'Georgia' });
    s.addText(st.desc, { x: x + 0.22, y: y + 1.12, w: 3.4, h: 0.85, fontSize: 10.8, color: C.muted, fontFace: 'Calibri' });
  });

  addFooter(s, 6);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• This slide answers the investor/customer question: "How do we scale beyond one-off video sales?"\n' +
    '• Highlight B2B College Licensing: selling 1 contract to a college principal for ₹1L is 10x faster than selling 100 individual teachers.\n' +
    '• Highlight the 5 Coming Soon subjects (Maths, Physics, CS, Commerce, English) — each is a ready-made revenue vertical.'
  );
}

// ============================================================
// SLIDE 7 — PUBLIC STOREFRONT
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Module Deep Dive', 'Public Storefront — Built to Convert Visitors', 'Modern, high-trust landing experience designed for seamless discovery and registration');

  addCard(s, 0.65, 1.85, 5.85, 4.8, { accentTop: C.indigo });
  s.addText('Key Capabilities', { x: 0.95, y: 2.1, w: 5.2, h: 0.38, fontSize: 16, bold: true, color: C.slate, fontFace: 'Georgia' });
  addBullets(s, [
    'Dynamic Hero Carousel auto-rotates featured EMRC videos with interactive slide controls',
    'Unified Header & Footer with brand-consistent navigation: Home, For Teachers, For Students, Tracks, Live Sessions',
    'Smart Search Bar & Quick Audience Pills (All Courses / For Teachers / For Students)',
    'Trust Indicators: 4,820+ Teachers & Students, 184 4-Quadrant Modules, 4.9★ Rating',
    'Explore the Catalogue with live backend category filters',
    'Master Trainers spotlight & Pay-Per-Training Format comparison',
    'Live Training Sessions carousel with seat availability & instant preview',
  ], 0.95, 2.58, 5.25, 3.8, 11.2, C.slate);

  addCard(s, 6.83, 1.85, 5.85, 4.8, { fill: C.indigoSoft, border: 'C7D2FE', accentTop: C.teal });
  s.addText('Business Impact', { x: 7.13, y: 2.1, w: 5.2, h: 0.38, fontSize: 16, bold: true, color: C.navy, fontFace: 'Georgia' });
  const impacts = [
    { k: 'Higher Conversion', v: 'Dynamic video previews & clear pricing remove buyer hesitation before login.' },
    { k: 'Single Entry Point', v: 'Consolidated Login button with Teacher/Student tabs reduces navigation friction.' },
    { k: 'Brand Credibility', v: 'EMRC Osmania University & UGC/CEC badges establish instant institutional trust.' },
    { k: 'SEO & Discovery', v: 'Public catalogue showcases value to Google, principals & state education boards.' },
  ];
  impacts.forEach((im, i) => {
    addCard(s, 7.13, 2.62 + i * 0.95, 5.25, 0.82, { fill: C.white, border: 'E2E8F0' });
    s.addText(im.k, { x: 7.35, y: 2.7 + i * 0.95, w: 4.8, h: 0.25, fontSize: 12, bold: true, color: C.indigo, fontFace: 'Calibri' });
    s.addText(im.v, { x: 7.35, y: 2.97 + i * 0.95, w: 4.8, h: 0.4, fontSize: 10.2, color: C.muted, fontFace: 'Calibri' });
  });

  addFooter(s, 7);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Show the customer how the storefront immediately builds trust with university branding and live metrics.\n' +
    '• Emphasize the auto-rotating hero video showcase — visitors immediately see real EMRC content instead of a static banner.\n' +
    '• Mention that the single Login button opens a clean tabbed experience for Teachers and Students.'
  );
}

// ============================================================
// SLIDE 8 — TEACHER PORTAL
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Module Deep Dive', 'Teacher Portal — High-ARPU Faculty Ecosystem', 'Everything an educator needs to learn, download offline, join live workshops & earn PD credits');

  const features = [
    { title: 'PD Dashboard & Analytics', desc: 'Tracks enrolled courses, PD hours completed, target progress & interactive weekly activity chart.', color: C.indigo },
    { title: 'My Trainings & Learning Player', desc: '4-quadrant video player with structured modules, quizzes, PDFs, notes & lesson completion tracking.', color: C.navyLight },
    { title: 'Browse Catalog & Smart Cart', desc: 'Filter courses by track & format (Online / Offline / Live), add to cart & complete checkout seamlessly.', color: C.teal },
    { title: 'Live Workshops & Rooms', desc: 'Reserve seats for interactive EMRC coaching clinics, view schedules & join live Q&A rooms.', color: C.amber },
    { title: 'Offline Videos Library', desc: 'Access encrypted downloaded modules without internet — auto-syncs progress when back online.', color: C.emerald },
    { title: 'Profile & PD Certificates', desc: 'Manage faculty profile and download verifiable completion certificates for academic appraisals.', color: C.rose },
  ];

  features.forEach((f, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.65 + col * 4.1;
    const y = 1.9 + row * 2.18;
    addCard(s, x, y, 3.83, 1.92, { accentTop: f.color });
    s.addText(f.title, { x: x + 0.25, y: y + 0.28, w: 3.35, h: 0.36, fontSize: 14, bold: true, color: C.slate, fontFace: 'Georgia' });
    s.addText(f.desc, { x: x + 0.25, y: y + 0.72, w: 3.35, h: 1.0, fontSize: 11, color: C.muted, fontFace: 'Calibri' });
  });

  addCard(s, 0.65, 6.28, 12.03, 0.55, { fill: C.navyLight, border: C.navyLight });
  s.addText('Teacher Revenue Driver:  Faculty PD budgets + appraisal incentives = repeat purchases every semester across Online, Offline & Live tiers.', {
    x: 0.85, y: 6.28, w: 11.63, h: 0.55, fontSize: 11.5, bold: true, color: C.white, align: 'center', valign: 'middle',
  });

  addFooter(s, 8);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Teachers are the highest Average Revenue Per User (ARPU) segment because institutions reimburse Faculty Development Programs.\n' +
    '• Point out the sleek dark indigo-slate sidebar & header with online status, notifications, and cart badge.\n' +
    '• Certificates create strong word-of-mouth referrals inside college departments.'
  );
}

// ============================================================
// SLIDE 9 — STUDENT PORTAL & SANSKRIT ACADEMY
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Module Deep Dive', 'Student Portal & Sanskrit Academy', 'High-volume, distraction-free subject-wise learning designed for university students');

  addCard(s, 0.65, 1.85, 5.85, 4.8, { accentTop: C.teal });
  s.addText('Live Now: Sanskrit Academy OU', { x: 0.95, y: 2.1, w: 5.2, h: 0.38, fontSize: 15.5, bold: true, color: C.teal, fontFace: 'Georgia' });
  addBullets(s, [
    'OU Degree Semester-I & II Sanskrit (Sandhi, Shabdas, Grammar & Exam Patterns)',
    'Spoken Sanskrit — Prathama Deeksha structured modules',
    'Diploma in Bhagavadgeeta & Panini Vyakarana',
    'M.A. Indian Knowledge Systems (IKS) foundational tracks',
    'Dedicated Student Login & Registration with Grade/Subject capture',
    'Consistent navigation with main portal + live classes & offline library',
  ], 0.95, 2.58, 5.25, 3.6, 11.2, C.slate);

  addCard(s, 6.83, 1.85, 5.85, 4.8, { accentTop: C.indigo });
  s.addText('Built-In Expansion Roadmap (Coming Soon)', { x: 7.13, y: 2.1, w: 5.2, h: 0.38, fontSize: 15.5, bold: true, color: C.indigo, fontFace: 'Georgia' });
  const upcoming = [
    { sub: 'Mathematics', desc: 'Calculus, Linear Algebra & Differential Equations' },
    { sub: 'Physics', desc: 'Mechanics, Optics, Electromagnetism & Modern Physics' },
    { sub: 'Computer Science', desc: 'C/Python, Data Structures, DBMS & Web Tech' },
    { sub: 'Commerce & Accounting', desc: 'Financial Accounting, Costing & Corporate Law' },
    { sub: 'English & Communication', desc: 'General English, Academic Writing & Soft Skills' },
  ];
  upcoming.forEach((u, i) => {
    addCard(s, 7.13, 2.6 + i * 0.76, 5.25, 0.64, { fill: C.indigoSoft, border: 'C7D2FE' });
    s.addText(u.sub, { x: 7.35, y: 2.67 + i * 0.76, w: 2.0, h: 0.5, fontSize: 11.5, bold: true, color: C.navy, valign: 'middle' });
    s.addText(u.desc, { x: 9.35, y: 2.67 + i * 0.76, w: 2.85, h: 0.5, fontSize: 10, color: C.muted, valign: 'middle' });
  });

  addFooter(s, 9);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• The Student Portal is the high-volume acquisition engine — thousands of degree students join each semester.\n' +
    '• Sanskrit Academy OU is already live as the anchor vertical, proving real content demand.\n' +
    '• Show the 5 upcoming degree subjects: the platform UI is already ready to launch them without redevelopment.'
  );
}

// ============================================================
// SLIDE 10 — ADMIN COMMAND CENTER
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Operations & Governance', 'Admin Command Center — Total Control', 'Real-time operational visibility synced directly with the live backend API');

  const adminMods = [
    { name: 'Admin Dashboard', desc: 'Live KPIs: Active Teachers, Published Videos, Live Sessions, Gross Revenue + Stacked Monthly Revenue Chart.' },
    { name: 'Course Creation Studio', desc: '4-step wizard (Basic Info, Curriculum, Pricing, Publishing) wrapped cleanly in the Admin shell.' },
    { name: 'Categories Management', desc: 'Full live CRUD synced to /api/v1/categories (Create, Edit, Delete tracks with icons & accents).' },
    { name: 'Teacher Directory', desc: 'Live /admin/teachers feed, role filters (Teachers / Admins), Add Educator modal & Activate/Block toggle.' },
    { name: 'Student Directory', desc: 'Live /admin/students feed with embedded enrollments, avg progress bar, CSV export & status control.' },
    { name: 'Pricing & Revenue', desc: 'Live Online / Offline / Live revenue split, dynamic Offline Add-on rate & refund management.' },
    { name: 'Live Sessions & Q&A Desk', desc: 'Schedule cohorts, monitor seat capacity & respond directly to learner video questions.' },
    { name: 'Reports, Roles & Announcements', desc: 'Course-wise stats, 6-month trends, RBAC permissions & platform-wide broadcast notices.' },
  ];

  adminMods.forEach((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.65 + col * 6.18;
    const y = 1.9 + row * 1.24;
    addCard(s, x, y, 5.85, 1.06, { accentTop: col === 0 ? C.indigo : C.teal });
    s.addText(m.name, { x: x + 0.25, y: y + 0.18, w: 5.35, h: 0.3, fontSize: 13.5, bold: true, color: C.slate, fontFace: 'Georgia' });
    s.addText(m.desc, { x: x + 0.25, y: y + 0.5, w: 5.35, h: 0.45, fontSize: 10.3, color: C.muted, fontFace: 'Calibri' });
  });

  addFooter(s, 10);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Emphasize that the Admin Portal requires ZERO technical skills for the customer team to operate daily.\n' +
    '• Call out the live backend integration: real data for teachers, students, enrollments, categories, and revenue (no dummy numbers).\n' +
    '• Instant Activate/Block controls protect paid content and prevent unauthorized account sharing.'
  );
}

// ============================================================
// SLIDE 11 — SECURITY, AUTH & CLOUD ARCHITECTURE
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Enterprise Readiness', 'Authentication, Security & Backend Integration', 'Production-grade foundation built for reliability, compliance & seamless scaling');

  const cols = [
    {
      title: 'Role-Based Auth & APIs',
      color: C.indigo,
      items: [
        'Teacher Registration: POST /api/v1/auth/register',
        'Student Registration: POST /api/v1/auth/register-student',
        'Duplicate-email handling (409 → "User already exists")',
        'Tabbed Login (Teacher / Student) & dedicated Admin Login',
        'Protected routes & clean logout redirecting to storefront',
        'Admin status toggles (Active / Blocked) via PATCH endpoints',
      ],
    },
    {
      title: 'Cloud & DevOps Readiness',
      color: C.teal,
      items: [
        'Azure App Service ready backend (.NET Web API)',
        'Configurable VITE_API_BASE_URL for dev & production',
        'GitHub Actions CI/CD workflow for automated builds',
        'Responsive design across desktop, tablet & mobile',
        'Error boundaries & defensive data guards prevent crashes',
        'Modular service layer (src/services/api) for rapid expansion',
      ],
    },
  ];
  cols.forEach((c, i) => {
    const x = 0.65 + i * 6.18;
    addCard(s, x, 1.9, 5.85, 3.65, { accentTop: c.color });
    s.addText(c.title, { x: x + 0.3, y: 2.18, w: 5.25, h: 0.4, fontSize: 16, bold: true, color: C.slate, fontFace: 'Georgia' });
    addBullets(s, c.items, x + 0.25, 2.7, 5.3, 2.65, 11.2, C.slate);
  });

  // Trust strip
  addCard(s, 0.65, 5.82, 12.03, 0.9, { fill: C.indigoSoft, border: 'C7D2FE' });
  s.addText('Customer Confidence Guarantee', { x: 0.95, y: 5.92, w: 11.4, h: 0.28, fontSize: 12, bold: true, color: C.indigo });
  s.addText('Zero lock-in  ·  Full source code ownership  ·  REST API documented  ·  Easily integrates Razorpay / Stripe payment gateways & custom university domains.', {
    x: 0.95, y: 6.22, w: 11.4, h: 0.35, fontSize: 11.5, color: C.slate, fontFace: 'Calibri',
  });

  addFooter(s, 11);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Reassure technical stakeholders: the app is built on React + TypeScript + .NET Web API + Azure — mainstream, maintainable enterprise tech.\n' +
    '• Point out real backend endpoints already integrated and tested end-to-end.\n' +
    '• Highlight payment gateway readiness (Razorpay/Stripe) so going live with real money takes minimal effort.'
  );
}

// ============================================================
// SLIDE 12 — COMPETITIVE ADVANTAGE
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Strategic Edge', 'Why EMRC Learning Hub Beats Generic Platforms', 'Purpose-built for Indian universities — keeping 100% of revenue and learner data in-house');

  const rows = [
    [
      { text: 'Feature / Business Factor', options: { bold: true, fill: { color: C.navy }, color: C.white, fontSize: 11 } },
      { text: 'YouTube / Free', options: { bold: true, fill: { color: C.navy }, color: C.white, fontSize: 11, align: 'center' } },
      { text: 'Generic SaaS LMS', options: { bold: true, fill: { color: C.navy }, color: C.white, fontSize: 11, align: 'center' } },
      { text: 'EMRC Learning Hub', options: { bold: true, fill: { color: C.indigo }, color: C.white, fontSize: 11, align: 'center' } },
    ],
    ['Revenue Kept by Institution', 'Ad share only', '70–85% (fees apply)', '100% Direct Revenue'],
    ['Online + Offline + Live Tiers', 'Online only', 'Limited / Add-on cost', 'Built-in 3-Tier Engine'],
    ['Faculty + Student Dual Portals', 'No', 'Separate subscriptions', 'Unified Multi-Portal'],
    ['Offline Campus Access', 'No encrypted packs', 'Rarely included', 'Included (+₹800 upsell)'],
    ['University Branding & Trust', 'Third-party ads', 'Vendor branded', '100% EMRC / OU Branded'],
    ['Live Admin Control & Data', 'Minimal analytics', 'Limited export', 'Full API + CSV + RBAC'],
  ];

  s.addTable(rows, {
    x: 0.65, y: 1.95, w: 12.03,
    colW: [3.8, 2.5, 2.7, 3.03],
    rowH: 0.62,
    border: { pt: 0.5, color: C.border },
    fontSize: 11,
    fontFace: 'Calibri',
    valign: 'middle',
    align: 'center',
    fill: { color: C.white },
    autoPage: false,
  });

  addCard(s, 0.65, 6.4, 12.03, 0.45, { fill: C.emeraldSoft, border: 'BBF7D0' });
  s.addText('Bottom Line:  Owning your platform means higher margins, complete learner ownership, and an appreciating digital asset.', {
    x: 0.85, y: 6.4, w: 11.63, h: 0.45, fontSize: 11.5, bold: true, color: C.emerald, align: 'center', valign: 'middle',
  });

  addFooter(s, 12);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Use this table to neutralize the "Why not just use YouTube or a cheap LMS?" objection.\n' +
    '• On YouTube, you lose pricing power, learner contact info, and show competitor ads.\n' +
    '• With EMRC Learning Hub, the university keeps 100% of direct revenue AND owns its student/teacher database forever.'
  );
}

// ============================================================
// SLIDE 13 — GO-TO-MARKET & IMPLEMENTATION ROADMAP
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(s, 'Execution Plan', '90-Day Go-To-Market & Revenue Roadmap', 'A structured 3-phase launch designed to generate early cash flow quickly');

  const phases = [
    {
      phase: 'PHASE 1  ·  DAYS 1–30',
      title: 'Launch & Monetize Core',
      color: C.indigo,
      items: [
        'Deploy frontend + Azure .NET API to production',
        'Connect Razorpay / UPI payment gateway',
        'Publish 10–15 flagship FDP & Sanskrit courses',
        'Onboard first 200 beta teachers & students',
        'Target: First ₹2–5 Lakhs in bookings',
      ],
    },
    {
      phase: 'PHASE 2  ·  DAYS 31–60',
      title: 'Live Cohorts & B2B Outreach',
      color: C.teal,
      items: [
        'Host 4–6 paid Live Workshops (35–50 seats each)',
        'Pitch bulk Offline + Online packs to 20 colleges',
        'Launch referral incentives inside Teacher Portal',
        'Activate automated certificates & Q&A desk',
        'Target: ₹10–15 Lakhs cumulative revenue',
      ],
    },
    {
      phase: 'PHASE 3  ·  DAYS 61–90',
      title: 'Scale Subjects & Subscriptions',
      color: C.amber,
      items: [
        'Roll out Maths, Physics, CS, Commerce & English',
        'Introduce semester subscription bundles',
        'Expand to state-wide affiliated universities',
        'Review Admin Reports to double down on top tracks',
        'Target: Predictable ₹5L+ monthly recurring run-rate',
      ],
    },
  ];

  phases.forEach((p, i) => {
    const x = 0.65 + i * 4.1;
    addCard(s, x, 1.95, 3.83, 4.35, { accentTop: p.color });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.25, y: 2.22, w: 2.35, h: 0.3, rectRadius: 0.15, fill: { color: p.color },
    });
    s.addText(p.phase, { x: x + 0.25, y: 2.22, w: 2.35, h: 0.3, fontSize: 9, bold: true, color: C.white, align: 'center', valign: 'middle' });
    s.addText(p.title, { x: x + 0.25, y: 2.68, w: 3.33, h: 0.42, fontSize: 16, bold: true, color: C.slate, fontFace: 'Georgia' });
    addBullets(s, p.items, x + 0.22, 3.25, 3.35, 2.8, 11.2, C.slate);
    if (i < 2) {
      s.addText('→', { x: x + 3.82, y: 3.85, w: 0.28, h: 0.5, fontSize: 22, bold: true, color: C.indigo, align: 'center' });
    }
  });

  addFooter(s, 13);
  s.addNotes(
    'TALKING POINTS:\n' +
    '• Show the customer this is not a vague 12-month IT project — it starts generating revenue within the first 30 days.\n' +
    '• Highlight the fast payback loop: early Live Cohort ticket sales can fund ongoing content production.\n' +
    '• Ask for commitment on the pilot college list during Phase 2.'
  );
}

// ============================================================
// SLIDE 14 — THANK YOU & NEXT STEPS
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s, C.navy);
  s.addShape(pptx.shapes.OVAL, {
    x: 9.2, y: -1.0, w: 5.2, h: 5.2, fill: { color: C.indigo, transparency: 75 },
  });
  s.addShape(pptx.shapes.OVAL, {
    x: -1.2, y: 4.5, w: 4.2, h: 4.2, fill: { color: C.teal, transparency: 75 },
  });

  s.addText('Let’s Launch & Scale Together.', {
    x: 0.9, y: 1.55, w: 11.5, h: 0.95,
    fontSize: 40, bold: true, color: C.white, align: 'center', fontFace: 'Georgia',
  });
  s.addText('Immediate Next Steps to Go Live', {
    x: 0.9, y: 2.55, w: 11.5, h: 0.4,
    fontSize: 16, italic: true, color: '93C5FD', align: 'center', fontFace: 'Georgia',
  });

  const steps = [
    { num: '01', t: 'Finalize Pricing Tiers', d: 'Confirm Online, Offline Add-on & Live Cohort rates.' },
    { num: '02', t: 'Enable Live Payments', d: 'Connect Razorpay / UPI merchant account & domain.' },
    { num: '03', t: 'Onboard Pilot Cohort', d: 'Launch flagship FDPs & Sanskrit track in 30 days.' },
  ];
  steps.forEach((st, i) => {
    const x = 1.05 + i * 3.85;
    addCard(s, x, 3.35, 3.55, 1.9, { fill: '262C63', border: '6366F1', borderPt: 1 });
    s.addText(st.num, { x: x + 0.25, y: 3.52, w: 1.0, h: 0.45, fontSize: 22, bold: true, color: C.sky, fontFace: 'Georgia' });
    s.addText(st.t, { x: x + 0.25, y: 4.02, w: 3.05, h: 0.36, fontSize: 14.5, bold: true, color: C.white, fontFace: 'Georgia' });
    s.addText(st.d, { x: x + 0.25, y: 4.44, w: 3.05, h: 0.65, fontSize: 11, color: 'CBD5E1', fontFace: 'Calibri' });
  });

  s.addText('EMRC Learning Hub  ·  Osmania University, Hyderabad  ·  Thank You!', {
    x: 0.9, y: 6.05, w: 11.5, h: 0.45, fontSize: 13, bold: true, color: 'E2E8F0', align: 'center', fontFace: 'Calibri',
  });

  s.addNotes(
    'TALKING POINTS:\n' +
    '• Close with confidence: invite questions and immediately ask to confirm the 3 next steps (pricing, payment gateway, pilot launch date).\n' +
    '• Remind them that every slide has speaker notes underneath so they can present effortlessly to any stakeholder or board.'
  );
}

const outPath = 'EMRC_Learning_Hub_Business_Presentation.pptx';
await pptx.writeFile({ fileName: outPath });
console.log(`Generated: ${outPath}`);
