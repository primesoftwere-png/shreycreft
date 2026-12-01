export const projects = [
  {
    id: '01',
    slug: 'maison-cafe',
    name: 'Maison Café',
    type: 'Restaurant & Café',
    projectType: 'Business Website',
    timeline: '2 Weeks',
    role: 'UI/UX Design, Frontend Engineering & CMS Admin',
    tagline: 'A warm digital home for good food and good mood.',
    description:
      'A hospitality website concept built to make the first impression feel as inviting as the space itself. Designed around menu discovery, brand storytelling and table enquiries.',
    challenge:
      'Independent cafés and restaurants often lose walk-in and reservation intent on slow, cluttered templates where menus are trapped in unreadable PDFs and booking enquiries feel disconnected.',
    solution:
      'Engineered an editorial React experience pairing visual atmosphere with instant category-filtered menu discovery, mobile-first table booking requests, and a clean admin view to manage reservations and featured items.',
    outcome: 'A polished online presence for cafés, restaurants and hospitality brands.',
    url: 'https://maisoncafe-five.vercel.app/',
    admin: 'https://maisoncafe-five.vercel.app/admin',
    image:
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80',
    stack: ['React', 'Responsive UI', 'Menu experience', 'Admin Panel'],
    color: 'cafe',
    visual: 'cafe',
    features: [
      'Editorial hero and brand storytelling',
      'Menu and category discovery',
      'Reservation / contact journey',
      'Responsive customer-facing experience',
    ],
    deliverables: [
      'Brand-tailored editorial homepage & interactive menu sections',
      'Mobile-first navigation & fast image loading strategy',
      'Table reservation & private event enquiry workflow',
      'Dedicated admin view for updating offerings and enquiries',
    ],
  },
  {
    id: '02',
    slug: 'brightpath-academy',
    name: 'BrightPath Academy',
    type: 'Education & Coaching',
    projectType: 'Business Website',
    timeline: '3 Weeks',
    role: 'Full-Stack Architecture, Student Flows & Operations Portal',
    tagline: 'A clearer path from curious to confident.',
    description:
      'An education institute website concept with structured course information, student-focused journeys and a dedicated operations dashboard experience.',
    challenge:
      'Coaching centres and training academies struggle with fragmented spreadsheets for student leads, unclear course comparisons, and outdated portals that fail to build parent and student trust.',
    solution:
      'Built a structured React and Node.js institute platform organizing programmes by track and outcome, paired with a student enquiry funnel and a protected MongoDB-backed admin portal for admissions tracking.',
    outcome: 'A digital foundation for coaching centres, academies and training institutes.',
    url: 'https://brigthpath-rca1.vercel.app/',
    admin: 'https://brigthpath-rca1.vercel.app/admin',
    image:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
    stack: ['React', 'Node.js', 'MongoDB', 'Admin Dashboard'],
    color: 'academy',
    visual: 'academy',
    features: [
      'Course and programme discovery',
      'Student enquiry journey',
      'Institute information architecture',
      'Admin dashboard and student portal',
    ],
    deliverables: [
      'Structured course directory with curriculum & batch clarity',
      'Guided student counselling & admissions enquiry flow',
      'Node.js + MongoDB backend API for lead persistence',
      'Protected admin dashboard for admissions & student status',
    ],
  },
  {
    id: '03',
    slug: 'atelier-nova',
    name: 'Atelier Nova',
    type: 'Fashion & E-commerce',
    projectType: 'E-commerce Store',
    timeline: '3–4 Weeks',
    role: 'Storefront UI, Cart & Wishlist State, Merchant Admin',
    tagline: 'A storefront with a point of view.',
    description:
      'A fashion retail concept that pairs an editorial visual identity with a modern product browsing and shopping experience.',
    challenge:
      'Direct-to-consumer fashion brands often get forced into generic e-commerce themes that dilute brand identity while making catalogue filtering, wishlist saving, and inventory management rigid.',
    solution:
      'Crafted a high-contrast editorial storefront featuring fast category and size filtering, persistent wishlist and shopping bag workflows, and a custom Node.js admin suite for catalogue, order, and customer operations.',
    outcome: 'A premium online storefront concept for independent clothing labels.',
    url: 'https://atelier-nova-rust.vercel.app/',
    admin: 'https://atelier-nova-rust.vercel.app/admin',
    image:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
    stack: ['React', 'E-commerce UI', 'Node.js', 'Order Admin'],
    color: 'fashion',
    visual: 'fashion',
    features: [
      'Editorial fashion storefront',
      'Product browsing and category filters',
      'Wishlist, cart and product details',
      'Admin products, orders and customer views',
    ],
    deliverables: [
      'High-conversion lookbook storefront & responsive product grid',
      'Real-time search, category filtering & detailed product pages',
      'Interactive cart drawer, wishlist & order submission flows',
      'Full merchant admin console for products, orders & customers',
    ],
  },
  {
    id: '04',
    slug: 'northstar-supply',
    name: 'Northstar Supply',
    type: 'Wholesale & Distribution',
    projectType: 'Full-Stack Web App',
    timeline: '4 Weeks',
    role: 'B2B Full-Stack Platform, Quote Workflow & Operations Console',
    tagline: 'Reliable supply. Smarter distribution.',
    description:
      'A B2B wholesale platform concept designed for distributors, suppliers and business buyers, with catalogue, quote requests and operations tools.',
    challenge:
      'Wholesale distributors still rely heavily on manual phone/WhatsApp catalogues without clear MOQ visibility, tiered bulk pricing, or structured quote request pipelines for B2B buyers.',
    solution:
      'Developed an end-to-end B2B procurement web application on React, Express.js, and MongoDB featuring SKU catalogue discovery, stock & MOQ indicators, bulk RFQ workflows, and an operations dashboard.',
    outcome: 'A practical digital procurement experience for wholesale and distribution businesses.',
    url: 'https://northstar-8sdk.vercel.app/',
    admin: 'https://northstar-8sdk.vercel.app/admin',
    image:
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
    stack: ['React', 'Express.js', 'MongoDB', 'B2B Portal'],
    color: 'supply',
    visual: 'supply',
    features: [
      'B2B product catalogue and bulk pricing',
      'MOQ and stock visibility',
      'Buyer quote request workflow',
      'Dashboard for orders, products and customers',
    ],
    deliverables: [
      'Searchable B2B SKU catalogue with tiered bulk pricing logic',
      'Real-time MOQ & inventory availability indicators',
      'Structured buyer Request-for-Quote (RFQ) submission system',
      'Express.js + MongoDB operations dashboard for order fulfilment',
    ],
  },
];

/**
 * Generates a URL-safe slug from a project record or display name.
 */
export function slugifyProject(projectOrName) {
  if (projectOrName && typeof projectOrName === 'object') {
    if (typeof projectOrName.slug === 'string' && projectOrName.slug.trim()) {
      return projectOrName.slug.trim().toLowerCase();
    }
    return slugifyProject(projectOrName.name || projectOrName.id || 'project');
  }
  return String(projectOrName || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Looks up a project by slug across a project collection.
 */
export function findProjectBySlug(list, slug) {
  if (!Array.isArray(list) || !slug) return null;
  const target = String(slug).trim().toLowerCase();
  return list.find((item) => slugifyProject(item) === target) || null;
}

export const SERVICE_PACKAGES = [
  {
    num: '01',
    badge: '1–2 WEEKS · LAUNCH READY',
    title: 'Business Website',
    fit: 'For cafés, academies, studios & service brands',
    description:
      'Distinctive web presence engineered for fast Core Web Vitals, clean technical SEO, and effortless lead capture.',
    projectType: 'Business Website',
    deliverables: [
      'Custom responsive UI with React / Next.js',
      'Technical SEO, Open Graph & schema markup',
      'Contact form with saved inbox & email draft',
      'Custom domain & cloud deployment setup',
    ],
    stack: ['React', 'Next.js', 'Tailwind CSS', 'Technical SEO'],
    cta: 'Start Business Website',
    featured: false,
  },
  {
    num: '02',
    badge: '2–4 WEEKS · MOST REQUESTED',
    title: 'E-Commerce Storefront',
    fit: 'For fashion labels, retail brands & D2C catalogues',
    description:
      'Editorial shopping experiences pairing fast product discovery, filters, and cart flows with an integrated management panel.',
    projectType: 'E-commerce Store',
    deliverables: [
      'Product catalogue, search, filters & detail views',
      'Wishlist, cart & customer enquiry or checkout flow',
      'Admin dashboard for products, orders & customers',
      'Social share metadata & mobile-first speed',
    ],
    stack: ['React', 'Node.js', 'Express.js', 'MongoDB'],
    cta: 'Start E-Commerce Build',
    featured: true,
  },
  {
    num: '03',
    badge: '3–5 WEEKS · END-TO-END',
    title: 'Admin & Full-Stack App',
    fit: 'For B2B platforms, operations portals & custom workflows',
    description:
      'Scalable full-stack architecture with protected authentication, structured APIs, database modeling, and daily operations tools.',
    projectType: 'Full-Stack Web App',
    deliverables: [
      'JWT authentication & protected admin routes',
      'REST API layer built on Node.js & Express.js',
      'MongoDB, PostgreSQL or SQLite data modeling',
      'Status workflows, KPI metrics & CSV export',
    ],
    stack: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
    cta: 'Start Full-Stack Build',
    featured: false,
  },
];

export const PACKAGE_COMPARISON_ROWS = [
  {
    feature: 'Typical Timeline',
    business: '1–2 Weeks',
    ecommerce: '2–4 Weeks',
    fullstack: '3–5 Weeks',
  },
  {
    feature: 'Frontend Architecture',
    business: 'React / Next.js Multi-Page UI',
    ecommerce: 'Storefront + Filter & Cart Flows',
    fullstack: 'Custom Portal + Role-Based Views',
  },
  {
    feature: 'Backend & Database',
    business: 'Lead Capture API + Inbox',
    ecommerce: 'Node.js + Express + MongoDB',
    fullstack: 'Node.js / Express + PostgreSQL / MongoDB',
  },
  {
    feature: 'Admin Dashboard',
    business: 'Optional Enquiry Inbox',
    ecommerce: 'Products, Orders & Customers CMS',
    fullstack: 'Full Operations, Auth, KPIs & CSV Export',
  },
  {
    feature: 'Technical SEO & Indexing',
    business: 'Pre-rendered Pages, Sitemap & Schema',
    ecommerce: 'Product Schema, Canonicals & OG Tags',
    fullstack: 'Public Landing SEO + Noindex Private Admin',
  },
  {
    feature: 'Code & Domain Ownership',
    business: '100% Git + Domain Handoff',
    businessNote: true,
    ecommerce: '100% Git + Database + Domain Handoff',
    fullstack: '100% Git + Schema + Docker / Cloud Setup',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'How long does it take to launch a website or custom web app?',
    answer:
      'Most focused business websites launch in 1–2 weeks. E-commerce storefronts and custom admin dashboards typically take 2–4 weeks depending on product catalogue complexity, API integrations, and feedback rounds.',
  },
  {
    question: 'Do I get full ownership of the code, database, and domain setup?',
    answer:
      'Yes. You receive 100% ownership of the Git repository, source code, database schema, and cloud deployment on your custom domain—with clean handoff documentation and no vendor lock-in.',
  },
  {
    question: 'What technologies do you build with and why?',
    answer:
      'Projects are engineered with React, Next.js, TypeScript, and Tailwind CSS on the frontend paired with Node.js, Express.js, MongoDB, PostgreSQL, or Redis on the backend—giving you fast load times, technical SEO, and long-term maintainability.',
  },
  {
    question: 'Can you build an admin dashboard alongside the customer-facing website?',
    answer:
      'Yes. Every full-stack build can include a protected admin panel for managing enquiries, orders, products, student or client records, status workflows, and CSV exports—just like the live demos showcased above.',
  },
  {
    question: 'How do we get started and what happens after launch?',
    answer:
      'Submit your brief in the project form below or email shreyponkiya@gmail.com. We align on scope, milestones, and deliverables upfront, share staging previews throughout the build, and support deployment, Core Web Vitals checks, and post-launch updates.',
  },
];

export const EXTENDED_FAQ_ITEMS = [
  ...FAQ_ITEMS,
  {
    question: 'Are websites engineered for Google Search Console indexing and technical SEO?',
    answer:
      'Yes. Every public page is shipped with pre-rendered HTML, unique titles and meta descriptions, self-referencing canonical URLs, XML sitemaps, clean robots.txt rules, structured JSON-LD schema, and HTTP 404 handling—while private admin routes are explicitly protected with noindex headers.',
  },
  {
    question: 'How are admin dashboards secured against unauthorized access?',
    answer:
      'Admin routes use password hashing, signed JWT tokens in HttpOnly cookies, server-side route guards, login rate limiting, input validation, and noindex/nofollow headers so search engines never expose internal operations pages.',
  },
  {
    question: 'Do you work with clients outside Ahmedabad or India?',
    answer:
      'Yes. SHREYCRAFT is based in Ahmedabad, India and collaborates remotely with founders, studios, and businesses worldwide across US, UK, European, and APAC timezones.',
  },
];
