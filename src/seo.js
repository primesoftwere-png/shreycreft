import {
  EXTENDED_FAQ_ITEMS,
  FAQ_ITEMS,
  SERVICE_PACKAGES,
  findProjectBySlug,
  projects as DEFAULT_PROJECTS,
  slugifyProject,
} from './data.js';

export const DISPLAY_DOMAIN = 'shreycraft.online';
export const SITE_DOMAIN = 'www.shreycraft.online';
export const SITE_URL = `https://${SITE_DOMAIN}`;
export const SITE_NAME = 'SHREYCRAFT';
export const OWNER_NAME = 'Shrey Ponkiya';
export const OWNER_EMAIL = 'shreyponkiya@gmail.com';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const LOGO_IMAGE_URL = `${SITE_URL}/logo.png`;

export const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const NOINDEX_ROBOTS = 'noindex, nofollow';

/**
 * Legacy single-section aliases permanently redirected to canonical routes.
 */
export const LEGACY_REDIRECTS = Object.freeze({
  '/projects': '/work',
  '/capabilities': '/approach',
  '/stack': '/tech',
  '/packages': '/services',
});

export const NAV_PAGES = Object.freeze([
  { path: '/work', label: 'Selected work' },
  { path: '/approach', label: 'Capabilities' },
  { path: '/tech', label: 'Tech stack' },
  { path: '/services', label: 'Services' },
  { path: '/faq', label: 'FAQ' },
  { path: '/contact', label: 'Contact' },
]);

export const DIRECTORY_PAGES = Object.freeze([
  { path: '/', label: 'Home' },
  { path: '/work', label: 'Selected Work' },
  { path: '/services', label: 'Services & Packages' },
  { path: '/approach', label: 'Capabilities' },
  { path: '/tech', label: 'Tech Stack' },
  { path: '/process', label: '4-Phase Process' },
  { path: '/faq', label: 'FAQ' },
  { path: '/contact', label: 'Contact' },
]);

const STATIC_ROUTE_META = Object.freeze({
  '/': {
    routeKey: 'home',
    title: 'SHREYCRAFT — Full-Stack Web Developer, React & Admin Systems',
    description:
      'SHREYCRAFT (shreycraft.online) builds high-converting business websites, e-commerce storefronts, and custom admin dashboards with React, Next.js, TypeScript, Node.js, MongoDB, and PostgreSQL.',
    keywords:
      'SHREYCRAFT, shreycraft.online, Shrey Ponkiya, Full-Stack Web Developer, React Developer, Next.js Developer, TypeScript, Node.js, Express.js, MongoDB, PostgreSQL, Custom Admin Dashboard, E-commerce Website Development, Business Website Developer Ahmedabad India',
    ogType: 'website',
    priority: '1.0',
    changefreq: 'weekly',
    breadcrumbLabel: 'Home',
  },
  '/work': {
    routeKey: 'work',
    title: 'Selected Work & Live Web App Demos — SHREYCRAFT',
    description:
      'Explore live website and admin dashboard case studies by SHREYCRAFT across hospitality, education coaching, fashion e-commerce, and B2B wholesale distribution.',
    keywords:
      'SHREYCRAFT portfolio, React web app demos, Maison Cafe, BrightPath Academy, Atelier Nova, Northstar Supply, custom admin dashboard examples, full-stack case studies',
    ogType: 'website',
    priority: '0.9',
    changefreq: 'weekly',
    breadcrumbLabel: 'Selected Work',
  },
  '/services': {
    routeKey: 'services',
    title: 'Web Development Services & Packages — SHREYCRAFT',
    description:
      'Compare SHREYCRAFT engagement packages for Business Websites, E-Commerce Storefronts, and Full-Stack Admin Applications built with React, Next.js, Node.js, and PostgreSQL.',
    keywords:
      'business website development packages, custom e-commerce storefront developer, full-stack admin dashboard development, React Next.js freelance developer India, SHREYCRAFT services',
    ogType: 'website',
    priority: '0.9',
    changefreq: 'monthly',
    breadcrumbLabel: 'Services',
  },
  '/approach': {
    routeKey: 'approach',
    title: 'Capabilities & Full-Stack Engineering Approach — SHREYCRAFT',
    description:
      'How SHREYCRAFT pairs brand-led frontend interfaces with practical business workflows, custom admin panels, and maintainable full-stack API architecture.',
    keywords:
      'brand-led web development, custom business workflows, React frontend engineering, admin dashboard architecture, full-stack web studio Ahmedabad',
    ogType: 'website',
    priority: '0.8',
    changefreq: 'monthly',
    breadcrumbLabel: 'Capabilities',
  },
  '/tech': {
    routeKey: 'tech',
    title: 'Tech Stack & Production Architecture — SHREYCRAFT',
    description:
      'Discover the production tech stack behind SHREYCRAFT: React, Next.js, TypeScript, Tailwind CSS, Node.js, Express.js, MongoDB, PostgreSQL, Redis, Docker, and Vercel.',
    keywords:
      'React Next.js TypeScript developer stack, Node.js Express.js MongoDB PostgreSQL Redis, Docker Vercel CI/CD web architecture, Core Web Vitals optimization',
    ogType: 'website',
    priority: '0.8',
    changefreq: 'monthly',
    breadcrumbLabel: 'Tech Stack',
  },
  '/process': {
    routeKey: 'process',
    title: '4-Phase Web Development Process — SHREYCRAFT',
    description:
      'A transparent 4-phase engineering process from discovery and data modeling to React UI build, backend APIs, Lighthouse Core Web Vitals checks, and cloud launch.',
    keywords:
      'web development process, discovery and system design, React frontend build, Node.js API development, technical SEO launch checklist, SHREYCRAFT workflow',
    ogType: 'website',
    priority: '0.8',
    changefreq: 'monthly',
    breadcrumbLabel: 'Process',
  },
  '/faq': {
    routeKey: 'faq',
    title: 'Frequently Asked Questions (FAQ) — SHREYCRAFT',
    description:
      'Answers to common questions about website delivery timelines, full source code ownership, tech stack choices, custom admin dashboards, and Google Search Console SEO.',
    keywords:
      'SHREYCRAFT FAQ, website launch timeline, source code ownership, custom admin dashboard questions, React SEO Google Search Console readiness',
    ogType: 'website',
    priority: '0.8',
    changefreq: 'monthly',
    breadcrumbLabel: 'FAQ',
  },
  '/contact': {
    routeKey: 'contact',
    title: 'Contact & Start a Web Project — SHREYCRAFT',
    description:
      'Submit your website, e-commerce storefront, or custom admin dashboard project brief to SHREYCRAFT (shreyponkiya@gmail.com) in Ahmedabad, India — working worldwide.',
    keywords:
      'hire full-stack web developer, contact SHREYCRAFT, Shrey Ponkiya email, React developer Ahmedabad, start custom web app project',
    ogType: 'website',
    priority: '0.85',
    changefreq: 'monthly',
    breadcrumbLabel: 'Contact',
  },
});

export function normalizePathname(pathname = '/') {
  const raw = String(pathname || '/').split(/[?#]/)[0].trim();
  if (!raw || raw === '/') return '/';
  const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
  const trimmed = withLeading.replace(/\/+$/, '');
  return trimmed || '/';
}

export function resolveCanonicalPath(pathname = '/') {
  const normalized = normalizePathname(pathname);
  return LEGACY_REDIRECTS[normalized] || normalized;
}

export function getProjectRoutePath(project) {
  return `/work/${slugifyProject(project)}`;
}

export function buildAbsoluteUrl(pathname = '/') {
  const normalized = normalizePathname(pathname);
  return normalized === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

function getCoreEntities() {
  return [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      description: 'Full-stack web development portfolio and studio showcase by Shrey Ponkiya.',
      publisher: { '@id': `${SITE_URL}/#person` },
      inLanguage: 'en',
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: OWNER_NAME,
      alternateName: SITE_NAME,
      url: `${SITE_URL}/`,
      email: `mailto:${OWNER_EMAIL}`,
      image: LOGO_IMAGE_URL,
      jobTitle: 'Full-Stack Web Developer',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Ahmedabad',
        addressRegion: 'Gujarat',
        addressCountry: 'IN',
      },
      knowsAbout: [
        'React',
        'Next.js',
        'TypeScript',
        'JavaScript',
        'Tailwind CSS',
        'Framer Motion',
        'Vite',
        'Node.js',
        'Express.js',
        'REST APIs',
        'JWT Authentication',
        'WebSockets',
        'MongoDB',
        'PostgreSQL',
        'Redis',
        'Prisma ORM',
        'Mongoose',
        'Docker',
        'Vercel',
        'CI/CD',
        'Technical SEO',
        'Custom Admin Dashboards',
        'E-commerce Development',
      ],
    },
    {
      '@type': 'ProfessionalService',
      '@id': `${SITE_URL}/#service`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: LOGO_IMAGE_URL,
      image: OG_IMAGE_URL,
      email: OWNER_EMAIL,
      founder: { '@id': `${SITE_URL}/#person` },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Ahmedabad',
        addressRegion: 'Gujarat',
        addressCountry: 'IN',
      },
      areaServed: 'Worldwide',
      serviceType: [
        'Business Website Development',
        'E-commerce Storefront Development',
        'Custom Admin Dashboard Development',
        'Full-Stack Web Application Engineering',
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Web Development Packages',
        itemListElement: SERVICE_PACKAGES.map((pkg) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: pkg.title,
            description: `${pkg.description} Deliverables: ${pkg.deliverables.join('; ')}.`,
          },
        })),
      },
    },
  ];
}

function buildBreadcrumbNode(items, pageUrl) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function buildProjectsItemList(projectsList, listUrl) {
  const safeProjects = Array.isArray(projectsList) && projectsList.length ? projectsList : DEFAULT_PROJECTS;
  return {
    '@type': 'ItemList',
    '@id': `${listUrl}#projects`,
    name: 'Selected Web Development Projects',
    numberOfItems: safeProjects.length,
    itemListElement: safeProjects.map((project, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'CreativeWork',
        name: project.name,
        url: buildAbsoluteUrl(getProjectRoutePath(project)),
        sameAs: project.url,
        description: project.description,
      },
    })),
  };
}

function buildFaqSchemaNode(items, faqUrl) {
  return {
    '@type': 'FAQPage',
    '@id': `${faqUrl}#faq`,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

function buildRouteJsonLd(seoInfo, projectsList) {
  const { routeKey, canonical, title, description, project } = seoInfo;
  if (!canonical) return null;

  const graph = [...getCoreEntities()];
  const webPageTypeMap = {
    home: 'WebPage',
    work: 'CollectionPage',
    project: 'WebPage',
    services: 'WebPage',
    approach: 'AboutPage',
    tech: 'WebPage',
    process: 'WebPage',
    faq: 'FAQPage',
    contact: 'ContactPage',
  };

  const webPageNode = {
    '@type': webPageTypeMap[routeKey] || 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#service` },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: project?.image || OG_IMAGE_URL,
    },
    inLanguage: 'en',
  };

  if (routeKey === 'faq') {
    webPageNode.mainEntity = EXTENDED_FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    }));
  }

  graph.push(webPageNode);

  if (routeKey !== 'home') {
    const trail = [{ name: 'Home', url: `${SITE_URL}/` }];
    if (routeKey === 'project' && project) {
      trail.push({ name: 'Selected Work', url: `${SITE_URL}/work` });
      trail.push({ name: project.name, url: canonical });
    } else {
      trail.push({ name: seoInfo.breadcrumbLabel || title, url: canonical });
    }
    graph.push(buildBreadcrumbNode(trail, canonical));
  }

  if (routeKey === 'home') {
    graph.push(buildProjectsItemList(projectsList, `${SITE_URL}/`));
    graph.push(buildFaqSchemaNode(FAQ_ITEMS, `${SITE_URL}/`));
  } else if (routeKey === 'work') {
    graph.push(buildProjectsItemList(projectsList, canonical));
  } else if (routeKey === 'project' && project) {
    graph.push({
      '@type': 'CreativeWork',
      '@id': `${canonical}#case-study`,
      name: `${project.name} — ${project.type}`,
      headline: project.tagline,
      description: project.description,
      url: canonical,
      sameAs: project.url,
      image: project.image || OG_IMAGE_URL,
      creator: { '@id': `${SITE_URL}/#person` },
      keywords: Array.isArray(project.stack) ? project.stack.join(', ') : '',
      inLanguage: 'en',
    });
  } else if (routeKey === 'services') {
    graph.push({
      '@type': 'Service',
      '@id': `${canonical}#offer-catalog`,
      serviceType: 'Full-Stack Web Development & Custom Admin Dashboards',
      provider: { '@id': `${SITE_URL}/#service` },
      areaServed: 'Worldwide',
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'SHREYCRAFT Service Packages',
        itemListElement: SERVICE_PACKAGES.map((pkg) => ({
          '@type': 'Offer',
          name: pkg.title,
          description: pkg.description,
        })),
      },
    });
  } else if (routeKey === 'process') {
    graph.push({
      '@type': 'HowTo',
      '@id': `${canonical}#workflow`,
      name: 'SHREYCRAFT 4-Phase Full-Stack Web Development Process',
      description:
        'How SHREYCRAFT takes websites and custom admin dashboards from discovery to production deployment.',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Discovery & System Design',
          text: 'Clarify business goals, define data models, map user flows, and finalize API contracts.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Frontend Engineering',
          text: 'Build responsive, accessible React and Next.js components with fluid interactions.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Backend & Data Logic',
          text: 'Implement secure REST APIs, JWT sessions, database models, and custom admin dashboards.',
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: 'Testing & Cloud Deployment',
          text: 'Audit Lighthouse Core Web Vitals, technical SEO, sitemaps, and deploy via CI/CD.',
        },
      ],
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

/**
 * Resolves full SEO metadata, canonical URL, route key, and JSON-LD for any pathname.
 */
export function resolveRouteSeo(pathname = '/', projectsList = DEFAULT_PROJECTS) {
  const normalized = normalizePathname(pathname);
  const canonicalPath = resolveCanonicalPath(normalized);
  const safeProjects =
    Array.isArray(projectsList) && projectsList.length ? projectsList : DEFAULT_PROJECTS;

  if (canonicalPath === '/admin' || canonicalPath.startsWith('/admin/')) {
    return {
      routeKey: 'admin',
      path: '/admin',
      title: 'Admin Panel — SHREYCRAFT',
      description: 'Protected project inquiry inbox and portfolio CMS for SHREYCRAFT.',
      keywords: 'SHREYCRAFT Admin Panel',
      robots: NOINDEX_ROBOTS,
      canonical: `${SITE_URL}/admin`,
      ogType: 'website',
      ogImage: OG_IMAGE_URL,
      breadcrumbLabel: 'Admin',
      project: null,
      jsonLd: null,
    };
  }

  const staticMeta = STATIC_ROUTE_META[canonicalPath];
  if (staticMeta) {
    const info = {
      ...staticMeta,
      path: canonicalPath,
      robots: INDEX_ROBOTS,
      canonical: buildAbsoluteUrl(canonicalPath),
      ogImage: OG_IMAGE_URL,
      project: null,
    };
    return {
      ...info,
      jsonLd: buildRouteJsonLd(info, safeProjects),
    };
  }

  if (canonicalPath.startsWith('/work/')) {
    const slug = canonicalPath.slice('/work/'.length);
    const project = findProjectBySlug(safeProjects, slug);
    if (project) {
      const projectPath = getProjectRoutePath(project);
      const info = {
        routeKey: 'project',
        path: projectPath,
        projectSlug: slugifyProject(project),
        project,
        title: `${project.name} — ${project.type} Case Study | SHREYCRAFT`,
        description: `${project.description} Built with ${(project.stack || []).join(', ')}. Live website & admin dashboard demo on shreycraft.online.`,
        keywords: `${project.name}, ${project.type}, ${project.projectType}, ${(project.stack || []).join(', ')}, SHREYCRAFT case study`,
        robots: INDEX_ROBOTS,
        canonical: buildAbsoluteUrl(projectPath),
        ogType: 'article',
        ogImage: OG_IMAGE_URL,
        breadcrumbLabel: project.name,
      };
      return {
        ...info,
        jsonLd: buildRouteJsonLd(info, safeProjects),
      };
    }
  }

  return {
    routeKey: 'not-found',
    path: normalized,
    title: 'Page Not Found (404) — SHREYCRAFT',
    description:
      'The requested page could not be found on SHREYCRAFT (shreycraft.online). Explore selected work, web development services, or contact us.',
    keywords: 'SHREYCRAFT, 404',
    robots: NOINDEX_ROBOTS,
    canonical: null,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    breadcrumbLabel: '404',
    project: null,
    jsonLd: null,
  };
}

function escapeHtmlAttr(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeHtmlText(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/**
 * Generates HTML head tags for static pre-rendering of each route.
 */
export function renderSeoHeadTags(seoData, { gscVerification = '' } = {}) {
  const tags = [
    `<title>${escapeHtmlText(seoData.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(seoData.description)}" />`,
    `<meta name="keywords" content="${escapeHtmlAttr(seoData.keywords)}" />`,
    `<meta name="author" content="Shrey Ponkiya — SHREYCRAFT" />`,
    `<meta name="robots" content="${escapeHtmlAttr(seoData.robots)}" />`,
  ];

  if (gscVerification && gscVerification.trim()) {
    tags.push(
      `<meta name="google-site-verification" content="${escapeHtmlAttr(gscVerification.trim())}" />`
    );
  }

  if (seoData.canonical) {
    tags.push(`<link rel="canonical" href="${escapeHtmlAttr(seoData.canonical)}" />`);
  }

  const ogUrl = seoData.canonical || buildAbsoluteUrl('/');
  tags.push(
    `<meta property="og:type" content="${escapeHtmlAttr(seoData.ogType || 'website')}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(ogUrl)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(seoData.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(seoData.description)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(seoData.ogImage || OG_IMAGE_URL)}" />`,
    `<meta property="og:image:secure_url" content="${escapeHtmlAttr(seoData.ogImage || OG_IMAGE_URL)}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(seoData.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:url" content="${escapeHtmlAttr(ogUrl)}" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(seoData.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(seoData.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(seoData.ogImage || OG_IMAGE_URL)}" />`
  );

  if (seoData.jsonLd) {
    const safeJson = JSON.stringify(seoData.jsonLd).replaceAll('</script', '<\\/script');
    tags.push(`<script type="application/ld+json" id="shreycraft-jsonld">${safeJson}</script>`);
  }

  return tags.join('\n    ');
}

function upsertMeta(selector, attrName, attrVal, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (typeof document === 'undefined') return;
  const existing = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.setAttribute('href', href);
    return;
  }
  const link = document.createElement('link');
  link.setAttribute('rel', 'canonical');
  link.setAttribute('href', href);
  document.head.appendChild(link);
}

function upsertJsonLd(jsonLd) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('shreycraft-jsonld');
  if (!jsonLd) {
    existing?.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = 'shreycraft-jsonld';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(jsonLd);
  if (!existing) {
    document.head.appendChild(script);
  }
}

/**
 * Synchronizes document title, meta tags, canonical link, Open Graph, Twitter Card, and JSON-LD.
 */
export function applyRouteSeo(pathnameOrIsAdmin, projectsList = DEFAULT_PROJECTS) {
  if (typeof document === 'undefined') return null;
  const targetPath =
    typeof pathnameOrIsAdmin === 'boolean'
      ? pathnameOrIsAdmin
        ? '/admin'
        : '/'
      : pathnameOrIsAdmin || window.location.pathname;

  const seoData = resolveRouteSeo(targetPath, projectsList);
  const ogUrl = seoData.canonical || buildAbsoluteUrl('/');

  document.title = seoData.title;
  upsertMeta('meta[name="description"]', 'name', 'description', seoData.description);
  upsertMeta('meta[name="keywords"]', 'name', 'keywords', seoData.keywords);
  upsertMeta('meta[name="robots"]', 'name', 'robots', seoData.robots);
  upsertCanonical(seoData.canonical);

  upsertMeta('meta[property="og:type"]', 'property', 'og:type', seoData.ogType || 'website');
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', ogUrl);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', seoData.title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', seoData.description);

  upsertMeta('meta[name="twitter:url"]', 'name', 'twitter:url', ogUrl);
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', seoData.title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', seoData.description);

  upsertJsonLd(seoData.jsonLd);
  return seoData;
}

/**
 * Returns all canonical indexable routes for build-time prerendering and sitemap generation.
 */
export function getIndexableRoutes(projectsList = DEFAULT_PROJECTS) {
  const safeProjects =
    Array.isArray(projectsList) && projectsList.length ? projectsList : DEFAULT_PROJECTS;

  const staticPaths = ['/', '/work', '/services', '/approach', '/tech', '/process', '/faq', '/contact'];
  const projectPaths = safeProjects.map((project) => getProjectRoutePath(project));
  return ['/', '/work', ...projectPaths, ...staticPaths.slice(2)];
}

/**
 * Generates structured sitemap entries aligned 1:1 with canonical URLs.
 */
export function getSitemapEntries(projectsList = DEFAULT_PROJECTS, lastmod = '2026-12-01') {
  const safeProjects =
    Array.isArray(projectsList) && projectsList.length ? projectsList : DEFAULT_PROJECTS;

  const routes = getIndexableRoutes(safeProjects);
  return routes.map((routePath) => {
    const seo = resolveRouteSeo(routePath, safeProjects);
    const staticMeta = STATIC_ROUTE_META[routePath];
    const isProject = routePath.startsWith('/work/');

    const entry = {
      loc: seo.canonical,
      lastmod,
      changefreq: staticMeta?.changefreq || (isProject ? 'monthly' : 'weekly'),
      priority: staticMeta?.priority || (isProject ? '0.85' : '0.8'),
      images: [],
    };

    if (routePath === '/') {
      entry.images = [
        {
          loc: OG_IMAGE_URL,
          title: 'SHREYCRAFT — Full-Stack Web Developer & Custom Admin Dashboards',
          caption:
            'SHREYCRAFT portfolio showcase on shreycraft.online built with React, Next.js, TypeScript, Node.js, MongoDB, and PostgreSQL.',
        },
        {
          loc: LOGO_IMAGE_URL,
          title: 'SHREYCRAFT Brand Mark',
        },
      ];
    }

    return entry;
  });
}

function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * Serializes sitemap entries into Google Search Console compliant XML.
 */
export function buildSitemapXml(entries) {
  const urlsXml = entries
    .map((entry) => {
      const imagesXml = (entry.images || [])
        .map(
          (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>${
            img.title ? `\n      <image:title>${escapeXml(img.title)}</image:title>` : ''
          }${img.caption ? `\n      <image:caption>${escapeXml(img.caption)}</image:caption>` : ''}
    </image:image>`
        )
        .join('\n');

      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${escapeXml(entry.changefreq)}</changefreq>
    <priority>${escapeXml(entry.priority)}</priority>${imagesXml ? `\n${imagesXml}` : ''}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
${urlsXml}
</urlset>
`;
}
