import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import dotenv from 'dotenv';
import { build as viteBuild } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

dotenv.config({ path: path.join(ROOT_DIR, '.env'), quiet: true });

function routeToOutputFile(routePath) {
  if (routePath === '/') return path.join(DIST_DIR, 'index.html');
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  return path.join(DIST_DIR, `${clean}.html`);
}

function replaceSeoBlock(templateHtml, headTags, appHtml) {
  const startMarker = '<!--seo-head-start-->';
  const endMarker = '<!--seo-head-end-->';
  const startIdx = templateHtml.indexOf(startMarker);
  const endIdx = templateHtml.indexOf(endMarker);

  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error('Missing <!--seo-head-start--> / <!--seo-head-end--> markers in dist/index.html');
  }

  const withHead =
    templateHtml.slice(0, startIdx) +
    `${startMarker}\n    ${headTags}\n    ${endMarker}` +
    templateHtml.slice(endIdx + endMarker.length);

  if (!withHead.includes('<!--app-html-->')) {
    throw new Error('Missing <!--app-html--> placeholder in dist/index.html');
  }

  return withHead.replace('<!--app-html-->', () => appHtml);
}

function verifyGeneratedPage(routePath, html, seo) {
  const errors = [];

  if (!html.includes(`<title>`) || !html.includes(`</title>`)) {
    errors.push('missing <title>');
  }
  if (!html.includes('name="description"')) {
    errors.push('missing meta description');
  }
  if (seo.robots.startsWith('index')) {
    if (!seo.canonical || !html.includes(`<link rel="canonical" href="${seo.canonical}"`)) {
      errors.push(`missing self-canonical (${seo.canonical})`);
    }
    if (!/<h1[\s>]/i.test(html)) {
      errors.push('missing <h1> in pre-rendered HTML');
    }
    if (!html.includes('type="application/ld+json"')) {
      errors.push('missing JSON-LD script');
    }
    if (/opacity\s*:\s*0(?:[;"]|$)/i.test(html)) {
      errors.push('found opacity:0 inline style in pre-rendered HTML');
    }
  } else {
    if (!html.includes('content="noindex, nofollow"')) {
      errors.push('missing noindex, nofollow robots meta');
    }
    if (routePath === '/404' && html.includes('rel="canonical"')) {
      errors.push('404 page should not emit rel="canonical"');
    }
  }

  if (errors.length > 0) {
    throw new Error(`SEO verification failed for ${routePath}: ${errors.join('; ')}`);
  }
}

async function runPrerender() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run `vite build` before prerendering.');
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf8');
  const gscVerification = process.env.VITE_GSC_VERIFICATION || '';

  fs.rmSync(SSR_DIR, { recursive: true, force: true });

  try {
    await viteBuild({
      root: ROOT_DIR,
      logLevel: 'warn',
      build: {
        ssr: path.join(ROOT_DIR, 'src', 'entry-server.jsx'),
        outDir: SSR_DIR,
        emptyOutDir: true,
        rollupOptions: {
          output: {
            entryFileNames: 'entry-server.mjs',
          },
        },
      },
    });

    const serverEntryPath = path.join(SSR_DIR, 'entry-server.mjs');
    const serverModule = await import(`${pathToFileURL(serverEntryPath).href}?t=${Date.now()}`);
    const {
      renderRoute,
      getIndexableRoutes,
      getSitemapEntries,
      buildSitemapXml,
      projects,
    } = serverModule;

    const indexableRoutes = getIndexableRoutes(projects);
    const allRoutes = [...indexableRoutes, '/admin', '/404'];

    for (const routePath of allRoutes) {
      const { seo, appHtml, headTags } = renderRoute(routePath, { gscVerification });
      const finalHtml = replaceSeoBlock(templateHtml, headTags, appHtml);
      verifyGeneratedPage(routePath, finalHtml, seo);

      const outFile = routeToOutputFile(routePath);
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      fs.writeFileSync(outFile, finalHtml, 'utf8');
    }

    const lastmod = process.env.SITEMAP_LASTMOD || new Date().toISOString().slice(0, 10);
    const sitemapEntries = getSitemapEntries(projects, lastmod);
    const sitemapXml = buildSitemapXml(sitemapEntries);

    fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
    fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

    console.log(
      `[prerender] Generated ${indexableRoutes.length} indexable pages + /admin + /404 and updated sitemap.xml (${sitemapEntries.length} URLs).`
    );
  } finally {
    fs.rmSync(SSR_DIR, { recursive: true, force: true });
  }
}

runPrerender().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
