/* ==========================================================================
   data.js — single source of truth for editable content.

   DEFAULT_DATA ships with the real content from the design spec.
   Anything saved through /admin overrides it via localStorage, scoped to
   this browser only (there is no backend/database — see README).
   ========================================================================== */

const STORE_KEY = 'vdp_content_v2';
const PASS_KEY = 'vdp_admin_pass_v2';

const DEFAULT_DATA = {
  projects: [
    {
      num: '01', name: 'Nestory', img: 'assets/proj-nestory.webp',
      stack: ['React', 'Spring Boot', 'MySQL'],
      fullStack: ['React', 'Vite', 'Tailwind CSS', 'Java', 'Spring Boot', 'MySQL', 'JWT'],
      code: 'https://github.com/Vineetkumar19/RealEstate',
      live: 'https://nestory-app-gamma.vercel.app',
      overview: 'A full-stack real-estate marketplace with advanced search, filtering and sorting. Users list properties through a guided multi-step flow, leave 1–5 star reviews, and save favourites via localStorage — backed by a Spring Boot + MySQL API with JWT auth.',
      problem: 'Listing boards bury the two things people actually act on: whether a place is real, and what living there is like. Nestory puts reviews from residents next to the listing itself.',
      architecture: 'React + Vite frontend against a stateless Spring Boot REST API secured with JWT. MySQL holds users, listings and reviews; favourites persist client-side in localStorage.',
      features: ['Guided multi-step flow for listing a property', 'Search with combined filtering and sorting across locality, price and type', '1–5 star resident reviews attached to each listing', 'Favourites saved locally so they survive a reload', 'JWT authentication over stateless endpoints'],
      responsibilities: 'Schema design, the REST endpoints, and the listing, search and review interfaces end to end.',
      note: 'Backend sleeps when idle — the first request can take a few seconds.'
    },
    {
      num: '02', name: 'MovieLab', img: 'assets/proj-movielab.webp',
      stack: ['React', 'Spring Boot', 'JWT'],
      fullStack: ['React', 'Vite', 'Java', 'Spring Boot', 'MySQL', 'JWT'],
      code: 'https://github.com/Vineetkumar19/Spring-Security-Authentication',
      live: 'https://movielab.vercel.app',
      overview: 'A JWT-based authentication system with role-based access control (USER/ADMIN), protected API endpoints, and externalized secrets — built to demonstrate production-style auth patterns in Spring Boot, wrapped in a movie-catalogue client.',
      problem: 'Authentication is where most side projects cut corners. MovieLab treats the sign-in path as the product surface it actually is.',
      architecture: 'React client with route guards, talking to a Spring Boot API that issues and validates JWTs, enforces role-based access control, and stores accounts in MySQL.',
      features: ['Email and password sign-in with JWT sessions', 'Role-based access control (USER / ADMIN)', 'Protected API endpoints with externalized secrets', 'Protected routes with redirect-back-to-intent', 'Password visibility toggle and inline validation'],
      responsibilities: 'The authentication flow front to back, plus the sign-in and account screens.',
      note: 'Demonstrates production-style auth patterns in Spring Boot.'
    },
    {
      num: '03', name: 'Financial Calculator Suite', img: 'assets/proj-calculator.webp',
      stack: ['React', 'Spring Boot', 'Chart.js'],
      fullStack: ['React', 'Vite', 'Tailwind CSS', 'Chart.js', 'Java', 'Spring Boot', 'JUnit 5'],
      code: 'https://github.com/Vineetkumar19/Advanced-Calculator-Suite',
      live: 'https://financial-calculator-frontend.vercel.app',
      overview: 'EMI, loan-eligibility and land-area calculators with interactive Chart.js visualizations. All financial logic runs server-side through a stateless Spring Boot API — the React frontend only owns inputs, loading states, and rendering.',
      problem: 'Financial maths in the browser is easy to get subtly wrong and impossible to test. Moving every calculation server-side makes the numbers verifiable.',
      architecture: 'Stateless Spring Boot endpoints per calculator, covered by JUnit 5 tests. React renders sliders, loading states and Chart.js output from the API response only.',
      features: ['EMI calculator with live principal-versus-interest split', 'Loan eligibility and land-area calculators', 'Year-by-year amortization summary and full table', 'Savings comparison against an alternate interest rate', 'JUnit 5 coverage on the financial logic'],
      responsibilities: 'API design, the calculation logic and its tests, and the slider-driven interface.',
      note: 'No database — calculations are stateless. Backend sleeps when idle.'
    },
    {
      num: '04', name: 'Vaultly', img: 'assets/proj-vaultly.webp',
      stack: ['React', 'Spring Boot', 'MySQL'],
      fullStack: ['React', 'Vite', 'Java', 'Spring Boot', 'MySQL'],
      code: 'https://github.com/Vineetkumar19/Banking-Application',
      live: 'https://vaultly-phi-one.vercel.app',
      overview: 'A banking transaction platform supporting account management, deposits, withdrawals and transfers, with a console that maps one to one onto the REST API behind it.',
      problem: 'Money movement needs an audit trail, not just a balance. Every action in Vaultly is a recorded transaction against an account.',
      architecture: 'Spring Boot service layer over MySQL with customer and account entities; a React console consumes the same endpoints a client app would.',
      features: ['Customer and account creation and lookup', 'Deposits, withdrawals and transfers between accounts', 'Search across customers by name or email', 'Console screens labelled with the endpoint they call'],
      responsibilities: 'Entity and transaction modelling, the service and controller layers, and the console UI.',
      note: 'Backend sleeps when idle — the first request can take a few seconds.'
    },
    {
      num: '05', name: 'Folio', img: 'assets/proj-folio.webp',
      stack: ['React', 'Spring Boot', 'MySQL'],
      fullStack: ['React', 'Vite', 'Java', 'Spring Boot', 'MySQL'],
      code: 'https://github.com/Vineetkumar19/LibraryManagement',
      live: 'https://folio-three-cyan-98.vercel.app',
      overview: 'A library management system for tracking books, members, and lending — a Spring Boot REST API paired with a React frontend for browsing the catalog and managing checkouts.',
      problem: 'A catalogue is only useful if availability is truthful. Folio ties every book record to its lending state.',
      architecture: 'Spring Boot REST API over MySQL for books, members and loans; React frontend with search and availability filters per endpoint.',
      features: ['Catalogue search by title or author', 'Availability filters for all, available and borrowed', 'Member records with lending history', 'Add-book flow writing straight to the API'],
      responsibilities: 'API and schema, the catalogue and member screens, and the checkout flow.',
      note: 'Backend sleeps when idle — the first request can take a few seconds.'
    },
    {
      num: '06', name: 'Prediction Market', img: 'assets/proj-prediction.webp',
      stack: ['React', 'Spring Boot', 'MySQL'],
      fullStack: ['React', 'Java', 'Spring Boot', 'MySQL', 'Railway'],
      code: 'https://github.com/Vineetkumar19/prediction-market',
      live: 'https://frontend-production-a5a1.up.railway.app',
      overview: 'A cricket-themed prediction market simulator using a share-revaluation settlement model instead of binary bets — players buy or sell against a target and positions are revalued on settlement.',
      problem: 'Binary yes/no bets throw away information about how wrong a prediction was. Share revaluation keeps that signal in the payout.',
      architecture: 'Spring Boot service handling events, questions, positions and settlement over MySQL; React frontend for events, wallet, history and an admin surface. Deployed end to end on Railway.',
      features: ['Events containing multiple questions with numeric targets', 'BUY above target, SELL below, priced in virtual tokens', 'Share-revaluation settlement rather than binary payout', 'Wallet, entry history and notification surfaces', 'Admin view for creating events and settling questions'],
      responsibilities: 'The settlement model, the event and position APIs, and the full player-facing frontend.',
      note: 'Virtual tokens only — no real money.'
    }
  ],

  experience: [
    {
      num: '01', meta: 'Full-time', role: 'Senior Software Engineer', org: 'HCLTech',
      imageNote: 'HCLTech',
      points: ['Building and shipping backend services in Java and Spring Boot.', 'Owning API design, code review and production debugging.', 'Working with the platform team on performance and reliability.']
    },
    {
      num: '02', meta: 'May 2025 — July 2025', role: 'Software Development Engineer Intern', org: 'V-Terior, Noida',
      imageNote: 'V-Terior',
      points: ['Worked on both frontend and backend development, building and enhancing core features for web applications.', 'Designed and optimized SQL queries for efficient data retrieval and management.', 'Collaborated with the engineering team on debugging, testing, and improving overall system performance.']
    },
    {
      num: '03', meta: 'Position of responsibility', role: 'Co-Head, Cultural Council', org: 'DTU',
      imageNote: 'Cultural Council',
      points: ['Managed Engifest, DTU’s cultural fest, on a ₹70L budget with 3L+ footfall.', 'Oversaw 50+ events across the festival calendar and coordinated the organizing team.', 'Handled sponsor coordination, scheduling and on-ground execution across venues.']
    }
  ],

  /* Fixed 5-slot layout (positions are hard-coded in CSS by index 0-4) —
     admin can edit the title/description text of each slot only. */
  skills: [
    { title: 'Java · C++', desc: 'Primary languages for backend services and problem solving.' },
    { title: 'Spring Boot', desc: 'REST APIs, JWT authentication and layered service design.' },
    { title: 'MySQL · MongoDB', desc: 'Relational schema design alongside document storage.' },
    { title: 'React.js · Express.js', desc: 'Component-driven interfaces and Node service layers.' },
    { title: 'DSA', desc: 'Daily practice in C++ and Java — the base under everything else.' }
  ]
};

function loadData() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.projects) && Array.isArray(parsed.experience) && Array.isArray(parsed.skills)) {
        return parsed;
      }
    }
  } catch (e) { /* fall through to defaults */ }
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function saveData(data) {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
}

function resetData() {
  localStorage.removeItem(STORE_KEY);
}

// No password is stored in the code. The first password typed on /admin in a
// browser becomes that browser's admin password (see README).
function getAdminPassword() {
  return localStorage.getItem(PASS_KEY);
}

function setAdminPassword(pw) {
  localStorage.setItem(PASS_KEY, pw);
}
