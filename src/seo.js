export const SITE_DOMAIN = 'shreycraft.online';
export const SITE_URL = `https://${SITE_DOMAIN}`;

export const SECTION_PATHS = Object.freeze({
  '/work': '#work',
  '/projects': '#work',
  '/approach': '#approach',
  '/capabilities': '#approach',
  '/tech': '#tech',
  '/stack': '#tech',
  '/process': '#process',
  '/services': '#services',
  '/packages': '#services',
  '/faq': '#faq',
  '/contact': '#contact',
});

export const PORTFOLIO_SEO = Object.freeze({
  title: 'SHREYCRAFT — Full-Stack Web Developer, React & Admin Systems',
  description:
    'SHREYCRAFT (shreycraft.online) builds high-converting business websites, e-commerce storefronts, and custom admin dashboards with React, Next.js, TypeScript, Node.js, MongoDB, and PostgreSQL.',
  robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  canonical: `${SITE_URL}/`,
});

export const ADMIN_SEO = Object.freeze({
  title: 'Admin Panel — SHREYCRAFT',
  description: 'Protected project inquiry inbox for SHREYCRAFT.',
  robots: 'noindex, nofollow',
  canonical: `${SITE_URL}/admin`,
});

function upsertMetaTag(name, content) {
  if (typeof document === 'undefined') return;
  let meta = document.querySelector(`meta[name="${name}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', name);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (typeof document === 'undefined') return;
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Synchronizes document title, meta robots, description, and canonical link for the active view.
 */
export function applyRouteSeo(isAdmin) {
  if (typeof document === 'undefined') return;
  const config = isAdmin ? ADMIN_SEO : PORTFOLIO_SEO;
  document.title = config.title;
  upsertMetaTag('description', config.description);
  upsertMetaTag('robots', config.robots);
  upsertCanonical(config.canonical);
}

/**
 * Resolves a friendly pathname such as /services or /work to its page section anchor.
 */
export function getInitialSectionTarget() {
  if (typeof window === 'undefined') return null;
  const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
  return SECTION_PATHS[normalized] || null;
}
