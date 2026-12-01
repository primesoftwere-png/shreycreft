import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { projects } from './data';
import {
  buildSitemapXml,
  getIndexableRoutes,
  getSitemapEntries,
  renderSeoHeadTags,
  resolveRouteSeo,
} from './seo';

/**
 * Renders the React application HTML and SEO metadata for a given route pathname.
 */
export function renderRoute(pathname, options = {}) {
  const seo = resolveRouteSeo(pathname, projects);
  const appHtml = renderToString(<App initialPathname={pathname} />);
  const headTags = renderSeoHeadTags(seo, options);
  return {
    pathname,
    seo,
    appHtml,
    headTags,
  };
}

export {
  buildSitemapXml,
  getIndexableRoutes,
  getSitemapEntries,
  projects,
  resolveRouteSeo,
};
