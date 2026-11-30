import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  animate,
  cancelFrame,
  frame,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import {
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  GitBranch,
  Globe,
  Layers3,
  Mail,
  Menu,
  MoveUpRight,
  PanelTop,
  Server,
  Terminal,
  Workflow,
  X,
  Zap,
} from 'lucide-react';
import { FAQ_ITEMS, SERVICE_PACKAGES, projects as FALLBACK_PROJECTS } from './data';
import AdminPanel from './AdminPanel';
import { BrandMark, BrandWordmark } from './BrandLogo';
import { SITE_DOMAIN, SITE_URL, applyRouteSeo, getInitialSectionTarget } from './seo';
import {
  OWNER_EMAIL,
  PROJECT_TYPES,
  buildInquiryEmailHref,
  buildMailtoHref,
  createInquiry,
  fetchAdminSession,
  fetchInquiries,
  fetchPortfolioData,
  subscribePortalEvents,
} from './contactStore';

const EASE_OUT = [0.22, 1, 0.36, 1];
const EASE_CURTAIN = [0.76, 0, 0.24, 1];
const VIEWPORT = { once: true, amount: 0.08 };

function formatCounterValue(value, decimals, padStart, suffix) {
  const formatted = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  const padded = padStart > 0 ? formatted.padStart(padStart, '0') : formatted;
  return `${padded}${suffix}`;
}

function AnimatedCounter({ to, decimals = 0, padStart = 0, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(() =>
    formatCounterValue(shouldReduceMotion ? to : 0, decimals, padStart, suffix)
  );

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(formatCounterValue(to, decimals, padStart, suffix));
      return;
    }
    if (!inView) return;

    const controls = animate(0, to, {
      duration: 1.05,
      ease: EASE_OUT,
      onUpdate: (latest) => {
        setDisplay(formatCounterValue(latest, decimals, padStart, suffix));
      },
      onComplete: () => {
        setDisplay(formatCounterValue(to, decimals, padStart, suffix));
      },
    });

    return () => controls.stop();
  }, [inView, shouldReduceMotion, to, decimals, padStart, suffix]);

  return <span ref={ref}>{display}</span>;
}

function Reveal({
  children,
  delay = 0,
  y = 32,
  scale = 1,
  className = '',
  ...props
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.72, delay, ease: EASE_OUT }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({ lines, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, VIEWPORT);

  return (
    <h2 ref={ref}>
      {lines.map((line, i) => (
        <span className="section-line-mask" key={i}>
          <motion.span
            className="section-line"
            initial={{ y: '108%', opacity: 0 }}
            animate={inView ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
            transition={{ duration: 0.78, delay: delay + i * 0.09, ease: EASE_OUT }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}

function IntroOverlay({ onSkip }) {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const controls = animate(0, 100, {
      duration: 0.85,
      ease: EASE_OUT,
      onUpdate: (latest) => setPercent(Math.round(latest)),
    });
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      controls.stop();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onSkip]);

  return (
    <motion.div
      className="intro-curtain"
      initial={{ y: '0%' }}
      exit={{
        y: '-100%',
        pointerEvents: 'none',
        transition: { duration: 0.68, ease: EASE_CURTAIN },
      }}
      onClick={onSkip}
      role="presentation"
    >
      <motion.div
        className="intro-inner"
        exit={{
          y: -28,
          opacity: 0,
          transition: { duration: 0.35, ease: EASE_OUT },
        }}
      >
        <div className="intro-brand-mask">
          <motion.div
            className="intro-brand"
            initial={{ y: '115%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.58, ease: EASE_OUT }}
          >
            <motion.span
              className="intro-mark"
              initial={{ scale: 0.7, rotate: -18 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            >
              <BrandMark size={38} />
            </motion.span>
            <span className="intro-name">
              SHREYCRAFT<span className="wordmark-dot">.</span>
            </span>
          </motion.div>
        </div>

        <motion.div
          className="intro-meta"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14, ease: EASE_OUT }}
        >
          SELECTED WORK · 2026
        </motion.div>

        <div className="intro-track">
          <motion.div
            className="intro-bar"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.85, ease: EASE_OUT }}
          />
        </div>

        <motion.div
          className="intro-count"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.08 }}
        >
          {String(percent).padStart(2, '0')}%
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function getProjectCode(project, index = 0) {
  if (project?.code) return String(project.code).padStart(2, '0');
  const rawId = String(project?.id || '');
  if (rawId && rawId.length <= 3 && /^\d+$/.test(rawId)) {
    return rawId.padStart(2, '0');
  }
  return String(index + 1).padStart(2, '0');
}

function ProjectVisual({ project, imageParallaxY, index = 0, totalProjects = 4 }) {
  const projectCode = getProjectCode(project, index);
  const totalFormatted = String(Math.max(totalProjects, 1)).padStart(2, '0');
  return (
    <div className={`project-visual ${project.visual}`}>
      <motion.div
        className="visual-browser"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.72, ease: EASE_OUT }}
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
            <motion.div
              className="browser-img-parallax"
              style={{ y: imageParallaxY, scale: 1.07 }}
            >
              <img
                src={project.image}
                alt={`${project.name} page preview`}
                className="browser-img"
                loading="lazy"
              />
            </motion.div>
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
      </motion.div>
      <div className="visual-label">
        <span>LIVE PROJECT PREVIEW</span>
        <span>
          {projectCode} / {totalFormatted}
        </span>
      </div>
    </div>
  );
}

function ProjectCard({ project, index, totalProjects, onBuildSimilar }) {
  const cardRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);
  const projectCode = getProjectCode(project, index);
  const adminHref = project.adminUrl || project.admin || '';
  const features = Array.isArray(project.features) ? project.features : [];
  const stack = Array.isArray(project.stack) ? project.stack : [];

  return (
    <motion.div
      ref={cardRef}
      className={`project-card ${project.color || 'cafe'}`}
      initial={{ opacity: 0, y: 44, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.75, delay: (index % 2) * 0.11, ease: EASE_OUT }}
    >
      <div className="project-topline">
        <span>
          {projectCode} — {project.type}
        </span>
        <span className="project-live">
          <i /> LIVE DEMO
        </span>
      </div>
      <ProjectVisual
        project={project}
        imageParallaxY={imageParallaxY}
        index={index}
        totalProjects={totalProjects}
      />
      <div className="project-content">
        <div className="project-title-row">
          <h3>{project.name}</h3>
          <a
            className="round-link"
            href={project.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${project.name}`}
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
    </motion.div>
  );
}

const CAPABILITIES = [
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

const TECH_CATEGORIES = [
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

const PROCESS_STEPS = [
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

const HERO_PARTICLES = [
  { top: '20%', right: '18%', size: 3, duration: 7.5, delay: 0.2, dx: 10, dy: -28 },
  { top: '32%', right: '34%', size: 2, duration: 9.2, delay: 1.1, dx: -12, dy: -34 },
  { top: '46%', right: '11%', size: 3.5, duration: 8.4, delay: 0.6, dx: 8, dy: -24 },
  { top: '58%', right: '27%', size: 2, duration: 10.6, delay: 1.8, dx: -14, dy: -32 },
  { top: '70%', right: '19%', size: 2.5, duration: 7.8, delay: 0.9, dx: 12, dy: -26 },
  { top: '26%', right: '48%', size: 2, duration: 11.4, delay: 2.3, dx: -9, dy: -22 },
  { top: '76%', right: '38%', size: 3, duration: 8.9, delay: 1.4, dx: 11, dy: -30 },
  { top: '38%', right: '6%', size: 2.5, duration: 9.8, delay: 0.4, dx: -8, dy: -28 },
];

function isAdminUrl() {
  if (typeof window === 'undefined') return false;
  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
  return normalizedPath === '/admin' || window.location.hash === '#admin';
}

function shouldSkipIntro(forceSkip = false) {
  if (forceSkip || typeof window === 'undefined') return true;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const deepLinked =
    window.scrollY > 40 ||
    (window.location.hash && window.location.hash !== '#home') ||
    Boolean(getInitialSectionTarget());
  return Boolean(reduced || deepLinked || isAdminUrl());
}

function ServicesSection({ packages = SERVICE_PACKAGES, onSelectPackage }) {
  return (
    <section className="services-section" id="services">
      <div className="section-intro">
        <Reveal y={26}>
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
        <Reveal delay={0.12} y={26}>
          <p>
            Choose an engagement path matched to your launch goal — whether you need a
            fast business website, an e-commerce storefront, or a full-stack admin
            system.
          </p>
          <div className="work-count">
            <AnimatedCounter to={packages.length} padStart={2} />{' '}
            <span>ENGAGEMENT MODELS</span>
          </div>
        </Reveal>
      </div>

      <div className="packages-grid">
        {packages.map((pkg, i) => (
          <Reveal
            key={pkg.num}
            delay={i * 0.08}
            y={34}
            scale={0.985}
            className={pkg.featured ? 'package-card package-card-featured' : 'package-card'}
            whileHover={{ y: -4, transition: { duration: 0.22, ease: EASE_OUT } }}
          >
            <div className="package-top">
              <span className="package-num">{pkg.num}</span>
              <span className={pkg.featured ? 'package-badge package-badge-featured' : 'package-badge'}>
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

      <Reveal delay={0.14} y={24} className="packages-assurance">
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

function FaqSection({ faqs = FAQ_ITEMS, onStartProject }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="faq-section" id="faq">
      <div className="faq-layout">
        <Reveal y={26} className="faq-intro">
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
          <button
            type="button"
            className="faq-cta-btn"
            onClick={onStartProject}
          >
            Have another question? Send a brief <ArrowUpRight size={14} />
          </button>
        </Reveal>

        <div className="faq-list">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const triggerId = `faq-trigger-${idx}`;
            return (
              <Reveal key={item.question} delay={idx * 0.05} y={20}>
                <div className={isOpen ? 'faq-item faq-item-open' : 'faq-item'}>
                  <button
                    id={triggerId}
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  >
                    <span className="faq-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="faq-q">{item.question}</span>
                    <ChevronDown
                      size={16}
                      className={isOpen ? 'faq-chevron faq-chevron-open' : 'faq-chevron'}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        className="faq-panel"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: EASE_OUT }}
                      >
                        <p>{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ContactForm({
  selectedScope,
  projectTypes = PROJECT_TYPES,
  ownerEmail = OWNER_EMAIL,
  onSubmitted,
  onOpenAdmin,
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
    <Reveal delay={0.1} y={32} className="contact-form-wrap" id="contact-form">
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

function PortfolioApp({ forceSkipIntro = false, initialScrollTarget = null, onClearScrollTarget, onOpenAdmin }) {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('home');
  const [skipInitial] = useState(() => shouldSkipIntro(forceSkipIntro));
  const [showIntro, setShowIntro] = useState(!skipInitial);
  const [heroReady, setHeroReady] = useState(skipInitial);
  const [newInquiryCount, setNewInquiryCount] = useState(0);
  const [selectedScope, setSelectedScope] = useState(null);
  const [portfolioData, setPortfolioData] = useState(() => ({
    site: {
      ownerEmail: OWNER_EMAIL,
      domain: SITE_DOMAIN,
      url: SITE_URL,
      location: 'Ahmedabad, India · Working worldwide',
      availability: 'Open to selected projects',
    },
    projectTypes: PROJECT_TYPES,
    projects: FALLBACK_PROJECTS,
    packages: SERVICE_PACKAGES,
    faqs: FAQ_ITEMS,
  }));

  const lenisRef = useRef(null);
  const heroRef = useRef(null);
  const manifestoRef = useRef(null);
  const contactRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 30,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroInnerY = useTransform(heroProgress, [0, 1], [0, 52]);
  const heroInnerOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.28]);
  const orbOneY = useTransform(heroProgress, [0, 1], [0, 95]);
  const orbTwoY = useTransform(heroProgress, [0, 1], [0, -60]);
  const orbThreeY = useTransform(heroProgress, [0, 1], [0, 34]);
  const stampY = useTransform(heroProgress, [0, 1], [0, 62]);
  const heroFootOpacity = useTransform(heroProgress, [0, 0.38], [1, 0]);

  const { scrollYProgress: manifestoProgress } = useScroll({
    target: manifestoRef,
    offset: ['start end', 'end start'],
  });
  const manifestoBgX = useTransform(manifestoProgress, [0, 1], [85, -85]);
  const manifestoBgY = useTransform(manifestoProgress, [0, 1], [-20, 20]);

  const { scrollYProgress: contactProgress } = useScroll({
    target: contactRef,
    offset: ['start end', 'end start'],
  });
  const contactGlowY = useTransform(contactProgress, [0, 1], [-40, 40]);
  const contactGlowScale = useTransform(contactProgress, [0, 0.5, 1], [0.92, 1.06, 0.96]);

  const skipIntro = useCallback(() => {
    setShowIntro(false);
    setHeroReady(true);
  }, []);

  useEffect(() => {
    if (!showIntro) return;
    const timer = window.setTimeout(() => {
      setShowIntro(false);
      setHeroReady(true);
    }, 920);
    return () => window.clearTimeout(timer);
  }, [showIntro]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      syncTouch: false,
      autoResize: true,
      autoRaf: false,
      anchors: false,
      respectReducedMotion: true,
    });

    lenisRef.current = lenis;
    if (showIntro) {
      lenis.stop();
    }

    const update = ({ timestamp }) => {
      lenis.raf(timestamp);
    };
    frame.update(update, true);

    return () => {
      cancelFrame(update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const refreshPortfolio = useCallback(async () => {
    try {
      const payload = await fetchPortfolioData();
      setPortfolioData((prev) => ({
        site: payload.site || prev.site,
        projectTypes:
          Array.isArray(payload.projectTypes) && payload.projectTypes.length
            ? payload.projectTypes
            : prev.projectTypes,
        projects: Array.isArray(payload.projects) ? payload.projects : prev.projects,
        packages:
          Array.isArray(payload.packages) && payload.packages.length
            ? payload.packages
            : prev.packages,
        faqs:
          Array.isArray(payload.faqs) && payload.faqs.length ? payload.faqs : prev.faqs,
      }));
      window.requestAnimationFrame(() => lenisRef.current?.resize());
    } catch {}
  }, []);

  const refreshInquiryCount = useCallback(async () => {
    try {
      const session = await fetchAdminSession();
      if (!session.authenticated) {
        setNewInquiryCount(0);
        return;
      }
      const { inquiries, counts } = await fetchInquiries();
      const newTotal =
        typeof counts?.New === 'number'
          ? counts.New
          : inquiries.filter((c) => c.status === 'New').length;
      setNewInquiryCount(newTotal);
    } catch {}
  }, []);

  useEffect(() => {
    refreshPortfolio();
    refreshInquiryCount();
    return subscribePortalEvents((eventType) => {
      if (eventType === 'projects-updated') {
        refreshPortfolio();
      } else {
        refreshInquiryCount();
      }
    });
  }, [refreshPortfolio, refreshInquiryCount]);

  const scrollToSelector = useCallback((selector) => {
    const lenis = lenisRef.current;
    if (lenis?.isStopped) {
      lenis.start();
    }

    if (!selector || selector === '#home' || selector === '#') {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.25 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const targetEl = document.querySelector(selector);
    if (!targetEl) return;

    if (lenis) {
      lenis.scrollTo(targetEl, { duration: 1.15 });
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (!initialScrollTarget) return;
    const timer = window.setTimeout(() => {
      scrollToSelector(initialScrollTarget);
      onClearScrollTarget?.();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [initialScrollTarget, onClearScrollTarget, scrollToSelector]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (showIntro) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [showIntro]);

  useEffect(() => {
    let rafId = 0;
    const sections = ['home', 'work', 'approach', 'tech', 'process', 'services', 'faq', 'contact'];

    const updateActive = () => {
      rafId = 0;
      let current = 'home';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) {
          current = id;
        }
      }
      setActive((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleAnchorClick = useCallback(
    (e, href) => {
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      setMenu(false);
      scrollToSelector(href);
    },
    [scrollToSelector]
  );

  const handleSelectBriefScope = useCallback(
    (projectType, label) => {
      setSelectedScope({ projectType, label, nonce: Date.now() });
      setMenu(false);
      scrollToSelector('#contact-form');
    },
    [scrollToSelector]
  );

  return (
    <>
      <AnimatePresence>
        {showIntro && <IntroOverlay key="intro" onSkip={skipIntro} />}
      </AnimatePresence>

      <motion.div className="scroll-progress" style={{ scaleX }} />
      <div className="grain" />

      <motion.header
        className="header"
        initial={skipInitial ? false : { opacity: 0, y: -16 }}
        animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
        transition={{ duration: 0.72, delay: 0.04, ease: EASE_OUT }}
      >
        <BrandWordmark
          href="#home"
          onClick={(e) => handleAnchorClick(e, '#home')}
        />
        <nav className={menu ? 'nav nav-open' : 'nav'}>
          {[
            ['work', 'Selected work'],
            ['approach', 'Capabilities'],
            ['tech', 'Tech stack'],
            ['services', 'Services'],
            ['faq', 'FAQ'],
            ['contact', 'Contact'],
          ].map(([id, label]) => (
            <a
              key={id}
              className={active === id ? 'nav-active' : ''}
              href={`#${id}`}
              onClick={(e) => handleAnchorClick(e, `#${id}`)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a
          href="#contact-form"
          className="header-cta"
          onClick={(e) => handleAnchorClick(e, '#contact-form')}
        >
          Start a project <ArrowUpRight size={15} />
        </a>
        <button
          className="menu-toggle"
          onClick={() => setMenu(!menu)}
          aria-label={menu ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </motion.header>

      <main>
        <section className="hero" id="home" ref={heroRef}>
          <motion.div
            className="hero-grid"
            aria-hidden="true"
            initial={skipInitial ? false : { opacity: 0 }}
            animate={
              heroReady
                ? { opacity: [0.55, 1, 0.55], y: [0, -10, 0] }
                : { opacity: 0 }
            }
            transition={{
              opacity: { duration: 9, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 12, repeat: Infinity, ease: 'easeInOut' },
            }}
          />

          <motion.div
            className="hero-aurora aurora-one"
            aria-hidden="true"
            initial={skipInitial ? false : { opacity: 0, scale: 0.85 }}
            animate={
              heroReady
                ? {
                    opacity: [0.55, 0.92, 0.6, 0.55],
                    scale: [1, 1.12, 0.96, 1],
                    x: [0, -32, 18, 0],
                    y: [0, -24, 20, 0],
                  }
                : { opacity: 0, scale: 0.85 }
            }
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="hero-aurora aurora-two"
            aria-hidden="true"
            initial={skipInitial ? false : { opacity: 0, scale: 0.85 }}
            animate={
              heroReady
                ? {
                    opacity: [0.45, 0.85, 0.5, 0.45],
                    scale: [1, 0.92, 1.09, 1],
                    x: [0, 26, -18, 0],
                    y: [0, 18, -18, 0],
                  }
                : { opacity: 0, scale: 0.85 }
            }
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />

          <motion.div
            className="hero-beam"
            aria-hidden="true"
            animate={
              heroReady
                ? { y: ['0vh', '100vh'], opacity: [0, 0.75, 0.75, 0] }
                : { opacity: 0 }
            }
            transition={{
              duration: 9.5,
              repeat: Infinity,
              ease: 'easeInOut',
              times: [0, 0.15, 0.85, 1],
            }}
          />

          <div className="hero-particles" aria-hidden="true">
            {HERO_PARTICLES.map((pt, idx) => (
              <motion.span
                key={idx}
                className="hero-particle"
                style={{
                  top: pt.top,
                  right: pt.right,
                  width: pt.size,
                  height: pt.size,
                }}
                initial={skipInitial ? false : { opacity: 0 }}
                animate={
                  heroReady
                    ? {
                        opacity: [0.15, 0.75, 0.2, 0.15],
                        x: [0, pt.dx, -pt.dx * 0.6, 0],
                        y: [0, pt.dy, pt.dy * 0.4, 0],
                        scale: [1, 1.35, 0.9, 1],
                      }
                    : { opacity: 0 }
                }
                transition={{
                  duration: pt.duration,
                  delay: pt.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>

          <motion.div
            className="hero-orb orb-one"
            style={{ y: orbOneY }}
            initial={skipInitial ? false : { opacity: 0, scale: 0.84 }}
            animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.84 }}
            transition={{ duration: 1.15, delay: 0.05, ease: EASE_OUT }}
          >
            <motion.div
              className="orb-rotor"
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            >
              <span className="orb-arc" />
              <span className="orb-dot" />
              <span className="orb-dot orb-dot-alt" />
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-orb orb-two"
            style={{ y: orbTwoY }}
            initial={skipInitial ? false : { opacity: 0, scale: 0.84 }}
            animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.84 }}
            transition={{ duration: 1.15, delay: 0.14, ease: EASE_OUT }}
          >
            <motion.div
              className="orb-rotor orb-rotor-dashed"
              animate={{ rotate: -360 }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            >
              <span className="orb-dot orb-dot-sm" />
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-orb orb-three"
            style={{ y: orbThreeY }}
            initial={skipInitial ? false : { opacity: 0, scale: 0.84 }}
            animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.84 }}
            transition={{ duration: 1.15, delay: 0.22, ease: EASE_OUT }}
          >
            <motion.div
              className="orb-rotor"
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            >
              <span className="orb-arc orb-arc-alt" />
              <motion.span
                className="orb-core"
                animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.35, 0.8, 0.35] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-inner"
            style={{ y: heroInnerY, opacity: heroInnerOpacity }}
          >
            <motion.div
              className="availability"
              initial={skipInitial ? false : { opacity: 0, y: 18 }}
              animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.68, delay: 0.1, ease: EASE_OUT }}
            >
              <motion.span
                animate={{ opacity: [1, 0.45, 1], scale: [1, 1.18, 1] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              />{' '}
              INDEPENDENT WEB DEVELOPER <i>·</i> AVAILABLE FOR SELECT PROJECTS
            </motion.div>

            <h1>
              <span className="hero-line-mask">
                <motion.span
                  className="hero-line"
                  initial={skipInitial ? false : { y: '110%', opacity: 0 }}
                  animate={heroReady ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
                  transition={{ duration: 0.85, delay: 0.15, ease: EASE_OUT }}
                >
                  I build digital
                </motion.span>
              </span>
              <span className="hero-line-mask">
                <motion.span
                  className="hero-line"
                  initial={skipInitial ? false : { y: '110%', opacity: 0 }}
                  animate={heroReady ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
                  transition={{ duration: 0.85, delay: 0.25, ease: EASE_OUT }}
                >
                  experiences that
                </motion.span>
              </span>
              <span className="hero-line-mask">
                <motion.span
                  className="hero-line"
                  initial={skipInitial ? false : { y: '110%', opacity: 0 }}
                  animate={heroReady ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
                  transition={{ duration: 0.85, delay: 0.35, ease: EASE_OUT }}
                >
                  <em>move business.</em>
                </motion.span>
              </span>
            </h1>

            <motion.div
              className="hero-bottom"
              initial={skipInitial ? false : { opacity: 0, y: 24 }}
              animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.78, delay: 0.44, ease: EASE_OUT }}
            >
              <p>
                From first impression to daily operations — explore a collection of
                business website concepts, e-commerce experiences and custom admin
                dashboards.
              </p>
              <div className="hero-actions">
                <a
                  href="#contact-form"
                  className="hero-primary-cta"
                  onClick={(e) => handleAnchorClick(e, '#contact-form')}
                >
                  Start a project <ArrowUpRight size={15} />
                </a>
                <a
                  href="#work"
                  className="hero-link"
                  onClick={(e) => handleAnchorClick(e, '#work')}
                >
                  Explore selected work{' '}
                  <span>
                    <motion.span
                      className="hero-link-arrow"
                      animate={{ y: [0, 3, 0] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <ArrowDown size={16} />
                    </motion.span>
                  </span>
                </a>
              </div>
            </motion.div>

            <motion.div
              className="hero-stamp"
              style={{ y: stampY }}
              initial={skipInitial ? false : { opacity: 0, scale: 0.72 }}
              animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.72 }}
              transition={{ duration: 0.85, delay: 0.48, ease: EASE_OUT }}
            >
              <motion.div
                className="hero-stamp-rotor"
                animate={{ rotate: 360 }}
                transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
              >
                <svg viewBox="0 0 120 120">
                  <defs>
                    <path
                      id="circlePath"
                      d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
                    />
                  </defs>
                  <text>
                    <textPath href="#circlePath">
                      DESIGN · DEVELOP · DELIVER · DESIGN · DEVELOP ·
                    </textPath>
                  </text>
                </svg>
                <motion.span
                  className="hero-stamp-center"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <MoveUpRight />
                </motion.span>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-foot"
            style={{ opacity: heroFootOpacity }}
            initial={skipInitial ? false : { y: 12 }}
            animate={heroReady ? { y: 0 } : { y: 12 }}
            transition={{ duration: 0.7, delay: 0.56, ease: EASE_OUT }}
          >
            <span>PORTFOLIO / 2026</span>
            <motion.span
              animate={{ opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              SCROLL TO EXPLORE ↓
            </motion.span>
            <span>AHMEDABAD, INDIA</span>
          </motion.div>
        </section>

        <section className="work-section" id="work">
          <div className="section-intro">
            <Reveal y={26}>
              <div className="eyebrow">
                <span>01</span> / SELECTED WORK
              </div>
              <SectionHeading
                lines={[
                  'Four ideas.',
                  <React.Fragment key="em">
                    <em>Built to work.</em>
                  </React.Fragment>,
                ]}
              />
            </Reveal>
            <Reveal delay={0.12} y={26}>
              <p>
                Each demo is a different business experience — designed to show what a
                focused website and a useful admin system can do together.
              </p>
              <div className="work-count">
                <AnimatedCounter to={portfolioData.projects.length} padStart={2} />{' '}
                <span>LIVE WEBSITE CONCEPTS</span>
              </div>
            </Reveal>
          </div>
          <div className="project-grid">
            {portfolioData.projects.map((p, i) => (
              <ProjectCard
                key={p.id || p.slug}
                project={p}
                index={i}
                totalProjects={portfolioData.projects.length}
                onBuildSimilar={(proj) =>
                  handleSelectBriefScope(proj.projectType, `${proj.name} style build`)
                }
              />
            ))}
          </div>
        </section>

        <section className="manifesto" id="approach" ref={manifestoRef}>
          <motion.div
            className="manifesto-bg"
            style={{ x: manifestoBgX, y: manifestoBgY }}
          >
            BUILD
          </motion.div>
          <div className="manifesto-inner">
            <Reveal y={28}>
              <div className="eyebrow">
                <span>02</span> / WHAT I BUILD
              </div>
              <SectionHeading
                lines={[
                  'Not just a website.',
                  <React.Fragment key="em">
                    <em>A better way to run it.</em>
                  </React.Fragment>,
                ]}
              />
              <p className="manifesto-lead">
                A strong digital product should look considered on the outside and work
                hard behind the scenes.
              </p>
            </Reveal>
            <div className="capability-grid">
              {CAPABILITIES.map((item, i) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delay={i * 0.08} y={32}>
                    <div className="capability-icon">
                      <Icon />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </Reveal>
                );
              })}
            </div>
            <Reveal delay={0.18} y={22} className="tech-line">
              <span>TOOLKIT</span>
              <div>
                REACT <i>✳</i> NEXT.JS <i>✳</i> NODE.JS <i>✳</i> EXPRESS <i>✳</i>{' '}
                MONGODB <i>✳</i> TAILWIND CSS <i>✳</i> REST APIS
              </div>
            </Reveal>
          </div>
        </section>

        <section className="tech-section" id="tech">
          <div className="section-intro">
            <Reveal y={26}>
              <div className="eyebrow">
                <span>03</span> / TECH STACK & ARCHITECTURE
              </div>
              <SectionHeading
                lines={[
                  'Modern tools.',
                  <React.Fragment key="em">
                    <em>Production scale.</em>
                  </React.Fragment>,
                ]}
              />
            </Reveal>
            <Reveal delay={0.12} y={26}>
              <p>
                A disciplined full-stack engineering stack designed for performance,
                modularity, and rapid product development.
              </p>
              <div className="work-count">
                <AnimatedCounter to={100} suffix="%" />{' '}
                <span>TYPE & PERFORMANCE DRIVEN</span>
              </div>
            </Reveal>
          </div>
          <div className="tech-categories-grid">
            {TECH_CATEGORIES.map((cat, i) => {
              const Icon = cat.icon;
              return (
                <Reveal
                  key={cat.title}
                  delay={(i % 2) * 0.1}
                  y={36}
                  scale={0.985}
                  className="tech-cat-card"
                  whileHover={{ y: -3, transition: { duration: 0.22, ease: EASE_OUT } }}
                >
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
                </Reveal>
              );
            })}
          </div>
          <Reveal delay={0.18} y={28} className="tech-metrics-bar">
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
              <span>Security & Code Quality</span>
            </div>
          </Reveal>
        </section>

        <section className="process-section" id="process">
          <div className="section-intro">
            <Reveal y={26}>
              <div className="eyebrow">
                <span>04</span> / DEVELOPMENT PROCESS
              </div>
              <SectionHeading
                lines={[
                  'From architecture',
                  <React.Fragment key="em">
                    <em>to production.</em>
                  </React.Fragment>,
                ]}
              />
            </Reveal>
            <Reveal delay={0.12} y={26}>
              <p>
                Every digital product follows an agile, transparent development cycle
                engineered to minimize friction and deliver results.
              </p>
              <div className="work-count">
                <AnimatedCounter to={4} padStart={2} /> <span>CORE PHASES</span>
              </div>
            </Reveal>
          </div>
          <div className="process-grid">
            {PROCESS_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <Reveal
                  key={step.num}
                  delay={i * 0.08}
                  y={38}
                  scale={0.985}
                  className="process-card"
                  whileHover={{ y: -4, transition: { duration: 0.22, ease: EASE_OUT } }}
                >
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
                </Reveal>
              );
            })}
          </div>
        </section>

        <ServicesSection
          packages={portfolioData.packages}
          onSelectPackage={(pkg) =>
            handleSelectBriefScope(pkg.projectType, pkg.title)
          }
        />

        <FaqSection
          faqs={portfolioData.faqs}
          onStartProject={() => scrollToSelector('#contact-form')}
        />

        <section className="contact-section" id="contact" ref={contactRef}>
          <motion.div
            className="contact-glow"
            style={{ y: contactGlowY, scale: contactGlowScale }}
          />
          <div className="contact-inner">
            <Reveal y={30}>
              <div className="eyebrow">
                <span>07</span> / HAVE A PROJECT IN MIND?
              </div>
              <SectionHeading
                lines={[
                  "Let's make",
                  <React.Fragment key="em">
                    something <em>useful.</em>
                  </React.Fragment>,
                ]}
              />
              <p>
                Have a business idea, need a website, or want a custom admin dashboard?
                Let's talk about what you want to build.
              </p>
              <div className="contact-cta-row">
                <a
                  href={buildMailtoHref({
                    to: portfolioData.site?.ownerEmail || OWNER_EMAIL,
                    subject: "Let's build something",
                  })}
                  className="contact-button"
                >
                  Tell me about your project <ArrowUpRight />
                </a>
                <a
                  href={buildMailtoHref({
                    to: portfolioData.site?.ownerEmail || OWNER_EMAIL,
                    subject: 'Project inquiry — SHREYCRAFT',
                  })}
                  className="contact-secondary-btn"
                >
                  <Mail size={14} /> Send me email <ArrowUpRight size={14} />
                </a>
              </div>
            </Reveal>
            <Reveal delay={0.14} y={34} scale={0.97} className="contact-side">
              <div className="contact-card">
                <span className="contact-card-icon">
                  <Mail />
                </span>
                <small>EMAIL</small>
                <a href={`mailto:${portfolioData.site?.ownerEmail || OWNER_EMAIL}`}>
                  {portfolioData.site?.ownerEmail || OWNER_EMAIL} <ArrowUpRight size={14} />
                </a>
                <a
                  href={buildMailtoHref({
                    to: portfolioData.site?.ownerEmail || OWNER_EMAIL,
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
            </Reveal>
          </div>
          <ContactForm
            selectedScope={selectedScope}
            projectTypes={portfolioData.projectTypes}
            ownerEmail={portfolioData.site?.ownerEmail || OWNER_EMAIL}
            onSubmitted={() => {
              refreshInquiryCount();
              window.requestAnimationFrame(() => lenisRef.current?.resize());
            }}
            onOpenAdmin={onOpenAdmin}
          />
        </section>
      </main>

      <motion.footer
        className="footer"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.62, ease: EASE_OUT }}
      >
        <BrandWordmark
          href="#home"
          onClick={(e) => handleAnchorClick(e, '#home')}
        />
        <span>DESIGNED & BUILT WITH INTENTION.</span>
        <a href="#home" onClick={(e) => handleAnchorClick(e, '#home')}>
          BACK TO TOP ↑
        </a>
        <small className="footer-legal">
          <span>© 2026 SHREYCRAFT. ALL RIGHTS RESERVED.</span>
          <a
            href="/admin"
            className="footer-admin-link"
            onClick={(e) => {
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
      </motion.footer>
    </>
  );
}

function App() {
  const [isAdmin, setIsAdmin] = useState(isAdminUrl);
  const [hasVisitedApp, setHasVisitedApp] = useState(isAdminUrl);
  const [scrollTarget, setScrollTarget] = useState(() =>
    isAdminUrl() ? null : getInitialSectionTarget()
  );

  useEffect(() => {
    applyRouteSeo(isAdmin);
  }, [isAdmin]);

  useEffect(() => {
    const syncRoute = () => {
      const nextAdmin = isAdminUrl();
      setIsAdmin(nextAdmin);
      if (nextAdmin) {
        setHasVisitedApp(true);
      } else {
        const sectionTarget = getInitialSectionTarget();
        if (sectionTarget) {
          setScrollTarget(sectionTarget);
        }
      }
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const openAdmin = useCallback(() => {
    setHasVisitedApp(true);
    setIsAdmin(true);
    if (window.location.pathname !== '/admin') {
      window.history.pushState(null, '', '/admin');
    }
    window.scrollTo(0, 0);
  }, []);

  const backHome = useCallback((targetSelector = null) => {
    setHasVisitedApp(true);
    setIsAdmin(false);
    setScrollTarget(targetSelector);
    if (window.location.pathname !== '/' || window.location.hash === '#admin') {
      window.history.pushState(null, '', '/');
    }
    if (!targetSelector) {
      window.scrollTo(0, 0);
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {isAdmin ? (
        <AdminPanel
          onBackHome={() => backHome(null)}
          onGoToContact={() => backHome('#contact-form')}
        />
      ) : (
        <PortfolioApp
          forceSkipIntro={hasVisitedApp}
          initialScrollTarget={scrollTarget}
          onClearScrollTarget={() => setScrollTarget(null)}
          onOpenAdmin={openAdmin}
        />
      )}
    </MotionConfig>
  );
}

export default App;
