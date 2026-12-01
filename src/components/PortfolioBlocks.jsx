import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  GitBranch,
  Layers3,
  Mail,
  Menu,
  PanelTop,
  Server,
  Terminal,
  Workflow,
  X,
  Zap,
} from 'lucide-react';
import { FAQ_ITEMS, SERVICE_PACKAGES, projects as FALLBACK_PROJECTS } from '../data';
import { BrandWordmark } from '../BrandLogo';
import {
  DIRECTORY_PAGES,
  NAV_PAGES,
  getProjectRoutePath,
  normalizePathname,
} from '../seo';
import {
  OWNER_EMAIL,
  PROJECT_TYPES,
  buildInquiryEmailHref,
  createInquiry,
} from '../contactStore';
import {
  AnimatedCounter,
  EASE_OUT,
  Reveal,
  SectionHeading,
  VIEWPORT,
  isSsrOrStaticRender,
} from './MotionPrimitives';

export const CAPABILITIES = [
  {
    icon: Layers3,
    title: 'Brand-led websites',
    body: 'Distinctive, responsive interfaces that communicate value and turn visitors into enquiries.',
  },
  {
    icon: Workflow,
    title: 'Business workflows',
    body: 'Practical flows for catalogues, bookings, enquiries, orders and customer operations.',
  },
  {
    icon: PanelTop,
    title: 'Admin dashboards',
    body: 'Useful control panels for managing products, customers, orders, content and business data.',
  },
  {
    icon: Code2,
    title: 'Full-stack development',
    body: 'Modern frontend and backend foundations built to be maintainable and ready to grow.',
  },
];

export const TECH_CATEGORIES = [
  {
    icon: Cpu,
    badge: 'CLIENT & UI',
    title: 'Frontend Engineering',
    body: 'Building reactive, accessible, high-performance interfaces with component architecture and fluid animations.',
    tags: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Vite'],
  },
  {
    icon: Server,
    badge: 'SERVER & APIS',
    title: 'Backend Architecture',
    body: 'Developing robust RESTful APIs, microservices, auth flows, and middleware built for stability under load.',
    tags: ['Node.js', 'Express.js', 'REST APIs', 'JWT & Auth', 'WebSockets', 'Microservices'],
  },
  {
    icon: Database,
    badge: 'DATA LAYER',
    title: 'Databases & Storage',
    body: 'Designing structured schemas, relational integrity, document stores, and lightning-fast memory caching.',
    tags: ['MongoDB', 'PostgreSQL', 'Redis', 'Prisma ORM', 'Mongoose', 'Cloud Storage'],
  },
  {
    icon: GitBranch,
    badge: 'DEVOPS & TOOLS',
    title: 'DevOps & Deployment',
    body: 'Automating build pipelines, zero-downtime rollouts, containerization, and monitoring in the cloud.',
    tags: ['Docker', 'Vercel', 'Git & GitHub', 'CI / CD', 'AWS / S3', 'Postman'],
  },
];

export const PROCESS_STEPS = [
  {
    num: '01',
    icon: Terminal,
    title: 'Discovery & System Design',
    body: 'Clarifying business goals, defining data models, mapping user flows, and establishing technical requirements before writing code.',
    items: ['Scope & schema definition', 'API endpoint contracts', 'Tech stack selection'],
  },
  {
    num: '02',
    icon: Layers3,
    title: 'Frontend Engineering',
    body: 'Developing modular components, responsive layouts, and interactive animations tailored for delightful user experiences.',
    items: ['Pixel-perfect UI implementation', 'Mobile & tablet responsiveness', 'Micro-interactions & animations'],
  },
  {
    num: '03',
    icon: Server,
    title: 'Backend & Data Logic',
    body: 'Building secure APIs, connecting databases, implementing role-based authentication, and testing business logic thoroughly.',
    items: ['REST / GraphQL API endpoints', 'Secure Auth & JWT sessions', 'Admin dashboards & CRUD'],
  },
  {
    num: '04',
    icon: Zap,
    title: 'Testing & Cloud Deployment',
    body: 'Conducting performance audits, cross-browser testing, SEO optimization, and deploying live with CI/CD automation.',
    items: ['Lighthouse & Core Web Vitals', 'CI/CD & production deployment', 'Post-launch monitoring & support'],
  },
];

export function isModifiedNavEvent(e) {
  return Boolean(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);
}

export function getProjectCode(project, index = 0) {
  if (project?.code) return String(project.code).padStart(2, '0');
  const rawId = String(project?.id || '');
  if (rawId && rawId.length <= 3 && /^\d+$/.test(rawId)) {
    return rawId.padStart(2, '0');
  }
  return String(index + 1).padStart(2, '0');
}

export function ProjectVisual({ project, imageParallaxY = 0, index = 0, totalProjects = 4 }) {
  const projectCode = getProjectCode(project, index);
  const totalFormatted = String(Math.max(totalProjects, 1)).padStart(2, '0');
  const staticMode = isSsrOrStaticRender();
  const BrowserTag = staticMode ? 'div' : motion.div;
  const ParallaxTag = staticMode ? 'div' : motion.div;

  return (
    <div className={`project-visual ${project.visual || project.color || 'cafe'}`}>
      <BrowserTag
        className="visual-browser"
        {...(staticMode
          ? {}
          : {
              initial: { opacity: 0, y: 20, scale: 0.97 },
              whileInView: { opacity: 1, y: 0, scale: 1 },
              viewport: VIEWPORT,
              transition: { duration: 0.72, ease: EASE_OUT },
            })}
      >
        <div className="browser-top">
          <span />
          <span />
          <span />
          <small>{project.name.toLowerCase().replaceAll(' ', '')}.com</small>
          <i>↗</i>
        </div>
        {project.image ? (
          <div className="browser-screen">
            <ParallaxTag
              className="browser-img-parallax"
              style={staticMode ? undefined : { y: imageParallaxY, scale: 1.07 }}
            >
              <img
                src={project.image}
                alt={`${project.name} — ${project.type} preview`}
                className="browser-img"
                loading="lazy"
                width="1200"
                height="750"
              />
            </ParallaxTag>
            <div className="browser-overlay">
              <span className="browser-tag">{project.type}</span>
              <b className="browser-heading">{project.name}</b>
            </div>
          </div>
        ) : project.visual === 'cafe' ? (
          <div className="mock-cafe">
            <div className="mock-cafe-text">
              <small>MAISON CAFÉ</small>
              <b>
                Good food,
                <br />
                <i>good mood.</i>
              </b>
              <span>FRESH · LOCAL · MADE WITH LOVE</span>
            </div>
            <div className="coffee-cup">☕</div>
            <div className="plate">◉</div>
          </div>
        ) : project.visual === 'academy' ? (
          <div className="mock-academy">
            <div className="academy-nav">
              BRIGHTPATH <span>LEARN · GROW · ACHIEVE</span>
            </div>
            <div className="academy-content">
              <small>YOUR FUTURE STARTS HERE</small>
              <b>
                Make your
                <br />
                <i>next move.</i>
              </b>
              <div className="academy-cards">
                <span>
                  01
                  <br />
                  LEARN
                </span>
                <span>
                  02
                  <br />
                  PRACTICE
                </span>
                <span>
                  03
                  <br />
                  ACHIEVE
                </span>
              </div>
            </div>
          </div>
        ) : project.visual === 'fashion' ? (
          <div className="mock-fashion">
            <div className="fashion-head">
              ATELIER NOVA <span>COLLECTION 01 — 26</span>
            </div>
            <div className="fashion-figure">
              <div className="figure-head" />
              <div className="figure-body" />
              <div className="figure-coat" />
            </div>
            <div className="fashion-caption">
              <b>
                NEW SEASON,
                <br />
                <i>NEW PERSPECTIVE.</i>
              </b>
              <span>DISCOVER THE COLLECTION ↗</span>
            </div>
          </div>
        ) : (
          <div className="mock-supply">
            <div className="supply-head">
              NORTHSTAR <span>SUPPLY CO.</span>
            </div>
            <div className="supply-copy">
              <small>WHOLESALE, WITHOUT THE COMPLEXITY</small>
              <b>
                Good business
                <br />
                starts with <i>reliable supply.</i>
              </b>
              <span>PRODUCTS · PROCUREMENT · DISTRIBUTION</span>
            </div>
            <div className="supply-boxes">
              <i />
              <i />
              <i />
            </div>
          </div>
        )}
      </BrowserTag>
      <div className="visual-label">
        <span>LIVE PROJECT PREVIEW</span>
        <span>
          {projectCode} / {totalFormatted}
        </span>
      </div>
    </div>
  );
}

export function ProjectCard({
  project,
  index,
  totalProjects,
  onBuildSimilar,
  onNavigate,
  immediate = false,
}) {
  const cardRef = useRef(null);
  const staticMode = immediate || isSsrOrStaticRender();
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);
  const projectCode = getProjectCode(project, index);
  const adminHref = project.adminUrl || project.admin || '';
  const caseStudyPath = getProjectRoutePath(project);
  const features = Array.isArray(project.features) ? project.features : [];
  const stack = Array.isArray(project.stack) ? project.stack : [];
  const CardTag = staticMode ? 'article' : motion.article;

  const handleCaseStudyClick = (e) => {
    if (!onNavigate || isModifiedNavEvent(e)) return;
    e.preventDefault();
    onNavigate(caseStudyPath);
  };

  return (
    <CardTag
      ref={cardRef}
      className={`project-card ${project.color || 'cafe'}`}
      {...(staticMode
        ? {}
        : {
            initial: { opacity: 0, y: 44, scale: 0.985 },
            whileInView: { opacity: 1, y: 0, scale: 1 },
            viewport: VIEWPORT,
            transition: { duration: 0.75, delay: (index % 2) * 0.11, ease: EASE_OUT },
          })}
    >
      <div className="project-topline">
        <span>
          {projectCode} — {project.type}
        </span>
        <span className="project-live">
          <i /> LIVE DEMO
        </span>
      </div>
      <a
        href={caseStudyPath}
        onClick={handleCaseStudyClick}
        className="project-visual-link"
        aria-label={`Read ${project.name} case study`}
      >
        <ProjectVisual
          project={project}
          imageParallaxY={imageParallaxY}
          index={index}
          totalProjects={totalProjects}
        />
      </a>
      <div className="project-content">
        <div className="project-title-row">
          <h3>
            <a href={caseStudyPath} onClick={handleCaseStudyClick}>
              {project.name}
            </a>
          </h3>
          <a
            className="round-link"
            href={project.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open live website for ${project.name}`}
          >
            <ArrowUpRight />
          </a>
        </div>
        <p className="project-tagline">{project.tagline}</p>
        <p className="project-description">{project.description}</p>
        <div className="feature-list">
          {features.map((f) => (
            <span key={f}>
              <i /> {f}
            </span>
          ))}
        </div>
        <div className="project-stack">
          {stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        <div className="project-actions">
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="main-project-link"
          >
            View live website <ExternalLink size={15} />
          </a>
          <div className="project-actions-right">
            <a
              href={caseStudyPath}
              onClick={handleCaseStudyClick}
              className="case-study-link"
            >
              <BookOpen size={14} /> Case study <ArrowUpRight size={13} />
            </a>
            {adminHref && (
              <a
                href={adminHref}
                target="_blank"
                rel="noreferrer"
                className="admin-project-link"
              >
                <PanelTop size={15} /> Open admin <ArrowUpRight size={14} />
              </a>
            )}
            <button
              type="button"
              className="similar-project-btn"
              onClick={() => onBuildSimilar?.(project)}
            >
              Build similar <ArrowUpRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </CardTag>
  );
}

export function ServicesSection({
  packages = SERVICE_PACKAGES,
  onSelectPackage,
  onNavigate,
  showPageLink = false,
  immediate = false,
}) {
  return (
    <section className="services-section" id="services">
      <div className="section-intro">
        <Reveal y={26} immediate={immediate}>
          <div className="eyebrow">
            <span>05</span> / WAYS TO WORK TOGETHER
          </div>
          <SectionHeading
            lines={[
              'Clear scope.',
              <React.Fragment key="em">
                <em>Built to convert.</em>
              </React.Fragment>,
            ]}
          />
        </Reveal>
        <Reveal delay={0.12} y={26} immediate={immediate}>
          <p>
            Choose an engagement path matched to your launch goal — whether you need a
            fast business website, an e-commerce storefront, or a full-stack admin
            system.
          </p>
          <div className="work-count">
            <AnimatedCounter to={packages.length} padStart={2} />{' '}
            <span>ENGAGEMENT MODELS</span>
          </div>
          {showPageLink && onNavigate && (
            <a
              href="/services"
              className="section-page-link"
              onClick={(e) => {
                if (isModifiedNavEvent(e)) return;
                e.preventDefault();
                onNavigate('/services');
              }}
            >
              Compare full packages &amp; deliverables <ArrowUpRight size={14} />
            </a>
          )}
        </Reveal>
      </div>

      <div className="packages-grid">
        {packages.map((pkg, i) => (
          <Reveal
            key={pkg.num}
            delay={i * 0.08}
            y={34}
            scale={0.985}
            immediate={immediate}
            className={pkg.featured ? 'package-card package-card-featured' : 'package-card'}
            whileHover={{ y: -4, transition: { duration: 0.22, ease: EASE_OUT } }}
          >
            <div className="package-top">
              <span className="package-num">{pkg.num}</span>
              <span
                className={
                  pkg.featured ? 'package-badge package-badge-featured' : 'package-badge'
                }
              >
                {pkg.badge}
              </span>
            </div>
            <h3>{pkg.title}</h3>
            <p className="package-fit">{pkg.fit}</p>
            <p className="package-desc">{pkg.description}</p>

            <ul className="package-list">
              {pkg.deliverables.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={13} /> <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="package-stack">
              {pkg.stack.map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
            </div>

            <button
              type="button"
              className={pkg.featured ? 'package-cta package-cta-featured' : 'package-cta'}
              onClick={() => onSelectPackage(pkg)}
            >
              {pkg.cta} <ArrowUpRight size={15} />
            </button>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.14} y={24} immediate={immediate} className="packages-assurance">
        <span>
          <i className="green-dot" /> Direct founder communication
        </span>
        <span>
          <i className="green-dot" /> 100% source code &amp; domain ownership
        </span>
        <span>
          <i className="green-dot" /> Technical SEO &amp; Core Web Vitals included
        </span>
        <span>
          <i className="green-dot" /> Ahmedabad, India · Serving worldwide
        </span>
      </Reveal>
    </section>
  );
}

export function FaqSection({
  faqs = FAQ_ITEMS,
  onStartProject,
  onNavigate,
  showPageLink = false,
  defaultOpenAll = false,
  immediate = false,
}) {
  const [openMap, setOpenMap] = useState(() => {
    if (defaultOpenAll) {
      return Object.fromEntries(faqs.map((_, idx) => [idx, true]));
    }
    return { 0: true };
  });

  const toggleIndex = (idx) => {
    setOpenMap((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <section className="faq-section" id="faq">
      <div className="faq-layout">
        <Reveal y={26} immediate={immediate} className="faq-intro">
          <div className="eyebrow">
            <span>06</span> / FREQUENTLY ASKED QUESTIONS
          </div>
          <SectionHeading
            lines={[
              'Clear answers.',
              <React.Fragment key="em">
                <em>Zero guesswork.</em>
              </React.Fragment>,
            ]}
          />
          <p className="faq-lead">
            Everything clients typically ask about delivery timelines, tech stack
            choices, admin dashboards, and launching on your custom domain.
          </p>
          <div className="faq-actions-stack">
            <button
              type="button"
              className="faq-cta-btn"
              onClick={onStartProject}
            >
              Have another question? Send a brief <ArrowUpRight size={14} />
            </button>
            {showPageLink && onNavigate && (
              <a
                href="/faq"
                className="section-page-link"
                onClick={(e) => {
                  if (isModifiedNavEvent(e)) return;
                  e.preventDefault();
                  onNavigate('/faq');
                }}
              >
                Open full FAQ knowledge base <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        </Reveal>

        <div className="faq-list">
          {faqs.map((item, idx) => {
            const isOpen = defaultOpenAll ? openMap[idx] !== false : Boolean(openMap[idx]);
            const panelId = `faq-panel-${idx}`;
            const triggerId = `faq-trigger-${idx}`;
            return (
              <Reveal key={item.question} delay={idx * 0.05} y={20} immediate={immediate}>
                <div className={isOpen ? 'faq-item faq-item-open' : 'faq-item'}>
                  <button
                    id={triggerId}
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleIndex(idx)}
                  >
                    <span className="faq-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="faq-q">{item.question}</span>
                    <ChevronDown
                      size={16}
                      className={isOpen ? 'faq-chevron faq-chevron-open' : 'faq-chevron'}
                    />
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={isOpen ? 'faq-panel faq-panel-open' : 'faq-panel faq-panel-closed'}
                    hidden={!isOpen}
                  >
                    <p>{item.answer}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ContactForm({
  selectedScope,
  projectTypes = PROJECT_TYPES,
  ownerEmail = OWNER_EMAIL,
  onSubmitted,
  onOpenAdmin,
  immediate = false,
}) {
  const availableTypes = projectTypes.length ? projectTypes : PROJECT_TYPES;
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    projectType: availableTypes[0],
    message: '',
    _gotcha: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (!selectedScope?.projectType) return;
    setSubmitted(null);
    setForm((prev) => ({
      ...prev,
      projectType: availableTypes.includes(selectedScope.projectType)
        ? selectedScope.projectType
        : prev.projectType,
    }));
    const timer = window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [selectedScope, availableTypes]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!form.message.trim()) {
      setError('Please enter a few details about your project.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const saved = await createInquiry({
        ...form,
        source: 'portfolio-contact-form',
      });
      setSubmitted(saved);
      setForm({
        name: '',
        email: '',
        phone: '',
        projectType: availableTypes[0],
        message: '',
        _gotcha: '',
      });
      onSubmitted?.(saved);
    } catch (err) {
      setError(err.message || 'Could not submit inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const draftEmailHref = buildInquiryEmailHref(submitted || form);

  return (
    <Reveal
      delay={0.1}
      y={32}
      immediate={immediate}
      className="contact-form-wrap"
      id="contact-form"
    >
      <div className="contact-form-card">
        <div className="contact-form-head">
          <div>
            <div className="eyebrow">
              <span>08</span> / SUBMIT YOUR DETAILS
            </div>
            <h3>
              Send a <em>project brief.</em>
            </h3>
            {selectedScope?.label && (
              <div className="contact-scope-pill">
                <i className="green-dot" /> Selected scope: {selectedScope.label}
              </div>
            )}
          </div>
          <p className="contact-form-sub">
            Share your contact details and project goals below. Submissions are
            saved directly for review and ready to email to {ownerEmail}.
          </p>
        </div>

        {submitted ? (
          <div className="contact-form-success" role="status">
            <div className="contact-success-head">
              <CheckCircle2 size={20} />
              <span>Thank you, {submitted.name} — your details were submitted.</span>
            </div>
            <p>
              Your inquiry ({submitted.projectType}) has been saved to the admin
              panel. You can also send these exact details to {ownerEmail} in
              your email app below.
            </p>
            <div className="contact-success-actions">
              <a href={draftEmailHref} className="contact-submit-btn">
                <Mail size={14} /> Send email to {ownerEmail}{' '}
                <ArrowUpRight size={14} />
              </a>
              <button
                type="button"
                className="contact-reset-btn"
                onClick={() => setSubmitted(null)}
              >
                Submit another detail
              </button>
              <button
                type="button"
                className="contact-reset-btn"
                onClick={onOpenAdmin}
              >
                View in Admin Panel
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <input
              type="text"
              name="_gotcha"
              value={form._gotcha}
              onChange={handleChange('_gotcha')}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="contact-honeypot"
            />
            <div className="contact-form-grid">
              <div className="contact-field">
                <label htmlFor="contact-name">YOUR NAME *</label>
                <input
                  ref={nameInputRef}
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange('name')}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">YOUR EMAIL *</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="you@example.com"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-phone">PHONE / COMPANY</label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="text"
                  value={form.phone}
                  onChange={handleChange('phone')}
                  placeholder="+91 ... or business name"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-type">PROJECT TYPE</label>
                <select
                  id="contact-type"
                  name="projectType"
                  value={form.projectType}
                  onChange={handleChange('projectType')}
                >
                  {availableTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="contact-field contact-field-full">
                <label htmlFor="contact-message">PROJECT DETAILS *</label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={4}
                  value={form.message}
                  onChange={handleChange('message')}
                  placeholder="Tell me about your website idea, timeline, or admin dashboard requirements..."
                />
              </div>
            </div>

            {error && (
              <div className="contact-form-error" role="alert">
                {error}
              </div>
            )}

            <div className="contact-form-foot">
              <span className="contact-form-note">
                <i className="green-dot" /> Direct inbox: {ownerEmail}
              </span>
              <div className="contact-form-actions">
                <a href={draftEmailHref} className="contact-secondary-btn">
                  <Mail size={14} /> Send me email <ArrowUpRight size={14} />
                </a>
                <button
                  type="submit"
                  className="contact-submit-btn"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : 'Submit details'} <ArrowUpRight size={15} />
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </Reveal>
  );
}

export function SiteHeader({
  currentPath = '/',
  activeSection = '',
  menu = false,
  setMenu,
  onNavigate,
  onStartProject,
  skipInitial = false,
  heroReady = true,
}) {
  const normalizedPath = normalizePathname(currentPath);
  const staticMode = skipInitial || isSsrOrStaticRender();
  const HeaderTag = staticMode ? 'header' : motion.header;

  const handleLinkClick = (path) => (e) => {
    if (isModifiedNavEvent(e)) return;
    e.preventDefault();
    setMenu?.(false);
    onNavigate(path);
  };

  const isNavItemActive = (path) => {
    if (normalizedPath === '/') {
      const sectionSlug = path.slice(1);
      return activeSection === sectionSlug;
    }
    if (path === '/work') {
      return normalizedPath === '/work' || normalizedPath.startsWith('/work/');
    }
    return normalizedPath === path;
  };

  return (
    <HeaderTag
      className="header"
      {...(staticMode
        ? {}
        : {
            initial: { opacity: 0, y: -16 },
            animate: heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 },
            transition: { duration: 0.72, delay: 0.04, ease: EASE_OUT },
          })}
    >
      <BrandWordmark href="/" onClick={handleLinkClick('/')} />
      <nav className={menu ? 'nav nav-open' : 'nav'} aria-label="Primary">
        {NAV_PAGES.map(({ path, label }) => (
          <a
            key={path}
            className={isNavItemActive(path) ? 'nav-active' : ''}
            href={path}
            aria-current={normalizedPath === path ? 'page' : undefined}
            onClick={handleLinkClick(path)}
          >
            {label}
          </a>
        ))}
      </nav>
      <a
        href="/contact"
        className="header-cta"
        onClick={(e) => {
          if (isModifiedNavEvent(e)) return;
          e.preventDefault();
          setMenu?.(false);
          if (onStartProject && normalizedPath === '/') {
            onStartProject();
          } else {
            onNavigate('/contact');
          }
        }}
      >
        Start a project <ArrowUpRight size={15} />
      </a>
      <button
        type="button"
        className="menu-toggle"
        onClick={() => setMenu?.(!menu)}
        aria-label={menu ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menu}
      >
        {menu ? <X /> : <Menu />}
      </button>
    </HeaderTag>
  );
}

export function SiteFooter({
  projects = FALLBACK_PROJECTS,
  newInquiryCount = 0,
  onNavigate,
  onOpenAdmin,
  onBackTop,
}) {
  const safeProjects = Array.isArray(projects) && projects.length ? projects : FALLBACK_PROJECTS;
  const staticMode = isSsrOrStaticRender();
  const FooterTag = staticMode ? 'footer' : motion.footer;

  const handleNavClick = (path) => (e) => {
    if (isModifiedNavEvent(e)) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <FooterTag
      className="footer"
      {...(staticMode
        ? {}
        : {
            initial: { opacity: 0, y: 18 },
            whileInView: { opacity: 1, y: 0 },
            viewport: VIEWPORT,
            transition: { duration: 0.62, ease: EASE_OUT },
          })}
    >
      <div className="footer-top">
        <BrandWordmark href="/" onClick={handleNavClick('/')} />
        <span>DESIGNED &amp; BUILT WITH INTENTION.</span>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onBackTop?.();
          }}
        >
          BACK TO TOP ↑
        </a>
      </div>

      <div className="footer-directory" aria-label="Site directory">
        <div className="footer-dir-group">
          <small>PAGES</small>
          <div className="footer-dir-links">
            {DIRECTORY_PAGES.map((item) => (
              <a key={item.path} href={item.path} onClick={handleNavClick(item.path)}>
                {item.label}
              </a>
            ))}
          </div>
        </div>
        <div className="footer-dir-group">
          <small>CASE STUDIES</small>
          <div className="footer-dir-links">
            {safeProjects.map((project) => {
              const pPath = getProjectRoutePath(project);
              return (
                <a key={project.id || pPath} href={pPath} onClick={handleNavClick(pPath)}>
                  {project.name}
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <small className="footer-legal">
        <span>© 2026 SHREYCRAFT. ALL RIGHTS RESERVED.</span>
        <a
          href="/admin"
          rel="nofollow"
          className="footer-admin-link"
          onClick={(e) => {
            if (isModifiedNavEvent(e)) return;
            e.preventDefault();
            onOpenAdmin();
          }}
        >
          <PanelTop size={12} /> ADMIN PANEL
          {newInquiryCount > 0 && (
            <span className="footer-admin-count">{newInquiryCount}</span>
          )}
        </a>
      </small>
    </FooterTag>
  );
}
