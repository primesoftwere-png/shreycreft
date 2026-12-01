import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Globe,
  Mail,
  PanelTop,
  ShieldCheck,
} from 'lucide-react';
import {
  EXTENDED_FAQ_ITEMS,
  PACKAGE_COMPARISON_ROWS,
  SERVICE_PACKAGES,
  findProjectBySlug,
  projects as FALLBACK_PROJECTS,
  slugifyProject,
} from '../data';
import { OWNER_EMAIL, PROJECT_TYPES, buildMailtoHref } from '../contactStore';
import { SITE_DOMAIN, SITE_URL, getProjectRoutePath } from '../seo';
import { AnimatedCounter } from '../components/MotionPrimitives';
import {
  CAPABILITIES,
  ContactForm,
  FaqSection,
  PROCESS_STEPS,
  ProjectCard,
  ProjectVisual,
  ServicesSection,
  TECH_CATEGORIES,
  getProjectCode,
  isModifiedNavEvent,
} from '../components/PortfolioBlocks';

function PageLink({ to, className = '', onNavigate, children, ...rest }) {
  return (
    <a
      href={to}
      className={className}
      onClick={(e) => {
        if (!onNavigate || isModifiedNavEvent(e)) return;
        e.preventDefault();
        onNavigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

function Breadcrumbs({ items, onNavigate }) {
  return (
    <nav className="page-breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={item.label}>
            {idx > 0 && <span className="breadcrumb-sep" aria-hidden="true">/</span>}
            {isLast || !item.to ? (
              <span aria-current="page" className="breadcrumb-current">
                {item.label}
              </span>
            ) : (
              <PageLink to={item.to} onNavigate={onNavigate} className="breadcrumb-link">
                {item.label}
              </PageLink>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

function SubPageHero({
  breadcrumbs,
  eyebrowNum,
  eyebrowLabel,
  title,
  accent,
  lead,
  metaItems = [],
  actions = null,
  onNavigate,
}) {
  return (
    <section className="subpage-hero">
      <div className="subpage-hero-inner">
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />
        <div className="eyebrow">
          <span>{eyebrowNum}</span> / {eyebrowLabel}
        </div>
        <h1 className="subpage-title">
          {title} {accent && <em>{accent}</em>}
        </h1>
        {lead && <p className="subpage-lead">{lead}</p>}
        {metaItems.length > 0 && (
          <div className="subpage-meta-row">
            {metaItems.map((meta) => (
              <div className="subpage-meta-pill" key={meta.label}>
                <small>{meta.label}</small>
                <span>{meta.value}</span>
              </div>
            ))}
          </div>
        )}
        {actions && <div className="subpage-actions">{actions}</div>}
      </div>
    </section>
  );
}

function SubPageCtaBanner({ onNavigate, title, accent, body, primaryLabel = 'Start a project', primaryTo = '/contact' }) {
  return (
    <section className="subpage-cta-band">
      <div className="subpage-cta-card">
        <div>
          <div className="eyebrow">
            <span>NEXT STEP</span> / READY TO BUILD
          </div>
          <h2>
            {title} <em>{accent}</em>
          </h2>
          <p>{body}</p>
        </div>
        <div className="subpage-cta-actions">
          <PageLink to={primaryTo} onNavigate={onNavigate} className="contact-submit-btn">
            {primaryLabel} <ArrowUpRight size={15} />
          </PageLink>
          <PageLink to="/work" onNavigate={onNavigate} className="contact-secondary-btn">
            Explore live work <ArrowUpRight size={14} />
          </PageLink>
        </div>
      </div>
    </section>
  );
}

export function WorkPage({ portfolioData, onNavigate, onBuildSimilar }) {
  const projectList = portfolioData.projects?.length ? portfolioData.projects : FALLBACK_PROJECTS;
  const [filter, setFilter] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projectList.map((p) => p.projectType).filter(Boolean))
    );
    return ['All', ...unique];
  }, [projectList]);

  const filteredProjects = useMemo(() => {
    if (filter === 'All') return projectList;
    return projectList.filter((p) => p.projectType === filter);
  }, [filter, projectList]);

  return (
    <>
      <SubPageHero
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Selected Work' },
        ]}
        eyebrowNum="01"
        eyebrowLabel="SELECTED WORK & CASE STUDIES"
        title="Live website concepts"
        accent="built to operate."
        lead="Every showcase pairs a conversion-ready customer storefront or website with a working admin operations portal—engineered with React, Node.js, and modern databases."
        metaItems={[
          { label: 'LIVE DEMOS', value: `${String(projectList.length).padStart(2, '0')} Production Builds` },
          { label: 'CATEGORIES', value: 'Hospitality, EdTech, Retail & B2B' },
          { label: 'ADMIN ACCESS', value: 'Included per project' },
        ]}
        actions={
          <>
            <PageLink to="/contact" onNavigate={onNavigate} className="hero-primary-cta">
              Request a similar build <ArrowUpRight size={15} />
            </PageLink>
            <PageLink to="/services" onNavigate={onNavigate} className="contact-secondary-btn">
              Compare packages <ArrowUpRight size={14} />
            </PageLink>
          </>
        }
        onNavigate={onNavigate}
      />

      <section className="work-section subpage-work-section">
        <div className="work-filter-bar" role="tablist" aria-label="Filter projects by type">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={filter === cat}
              className={filter === cat ? 'work-filter-pill active' : 'work-filter-pill'}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="project-grid">
          {filteredProjects.map((p, i) => (
            <ProjectCard
              key={p.id || slugifyProject(p)}
              project={p}
              index={i}
              totalProjects={filteredProjects.length}
              onNavigate={onNavigate}
              onBuildSimilar={(proj) => onBuildSimilar(proj)}
              immediate
            />
          ))}
        </div>
      </section>

      <SubPageCtaBanner
        onNavigate={onNavigate}
        title="Want a website & admin system"
        accent="tailored to your brand?"
        body="Share your industry, core workflows, and launch timeline to get a clear architecture plan and scope."
      />
    </>
  );
}

export function ProjectDetailPage({ slug, portfolioData, onNavigate, onBuildSimilar }) {
  const projectList = portfolioData.projects?.length ? portfolioData.projects : FALLBACK_PROJECTS;
  const projectIndex = projectList.findIndex((p) => slugifyProject(p) === String(slug || '').toLowerCase());
  const project = projectIndex >= 0 ? projectList[projectIndex] : findProjectBySlug(projectList, slug);

  if (!project) {
    return <NotFoundPage onNavigate={onNavigate} />;
  }

  const projectCode = getProjectCode(project, Math.max(projectIndex, 0));
  const adminHref = project.adminUrl || project.admin || '';
  const prevProject = projectList[(projectIndex - 1 + projectList.length) % projectList.length];
  const nextProject = projectList[(projectIndex + 1) % projectList.length];
  const deliverables =
    Array.isArray(project.deliverables) && project.deliverables.length
      ? project.deliverables
      : project.features || [];

  return (
    <>
      <SubPageHero
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Selected Work', to: '/work' },
          { label: project.name },
        ]}
        eyebrowNum={projectCode}
        eyebrowLabel={`CASE STUDY · ${String(project.type || 'Web Project').toUpperCase()}`}
        title={project.name}
        accent={`— ${project.type || 'Case Study'}`}
        lead={project.description}
        metaItems={[
          { label: 'ENGAGEMENT TYPE', value: project.projectType || 'Full-Stack Build' },
          { label: 'DELIVERY TIMELINE', value: project.timeline || '2–4 Weeks' },
          { label: 'ROLE', value: project.role || 'Full-Stack Architecture & UI' },
        ]}
        actions={
          <>
            <a
              href={project.url}
              target="_blank"
              rel="noreferrer"
              className="hero-primary-cta"
            >
              Open live website <ExternalLink size={15} />
            </a>
            {adminHref && (
              <a
                href={adminHref}
                target="_blank"
                rel="noreferrer"
                className="admin-project-link"
              >
                <PanelTop size={15} /> Open live admin demo <ArrowUpRight size={14} />
              </a>
            )}
            <button
              type="button"
              className="contact-secondary-btn"
              onClick={() => onBuildSimilar(project)}
            >
              Build something similar <ArrowUpRight size={14} />
            </button>
          </>
        }
        onNavigate={onNavigate}
      />

      <section className="case-study-section">
        <div className="case-study-inner">
          <div className="case-study-visual-wrap">
            <ProjectVisual
              project={project}
              index={Math.max(projectIndex, 0)}
              totalProjects={projectList.length}
            />
          </div>

          <div className="case-study-grid">
            <div className="case-study-card">
              <div className="eyebrow">
                <span>01</span> / BUSINESS CHALLENGE
              </div>
              <h2>Why standard templates fall short</h2>
              <p>
                {project.challenge ||
                  `${project.name} needed a cohesive digital experience that builds immediate visitor confidence while replacing fragmented manual workflows.`}
              </p>
            </div>

            <div className="case-study-card">
              <div className="eyebrow">
                <span>02</span> / ENGINEERING SOLUTION
              </div>
              <h2>Customer UX + Admin operations</h2>
              <p>
                {project.solution ||
                  `Designed a bespoke responsive frontend paired with structured data flows and a dedicated management view.`}
              </p>
            </div>
          </div>

          <div className="case-study-grid">
            <div className="case-study-card">
              <div className="eyebrow">
                <span>03</span> / KEY DELIVERABLES
              </div>
              <h3>What was built</h3>
              <ul className="package-list">
                {deliverables.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={14} /> <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="case-study-card">
              <div className="eyebrow">
                <span>04</span> / OUTCOME &amp; STACK
              </div>
              <h3>Result &amp; technologies</h3>
              <p className="case-outcome-quote">“{project.outcome || project.tagline}”</p>
              <div className="tech-tags">
                {(project.stack || []).map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
              <div className="case-study-links-row">
                <PageLink to="/work" onNavigate={onNavigate} className="section-page-link">
                  <ArrowLeft size={14} /> All selected projects
                </PageLink>
                <PageLink to="/services" onNavigate={onNavigate} className="section-page-link">
                  View service packages <ArrowUpRight size={14} />
                </PageLink>
              </div>
            </div>
          </div>

          <div className="case-study-pager">
            {prevProject && slugifyProject(prevProject) !== slugifyProject(project) && (
              <PageLink
                to={getProjectRoutePath(prevProject)}
                onNavigate={onNavigate}
                className="case-pager-card"
              >
                <small>
                  <ArrowLeft size={12} /> PREVIOUS CASE STUDY
                </small>
                <strong>{prevProject.name}</strong>
                <span>{prevProject.type}</span>
              </PageLink>
            )}
            {nextProject && slugifyProject(nextProject) !== slugifyProject(project) && (
              <PageLink
                to={getProjectRoutePath(nextProject)}
                onNavigate={onNavigate}
                className="case-pager-card case-pager-next"
              >
                <small>
                  NEXT CASE STUDY <ArrowRight size={12} />
                </small>
                <strong>{nextProject.name}</strong>
                <span>{nextProject.type}</span>
              </PageLink>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function ServicesPage({ portfolioData, onNavigate, onSelectPackage }) {
  const packages = portfolioData.packages?.length ? portfolioData.packages : SERVICE_PACKAGES;

  return (
    <>
      <SubPageHero
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Services & Packages' },
        ]}
        eyebrowNum="02"
        eyebrowLabel="SERVICES & ENGAGEMENT MODELS"
        title="Web development packages"
        accent="engineered to convert."
        lead="Transparent project scopes spanning high-speed business websites, custom e-commerce storefronts, and full-stack admin dashboards—delivered with 100% source code ownership."
        metaItems={[
          { label: 'ENGAGEMENTS', value: '3 Focused Scopes' },
          { label: 'DELIVERY', value: '1–5 Weeks' },
          { label: 'OWNERSHIP', value: '100% Git & Domain' },
        ]}
        actions={
          <>
            <PageLink to="/contact" onNavigate={onNavigate} className="hero-primary-cta">
              Start your project brief <ArrowUpRight size={15} />
            </PageLink>
            <PageLink to="/process" onNavigate={onNavigate} className="contact-secondary-btn">
              See 4-phase process <ArrowUpRight size={14} />
            </PageLink>
          </>
        }
        onNavigate={onNavigate}
      />

      <ServicesSection
        packages={packages}
        onSelectPackage={(pkg) => onSelectPackage(pkg)}
        onNavigate={onNavigate}
        immediate
      />

      <section className="comparison-section">
        <div className="comparison-inner">
          <div className="eyebrow">
            <span>COMPARISON</span> / SIDE-BY-SIDE SCOPE
          </div>
          <h2 className="comparison-heading">
            Compare packages <em>at a glance.</em>
          </h2>
          <div className="comparison-table-wrap">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>CAPABILITY</th>
                  <th>Business Website</th>
                  <th>E-Commerce Storefront</th>
                  <th>Admin &amp; Full-Stack App</th>
                </tr>
              </thead>
              <tbody>
                {PACKAGE_COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <th scope="row">{row.feature}</th>
                    <td>{row.business}</td>
                    <td className="comparison-featured-col">{row.ecommerce}</td>
                    <td>{row.fullstack}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <SubPageCtaBanner
        onNavigate={onNavigate}
        title="Not sure which scope fits"
        accent="your goals?"
        body="Tell us what your business needs to launch and we will recommend the cleanest architecture and timeline."
      />
    </>
  );
}

export function ApproachPage({ onNavigate }) {
  const pillars = [
    {
      num: '01',
      title: 'Conversion-first UI & Accessibility',
      body: 'Clean visual hierarchy, mobile responsiveness, keyboard navigation, and fast interactive transitions without layout shift or visual clutter.',
    },
    {
      num: '02',
      title: 'Practical Operations & Admin Systems',
      body: 'Every serious business website benefits from an intuitive internal inbox, order queue, or catalogue CMS rather than scattered spreadsheets.',
    },
    {
      num: '03',
      title: 'Technical SEO & Search Console Readiness',
      body: 'Pre-rendered semantic HTML, self-referencing canonicals, XML sitemaps, structured JSON-LD schema, and Core Web Vitals optimization built in from day one.',
    },
    {
      num: '04',
      title: 'Clean Handoff & Zero Lock-In',
      body: 'Maintainable React, TypeScript, and Node.js repositories documented clearly so your internal team can extend or host anywhere.',
    },
  ];

  return (
    <>
      <SubPageHero
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Capabilities' },
        ]}
        eyebrowNum="03"
        eyebrowLabel="CAPABILITIES & APPROACH"
        title="Not just a website."
        accent="A better way to run it."
        lead="Great digital products combine refined visual craft on the customer side with reliable APIs, databases, and admin tooling behind the scenes."
        metaItems={[
          { label: 'FOCUS', value: 'Customer UX + Operations' },
          { label: 'PERFORMANCE', value: 'Core Web Vitals First' },
          { label: 'OWNERSHIP', value: 'Full Repository Handoff' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="manifesto">
        <div className="manifesto-inner">
          <div className="capability-grid">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title}>
                  <div className="capability-icon">
                    <Icon />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              );
            })}
          </div>

          <div className="standards-grid">
            {pillars.map((pillar) => (
              <div className="standard-card" key={pillar.num}>
                <span className="standard-num">{pillar.num}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </div>
            ))}
          </div>

          <div className="tech-line">
            <span>TOOLKIT</span>
            <div>
              REACT <i>✳</i> NEXT.JS <i>✳</i> NODE.JS <i>✳</i> EXPRESS <i>✳</i>{' '}
              MONGODB <i>✳</i> POSTGRESQL <i>✳</i> TAILWIND CSS <i>✳</i> REST APIS
            </div>
          </div>
        </div>
      </section>

      <SubPageCtaBanner
        onNavigate={onNavigate}
        title="See this engineering approach"
        accent="in action."
        body="Explore our live production demos or inspect the full technology stack behind every build."
        primaryLabel="Start a project"
      />
    </>
  );
}

export function TechPage({ onNavigate }) {
  const rationale = [
    {
      layer: 'FRONTEND',
      choice: 'React 18, Next.js, TypeScript & Vite',
      why: 'Component modularity, predictable state, fast bundle splitting, and pre-rendered SEO output for Google Search Console.',
    },
    {
      layer: 'BACKEND',
      choice: 'Node.js, Express.js & REST / JWT Auth',
      why: 'Unified JavaScript/TypeScript execution across stack, clean middleware validation, rate limiting, and HttpOnly cookie sessions.',
    },
    {
      layer: 'DATABASES',
      choice: 'MongoDB, PostgreSQL, SQLite & Redis',
      why: 'Right-sized persistence—relational integrity with PostgreSQL/Prisma, flexible catalogues with MongoDB, and fast caching with Redis.',
    },
    {
      layer: 'CLOUD & SEO',
      choice: 'Vercel, Docker, CI/CD & Technical SEO',
      why: 'Edge CDN caching, automated SSL, clean URL rewrites, XML sitemaps, and zero-downtime production rollouts.',
    },
  ];

  return (
    <>
      <SubPageHero
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Tech Stack' },
        ]}
        eyebrowNum="04"
        eyebrowLabel="TECH STACK & ARCHITECTURE"
        title="Modern tools."
        accent="Production scale."
        lead="Every framework and database is selected for speed, type safety, search engine indexability, and long-term maintainability."
        metaItems={[
          { label: 'FRONTEND', value: 'React / Next.js / TypeScript' },
          { label: 'BACKEND', value: 'Node.js / Express / REST' },
          { label: 'DATA & CLOUD', value: 'MongoDB / PostgreSQL / Vercel' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="tech-section">
        <div className="tech-categories-grid">
          {TECH_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <div key={cat.title} className="tech-cat-card">
                <div className="tech-cat-top">
                  <span className="tech-cat-icon">
                    <Icon size={20} />
                  </span>
                  <span className="tech-cat-badge">{cat.badge}</span>
                </div>
                <h3>{cat.title}</h3>
                <p>{cat.body}</p>
                <div className="tech-tags">
                  {cat.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="tech-metrics-bar">
          <div className="metric-item">
            <strong>&lt; 1.0s</strong>
            <span>Average Page Load</span>
          </div>
          <div className="metric-sep" />
          <div className="metric-item">
            <strong>
              <AnimatedCounter to={99.9} decimals={1} suffix="%" />
            </strong>
            <span>Uptime Architecture</span>
          </div>
          <div className="metric-sep" />
          <div className="metric-item">
            <strong>
              <AnimatedCounter to={100} suffix="%" />
            </strong>
            <span>Mobile Responsive</span>
          </div>
          <div className="metric-sep" />
          <div className="metric-item">
            <strong>A+</strong>
            <span>Security &amp; Code Quality</span>
          </div>
        </div>

        <div className="rationale-grid">
          {rationale.map((item) => (
            <div className="rationale-card" key={item.layer}>
              <small>{item.layer}</small>
              <h3>{item.choice}</h3>
              <p>{item.why}</p>
            </div>
          ))}
        </div>
      </section>

      <SubPageCtaBanner
        onNavigate={onNavigate}
        title="Ready to build on a"
        accent="proven stack?"
        body="Review our 4-phase delivery process or send your requirements to get started."
      />
    </>
  );
}

export function ProcessPage({ onNavigate }) {
  const launchChecklist = [
    'Pre-rendered static HTML with unique title, description & self-canonical per page',
    'Dynamic XML Sitemap (/sitemap.xml) & Robots directives (/robots.txt)',
    'Protected /admin routes isolated with noindex, nofollow & JWT authentication',
    'Structured JSON-LD schema (WebSite, Service, FAQPage, BreadcrumbList)',
    'Lighthouse & Core Web Vitals verification across desktop and mobile viewports',
    'Clean Git repository, environment template & custom domain DNS launch',
  ];

  return (
    <>
      <SubPageHero
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Development Process' },
        ]}
        eyebrowNum="05"
        eyebrowLabel="4-PHASE ENGINEERING WORKFLOW"
        title="From architecture"
        accent="to production."
        lead="A structured, milestone-driven development lifecycle that keeps scope predictable, shares live staging previews early, and launches with technical SEO ready."
        metaItems={[
          { label: 'PHASES', value: '04 Clear Milestones' },
          { label: 'PREVIEWS', value: 'Live Staging Links' },
          { label: 'LAUNCH', value: 'SEO & Core Web Vitals Checked' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="process-section">
        <div className="process-grid">
          {PROCESS_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="process-card">
                <div className="process-num">{step.num}</div>
                <div className="process-icon">
                  <Icon size={18} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <ul className="process-list">
                  {step.items.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={12} /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="launch-checklist-card">
          <div className="eyebrow">
            <span>LAUNCH STANDARD</span> / INCLUDED WITH EVERY PRODUCTION DEPLOY
          </div>
          <h2>
            Production &amp; Google Search Console <em>readiness checklist.</em>
          </h2>
          <ul className="launch-checklist-grid">
            {launchChecklist.map((item) => (
              <li key={item}>
                <ShieldCheck size={15} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SubPageCtaBanner
        onNavigate={onNavigate}
        title="Kick off Phase 01"
        accent="this week."
        body="Share your goals in our short project brief form and get a structured milestone plan."
      />
    </>
  );
}

export function FaqPage({ portfolioData, onNavigate }) {
  const baseFaqs = portfolioData.faqs?.length ? portfolioData.faqs : EXTENDED_FAQ_ITEMS;
  const mergedFaqs = useMemo(() => {
    const seen = new Set(baseFaqs.map((f) => f.question));
    const extras = EXTENDED_FAQ_ITEMS.filter((f) => !seen.has(f.question));
    return [...baseFaqs, ...extras];
  }, [baseFaqs]);

  return (
    <>
      <SubPageHero
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'FAQ' },
        ]}
        eyebrowNum="06"
        eyebrowLabel="FREQUENTLY ASKED QUESTIONS"
        title="Clear answers."
        accent="Zero guesswork."
        lead="Everything founders and businesses ask about delivery timelines, full source code ownership, admin dashboards, security, and technical SEO indexing."
        actions={
          <>
            <PageLink to="/contact" onNavigate={onNavigate} className="hero-primary-cta">
              Ask a specific question <ArrowUpRight size={15} />
            </PageLink>
            <PageLink to="/services" onNavigate={onNavigate} className="contact-secondary-btn">
              Compare packages <ArrowUpRight size={14} />
            </PageLink>
          </>
        }
        onNavigate={onNavigate}
      />

      <FaqSection
        faqs={mergedFaqs}
        onStartProject={() => onNavigate('/contact')}
        onNavigate={onNavigate}
        defaultOpenAll
        immediate
      />
    </>
  );
}

export function ContactPage({
  portfolioData,
  selectedScope,
  onSubmitted,
  onOpenAdmin,
  onNavigate,
}) {
  const ownerEmail = portfolioData.site?.ownerEmail || OWNER_EMAIL;
  const briefChecklist = [
    'Your business or brand overview and target customers',
    'Website type (Business site, E-commerce storefront, or Custom admin app)',
    'Key workflows needed (bookings, catalogue filters, payments, admin CRM)',
    'Target launch window and any reference sites you admire',
  ];

  return (
    <>
      <SubPageHero
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Contact' },
        ]}
        eyebrowNum="07"
        eyebrowLabel="CONTACT & PROJECT BRIEF"
        title="Let's make"
        accent="something useful."
        lead="Have a business website idea, need an e-commerce storefront, or want a custom full-stack admin dashboard? Share your requirements below or email directly."
        metaItems={[
          { label: 'DIRECT EMAIL', value: ownerEmail },
          { label: 'LOCATION', value: portfolioData.site?.location || 'Ahmedabad, India · Worldwide' },
          { label: 'AVAILABILITY', value: portfolioData.site?.availability || 'Open to selected projects' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="contact-section subpage-contact-section">
        <div className="contact-inner">
          <div className="contact-brief-guide">
            <div className="eyebrow">
              <span>BRIEF GUIDE</span> / WHAT TO INCLUDE
            </div>
            <h2>
              Fast scope alignment <em>in one message.</em>
            </h2>
            <p>
              Sharing a few specifics helps us respond with an accurate timeline,
              recommended tech stack, and milestone breakdown.
            </p>
            <ul className="package-list">
              {briefChecklist.map((point) => (
                <li key={point}>
                  <CheckCircle2 size={14} /> <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="contact-side">
            <div className="contact-card">
              <span className="contact-card-icon">
                <Mail />
              </span>
              <small>EMAIL</small>
              <a href={`mailto:${ownerEmail}`}>
                {ownerEmail} <ArrowUpRight size={14} />
              </a>
              <a
                href={buildMailtoHref({
                  to: ownerEmail,
                  subject: "Let's build something",
                })}
                className="send-email-btn"
              >
                <Mail size={12} /> Send me email <ArrowUpRight size={12} />
              </a>
              <div className="contact-divider" />
              <small>DOMAIN</small>
              <a href={portfolioData.site?.url || SITE_URL} rel="noreferrer">
                <Globe size={13} /> {portfolioData.site?.domain || SITE_DOMAIN} <ArrowUpRight size={13} />
              </a>
              <div className="contact-divider" />
              <small>BASED IN</small>
              <b>{portfolioData.site?.location || 'Ahmedabad, India · Working worldwide'}</b>
              <div className="contact-divider" />
              <small>PROJECT AVAILABILITY</small>
              <b>
                <i className="green-dot" /> {portfolioData.site?.availability || 'Open to selected projects'}
              </b>
            </div>
          </div>
        </div>

        <ContactForm
          selectedScope={selectedScope}
          projectTypes={portfolioData.projectTypes || PROJECT_TYPES}
          ownerEmail={ownerEmail}
          onSubmitted={onSubmitted}
          onOpenAdmin={onOpenAdmin}
          immediate
        />
      </section>
    </>
  );
}

export function NotFoundPage({ onNavigate }) {
  return (
    <section className="not-found-section">
      <div className="not-found-card">
        <div className="eyebrow">
          <span>404</span> / PAGE NOT FOUND
        </div>
        <h1>
          This page doesn&apos;t <em>exist.</em>
        </h1>
        <p>
          The URL you requested may have moved or is unavailable. Use the links below
          to explore SHREYCRAFT&apos;s portfolio, services, and contact page.
        </p>
        <div className="not-found-actions">
          <PageLink to="/" onNavigate={onNavigate} className="hero-primary-cta">
            Back to Home <ArrowUpRight size={15} />
          </PageLink>
          <PageLink to="/work" onNavigate={onNavigate} className="contact-secondary-btn">
            Selected Work <ArrowUpRight size={14} />
          </PageLink>
          <PageLink to="/services" onNavigate={onNavigate} className="contact-secondary-btn">
            Services <ArrowUpRight size={14} />
          </PageLink>
          <PageLink to="/contact" onNavigate={onNavigate} className="contact-secondary-btn">
            Contact <ArrowUpRight size={14} />
          </PageLink>
        </div>
      </div>
    </section>
  );
}
