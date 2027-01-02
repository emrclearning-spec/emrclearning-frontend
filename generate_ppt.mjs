import PptxGenJS from 'pptxgenjs';

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
pptx.author = 'EMRC Learning Hub';
pptx.company = 'EMRC — Osmania University, Hyderabad';
pptx.title = 'EMRC Learning Hub — Portal Capabilities & Business Value Presentation';
pptx.subject = 'Portal Architecture, Role-Based Logins, Features, Margins & Evaluation Statistics';

// Vibrant Brand Palette
const C = {
  navy: '1E2452',
  navyLight: '333B7D',
  indigo: '4F46E5',
  indigoSoft: 'EEF2FF',
  purple: '7C3AED',
  purpleSoft: 'F3E8FF',
  teal: '0D9488',
  tealSoft: 'CCFBF1',
  amber: 'D97706',
  amberSoft: 'FEF3C7',
  rose: 'E11D48',
  roseSoft: 'FFE4E6',
  emerald: '16A34A',
  emeraldSoft: 'DCFCE7',
  blue: '2563EB',
  blueSoft: 'DBEAFE',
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

function addTopBar(slide, section, title, subtitle, pillColor = C.indigo, pillBg = C.indigoSoft) {
  // Multi-color top accent bar
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0, y: 0, w: 4.44, h: 0.12, fill: { color: C.teal },
  });
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 4.44, y: 0, w: 4.44, h: 0.12, fill: { color: C.indigo },
  });
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 8.88, y: 0, w: 4.453, h: 0.12, fill: { color: C.amber },
  });
  // Section pill
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.65, y: 0.34, w: 2.7, h: 0.32, rectRadius: 0.15, fill: { color: pillBg },
  });
  slide.addText(section.toUpperCase(), {
    x: 0.7, y: 0.34, w: 2.6, h: 0.32,
    fontSize: 9.5, bold: true, color: pillColor, align: 'center', valign: 'middle',
    fontFace: 'Calibri',
  });
  // Title
  slide.addText(title, {
    x: 0.65, y: 0.72, w: 12.0, h: 0.52,
    fontSize: 25, bold: true, color: C.slate, fontFace: 'Georgia',
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.65, y: 1.22, w: 12.0, h: 0.32,
      fontSize: 12.5, color: C.muted, fontFace: 'Calibri',
    });
  }
}

function addFooter(slide, pageNum, total = 14) {
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0, y: 7.08, w: 13.333, h: 0.42, fill: { color: C.navy },
  });
  slide.addText('EMRC Learning Hub  ·  Osmania University, Hyderabad  ·  Portal & Business Evaluation Deck', {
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
      x: x + 0.04, y, w: w - 0.08, h: 0.08,
      fill: { color: opts.accentTop },
    });
  }
}

function addBullets(slide, items, x, y, w, h, opts = {}) {
  const runs = items.map((text) => ({
    text,
    options: {
      bullet: { code: '25CF', color: opts.bulletColor || C.indigo },
      fontSize: opts.fontSize || 11.5,
      color: opts.color || C.slate,
      breakLine: true,
      paraSpaceAfter: opts.spaceAfter ?? 6,
      fontFace: 'Calibri',
    },
  }));
  slide.addText(runs, { x, y, w, h, valign: 'top' });
}

// ============================================================
// SLIDE 1: COVER — PORTAL-FIRST OVERVIEW
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s, C.navy);

  // Decorative colorful right panel & orbs
  s.addShape(pptx.shapes.RECTANGLE, {
    x: 8.55, y: 0, w: 4.783, h: 7.5, fill: { color: C.navyLight },
  });
  s.addShape(pptx.shapes.OVAL, {
    x: 9.2, y: 0.9, w: 3.4, h: 3.4, fill: { color: C.indigo, transparency: 70 },
  });
  s.addShape(pptx.shapes.OVAL, {
    x: 10.1, y: 4.4, w: 2.6, h: 2.6, fill: { color: C.teal, transparency: 65 },
  });

  // Top badge
  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.75, y: 1.05, w: 4.6, h: 0.4, rectRadius: 0.2,
    fill: { color: '27306B' }, line: { color: C.sky, pt: 1 },
  });
  s.addText('EMRC  ·  OSMANIA UNIVERSITY, HYDERABAD', {
    x: 0.75, y: 1.05, w: 4.6, h: 0.4,
    fontSize: 10, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Calibri',
  });

  // Main Title
  s.addText('EMRC Learning Hub', {
    x: 0.75, y: 1.8, w: 7.4, h: 0.95,
    fontSize: 42, bold: true, color: C.white, fontFace: 'Georgia',
  });
  s.addText('Unified Digital Learning Portal for\nStudents, Educators & Administrators.', {
    x: 0.75, y: 2.75, w: 7.4, h: 1.05,
    fontSize: 21, italic: true, color: 'C7D2FE', fontFace: 'Georgia',
  });
  s.addText(
    'A complete multi-portal LMS featuring dedicated Student, Teacher & Admin logins, 4-quadrant e-content streaming, encrypted offline packs, live interactive cohorts, and high-margin monetization.',
    {
      x: 0.75, y: 4.05, w: 7.2, h: 1.05,
      fontSize: 13.5, color: 'E2E8F0', fontFace: 'Calibri',
    }
  );

  // Right-side portal & scale cards
  const stats = [
    { val: '3 Portals', lbl: 'DEDICATED ROLE LOGINS', sub: 'Student · Teacher · Admin', col: C.sky, border: C.indigo },
    { val: '4,820+', lbl: 'ACTIVE LEARNERS & FACULTY', sub: '184+ 4-Quadrant Modules', col: '5EEAD4', border: C.teal },
    { val: '80%+ Margin', lbl: 'SCALABLE DIGITAL MODEL', sub: 'Online · Offline · Live Cohorts', col: 'FCD34D', border: C.amber },
  ];
  stats.forEach((st, i) => {
    const y = 1.45 + i * 1.6;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 9.05, y, w: 3.6, h: 1.32, rectRadius: 0.14,
      fill: { color: C.navy }, line: { color: st.border, pt: 1.2 },
    });
    s.addText(st.val, {
      x: 9.3, y: y + 0.16, w: 3.1, h: 0.45,
      fontSize: 24, bold: true, color: st.col, fontFace: 'Georgia',
    });
    s.addText(st.lbl, {
      x: 9.3, y: y + 0.68, w: 3.1, h: 0.25,
      fontSize: 9.5, bold: true, color: C.white, fontFace: 'Calibri',
    });
    s.addText(st.sub, {
      x: 9.3, y: y + 0.94, w: 3.1, h: 0.24,
      fontSize: 9.5, color: 'CBD5E1', fontFace: 'Calibri',
    });
  });

  s.addText('Platform Capabilities & Business Evaluation Deck  ·  2026', {
    x: 0.75, y: 6.75, w: 6.0, h: 0.3,
    fontSize: 10.5, color: '94A3B8', fontFace: 'Calibri',
  });
}

// ============================================================
// SLIDE 2: PORTAL ARCHITECTURE & UNIFIED LOGINS
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Portal Architecture',
    'One Unified Platform — Four Tailored Experiences',
    'Role-based authentication routes Students, Teachers, and Admins into dedicated workspaces',
    C.indigo,
    C.indigoSoft
  );

  const cols = [
    {
      tag: 'PUBLIC ENTRY',
      tagBg: C.indigoSoft,
      tagCol: C.indigo,
      accent: C.indigo,
      title: 'Public Storefront',
      items: [
        'Dynamic hero carousel & audience switcher',
        'Smart search & track-based filtering',
        'Transparent 3-tier pricing cards',
        'Master trainers & trust metrics (4.9★)',
        'Live upcoming workshops preview',
        'Unified Sign In / Register entry',
      ],
    },
    {
      tag: 'STUDENT LOGIN',
      tagBg: C.tealSoft,
      tagCol: C.teal,
      accent: C.teal,
      title: 'Student Portal',
      items: [
        'Dedicated Student Login & Registration',
        'Sanskrit Academy OU (Sem I & II)',
        'Sandhi, Shabdas & Bhagavad Gita IKS',
        'Live doubt-clearing classes & Q&A',
        'Offline study library for exam prep',
        'Progress tracking & certificates',
      ],
    },
    {
      tag: 'TEACHER LOGIN',
      tagBg: C.purpleSoft,
      tagCol: C.purple,
      accent: C.purple,
      title: 'Teacher Portal',
      items: [
        'Dedicated Teacher Login & Onboarding',
        'Personal PD dashboard & activity chart',
        '4-quadrant video player & quizzes',
        'Browse catalog with instant cart',
        'Live workshops & waiting rooms',
        'Encrypted offline video downloads',
      ],
    },
    {
      tag: 'ADMIN LOGIN',
      tagBg: C.amberSoft,
      tagCol: C.amber,
      accent: C.amber,
      title: 'Admin Command Center',
      items: [
        'Dedicated Admin Login (/admin/login)',
        'Live KPIs & stacked revenue charts',
        '4-step Course Creation Studio',
        'Categories CRUD & Teacher/Student dirs',
        'Live Sessions & Video Q&A Desk',
        'Pricing, refunds, RBAC & notices',
      ],
    },
  ];

  cols.forEach((col, i) => {
    const x = 0.65 + i * 3.08;
    addCard(s, x, 1.78, 2.9, 4.45, { accentTop: col.accent });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.22, y: 2.02, w: 1.55, h: 0.28, rectRadius: 0.12, fill: { color: col.tagBg },
    });
    s.addText(col.tag, {
      x: x + 0.22, y: 2.02, w: 1.55, h: 0.28,
      fontSize: 8.5, bold: true, color: col.tagCol, align: 'center', valign: 'middle', fontFace: 'Calibri',
    });
    s.addText(col.title, {
      x: x + 0.22, y: 2.4, w: 2.46, h: 0.48,
      fontSize: 16.5, bold: true, color: C.slate, fontFace: 'Georgia',
    });
    addBullets(s, col.items, x + 0.2, y2(2.96), 2.52, 3.1, {
      fontSize: 10.5,
      spaceAfter: 7,
      bulletColor: col.accent,
    });
  });

  function y2(val) {
    return val;
  }

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.65, y: 6.38, w: 12.03, h: 0.5, rectRadius: 0.1, fill: { color: C.navy },
  });
  s.addText(
    'Seamless Technology Stack:  React + TypeScript + Tailwind CSS   |   Azure App Service & .NET Web API   |   REST JSON Endpoints   |   GitHub Actions CI/CD',
    {
      x: 0.65, y: 6.38, w: 12.03, h: 0.5,
      fontSize: 10.5, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Calibri',
    }
  );
  addFooter(s, 2);
}

// ============================================================
// SLIDE 3: PUBLIC STOREFRONT
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Public Storefront',
    'High-Trust Storefront — Built for Discovery & Conversion',
    'Modern landing experience with live course previews, smart search, and unified Sign In',
    C.blue,
    C.blueSoft
  );

  addCard(s, 0.65, 1.78, 6.2, 5.0, { accentTop: C.indigo });
  s.addText('Key Storefront Capabilities', {
    x: 0.95, y: 2.02, w: 5.6, h: 0.4,
    fontSize: 17, bold: true, color: C.slate, fontFace: 'Georgia',
  });
  addBullets(
    s,
    [
      'Dynamic Hero Carousel auto-rotates featured EMRC videos with interactive controls',
      'Unified Header & Footer: Home, For Teachers, For Students, Tracks, Live Sessions',
      'Smart Search Bar & Quick Audience Pills (All Courses / For Teachers / For Students)',
      'Trust Indicators: 4,820+ Teachers & Students, 184 4-Quadrant Modules, 4.9★ Rating',
      'Explore the Catalogue with live backend category filters',
      'Master Trainers spotlight & Pay-Per-Training Format comparison',
      'Live Training Sessions carousel with seat availability & instant preview',
    ],
    0.95, 2.55, 5.6, 4.0,
    { fontSize: 11.2, spaceAfter: 8, bulletColor: C.indigo }
  );

  addCard(s, 7.1, 1.78, 5.58, 5.0, { accentTop: C.teal, fill: C.indigoSoft });
  s.addText('Why It Works for Visitors', {
    x: 7.4, y: 2.02, w: 5.0, h: 0.4,
    fontSize: 17, bold: true, color: C.slate, fontFace: 'Georgia',
  });

  const impacts = [
    { t: 'Zero-Friction Sign In', d: 'Single Sign In button with Teacher & Student tabs routes users straight to their portal.', col: C.indigo },
    { t: 'Instant Video Previews', d: 'Visitors can preview course trailers & 4-quadrant structure before enrolling.', col: C.teal },
    { t: 'Institutional Credibility', d: 'EMRC Osmania University & UGC/CEC badges establish immediate academic trust.', col: C.purple },
    { t: 'SEO & Public Discovery', d: 'Public catalogue showcases value to Google, principals & state education boards.', col: C.amber },
  ];
  impacts.forEach((im, i) => {
    const y = 2.55 + i * 1.02;
    addCard(s, 7.4, y, 4.98, 0.88, { border: C.border, fill: C.white });
    s.addShape(pptx.shapes.RECTANGLE, {
      x: 7.4, y: y + 0.08, w: 0.08, h: 0.72, fill: { color: im.col },
    });
    s.addText(im.t, {
      x: 7.62, y: y + 0.08, w: 4.6, h: 0.28,
      fontSize: 12, bold: true, color: im.col, fontFace: 'Calibri',
    });
    s.addText(im.d, {
      x: 7.62, y: y + 0.36, w: 4.6, h: 0.44,
      fontSize: 10.5, color: C.muted, fontFace: 'Calibri',
    });
  });

  addFooter(s, 3);
}

// ============================================================
// SLIDE 4: STUDENT LOGIN & PORTAL
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Student Login & Portal',
    'Student Portal & Sanskrit Academy OU',
    'Dedicated Student Login (/login) & Registration (/register-student) for distraction-free learning',
    C.teal,
    C.tealSoft
  );

  // Left: Student Login & Live Features
  addCard(s, 0.65, 1.78, 5.9, 5.0, { accentTop: C.teal });
  s.addText('Live Now: Student Portal & Sanskrit Academy', {
    x: 0.95, y: 2.02, w: 5.3, h: 0.4,
    fontSize: 16.5, bold: true, color: C.teal, fontFace: 'Georgia',
  });
  addBullets(
    s,
    [
      'Dedicated Student Login tab & self-serve registration with Grade/Subject capture',
      'OU Degree Semester-I & II Sanskrit (Sandhi, Shabdas, Grammar & Exam Patterns)',
      'Spoken Sanskrit — Prathama Deeksha structured video & PDF modules',
      'Diploma in Bhagavadgeeta & Panini Vyakarana',
      'M.A. Indian Knowledge Systems (IKS) foundational tracks',
      'Live Doubt-Clearing Classes: Book seats & join interactive sessions',
      'Offline Study Library for low-bandwidth & exam-prep access',
    ],
    0.95, 2.55, 5.3, 4.0,
    { fontSize: 11.2, spaceAfter: 8, bulletColor: C.teal }
  );

  // Right: Expansion Roadmap
  addCard(s, 6.8, 1.78, 5.88, 5.0, { accentTop: C.indigo });
  s.addText('Built-In Degree Subject Expansion', {
    x: 7.1, y: 2.02, w: 5.3, h: 0.4,
    fontSize: 16.5, bold: true, color: C.indigo, fontFace: 'Georgia',
  });
  const subjects = [
    { name: 'Mathematics', desc: 'Calculus, Linear Algebra & Differential Equations', bg: C.indigoSoft, col: C.indigo },
    { name: 'Physics', desc: 'Mechanics, Optics, Electromagnetism & Modern Physics', bg: C.tealSoft, col: C.teal },
    { name: 'Computer Science', desc: 'C/Python, Data Structures, DBMS & Web Tech', bg: C.purpleSoft, col: C.purple },
    { name: 'Commerce & Accounting', desc: 'Financial Accounting, Costing & Corporate Law', bg: C.amberSoft, col: C.amber },
    { name: 'English & Communication', desc: 'General English, Academic Writing & Soft Skills', bg: C.blueSoft, col: C.blue },
  ];
  subjects.forEach((sub, i) => {
    const y = 2.55 + i * 0.82;
    addCard(s, 7.1, y, 5.28, 0.68, { fill: sub.bg, border: C.border });
    s.addText(sub.name, {
      x: 7.28, y: y + 0.12, w: 1.9, h: 0.44,
      fontSize: 11.5, bold: true, color: sub.col, valign: 'middle', fontFace: 'Calibri',
    });
    s.addText(sub.desc, {
      x: 9.22, y: y + 0.12, w: 3.0, h: 0.44,
      fontSize: 10, color: C.muted, valign: 'middle', fontFace: 'Calibri',
    });
  });

  addFooter(s, 4);
}

// ============================================================
// SLIDE 5: TEACHER LOGIN & PORTAL
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Teacher Login & Portal',
    'Teacher Portal — Complete Faculty Development Ecosystem',
    'Dedicated Teacher Login (/login) with PD tracking, 4-quadrant learning, live workshops & offline access',
    C.purple,
    C.purpleSoft
  );

  const feats = [
    {
      title: 'PD Dashboard & Analytics',
      desc: 'Tracks enrolled courses, PD hours completed, target progress & interactive weekly activity chart.',
      col: C.indigo,
    },
    {
      title: 'My Trainings & 4-Quadrant Player',
      desc: 'Structured modules with video lessons, PDF handouts, checkpoint quizzes, notes & completion tracking.',
      col: C.purple,
    },
    {
      title: 'Browse Catalog & Smart Cart',
      desc: 'Filter courses by track & format (Online / Offline / Live), add to cart & complete checkout seamlessly.',
      col: C.teal,
    },
    {
      title: 'Live Workshops & Waiting Rooms',
      desc: 'Book live seats with instant payment panel, view cohort seat progress & join today’s waiting rooms.',
      col: C.amber,
    },
    {
      title: 'Offline Videos Library',
      desc: 'Access encrypted downloaded modules without internet — auto-syncs progress when back online.',
      col: C.emerald,
    },
    {
      title: 'Profile & PD Certificates',
      desc: 'Manage faculty profile and download verifiable completion certificates for NAAC/IQAC appraisals.',
      col: C.rose,
    },
  ];

  feats.forEach((f, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.65 + col * 4.08;
    const y = 1.78 + row * 2.22;
    addCard(s, x, y, 3.85, 2.02, { accentTop: f.col });
    s.addText(f.title, {
      x: x + 0.25, y: y + 0.28, w: 3.35, h: 0.4,
      fontSize: 14, bold: true, color: f.col, fontFace: 'Georgia',
    });
    s.addText(f.desc, {
      x: x + 0.25, y: y + 0.78, w: 3.35, h: 1.05,
      fontSize: 11, color: C.muted, fontFace: 'Calibri',
    });
  });

  s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.65, y: 6.32, w: 12.03, h: 0.52, rectRadius: 0.1, fill: { color: C.navy },
  });
  s.addText(
    'Faculty Value:  Structured PD hours + appraisal-ready certificates drive repeat engagement every semester.',
    {
      x: 0.65, y: 6.32, w: 12.03, h: 0.52,
      fontSize: 11.5, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Calibri',
    }
  );

  addFooter(s, 5);
}

// ============================================================
// SLIDE 6: ADMIN LOGIN & COMMAND CENTER
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Admin Login & Governance',
    'Admin Command Center — Total Operational Control',
    'Dedicated Admin Login (/admin/login) synced with live .NET REST APIs for courses, users & revenue',
    C.amber,
    C.amberSoft
  );

  const adminCards = [
    {
      t: 'Admin Dashboard',
      d: 'Live KPIs: Active Teachers, Published Videos, Live Sessions, Gross Revenue & Stacked Monthly Revenue Chart.',
      col: C.indigo,
    },
    {
      t: '4-Step Course Creation Studio',
      d: 'Basic Info (optional thumbnail/promo auto-fallback), Curriculum (video/PDF uploads & quizzes), Pricing & Publishing.',
      col: C.teal,
    },
    {
      t: 'Categories Management',
      d: 'Full live CRUD synced to /api/v1/categories (Create, Edit, Delete tracks with icons & accents).',
      col: C.purple,
    },
    {
      t: 'Teacher & Student Directories',
      d: 'Live /admin/teachers & /admin/students feeds with role filters, enrollments, progress bars & CSV export.',
      col: C.blue,
    },
    {
      t: 'Live Sessions & Past Trainings',
      d: 'Calendar/time picker scheduling, Go Live / End Live controls, capacity tracking & automatic Past Trainings archive.',
      col: C.amber,
    },
    {
      t: 'Pricing, Reports, Q&A & RBAC',
      d: 'Dynamic Offline Add-on rate, refunds, 6-month analytics, Video Q&A Desk, Announcements & RBAC permissions.',
      col: C.rose,
    },
  ];

  adminCards.forEach((a, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.65 + col * 6.12;
    const y = 1.78 + row * 1.65;
    addCard(s, x, y, 5.9, 1.45, { accentTop: a.col });
    s.addText(a.t, {
      x: x + 0.25, y: y + 0.2, w: 5.4, h: 0.34,
      fontSize: 13.5, bold: true, color: a.col, fontFace: 'Georgia',
    });
    s.addText(a.d, {
      x: x + 0.25, y: y + 0.58, w: 5.4, h: 0.72,
      fontSize: 11, color: C.muted, fontFace: 'Calibri',
    });
  });

  addFooter(s, 6);
}

// ============================================================
// SLIDE 7: AUTHENTICATION, SECURITY & CLOUD READINESS
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Enterprise Readiness',
    'Authentication, Security & Cloud Architecture',
    'Production-grade foundation built for reliability, compliance & seamless university scaling',
    C.indigo,
    C.indigoSoft
  );

  addCard(s, 0.65, 1.78, 5.9, 4.1, { accentTop: C.indigo });
  s.addText('Role-Based Auth & APIs', {
    x: 0.95, y: 2.02, w: 5.3, h: 0.4,
    fontSize: 17, bold: true, color: C.indigo, fontFace: 'Georgia',
  });
  addBullets(
    s,
    [
      'Teacher Registration: POST /api/v1/auth/register',
      'Student Registration: POST /api/v1/auth/register-student',
      'Duplicate-email handling (409 → "User already exists")',
      'Tabbed Login (Teacher / Student) & dedicated Admin Login',
      'Protected routes & clean logout redirecting to storefront',
      'Admin status toggles (Active / Blocked) via PATCH endpoints',
    ],
    0.95, 2.55, 5.3, 3.1,
    { fontSize: 11.5, spaceAfter: 8, bulletColor: C.indigo }
  );

  addCard(s, 6.78, 1.78, 5.9, 4.1, { accentTop: C.teal });
  s.addText('Cloud & DevOps Readiness', {
    x: 7.08, y: 2.02, w: 5.3, h: 0.4,
    fontSize: 17, bold: true, color: C.teal, fontFace: 'Georgia',
  });
  addBullets(
    s,
    [
      'Azure App Service ready backend (.NET Web API)',
      'Configurable VITE_API_BASE_URL for dev & production',
      'GitHub Actions CI/CD workflow for automated builds',
      'Responsive design across desktop, tablet & mobile',
      'Error boundaries & defensive data guards prevent crashes',
      'Modular service layer (src/services/api) for rapid expansion',
    ],
    7.08, 2.55, 5.3, 3.1,
    { fontSize: 11.5, spaceAfter: 8, bulletColor: C.teal }
  );

  addCard(s, 0.65, 6.08, 12.03, 0.78, { fill: C.indigoSoft, border: C.indigo });
  s.addText('Zero Lock-In & Full Ownership', {
    x: 0.9, y: 6.14, w: 4.0, h: 0.28,
    fontSize: 12, bold: true, color: C.indigo, fontFace: 'Calibri',
  });
  s.addText(
    'Full source code ownership  ·  REST API documented  ·  Easily integrates Razorpay / Stripe payment gateways & custom university domains.',
    {
      x: 0.9, y: 6.44, w: 11.5, h: 0.3,
      fontSize: 11, color: C.slate, fontFace: 'Calibri',
    }
  );

  addFooter(s, 7);
}

// ============================================================
// SLIDE 8: 3-TIER REVENUE MODEL & GROSS MARGINS
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Monetization & Margins',
    '3-Tier Pay-Per-Training Revenue & Margin Model',
    'Multiple price points capture every buyer segment — from budget learners to institutional cohorts',
    C.emerald,
    C.emeraldSoft
  );

  const tiers = [
    {
      name: 'Online Video',
      badge: 'ENTRY TIER',
      badgeBg: C.indigoSoft,
      badgeCol: C.indigo,
      price: '₹1,199',
      oldPrice: '₹1,599 / video',
      accent: C.indigo,
      margin: 'Est. Gross Margin: ~90%',
      marginBg: C.indigoSoft,
      marginCol: C.indigo,
      items: [
        '1080p web & mobile streaming',
        'Downloadable lesson plans & rubrics',
        'Verified PD completion certificate',
        'Zero marginal delivery cost',
        'Ideal for individual self-paced buyers',
      ],
    },
    {
      name: 'Offline Download',
      badge: 'MOST POPULAR',
      badgeBg: C.purple,
      badgeCol: C.white,
      price: '₹1,899',
      oldPrice: '₹2,299 / video',
      accent: C.purple,
      margin: 'Est. Gross Margin: ~88%',
      marginBg: C.purpleSoft,
      marginCol: C.purple,
      items: [
        'Includes full Online streaming access',
        'Encrypted offline video downloads',
        'Auto-sync PD progress when online',
        'Solves rural / low-bandwidth campuses',
        '+₹700–₹800 instant upsell add-on',
      ],
    },
    {
      name: 'Live Training',
      badge: 'PREMIUM COHORT',
      badgeBg: C.tealSoft,
      badgeCol: C.teal,
      price: '₹3,299',
      oldPrice: '₹3,999 / seat',
      accent: C.teal,
      margin: 'Est. Gross Margin: ~70%',
      marginBg: C.tealSoft,
      marginCol: C.teal,
      items: [
        'Interactive live workshops with Trainers',
        'Live Q&A & practical classroom coaching',
        'Includes Online + Offline replay bundle',
        'Accredited PD hours certificate',
        'Scarcity pricing (35–50 seats/cohort)',
      ],
    },
  ];

  tiers.forEach((t, i) => {
    const x = 0.65 + i * 4.08;
    addCard(s, x, 1.78, 3.85, 4.55, {
      accentTop: t.accent,
      border: i === 1 ? C.purple : C.border,
      borderPt: i === 1 ? 1.5 : 0.75,
    });

    s.addText(t.name, {
      x: x + 0.25, y: 2.02, w: 2.0, h: 0.35,
      fontSize: 16, bold: true, color: C.slate, fontFace: 'Georgia',
    });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 2.25, y: 2.04, w: 1.38, h: 0.3, rectRadius: 0.14, fill: { color: t.badgeBg },
    });
    s.addText(t.badge, {
      x: x + 2.25, y: 2.04, w: 1.38, h: 0.3,
      fontSize: 8.5, bold: true, color: t.badgeCol, align: 'center', valign: 'middle', fontFace: 'Calibri',
    });

    s.addText(t.price, {
      x: x + 0.25, y: 2.52, w: 1.65, h: 0.55,
      fontSize: 30, bold: true, color: t.accent, fontFace: 'Georgia',
    });
    s.addText(t.oldPrice, {
      x: x + 1.9, y: 2.68, w: 1.7, h: 0.3,
      fontSize: 11, color: C.muted, strike: true, fontFace: 'Calibri',
    });

    s.addShape(pptx.shapes.LINE, {
      x: x + 0.25, y: 3.22, w: 3.35, h: 0, line: { color: C.border, pt: 0.75 },
    });

    addBullets(s, t.items, x + 0.25, 3.36, 3.35, 2.25, {
      fontSize: 11,
      spaceAfter: 6,
      bulletColor: t.accent,
    });

    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.25, y: 5.74, w: 3.35, h: 0.4, rectRadius: 0.08, fill: { color: t.marginBg },
    });
    s.addText(t.margin, {
      x: x + 0.25, y: 5.74, w: 3.35, h: 0.4,
      fontSize: 11, bold: true, color: t.marginCol, align: 'center', valign: 'middle', fontFace: 'Calibri',
    });
  });

  s.addText(
    'Key Business Insight:  Offering "Offline Add-on" (+₹800 configurable in Admin) lifts Average Order Value (AOV) by 40–58% with zero extra production cost.',
    {
      x: 0.65, y: 6.46, w: 12.0, h: 0.35,
      fontSize: 11.5, bold: true, color: C.navy, align: 'center', fontFace: 'Calibri',
    }
  );

  addFooter(s, 8);
}

// ============================================================
// SLIDE 9: PORTAL EVALUATION — KEY STATISTICS & BEFORE/AFTER
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Portal Evaluation',
    'Key Evaluation Statistics & Operational Transformation',
    'Quantifying the shift from static university video archives to a high-margin digital engine',
    C.indigo,
    C.indigoSoft
  );

  const kpis = [
    { big: '3 Portals', title: 'Unified Platform', desc: 'Student, Teacher & Admin workspaces under one roof', col: C.indigo },
    { big: '₹1,199–₹3,299', title: 'Price Ladder', desc: 'Online, Offline Pack & Live Cohort ticket sizes', col: C.teal },
    { big: '80%+', title: 'Gross Margin', desc: 'Digital videos incur near-zero incremental cost', col: C.amber },
    { big: '24/7', title: 'Global Reach', desc: 'Self-serve registration, checkout & certificates anytime', col: C.emerald },
  ];

  kpis.forEach((k, i) => {
    const x = 0.65 + i * 3.08;
    addCard(s, x, 1.78, 2.86, 1.9, { accentTop: k.col });
    s.addText(k.big, {
      x: x + 0.22, y: 2.02, w: 2.42, h: 0.48,
      fontSize: 22, bold: true, color: k.col, fontFace: 'Georgia',
    });
    s.addText(k.title, {
      x: x + 0.22, y: 2.54, w: 2.42, h: 0.3,
      fontSize: 12.5, bold: true, color: C.slate, fontFace: 'Calibri',
    });
    s.addText(k.desc, {
      x: x + 0.22, y: 2.86, w: 2.42, h: 0.72,
      fontSize: 10.5, color: C.muted, fontFace: 'Calibri',
    });
  });

  // Before vs After
  addCard(s, 0.65, 3.98, 5.9, 2.75, { fill: C.roseSoft, border: 'FECDD3' });
  s.addText('Before: Traditional University Model', {
    x: 0.95, y: 4.18, w: 5.3, h: 0.4,
    fontSize: 15.5, bold: true, color: C.rose, fontFace: 'Georgia',
  });
  addBullets(
    s,
    [
      'Free YouTube views with minimal monetization or learner tracking',
      'Limited physical seat capacity for Faculty Development Programs',
      'Manual spreadsheets for registrations, attendance & certificates',
      'No offline access for rural colleges or low-bandwidth campuses',
    ],
    0.95, 4.68, 5.3, 1.9,
    { fontSize: 11, spaceAfter: 6, color: '881337', bulletColor: C.rose }
  );

  addCard(s, 6.78, 3.98, 5.9, 2.75, { fill: C.emeraldSoft, border: 'BBF7D0' });
  s.addText('After: EMRC Learning Hub Portal', {
    x: 7.08, y: 4.18, w: 5.3, h: 0.4,
    fontSize: 15.5, bold: true, color: C.emerald, fontFace: 'Georgia',
  });
  addBullets(
    s,
    [
      'Direct-to-educator & student revenue across 3 high-converting formats',
      'Unlimited online scale + high-ticket live interactive workshops',
      'Automated Admin analytics, payouts, Q&A desk, notices & RBAC',
      'Encrypted offline packs unlock Tier-2/3 college & commuter markets',
    ],
    7.08, 4.68, 5.3, 1.9,
    { fontSize: 11, spaceAfter: 6, color: '14532D', bulletColor: C.emerald }
  );

  addFooter(s, 9);
}

// ============================================================
// SLIDE 10: 12-MONTH REVENUE PROJECTIONS (NON-OVERLAPPING CARDS)
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Financial Projections',
    '12-Month Revenue Potential Across 3 Growth Scenarios',
    'Illustrative revenue models based on active paid learners across Online, Offline & Live tiers',
    C.amber,
    C.amberSoft
  );

  // Stacked Bar Chart
  s.addChart(
    pptx.ChartType.bar,
    [
      { name: 'Online (₹1,199)', labels: ['Conservative', 'Growth', 'Institutional Scale'], values: [6.0, 14.4, 30.0] },
      { name: 'Offline (₹1,899)', labels: ['Conservative', 'Growth', 'Institutional Scale'], values: [7.6, 22.8, 47.5] },
      { name: 'Live (₹3,299)', labels: ['Conservative', 'Growth', 'Institutional Scale'], values: [4.9, 16.5, 39.6] },
    ],
    {
      x: 0.65, y: 1.78, w: 7.1, h: 4.55,
      barDir: 'col',
      barGrouping: 'stacked',
      chartColors: [C.navyLight, C.teal, C.indigo],
      showLegend: true,
      legendPos: 't',
      legendFontSize: 10,
      catAxisLabelFontSize: 11,
      valAxisLabelFontSize: 10,
      valAxisTitle: 'Annual Revenue (₹ Lakhs)',
      valAxisTitleFontSize: 10,
      valAxisFormatCode: '₹#,##0"L"',
      showTitle: false,
      valGridLine: { color: 'E2E8F0', size: 0.5 },
    }
  );

  // Right-side scenario breakdown cards (properly spaced at distinct Y coordinates)
  const scenarios = [
    {
      name: 'Conservative',
      rev: '₹18.5 Lakhs',
      desc: '1,050 paid orders/yr  ·  500 Online, 400 Offline, 150 Live',
      col: C.teal,
      bg: C.tealSoft,
    },
    {
      name: 'Growth Target',
      rev: '₹53.7 Lakhs',
      desc: '2,900 paid orders/yr  ·  1,200 Online, 1,200 Offline, 500 Live',
      col: C.indigo,
      bg: C.indigoSoft,
    },
    {
      name: 'Institutional Scale',
      rev: '₹1.17 Crore',
      desc: '6,200 paid orders/yr  ·  2,500 Online, 2,500 Offline, 1,200 Live',
      col: C.amber,
      bg: C.amberSoft,
    },
  ];
  scenarios.forEach((sc, i) => {
    const y = 1.78 + i * 1.55;
    addCard(s, 8.05, y, 4.63, 1.38, { accentTop: sc.col, fill: C.white });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 8.28, y: y + 0.18, w: 1.65, h: 0.26, rectRadius: 0.12, fill: { color: sc.bg },
    });
    s.addText(sc.name.toUpperCase(), {
      x: 8.28, y: y + 0.18, w: 1.65, h: 0.26,
      fontSize: 8.5, bold: true, color: sc.col, align: 'center', valign: 'middle', fontFace: 'Calibri',
    });
    s.addText(sc.rev, {
      x: 8.28, y: y + 0.48, w: 4.15, h: 0.42,
      fontSize: 22, bold: true, color: sc.col, fontFace: 'Georgia',
    });
    s.addText(sc.desc, {
      x: 8.28, y: y + 0.94, w: 4.15, h: 0.3,
      fontSize: 9.8, color: C.muted, fontFace: 'Calibri',
    });
  });

  s.addText(
    '*Note: Illustrative projections using portal base rates. Actual revenue depends on marketing reach, institutional tie-ups & pricing.',
    {
      x: 0.65, y: 6.48, w: 12.0, h: 0.3,
      fontSize: 9.5, italic: true, color: C.muted, fontFace: 'Calibri',
    }
  );

  addFooter(s, 10);
}

// ============================================================
// SLIDE 11: 6 ADDITIONAL REVENUE STREAMS
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Growth Multipliers',
    '6 Additional Revenue Streams Built for Expansion',
    'Beyond single-course sales — stack recurring, institutional, and certification revenue',
    C.purple,
    C.purpleSoft
  );

  const streams = [
    {
      tag: 'B2B RECURRING',
      val: '₹50k – ₹2L / yr',
      title: 'College & University Licensing',
      desc: 'Annual bulk seat licenses for affiliated colleges to train all faculty members under one invoice.',
      col: C.indigo,
    },
    {
      tag: 'HIGH VOLUME',
      val: '₹499 – ₹999 / sem',
      title: 'Sanskrit & Degree Student Packs',
      desc: 'Semester bundles for OU Degree Sanskrit, Sandhi, Shabdas & Bhagavad Gita exam preparation.',
      col: C.teal,
    },
    {
      tag: 'HIGH TICKET',
      val: '₹3,299+ / seat',
      title: 'Sponsored Live Cohorts & FDPs',
      desc: 'UGC/CEC-aligned national workshops with live Q&A, recordings, and limited-seat urgency.',
      col: C.amber,
    },
    {
      tag: 'HIGH MARGIN',
      val: '₹299 – ₹499',
      title: 'Accredited Certificate Fees',
      desc: 'Verified digital PD certificates for promotions, NAAC/IQAC documentation & faculty appraisals.',
      col: C.emerald,
    },
    {
      tag: 'UPSELL',
      val: '+₹800 / module',
      title: 'Offline Campus Kits (Add-On)',
      desc: 'Encrypted downloadable packs for rural institutions and self-paced commuting educators.',
      col: C.purple,
    },
    {
      tag: 'NEW MARKETS',
      val: '5+ New Tracks',
      title: 'Upcoming Subject Expansion',
      desc: 'Maths, Physics, Computer Science, Commerce & English already mapped in Student Portal.',
      col: C.rose,
    },
  ];

  streams.forEach((st, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.65 + col * 4.08;
    const y = 1.78 + row * 2.52;
    addCard(s, x, y, 3.85, 2.3, { accentTop: st.col });

    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.25, y: y + 0.24, w: 1.4, h: 0.28, rectRadius: 0.12, fill: { color: C.indigoSoft },
    });
    s.addText(st.tag, {
      x: x + 0.25, y: y + 0.24, w: 1.4, h: 0.28,
      fontSize: 8.5, bold: true, color: st.col, align: 'center', valign: 'middle', fontFace: 'Calibri',
    });
    s.addText(st.val, {
      x: x + 1.75, y: y + 0.24, w: 1.85, h: 0.28,
      fontSize: 10.5, bold: true, color: st.col, align: 'right', valign: 'middle', fontFace: 'Calibri',
    });
    s.addText(st.title, {
      x: x + 0.25, y: y + 0.68, w: 3.35, h: 0.45,
      fontSize: 14.5, bold: true, color: C.slate, fontFace: 'Georgia',
    });
    s.addText(st.desc, {
      x: x + 0.25, y: y + 1.22, w: 3.35, h: 0.9,
      fontSize: 10.8, color: C.muted, fontFace: 'Calibri',
    });
  });

  addFooter(s, 11);
}

// ============================================================
// SLIDE 12: COMPETITIVE EVALUATION MATRIX
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Strategic Edge',
    'Why EMRC Learning Hub Beats Generic Platforms',
    'Purpose-built for Indian universities — keeping 100% of revenue and learner data in-house',
    C.teal,
    C.tealSoft
  );

  const rows = [
    [
      { text: 'Feature / Business Factor', options: { bold: true, fill: C.navy, color: C.white } },
      { text: 'YouTube / Free', options: { bold: true, fill: C.navy, color: C.white } },
      { text: 'Generic SaaS LMS', options: { bold: true, fill: C.navy, color: C.white } },
      { text: 'EMRC Learning Hub', options: { bold: true, fill: C.indigo, color: C.white } },
    ],
    ['Revenue Kept by Institution', 'Ad share only', '70–85% (fees apply)', { text: '100% Direct Revenue', options: { bold: true, color: C.emerald } }],
    ['Online + Offline + Live Tiers', 'Online only', 'Limited / Add-on cost', { text: 'Built-in 3-Tier Engine', options: { bold: true, color: C.indigo } }],
    ['Student + Teacher + Admin Portals', 'No', 'Separate subscriptions', { text: 'Unified Multi-Portal', options: { bold: true, color: C.indigo } }],
    ['Offline Campus Access', 'No encrypted packs', 'Rarely included', { text: 'Included (+₹800 upsell)', options: { bold: true, color: C.teal } }],
    ['University Branding & Trust', 'Third-party ads', 'Vendor branded', { text: '100% EMRC / OU Branded', options: { bold: true, color: C.indigo } }],
    ['Live Admin Control & Data', 'Minimal analytics', 'Limited export', { text: 'Full API + CSV + RBAC', options: { bold: true, color: C.emerald } }],
  ];

  s.addTable(rows, {
    x: 0.65, y: 1.82, w: 12.03, h: 4.35,
    fontFace: 'Calibri',
    fontSize: 11.5,
    border: { type: 'solid', color: C.border, pt: 0.75 },
    align: 'center',
    valign: 'middle',
    colW: [3.6, 2.5, 2.7, 3.23],
  });

  addCard(s, 0.65, 6.32, 12.03, 0.56, { fill: C.emeraldSoft, border: '86EFAC' });
  s.addText(
    'Bottom Line:  Owning your platform means higher margins (80%+), complete learner ownership, and an appreciating digital asset.',
    {
      x: 0.65, y: 6.32, w: 12.03, h: 0.56,
      fontSize: 11.5, bold: true, color: C.emerald, align: 'center', valign: 'middle', fontFace: 'Calibri',
    }
  );

  addFooter(s, 12);
}

// ============================================================
// SLIDE 13: 90-DAY GO-TO-MARKET ROADMAP
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s);
  addTopBar(
    s,
    'Execution Plan',
    '90-Day Go-To-Market & Revenue Roadmap',
    'A structured 3-phase launch designed to onboard learners and generate early cash flow quickly',
    C.indigo,
    C.indigoSoft
  );

  const phases = [
    {
      p: 'PHASE 1  ·  DAYS 1–30',
      t: 'Launch & Monetize Core',
      col: C.indigo,
      items: [
        'Deploy frontend + Azure .NET API to production',
        'Connect Razorpay / UPI payment gateway',
        'Publish 10–15 flagship FDP & Sanskrit courses',
        'Onboard first 200 beta teachers & students',
        'Target: First ₹2–5 Lakhs in bookings',
      ],
    },
    {
      p: 'PHASE 2  ·  DAYS 31–60',
      t: 'Live Cohorts & B2B Outreach',
      col: C.teal,
      items: [
        'Host 4–6 paid Live Workshops (35–50 seats each)',
        'Pitch bulk Offline + Online packs to 20 colleges',
        'Launch referral incentives inside Teacher Portal',
        'Activate automated certificates & Q&A desk',
        'Target: ₹10–15 Lakhs cumulative revenue',
      ],
    },
    {
      p: 'PHASE 3  ·  DAYS 61–90',
      t: 'Scale Subjects & Subscriptions',
      col: C.amber,
      items: [
        'Roll out Maths, Physics, CS, Commerce & English',
        'Introduce semester subscription bundles',
        'Expand to state-wide affiliated universities',
        'Review Admin Reports to double down on top tracks',
        'Target: Predictable ₹5L+ monthly recurring run-rate',
      ],
    },
  ];

  phases.forEach((ph, i) => {
    const x = 0.65 + i * 4.08;
    addCard(s, x, 1.82, 3.85, 4.7, { accentTop: ph.col });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: x + 0.25, y: 2.1, w: 2.35, h: 0.32, rectRadius: 0.14, fill: { color: ph.col },
    });
    s.addText(ph.p, {
      x: x + 0.25, y: 2.1, w: 2.35, h: 0.32,
      fontSize: 9, bold: true, color: C.white, align: 'center', valign: 'middle', fontFace: 'Calibri',
    });
    s.addText(ph.t, {
      x: x + 0.25, y: 2.6, w: 3.35, h: 0.45,
      fontSize: 16, bold: true, color: C.slate, fontFace: 'Georgia',
    });
    addBullets(s, ph.items, x + 0.25, 3.18, 3.35, 3.1, {
      fontSize: 11,
      spaceAfter: 7,
      bulletColor: ph.col,
    });
    if (i < 2) {
      s.addText('→', {
        x: x + 3.84, y: 3.9, w: 0.25, h: 0.4,
        fontSize: 22, bold: true, color: C.indigo, align: 'center',
      });
    }
  });

  addFooter(s, 13);
}

// ============================================================
// SLIDE 14: CLOSING / NEXT STEPS
// ============================================================
{
  const s = pptx.addSlide();
  addBg(s, C.navy);

  s.addShape(pptx.shapes.OVAL, {
    x: 9.2, y: -0.8, w: 5.0, h: 5.0, fill: { color: C.indigo, transparency: 72 },
  });
  s.addShape(pptx.shapes.OVAL, {
    x: -1.0, y: 4.5, w: 4.0, h: 4.0, fill: { color: C.teal, transparency: 72 },
  });

  s.addText('Let’s Launch & Scale Together.', {
    x: 0.85, y: 1.75, w: 11.6, h: 0.85,
    fontSize: 38, bold: true, color: C.white, align: 'center', fontFace: 'Georgia',
  });
  s.addText('Immediate Next Steps to Go Live', {
    x: 0.85, y: 2.62, w: 11.6, h: 0.45,
    fontSize: 16, italic: true, color: '93C5FD', align: 'center', fontFace: 'Georgia',
  });

  const steps = [
    { n: '01', t: 'Finalize Pricing Tiers', d: 'Confirm Online, Offline Add-on & Live Cohort rates.', col: C.sky },
    { n: '02', t: 'Enable Live Payments', d: 'Connect Razorpay / UPI merchant account & domain.', col: '5EEAD4' },
    { n: '03', t: 'Onboard Pilot Cohort', d: 'Launch flagship FDPs & Sanskrit track in 30 days.', col: 'FCD34D' },
  ];
  steps.forEach((st, i) => {
    const x = 1.05 + i * 3.85;
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x, y: 3.35, w: 3.55, h: 1.9, rectRadius: 0.14,
      fill: { color: '27306B' }, line: { color: C.indigo, pt: 1 },
    });
    s.addText(st.n, {
      x: x + 0.28, y: 3.55, w: 1.0, h: 0.45,
      fontSize: 22, bold: true, color: st.col, fontFace: 'Georgia',
    });
    s.addText(st.t, {
      x: x + 0.28, y: 4.05, w: 3.0, h: 0.35,
      fontSize: 14, bold: true, color: C.white, fontFace: 'Georgia',
    });
    s.addText(st.d, {
      x: x + 0.28, y: 4.48, w: 3.0, h: 0.6,
      fontSize: 11, color: 'CBD5E1', fontFace: 'Calibri',
    });
  });

  s.addText('EMRC Learning Hub  ·  Osmania University, Hyderabad  ·  Thank You!', {
    x: 0.85, y: 6.18, w: 11.6, h: 0.4,
    fontSize: 12.5, bold: true, color: C.white, align: 'center', fontFace: 'Calibri',
  });
}

const outPath = 'EMRC_Learning_Hub_Presentation_v2.pptx';
await pptx.writeFile({ fileName: outPath });
console.log('Generated:', outPath);
